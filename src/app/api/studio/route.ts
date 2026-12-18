import { NextRequest } from "next/server";
import { and, eq, gte } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { bad, clientIp, json, sameOrigin } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { saveUpload } from "@/lib/uploads";
import { studioSchema } from "@/lib/validators";
import { publishChange } from "@/lib/live";
import { sendMail } from "@/lib/mail";

/** Step 1 helper: upload the logo (logged-in users only), returns the stored file name. */
export async function PUT(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const u = await getUser();
  if (!u) return bad("Please log in to create your brand video", 401);
  if (!rateLimit(`studio-up:${u.id}`, 10, 60 * 60_000).ok) return bad("Too many uploads. Try again later.", 429);
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return bad("Choose a logo file");
  try {
    const name = await saveUpload(file, ["png", "jpg", "webp"], 5 * 1024 * 1024);
    return json({ ok: true, file: name });
  } catch (e) {
    return bad((e as Error).message);
  }
}

/** Step 3: create the one-time AI video job. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const u = await getUser();
  if (!u) return bad("Please log in to create your brand video", 401);
  if (u.studioUsed) return bad("You have already used your free brand video. Our team can create more for you — request a quote.", 403);
  if (!rateLimit(`studio:${clientIp(req)}`, 3, 24 * 3600_000).ok) return bad("Limit reached for today.", 429);

  const db = getDb();
  const dayAgo = Date.now() - 86_400_000;
  const today = db.select({ id: schema.studioJobs.id }).from(schema.studioJobs).where(gte(schema.studioJobs.createdAt, dayAgo)).all().length;
  if (today >= Number(process.env.STUDIO_DAILY_LIMIT || 20)) return bad("The Brand Studio is busy today. Please try again tomorrow.", 503);

  const parsed = studioSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Check the form");
  const d = parsed.data;

  // Mark the free use first (atomic guard against double submit).
  const upd = db.update(schema.users).set({ studioUsed: 1 }).where(and(eq(schema.users.id, u.id), eq(schema.users.studioUsed, 0))).run();
  if (upd.changes === 0) return bad("You have already used your free brand video.", 403);

  const job = db
    .insert(schema.studioJobs)
    .values({ userId: u.id, brand: d.brand, description: d.description, pack: d.pack, logo: d.logo, status: process.env.VIDEO_API_URL ? "queued" : "review", createdAt: Date.now() })
    .returning()
    .get();

  // Provider hook: send the composited mockup to your image-to-video API here (Veo / Runway),
  // then update the job to "ready" with videoUrl from a webhook. Without a provider the team handles it manually.
  publishChange("studio");
  await sendMail(u.email, "Your brand video is being prepared", `Hello ${u.name},\n\nWe are preparing an illustrative product video for "${d.brand}" (${d.pack}). We will email it to you shortly.\n\nThis is an AI-generated illustrative preview — final print, colours and materials may differ.\n\nClearpath Export`).catch(() => {});
  return json({ ok: true, jobId: job.id, status: job.status });
}

export async function GET() {
  const u = await getUser();
  if (!u) return json({ jobs: [] });
  const jobs = getDb().select().from(schema.studioJobs).where(eq(schema.studioJobs.userId, u.id)).all();
  return json({ jobs: jobs.map((j) => ({ id: j.id, brand: j.brand, pack: j.pack, status: j.status, videoUrl: j.videoUrl })) });
}
