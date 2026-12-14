"use client";

import { liveQuery } from "dexie";
import { useEffect, useState } from "react";
import { OfflineBanner } from "@/components/OfflineBanner";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, requestPersistentStorage, saveDish } from "@/lib/offline/db";
import { startSync } from "@/lib/offline/sync";
import { formatPrice, type Dish } from "@/lib/types";

/** Seed the local store from the demo menu the first time the owner app opens. */
async function seedIfEmpty() {
  if ((await ownerDb.dishes.count()) > 0) return;
  await ownerDb.transaction("rw", ownerDb.dishes, ownerDb.dish_assets, async () => {
    for (const { assets, ...dish } of demoMenu.dishes) {
      await ownerDb.dishes.put(dish);
      await ownerDb.dish_assets.bulkPut(assets);
    }
  });
}

export function AdminApp() {
  const [dishes, setDishes] = useState<Dish[] | null>(null);
  const [editing, setEditing] = useState<Dish | null>(null);

  useEffect(() => {
    void requestPersistentStorage();
    void seedIfEmpty();
    const stopSync = startSync();
    const sub = liveQuery(() =>
      ownerDb.dishes
        .orderBy("sort_order")
        .filter((d) => !d.deleted_at)
        .toArray(),
    ).subscribe({ next: setDishes });
    return () => {
      stopSync();
      sub.unsubscribe();
    };
  }, []);

  const newDish = (): Dish => ({
    id: crypto.randomUUID(),
    restaurant_id: demoMenu.restaurant.id,
    name: "",
    description: "",
    price_kobo: 0,
    category: "Mains",
    sold_out: false,
    sort_order: (dishes?.length ?? 0) + 1,
    updated_at: new Date().toISOString(),
    deleted_at: null,
  });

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
                <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(d)}>
                  <div className="truncate font-semibold">{d.name || "Untitled dish"}</div>
                  <div className="text-sm text-neutral-500">
                    {formatPrice(d.price_kobo)} · {d.category}
                  </div>
                </button>
                <button
                  onClick={() => toggleSoldOut(d)}
                  className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${
                    d.sold_out
                      ? "bg-red-100 text-red-700"
                      : "bg-green-100 text-green-800"
                  }`}
                  aria-pressed={d.sold_out}
                >
                  {d.sold_out ? "Sold out" : "Available"}
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          onClick={() => setEditing(newDish())}
          className="fixed bottom-6 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full bg-foreground py-3 font-semibold text-background shadow-lg"
        >
          + Add dish
        </button>
      </main>

      {editing && (
        <DishForm
          dish={editing}
          onClose={() => setEditing(null)}
          onSave={async (d) => {
            await saveDish(d);
            setEditing(null);
          }}
        />
      )}
    </>
  );
}

function DishForm({
  dish,
  onClose,
  onSave,
}: {
  dish: Dish;
  onClose: () => void;
  onSave: (d: Dish) => Promise<void>;
}) {
  const [name, setName] = useState(dish.name);
  const [price, setPrice] = useState(dish.price_kobo ? String(dish.price_kobo / 100) : "");
  const [soldOut, setSoldOut] = useState(dish.sold_out);
  const [saving, setSaving] = useState(false);

  const nairaValue = Number(price);
  const valid = name.trim().length > 0 && Number.isFinite(nairaValue) && nairaValue >= 0;

  return (
    <div className="fixed inset-0 z-30 flex items-end bg-black/40" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid) return;
          setSaving(true);
          await onSave({
            ...dish,
            name: name.trim(),
            price_kobo: Math.round(nairaValue * 100),
            sold_out: soldOut,
          });
        }}
        className="mx-auto w-full max-w-md space-y-4 rounded-t-3xl bg-background p-5 pb-8"
      >
        <h2 className="text-lg font-bold">{dish.name ? "Edit dish" : "New dish"}</h2>
        <label className="block">
          <span className="text-sm font-medium">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 dark:border-neutral-700"
          />
        </label>
        <label className="block">
          <span className="text-sm font-medium">Price (₦)</span>
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            inputMode="decimal"
            placeholder="6500"
            className="mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 dark:border-neutral-700"
          />
        </label>
        <label className="flex items-center justify-between rounded-xl border border-neutral-300 px-3 py-3 dark:border-neutral-700">
          <span className="text-sm font-medium">Sold out</span>
          <input
            type="checkbox"
            checked={soldOut}
            onChange={(e) => setSoldOut(e.target.checked)}
            className="h-5 w-5"
          />
        </label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-neutral-300 py-3 font-semibold dark:border-neutral-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!valid || saving}
            className="flex-1 rounded-full bg-foreground py-3 font-semibold text-background disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
