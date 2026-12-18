"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Listens to /api/live and refreshes server data the moment the CMS publishes a change. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => {
    let es: EventSource | null = null;
    let timer: ReturnType<typeof setTimeout>;
    const connect = () => {
      es = new EventSource("/api/live");
      es.onmessage = (e) => {
        try {
          const d = JSON.parse(e.data);
          if (d.scope && d.scope !== "hello") router.refresh();
        } catch {}
      };
      es.onerror = () => { es?.close(); timer = setTimeout(connect, 5000); };
    };
    connect();
    return () => { es?.close(); clearTimeout(timer); };
  }, [router]);
  return null;
}
