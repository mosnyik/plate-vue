"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OfflineBanner } from "@/components/OfflineBanner";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, saveDish } from "@/lib/offline/db";
import { seedIfEmpty, useOwnerStore } from "@/lib/offline/useOwnerStore";
import type { Dish } from "@/lib/types";

/**
 * Edit page for one dish: /admin/dish?id=<uuid>, or /admin/dish for a new one.
 * The id is a query param (not a path segment) so a single precached page works
 * offline for every dish, including ones created offline.
 *
 * Owner pages link with plain <a> (full page loads) rather than next/link: offline,
 * the service worker answers page loads from its cache, while next/link's
 * client-side fetches would fail and fall back to a slower retry.
 */
export function DishEditor() {
  useOwnerStore();
  const id = useSearchParams().get("id");
  const [dish, setDish] = useState<Dish | null | "missing">(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await seedIfEmpty();
      if (!id) {
        const count = await ownerDb.dishes.count();
        if (!cancelled) setDish(newDish(count + 1));
        return;
      }
      const found = await ownerDb.dishes.get(id);
      if (!cancelled) setDish(found ?? "missing");
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <>
      <OfflineBanner />
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10">
        <nav className="py-4">
          <a href="/admin" className="text-sm font-medium">
            ← All dishes
          </a>
        </nav>
        {dish === null ? (
          <p className="text-neutral-500">Loading…</p>
        ) : dish === "missing" ? (
          <p className="text-neutral-500">This dish isn&apos;t on this phone.</p>
        ) : (
          <DishForm
            key={dish.id}
            dish={dish}
            isNew={!id}
            onSave={async (d) => {
              await saveDish(d);
              // Full page load on purpose: works offline via the service worker (see note above).
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              location.assign("/admin");
            }}
          />
        )}
      </main>
    </>
  );
}

function newDish(sortOrder: number): Dish {
  return {
    id: crypto.randomUUID(),
    restaurant_id: demoMenu.restaurant.id,
    name: "",
    description: "",
    price_kobo: 0,
    category: "Mains",
    sold_out: false,
    sort_order: sortOrder,
    updated_at: new Date().toISOString(),
    deleted_at: null,
  };
}

const field =
  "mt-1 w-full rounded-xl border border-neutral-300 bg-transparent px-3 py-3 dark:border-neutral-700";

function DishForm({
  dish,
  isNew,
  onSave,
}: {
  dish: Dish;
  isNew: boolean;
  onSave: (d: Dish) => Promise<void>;
}) {
  const [name, setName] = useState(dish.name);
  const [description, setDescription] = useState(dish.description);
  const [category, setCategory] = useState(dish.category);
  const [price, setPrice] = useState(dish.price_kobo ? String(dish.price_kobo / 100) : "");
  const [soldOut, setSoldOut] = useState(dish.sold_out);
  const [saving, setSaving] = useState(false);

  const naira = Number(price);
  const valid = name.trim().length > 0 && price !== "" && Number.isFinite(naira) && naira >= 0;

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!valid) return;
        setSaving(true);
        await onSave({
          ...dish,
          name: name.trim(),
          description: description.trim(),
          category: category.trim() || "Mains",
          price_kobo: Math.round(naira * 100),
          sold_out: soldOut,
        });
      }}
      className="space-y-4"
    >
      <h1 className="text-2xl font-bold">{isNew ? "New dish" : "Edit dish"}</h1>
      <label className="block">
        <span className="text-sm font-medium">Name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} required className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Price (₦)</span>
        <input
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          inputMode="decimal"
          placeholder="6500"
          className={field}
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Category</span>
        <input value={category} onChange={(e) => setCategory(e.target.value)} className={field} />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Description</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={field}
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
      <button
        type="submit"
        disabled={!valid || saving}
        className="w-full rounded-full bg-foreground py-3 font-semibold text-background disabled:opacity-40"
      >
        {saving ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
