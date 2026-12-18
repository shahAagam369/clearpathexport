import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { createSession, logEvent } from "@/lib/auth";
import { clientIp } from "@/lib/security";
import { exchangeCode, googleConfig } from "@/lib/google";

export async function GET(req: NextRequest) {
  const g = googleConfig();
  const fail = (e: string) => NextResponse.redirect(new URL(`/account?error=${e}`, req.url));
  if (!g) return fail("google-not-configured");
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const jar = await cookies();
  const saved = jar.get("g_state")?.value;
  const verifier = jar.get("g_verifier")?.value;
  jar.delete("g_state");
  jar.delete("g_verifier");
  if (!code || !state || !saved || !verifier || state !== saved) return fail("google-state");

  try {
    const accessToken = await exchangeCode(g, code, verifier);
    const r = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
    const info = (await r.json()) as { sub: string; email: string; email_verified: boolean; name?: string };
    if (!info.email || !info.email_verified) return fail("google-email");
    const email = info.email.toLowerCase().slice(0, 160);
    const db = getDb();
    let user = db.select().from(schema.users).where(eq(schema.users.email, email)).get();
    if (!user) {
      user = db
        .insert(schema.users)
        .values({ email, name: (info.name ?? email.split("@")[0]).slice(0, 80), googleId: info.sub, emailVerified: 1, createdAt: Date.now() })
        .returning()
        .get();
      logEvent("signup", email, user.id, clientIp(req));
    } else if (!user.googleId) {
      db.update(schema.users).set({ googleId: info.sub, emailVerified: 1 }).where(eq(schema.users.id, user.id)).run();
    }
    if (user.status !== "active") return fail("blocked");
    await createSession(user.id, clientIp(req), req.headers.get("user-agent") ?? "");
    logEvent("google", email, user.id, clientIp(req));
    return NextResponse.redirect(new URL(user.role === "admin" ? "/admin" : "/account", req.url));
  } catch {
    return fail("google-failed");
  }
}
