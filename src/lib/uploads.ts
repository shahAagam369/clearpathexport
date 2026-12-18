import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const UPLOAD_DIR = process.env.VERCEL
  ? path.join("/tmp", "clearpath", "uploads")
  : path.join(process.cwd(), "storage", "uploads");

const KINDS = {
  png: { mime: "image/png", magic: [0x89, 0x50, 0x4e, 0x47], max: 8 * 1024 * 1024 },
  jpg: { mime: "image/jpeg", magic: [0xff, 0xd8, 0xff], max: 8 * 1024 * 1024 },
  webp: { mime: "image/webp", magic: [0x52, 0x49, 0x46, 0x46], max: 8 * 1024 * 1024 },
  pdf: { mime: "application/pdf", magic: [0x25, 0x50, 0x44, 0x46], max: 20 * 1024 * 1024 },
} as const;
export type Kind = keyof typeof KINDS;

function sniff(buf: Buffer): Kind | null {
  for (const [k, v] of Object.entries(KINDS) as [Kind, (typeof KINDS)[Kind]][]) {
    if (v.magic.every((b, i) => buf[i] === b)) {
      if (k === "webp" && buf.subarray(8, 12).toString() !== "WEBP") continue;
      return k;
    }
  }
  return null;
}

/** Saves an uploaded file after checking its real type (magic bytes), not its name. SVG/HTML are never accepted. */
export async function saveUpload(file: File, allowed: Kind[], maxOverride?: number) {
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = sniff(buf);
  if (!kind || !allowed.includes(kind)) throw new Error(`Only ${allowed.join(", ").toUpperCase()} files are allowed`);
  const max = maxOverride ?? KINDS[kind].max;
  if (buf.length > max) throw new Error(`File is larger than ${Math.round(max / 1048576)} MB`);
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(12).toString("hex")}.${kind}`;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf, { mode: 0o644 });
  return name;
}

export function mimeFor(name: string) {
  const ext = name.split(".").pop() as Kind;
  return KINDS[ext]?.mime ?? "application/octet-stream";
}

export const fileUrl = (name?: string | null) => (name ? `/api/files/${name}` : null);
