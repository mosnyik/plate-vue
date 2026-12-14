import Dexie, { type EntityTable } from "dexie";
import type { ViewEvent, ViewEventType } from "@/lib/types";

/** Diner-side analytics queue. Events are written locally first and sent in batches. */
const eventsDb = new Dexie("visual-menu-events") as Dexie & {
  events: EntityTable<ViewEvent & { id?: number }, "id">;
};
eventsDb.version(1).stores({ events: "++id, created_at" });

const BATCH_SIZE = 50;

function sessionId(): string {
  const key = "vm_session";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

function source(): string {
  const params = new URLSearchParams(location.search);
  return params.get("src") ?? (document.referrer ? "link" : "direct");
}

export async function trackEvent(
  restaurantId: string,
  type: ViewEventType,
  opts: { dishId?: string; durationMs?: number } = {},
): Promise<void> {
  try {
    await eventsDb.events.add({
      restaurant_id: restaurantId,
      dish_id: opts.dishId ?? null,
      type,
      duration_ms: opts.durationMs ?? null,
      session_id: sessionId(),
      source: source(),
      created_at: new Date().toISOString(),
    });
    void flushEvents();
  } catch (err) {
    console.warn("[events] could not queue event", err);
  }
}

let flushing = false;

/** POST queued events to /api/events in batches; anything unsent stays queued. */
export async function flushEvents(): Promise<void> {
  if (flushing || !navigator.onLine) return;
  flushing = true;
  try {
    for (;;) {
      const batch = await eventsDb.events.orderBy("id").limit(BATCH_SIZE).toArray();
      if (!batch.length) return;
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ events: batch.map((e) => ({ ...e, id: undefined })) }),
        keepalive: true,
      });
      if (!res.ok) return;
      await eventsDb.events.bulkDelete(batch.map((e) => e.id!));
    }
  } catch {
    // offline or server down: retry later
  } finally {
    flushing = false;
  }
}

/** Flush on load, when back online, and when the page is hidden. */
export function startEventFlushing(): () => void {
  const onOnline = () => void flushEvents();
  const onHide = () => {
    if (document.visibilityState === "hidden") void flushEvents();
  };
  void flushEvents();
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", onHide);
  return () => {
    window.removeEventListener("online", onOnline);
    document.removeEventListener("visibilitychange", onHide);
  };
}
