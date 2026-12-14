"use client";

import { Cloud, WifiOff } from "@/components/icons";
import { useOutbox } from "@/lib/offline/useOwnerData";
import { isSupabaseConfigured } from "@/lib/supabase";
import { useOnline } from "@/lib/useOnline";

const changes = (n: number) => `${n} change${n === 1 ? "" : "s"}`;

/** Warning-tint banner driven by connectivity and the outbox size. Hidden when all is saved. */
export function OfflineBanner() {
  const online = useOnline();
  const { count } = useOutbox();

  if (online && count === 0) return null;

  const text = !online
    ? count > 0
      ? `You're offline. ${changes(count)} will upload when you're back online.`
      : "You're offline. You can keep editing; changes upload when you're back."
    : isSupabaseConfigured
      ? `Uploading ${changes(count)}…`
      : `${changes(count)} saved on this phone. They'll upload once sync is set up.`;

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-[16px] bg-warn-bg px-4 py-3 text-body text-warn"
    >
      {online ? <Cloud size={20} className="mt-0.5 shrink-0" /> : <WifiOff size={20} className="mt-0.5 shrink-0" />}
      <p>{text}</p>
    </div>
  );
}

/** Compact sync status pill for the Today screen. */
export function SyncPill() {
  const online = useOnline();
  const { count } = useOutbox();

  if (online && count === 0) {
    return (
      <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ok-bg px-3 text-small font-medium text-ok">
        <Cloud size={16} />
        All changes saved
      </span>
    );
  }
  return (
    <span
      role="status"
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-warn-bg px-3 text-small font-medium text-warn"
    >
      {online ? <Cloud size={16} /> : <WifiOff size={16} />}
      {online
        ? `${changes(count)} waiting to upload`
        : count > 0
          ? `Offline · ${changes(count)} waiting`
          : "Offline · all saved on this phone"}
    </span>
  );
}
