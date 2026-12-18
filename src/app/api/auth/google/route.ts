import { authUrl, googleConfig, randomUrlSafe } from "@/lib/google";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { clientIp } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";

export async function GET(req: NextRequest) {
  const g = googleConfig();
  if (!g) return NextResponse.redirect(new URL("/account?error=google-not-configured", req.url));
  if (!rateLimit(`google:${clientIp(req)}`, 20, 10 * 60_000).ok) return NextResponse.redirect(new URL("/account?error=rate", req.url));
  const state = randomUrlSafe(24);
  const verifier = randomUrlSafe(48);
  const url = authUrl(g, state, verifier);
  const jar = await cookies();
  const opts = { httpOnly: true, secure: process.env.SITE_URL ? process.env.SITE_URL.startsWith("https://") : process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 600 };
  jar.set("g_state", state, opts);
  jar.set("g_verifier", verifier, opts);
  return NextResponse.redirect(url);
}
