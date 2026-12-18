import "server-only";
import { NextRequest } from "next/server";
import { requireAdmin } from "./auth";
import { bad, sameOrigin } from "./security";

/** Guard for every CMS endpoint: same-origin + admin session. Returns an error Response or null. */
export async function guard(req: NextRequest) {
  if (req.method !== "GET" && !sameOrigin(req)) return bad("Invalid request origin", 403);
  const admin = await requireAdmin();
  if (!admin) return bad("Not authorised", 401);
  return null;
}

export function idParam(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}
