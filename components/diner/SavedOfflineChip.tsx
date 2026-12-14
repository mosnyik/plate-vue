"use client";

import { useEffect, useState } from "react";
import { CheckCircle } from "@/components/icons";

/** Shows "Saved for offline" once the menu page is in the service worker's cache. */
export function SavedOfflineChip({ url }: { url: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (typeof caches === "undefined") return;
    let cancelled = false;
    caches
      .match(url, { ignoreSearch: true })
      .then((res) => !cancelled && setSaved(Boolean(res)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (!saved) return null;
  return (
    <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-small font-medium text-cream">
      <CheckCircle size={16} className="text-[#9ED6B8]" />
      Saved for offline
    </span>
  );
}
