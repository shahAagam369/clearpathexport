import { getUser, publicUser } from "@/lib/auth";
import { json } from "@/lib/security";

export async function GET() {
  const u = await getUser();
  return json({ user: u ? publicUser(u) : null });
}
