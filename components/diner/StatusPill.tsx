"use client";

import { WifiOff } from "@/components/icons";
import { useOnline } from "@/lib/useOnline";

/** Reassures diners when they lose signal; renders nothing while online. */
export function StatusPill() {
  const online = useOnline();
  if (online) return null;
  return (
    <span
      role="status"
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-offline-bg px-3 text-small font-medium text-offline"
    >
      <WifiOff size={14} />
      Offline, all good
    </span>
  );
}
