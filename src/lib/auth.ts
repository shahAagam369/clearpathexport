import "server-only";
import { cookies } from "next/headers";
import { eq, lt } from "drizzle-orm";
import { getDb, schema } from "./db";
import { randomToken, sha256 } from "./security";

export const SESSION_COOKIE = "cp_session";
const SESSION_DAYS = 14;

export type SessionUser = typeof schema.users.$inferSelect;

export async function createSession(userId: number, ip: string, ua: string) {
  const token = randomToken(32);
  const db = getDb();
  const now = Date.now();
  const expires = now + SESSION_DAYS * 86_400_000;
  db.insert(schema.sessions).values({ id: sha256(token), userId, expiresAt: expires, createdAt: now, ip, ua: ua.slice(0, 200) }).run();
  db.update(schema.users).set({ lastLoginAt: now }).where(eq(schema.users.id, userId)).run();
  db.delete(schema.sessions).where(lt(schema.sessions.expiresAt, now)).run();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.SITE_URL ? process.env.SITE_URL.startsWith("https://") : process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expires),
  });
}

export async function getUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const db = getDb();
  const s = db.select().from(schema.sessions).where(eq(schema.sessions.id, sha256(token))).get();
  if (!s || s.expiresAt < Date.now()) return null;
  const u = db.select().from(schema.users).where(eq(schema.users.id, s.userId)).get();
  if (!u || u.status !== "active") return null;
  return u;
}

export async function requireAdmin() {
  const u = await getUser();
  return u && u.role === "admin" ? u : null;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) getDb().delete(schema.sessions).where(eq(schema.sessions.id, sha256(token))).run();
  jar.delete(SESSION_COOKIE);
}

export function logEvent(type: string, email: string | null, userId: number | null, ip: string) {
  getDb().insert(schema.authEvents).values({ type, email, userId, ip, createdAt: Date.now() }).run();
}

export function publicUser(u: SessionUser) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, company: u.company, country: u.country, studioUsed: !!u.studioUsed };
}
