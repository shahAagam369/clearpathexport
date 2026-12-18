import { NextRequest } from "next/server";
import { guard } from "@/lib/admin-api";
import { bad, json } from "@/lib/security";
import { saveUpload, type Kind } from "@/lib/uploads";

export async function POST(req: NextRequest) {
  const g = await guard(req);
  if (g) return g;
  const form = await req.formData();
  const file = form.get("file");
  const type = form.get("type");
  if (!(file instanceof File)) return bad("No file");
  const allowed: Kind[] = type === "pdf" ? ["pdf"] : ["png", "jpg", "webp"];
  try {
    return json({ ok: true, file: await saveUpload(file, allowed) });
  } catch (e) {
    return bad((e as Error).message);
  }
}
