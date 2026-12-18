import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createSession, logEvent, publicUser } from "@/lib/auth";
import { bad, clientIp, json, readJson, sameOrigin } from "@/lib/security";
import { clearFailures, lockStatus, rateLimit, registerFailure } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validators";

// Used to keep response time the same whether or not the email exists.
const DUMMY = bcrypt.hashSync("not-a-real-password", 12);

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const ip = clientIp(req);
  const rl = rateLimit(`login:${ip}`, 20, 10 * 60_000);
  if (!rl.ok) return bad(`Too many attempts. Try again in ${rl.retryAfter} seconds.`, 429, { retryAfter: rl.retryAfter });

  let body;
  try {
    body = loginSchema.parse(await readJson(req));
  } catch {
    return bad("Enter a valid email and password");
  }
  const key = `${ip}:${body.email}`;
  const lock = lockStatus(key);
  if (lock.locked) return bad(`Too many wrong passwords. Wait ${lock.retryAfter} seconds.`, 429, { retryAfter: lock.retryAfter });

  const user = getDb().select().from(schema.users).where(eq(schema.users.email, body.email)).get();
  const ok = await bcrypt.compare(body.password, user?.passwordHash ?? DUMMY);
  if (!user || !user.passwordHash || !ok || user.status !== "active") {
    const f = registerFailure(key);
    logEvent(f.locked ? "locked" : "failed", body.email, user?.id ?? null, ip);
    if (f.locked) return bad(`Too many wrong passwords. Wait ${f.retryAfter} seconds.`, 429, { retryAfter: f.retryAfter });
    return bad(`Email or password is incorrect. ${f.remaining} attempt${f.remaining === 1 ? "" : "s"} left before a short wait.`, 401);
  }
  clearFailures(key);
  await createSession(user.id, ip, req.headers.get("user-agent") ?? "");
  logEvent("login", user.email, user.id, ip);
  return json({ ok: true, user: publicUser(user) });
}
