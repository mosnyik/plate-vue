"use client";

import { useEffect, useState } from "react";
import { ChevronRight } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { SyncPill } from "@/components/OfflineBanner";
import { OwnerShell } from "@/components/owner/BottomNav";
import { demoMenu } from "@/data/demo-menu";
import { useOwnerStore } from "@/lib/offline/useOwnerStore";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Basic owner settings: restaurant, sync and storage status. */
export function SettingsScreen() {
  useOwnerStore();
  const { name, slug } = demoMenu.restaurant;
  const [persisted, setPersisted] = useState<boolean | null>(null);

  useEffect(() => {
    navigator.storage?.persisted?.().then(setPersisted, () => setPersisted(null));
  }, []);

  return (
    <OwnerShell active="settings">
      <h1 className="text-h1 font-extrabold">Settings</h1>

      <ul className="mt-6 overflow-hidden rounded-[20px] border border-line bg-white">
        <Row label="Restaurant" value={name} />
        <Row label="Menu sync" value={<SyncPill />} />
        <Row
          label="Online sync"
          value={isSupabaseConfigured ? "Connected" : "Not set up yet: changes stay on this phone"}
        />
        <Row
          label="Kept on this phone"
          value={
            persisted === null ? "Checking…" : persisted ? "Yes, safe from clean-ups" : "Yes"
          }
        />
        <li>
          <a
            href={`/r/${slug}`}
            className="flex min-h-14 items-center justify-between px-4 py-3 font-semibold text-jollof"
          >
            See your menu as diners do
            <ChevronRight size={20} />
          </a>
        </li>
      </ul>

      <div className="mt-10 flex justify-center text-charcoal">
        <Logo size={28} />
      </div>
      <p className="mt-2 text-center text-small text-muted">
        No network? Your menu still works.
      </p>
      <p className="mt-1 text-center text-small text-muted">Developed by ZorexTech</p>
    </OwnerShell>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <li className="flex min-h-14 items-center justify-between gap-4 border-b border-line px-4 py-3">
      <span className="text-body font-medium">{label}</span>
      <span className="text-right text-small text-muted">{value}</span>
    </li>
  );
}
