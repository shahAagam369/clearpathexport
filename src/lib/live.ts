import "server-only";
import { EventEmitter } from "node:events";
import { revalidatePath } from "next/cache";

const g = globalThis as unknown as { __live?: EventEmitter };
export const live = (g.__live ??= (() => {
  const e = new EventEmitter();
  e.setMaxListeners(1000);
  return e;
})());

/** Call after any CMS change: refreshes cached pages and tells open browsers to reload their data. */
export function publishChange(scope: string) {
  try {
    revalidatePath("/", "layout");
  } catch {}
  live.emit("change", { scope, at: Date.now() });
}
