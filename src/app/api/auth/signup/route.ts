import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createSession, logEvent, publicUser } from "@/lib/auth";
import { bad, clientIp, json, readJson, sameOrigin } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const ip = clientIp(req);
  const rl = rateLimit(`signup:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) return bad(`Too many sign-ups from this network. Try again in ${Math.ceil(rl.retryAfter / 60)} minutes.`, 429);

  const parsed = signupSchema.safeParse(await readJson(req).catch(() => null));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Check the form", 400);
  const d = parsed.data;
  const db = getDb();
  if (db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, d.email)).get()) {
    return bad("An account with this email already exists. Log in or reset your password.", 409);
  }
  const hash = await bcrypt.hash(d.password, 12);
  const res = db
    .insert(schema.users)
    .values({ email: d.email, name: d.name, passwordHash: hash, company: d.company || null, country: d.country || null, createdAt: Date.now() })
    .returning()
    .get();
  logEvent("signup", d.email, res.id, ip);
  await createSession(res.id, ip, req.headers.get("user-agent") ?? "");
  return json({ ok: true, user: publicUser(res) });
}
