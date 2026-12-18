import { NextRequest } from "next/server";
import { getDb, schema } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { bad, clientIp, json, readJson, sameOrigin } from "@/lib/security";
import { rateLimit } from "@/lib/rate-limit";
import { quoteSchema } from "@/lib/validators";
import { sendMail } from "@/lib/mail";
import { publishChange } from "@/lib/live";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return bad("Invalid request origin", 403);
  const ip = clientIp(req);
  const rl = rateLimit(`quote:${ip}`, 5, 60 * 60_000);
  if (!rl.ok) return bad("You have sent several requests already. We will reply soon, or WhatsApp us.", 429);
  const parsed = quoteSchema.safeParse(await readJson(req).catch(() => null));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Check the form");
  const d = parsed.data;
  if (d.website) return json({ ok: true }); // bot filled the honeypot: pretend success
  const u = await getUser();
  getDb()
    .insert(schema.leads)
    .values({ ...d, sample: d.sample ? 1 : 0, userId: u?.id ?? null, ip, createdAt: Date.now() })
    .run();
  publishChange("leads");
  const notify = process.env.LEADS_NOTIFY_EMAIL;
  if (notify) {
    await sendMail(
      notify,
      `New quote request — ${d.product} — ${d.country}`,
      `Product: ${d.product}\nQuantity: ${d.quantity}\nPacking: ${d.packing}\nPort: ${d.port} (${d.incoterm})\nShipment: ${d.shipment}\nSample: ${d.sample ? "Yes" : "No"}\n\n${d.name}, ${d.company}, ${d.country}\n${d.email} · ${d.whatsapp}\n\n${d.message}`,
    ).catch(() => {});
  }
  await sendMail(d.email, "We received your quote request — Clearpath Export", `Hello ${d.name},\n\nThank you for your enquiry for ${d.product}. Our export desk will reply within 24 hours with a quotation.\n\nClearpath Export`).catch(() => {});
  return json({ ok: true });
}
