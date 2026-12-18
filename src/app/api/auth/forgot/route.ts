import { NextRequest } from "next/server";
import crypto from "node:crypto";
import { and, desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { bad, clientIp, json, readJson, sameOrigin, sha256 } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validators";
import { sendMail } from "@/lib/mail";

const RESEND_SECONDS = 60;

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const ip = clientIp(req);
  if (!rateLimit(`forgot:${ip}`, 8, 60 * 60_000).ok) return bad("Too many requests. Try again later.", 429);

  const parsed = forgotSchema.safeParse(await readJson(req).catch(() => null));
  if (!parsed.success) return bad("Enter a valid email address");
  const { email } = parsed.data;
  const db = getDb();

  // Resend cooldown per email
  const last = db.select().from(schema.otps).where(and(eq(schema.otps.email, email), eq(schema.otps.purpose, "reset"))).orderBy(desc(schema.otps.createdAt)).get();
  if (last && Date.now() - last.createdAt < RESEND_SECONDS * 1000) {
    const wait = Math.ceil((RESEND_SECONDS * 1000 - (Date.now() - last.createdAt)) / 1000);
    return bad(`Please wait ${wait} seconds before requesting a new code.`, 429, { retryAfter: wait });
  }

  const user = db.select().from(schema.users).where(eq(schema.users.email, email)).get();
  if (user && user.status === "active") {
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    db.update(schema.otps).set({ used: 1 }).where(and(eq(schema.otps.email, email), eq(schema.otps.purpose, "reset"))).run();
    db.insert(schema.otps).values({ email, purpose: "reset", codeHash: sha256(code), expiresAt: Date.now() + 10 * 60_000, createdAt: Date.now() }).run();
    await sendMail(email, "Your Clearpath Export password reset code", `Your password reset code is ${code}.\nIt expires in 10 minutes. If you did not ask for this, ignore this email.`);
  } else {
    // Record a dummy row so the cooldown also applies to unknown emails (no account enumeration).
    db.insert(schema.otps).values({ email, purpose: "reset", codeHash: sha256(crypto.randomUUID()), expiresAt: 0, createdAt: Date.now(), used: 1 }).run();
  }
  return json({ ok: true, message: "If an account exists for this email, a 6-digit code has been sent.", retryAfter: RESEND_SECONDS });
}
