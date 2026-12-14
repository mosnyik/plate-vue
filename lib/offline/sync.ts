import { ownerDb } from "@/lib/offline/db";
import { supabase } from "@/lib/supabase";

let running = false;

/**
 * Push queued owner changes to Supabase, oldest first.
 * Until Supabase is configured this only logs; entries stay queued so the
 * "N changes waiting" banner stays accurate.
 */
export async function pushOutbox(): Promise<{ pushed: number; pending: number }> {
  if (running || typeof navigator === "undefined" || !navigator.onLine) {
    return { pushed: 0, pending: await ownerDb.outbox.count() };
  }
  running = true;
  let pushed = 0;
  try {
    const entries = await ownerDb.outbox.orderBy("created_at").toArray();
    if (!supabase) {
      if (entries.length) {
        console.info(`[sync] Supabase not configured; ${entries.length} change(s) kept in outbox`, entries);
      }
      return { pushed: 0, pending: entries.length };
    }

    for (const entry of entries) {
      const query =
        entry.op === "delete"
          ? supabase.from(entry.table).delete().eq("id", entry.row_id)
          : supabase.from(entry.table).upsert(entry.payload);
      const { error } = await query;
      if (error) {
        console.warn("[sync] push failed, will retry", entry, error);
        await ownerDb.outbox.update(entry.id!, { attempts: entry.attempts + 1 });
        break; // keep order: stop at the first failure
      }
      await ownerDb.outbox.delete(entry.id!);
      pushed++;
    }
    return { pushed, pending: await ownerDb.outbox.count() };
  } finally {
    running = false;
  }
}

/** Push on start and whenever the device comes back online. Returns a cleanup function. */
export function startSync(): () => void {
  const onOnline = () => void pushOutbox();
  void pushOutbox();
  window.addEventListener("online", onOnline);
  return () => window.removeEventListener("online", onOnline);
}
