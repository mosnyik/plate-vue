"use client";

import { OfflineBanner } from "@/components/OfflineBanner";
import { Plus } from "@/components/icons";
import { OwnerShell } from "@/components/owner/BottomNav";
import { saveDish } from "@/lib/offline/db";
import { useDishAssets, useDishes, useOutbox } from "@/lib/offline/useOwnerData";
import { useOwnerStore } from "@/lib/offline/useOwnerStore";
import { formatPrice, type Dish } from "@/lib/types";

/** Owner dish list. Tapping a dish opens its own edit page at /admin/dish?id=… */
export function AdminApp() {
  useOwnerStore();
  const dishes = useDishes();
  const { glb } = useDishAssets();
  const outbox = useOutbox();

  const toggleSoldOut = (d: Dish) => saveDish({ ...d, sold_out: !d.sold_out });

  return (
    <OwnerShell active="dishes">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-h1 font-extrabold">Dishes</h1>
        <a
          href="/admin/dish"
          className="inline-flex h-11 items-center gap-1.5 rounded-[14px] bg-jollof px-4 font-semibold text-white"
        >
          <Plus size={18} />
          Add dish
        </a>
      </header>

      <div className="mt-4">
        <OfflineBanner />
      </div>

      {dishes === null ? (
        <p className="mt-6 text-muted">Loading your dishes…</p>
      ) : dishes.length === 0 ? (
        <p className="mt-6 text-muted">No dishes yet. Add your first one.</p>
      ) : (
        <ul className="mt-4 overflow-hidden rounded-[20px] border border-line bg-white">
          {dishes.map((d) => {
            const waiting = outbox.rowIds.has(d.id);
            const status = waiting
              ? { text: "Waiting to upload", cls: "text-warn" }
              : glb.has(d.id)
                ? { text: "3D ready", cls: "text-basil" }
                : { text: "Photo only", cls: "text-muted" };
            return (
              <li key={d.id} className="flex items-center gap-3 border-b border-line p-3 last:border-b-0">
                <a href={`/admin/dish?id=${d.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span
                    aria-hidden
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-cream font-display text-h4 font-extrabold text-jollof"
                  >
                    {(d.name.trim()[0] ?? "?").toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className={`block truncate font-semibold ${d.sold_out ? "text-muted" : ""}`}>
                      {d.name || "Untitled dish"}
                    </span>
                    <span className="block truncate text-small text-muted">
                      {formatPrice(d.price_kobo)} · {d.category}
                    </span>
                    <span className={`block text-small font-medium ${status.cls}`}>{status.text}</span>
                  </span>
                </a>
                <Switch
                  on={!d.sold_out}
                  label={d.sold_out ? `${d.name} is sold out` : `${d.name} is available`}
                  onToggle={() => toggleSoldOut(d)}
                />
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-small text-muted">Switch off a dish when it sells out today.</p>
    </OwnerShell>
  );
}

function Switch({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className="flex h-11 w-14 shrink-0 items-center justify-center"
    >
      <span
        className={`relative h-7 w-12 rounded-full transition-colors ${on ? "bg-basil" : "bg-dark-muted"}`}
      >
        <span
          className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-[left] ${
            on ? "left-[22px]" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
