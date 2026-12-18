import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR, mimeFor } from "@/lib/uploads";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  // Strict whitelist of generated names: blocks path traversal.
  if (!/^[a-f0-9]{24}\.(png|jpg|webp|pdf)$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    const mime = mimeFor(name);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": mime === "application/pdf" ? `inline; filename="${name}"` : "inline",
        "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
