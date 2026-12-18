import { live } from "@/lib/live";

export const dynamic = "force-dynamic";

/** Server-Sent Events: open pages refresh their data the moment the CMS saves a change. */
export async function GET(req: Request) {
  const enc = new TextEncoder();
  let cleanup = () => {};
  const stream = new ReadableStream({
    start(controller) {
      const send = (d: unknown) => controller.enqueue(enc.encode(`data: ${JSON.stringify(d)}\n\n`));
      const onChange = (d: unknown) => send(d);
      const ping = setInterval(() => controller.enqueue(enc.encode(": ping\n\n")), 25_000);
      live.on("change", onChange);
      send({ scope: "hello" });
      cleanup = () => {
        clearInterval(ping);
        live.off("change", onChange);
      };
      req.signal.addEventListener("abort", () => {
        cleanup();
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      cleanup();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", Connection: "keep-alive", "X-Accel-Buffering": "no" },
  });
}
