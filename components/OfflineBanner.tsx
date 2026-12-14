"use client";

import { liveQuery } from "dexie";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ownerDb } from "@/lib/offline/db";
import { isSupabaseConfigured } from "@/lib/supabase";

function subscribeOnline(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

/** "Offline · N changes waiting" — reflects connectivity and the outbox size. */
export function OfflineBanner() {
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const [pending, setPending] = useState(0);

  useEffect(() => {
    const sub = liveQuery(() => ownerDb.outbox.count()).subscribe({ next: setPending });
    return () => sub.unsubscribe();
  }, []);

  if (online && pending === 0) return null;

  const waiting = `${pending} change${pending === 1 ? "" : "s"} waiting`;
  const text = !online
    ? `Offline · ${waiting}`
    : isSupabaseConfigured
      ? `Syncing · ${waiting}`
      : `Saved on this phone · ${waiting} (sync not set up yet)`;

  return (
    <div
      role="status"
      className={`sticky top-0 z-20 px-4 py-2 text-center text-sm font-medium ${
        online ? "bg-amber-100 text-amber-900" : "bg-neutral-900 text-white"
      }`}
    >
      {text}
    </div>
  );
}
