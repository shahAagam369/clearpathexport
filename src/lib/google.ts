import "server-only";
import crypto from "node:crypto";

/** Google OAuth 2.0 (authorization code + PKCE) without third-party libraries. */
export function googleConfig() {
  const id = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!id || !secret) return null;
  return { id, secret, redirect: `${process.env.SITE_URL}/api/auth/google/callback` };
}

export const randomUrlSafe = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");

export function authUrl(cfg: NonNullable<ReturnType<typeof googleConfig>>, state: string, verifier: string) {
  const challenge = crypto.createHash("sha256").update(verifier).digest("base64url");
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.search = new URLSearchParams({
    client_id: cfg.id,
    redirect_uri: cfg.redirect,
    response_type: "code",
    scope: "openid profile email",
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  return u;
}

export async function exchangeCode(cfg: NonNullable<ReturnType<typeof googleConfig>>, code: string, verifier: string) {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: cfg.id, client_secret: cfg.secret, redirect_uri: cfg.redirect, grant_type: "authorization_code", code_verifier: verifier }),
  });
  if (!r.ok) throw new Error("token exchange failed");
  const t = (await r.json()) as { access_token?: string };
  if (!t.access_token) throw new Error("no access token");
  return t.access_token;
}
