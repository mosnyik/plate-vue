"use client";

import { liveQuery } from "dexie";
import { useEffect, useState } from "react";
import { OfflineBanner } from "@/components/OfflineBanner";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, saveDish } from "@/lib/offline/db";
import { useOwnerStore } from "@/lib/offline/useOwnerStore";
import { formatPrice, type Dish } from "@/lib/types";

/** Owner dish list. Tapping a dish opens its own edit page at /admin/dish?id=… */
export function AdminApp() {
  useOwnerStore();
  const [dishes, setDishes] = useState<Dish[] | null>(null);

  useEffect(() => {
    const sub = liveQuery(() =>
      ownerDb.dishes
        .orderBy("sort_order")
        .filter((d) => !d.deleted_at)
        .toArray(),
    ).subscribe({ next: setDishes });
    return () => sub.unsubscribe();
  }, []);

  const toggleSoldOut = (d: Dish) => saveDish({ ...d, sold_out: !d.sold_out });

  return (
    <>
      <OfflineBanner />
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-24">
        <header className="flex items-center justify-between py-4">
          <div>
            <h1 className="text-2xl font-bold">{demoMenu.restaurant.name}</h1>
            <p className="text-sm text-neutral-500">Menu manager · works offline</p>
          </div>
          <a
            href={`/r/${demoMenu.restaurant.slug}`}
            className="rounded-full border border-neutral-300 px-3 py-1 text-sm dark:border-neutral-700"
          >
            View menu
          </a>
        </header>

        {dishes === null ? (
          <p className="text-neutral-500">Loading…</p>
        ) : (
          <ul className="space-y-3">
            {dishes.map((d) => (
              <li
                key={d.id}
                className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3 dark:border-neutral-800"
              >
                <a href={`/admin/dish?id=${d.id}`} className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{d.name || "Untitled dish"}</div>
                  <div className="text-sm text-neutral-500">
                    {formatPrice(d.price_kobo)} · {d.category} · Edit →
                  </div>
                </a>
                <button
                  onClick={() => toggleSoldOut(d)}
                  className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${
                    d.sold_out ? "bg-red-100 text-red-700" : "bg-green-100 text-green-800"
                  }`}
                  aria-pressed={d.sold_out}
                >
                  {d.sold_out ? "Sold out" : "Available"}
                </button>
              </li>
            ))}
          </ul>
        )}

        <a
          href="/admin/dish"
          className="fixed bottom-6 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full bg-foreground py-3 text-center font-semibold text-background shadow-lg"
        >
          + Add dish
        </a>
      </main>
    </>
  );
}
