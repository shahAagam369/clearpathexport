import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { and, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { logEvent } from "@/lib/auth";
import { bad, clientIp, json, readJson, sameOrigin, sha256, timingSafeEqual } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { resetSchema } from "@/lib/validators";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const ip = clientIp(req);
  if (!rateLimit(`reset:${ip}`, 15, 30 * 60_000).ok) return bad("Too many attempts. Try again later.", 429);

  const parsed = resetSchema.safeParse(await readJson(req).catch(() => null));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Check the form");
  const { email, code, password } = parsed.data;
  const db = getDb();
  const row = db
    .select()
    .from(schema.otps)
    .where(and(eq(schema.otps.email, email), eq(schema.otps.purpose, "reset"), eq(schema.otps.used, 0)))
    .orderBy(desc(schema.otps.createdAt))
    .get();
  if (!row || row.expiresAt < Date.now()) return bad("This code has expired. Request a new one.");
  if (row.attempts >= 5) {
    db.update(schema.otps).set({ used: 1 }).where(eq(schema.otps.id, row.id)).run();
    return bad("Too many wrong codes. Request a new one.", 429);
  }
  if (!timingSafeEqual(row.codeHash, sha256(code))) {
    db.update(schema.otps).set({ attempts: row.attempts + 1 }).where(eq(schema.otps.id, row.id)).run();
    return bad(`Wrong code. ${4 - row.attempts} attempts left.`, 401);
  }
  const user = db.select().from(schema.users).where(eq(schema.users.email, email)).get();
  if (!user) return bad("This code has expired. Request a new one.");
  db.update(schema.users).set({ passwordHash: await bcrypt.hash(password, 12), emailVerified: 1 }).where(eq(schema.users.id, user.id)).run();
  db.update(schema.otps).set({ used: 1 }).where(eq(schema.otps.id, row.id)).run();
  db.delete(schema.sessions).where(eq(schema.sessions.userId, user.id)).run(); // sign out everywhere
  logEvent("reset", email, user.id, ip);
  return json({ ok: true, message: "Password updated. You can log in now." });
}
