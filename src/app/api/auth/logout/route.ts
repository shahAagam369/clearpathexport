import { NextRequest } from "next/server";
import { destroySession, getUser, logEvent } from "@/lib/auth";
import { bad, clientIp, json, sameOrigin } from "@/lib/security";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const u = await getUser();
  if (u) logEvent("logout", u.email, u.id, clientIp(req));
  await destroySession();
  return json({ ok: true });
}
