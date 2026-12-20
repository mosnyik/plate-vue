"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OfflineBanner } from "@/components/OfflineBanner";
import { ArrowLeft, Check, Cube, Image as ImageIcon, Lightbulb } from "@/components/icons";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, saveDish } from "@/lib/offline/db";
import { useDishAssets, useDishes } from "@/lib/offline/useOwnerData";
import { seedIfEmpty, useOwnerStore } from "@/lib/offline/useOwnerStore";
import type { Dish, Heat } from "@/lib/types";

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

  const title = dish && dish !== "missing" ? dish.name || "New dish" : "Edit dish";

  return (
    <>
      <header className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-md items-center gap-2 px-2">
          <a
            href="/admin/dishes"
            aria-label="Back to dishes"
            className="flex h-11 w-11 items-center justify-center rounded-full"
          >
            <ArrowLeft size={22} />
          </a>
          <h1 className="truncate text-h4 font-bold">{title}</h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-32 pt-4">
        <OfflineBanner />
        {dish === null ? (
          <p className="mt-4 text-muted">Loading…</p>
        ) : dish === "missing" ? (
          <p className="mt-4 text-muted">This dish isn&apos;t on this phone.</p>
        ) : (
          <DishForm
            key={dish.id}
            dish={dish}
            onSave={async (d) => {
              await saveDish(d);
              // Full page load on purpose: works offline via the service worker (see note above).
              // eslint-disable-next-line @next/next/no-location-assign-relative-destination
              location.assign("/admin/dishes");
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

const DEFAULT_SECTIONS = ["Starters", "Mains", "Sides", "Drinks", "Desserts"];
const HEATS: { value: Heat; label: string }[] = [
  { value: "mild", label: "Mild" },
  { value: "medium", label: "Medium" },
  { value: "hot", label: "Hot" },
];

const field =
  "mt-1.5 w-full rounded-[14px] border border-input bg-white px-4 py-3 text-body outline-none focus:border-jollof focus:ring-2 focus:ring-jollof/20";

function DishForm({ dish, onSave }: { dish: Dish; onSave: (d: Dish) => Promise<void> }) {
  const [name, setName] = useState(dish.name);
  const [description, setDescription] = useState(dish.description);
  const [category, setCategory] = useState(dish.category);
  const [price, setPrice] = useState(dish.price_kobo ? String(dish.price_kobo / 100) : "");
  const [variantPrices, setVariantPrices] = useState(
    (dish.variants ?? []).map((v) => String(v.price_kobo / 100)),
  );
  const [heat, setHeat] = useState<Heat | null>(dish.heat ?? null);
  const [modelFile, setModelFile] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const dishes = useDishes();
  const { glb, photo } = useDishAssets();
  const sections = Array.from(
    new Set([...DEFAULT_SECTIONS, ...(dishes ?? []).map((d) => d.category), dish.category]),
  );
  const photoUrl = photo.get(dish.id);
  const has3d = glb.has(dish.id);

  const naira = Number(price);
  const isPrice = (v: string) => v.trim() !== "" && Number.isFinite(Number(v)) && Number(v) >= 0;
  const variants = (dish.variants ?? []).map((v, i) => ({
    ...v,
    price_kobo: Math.round(Number(variantPrices[i]) * 100),
  }));
  const hasVariants = variants.length > 0;
  const valid =
    name.trim().length > 0 && (hasVariants ? variantPrices.every(isPrice) : isPrice(price));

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
          price_kobo: hasVariants
            ? Math.min(...variants.map((v) => v.price_kobo))
            : Math.round(naira * 100),
          ...(hasVariants ? { variants } : {}),
          // Only send `heat` once it's used, so sync works before migration 0002 is applied.
          ...(heat || dish.heat ? { heat } : {}),
        });
      }}
      className="mt-4 space-y-5"
    >
      <div className="grid grid-cols-2 gap-3">
        <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-[18px] border-2 border-dashed border-jollof-light bg-white p-3 text-center">
          <input
            type="file"
            accept=".glb,model/gltf-binary"
            className="sr-only"
            onChange={(e) => setModelFile(e.target.files?.[0]?.name ?? null)}
          />
          {has3d && !modelFile ? (
            <>
              <Check size={26} className="text-basil" />
              <span className="text-body font-semibold text-basil">3D model ready</span>
              <span className="text-small text-muted">Tap to replace</span>
            </>
          ) : (
            <>
              <Cube size={26} className="text-jollof-light" />
              <span className="text-body font-semibold text-jollof">Add 3D model</span>
              <span className="text-small text-muted">
                {modelFile ?? ".glb file from your scan"}
              </span>
            </>
          )}
        </label>
        <div className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-[18px] border border-line bg-white">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="Dish photo" className="h-full w-full object-cover" />
          ) : (
            <>
              <ImageIcon size={26} className="text-muted" />
              <span className="mt-2 text-small text-muted">No photo yet</span>
            </>
          )}
        </div>
      </div>
      {modelFile && (
        <p className="rounded-[14px] bg-warn-bg px-4 py-3 text-small text-warn">
          Got {modelFile}. Uploading models from your phone is coming soon, so keep the file for
          now. Your other changes still save.
        </p>
      )}

      <div className="flex gap-3 rounded-[18px] border border-line bg-white p-4">
        <Lightbulb size={20} className="mt-0.5 shrink-0 text-plantain" />
        <p className="text-small text-muted">
          <span className="font-semibold text-charcoal">Tip: </span>
          Put the plate on a turntable under even light and take about 30 photos as it turns.
        </p>
      </div>

      <label className="block">
        <span className="text-body font-medium">Name</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Jollof rice"
          className={field}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        {!hasVariants && (
          <label className="block">
            <span className="text-body font-medium">Price (₦)</span>
            <input
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              placeholder="6500"
              className={field}
            />
          </label>
        )}
        <label className="block">
          <span className="text-body font-medium">Section</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      {hasVariants && (
        <fieldset>
          <legend className="text-body font-medium">Prices (₦)</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-3">
            {variants.map((v, i) => (
              <label key={v.label} className="block">
                <span className="text-small text-muted">{v.label}</span>
                <input
                  value={variantPrices[i]}
                  onChange={(e) =>
                    setVariantPrices((all) => all.map((p, j) => (j === i ? e.target.value : p)))
                  }
                  inputMode="decimal"
                  className={field}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label className="block">
        <span className="text-body font-medium">What&apos;s on the plate</span>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Smoky party jollof, fried plantain and grilled chicken."
          className={field}
        />
      </label>
      <fieldset>
        <legend className="text-body font-medium">Heat</legend>
        <div className="mt-1.5 flex h-12 rounded-[14px] border border-input bg-white p-1">
          {HEATS.map((h) => {
            const on = heat === h.value;
            return (
              <button
                key={h.value}
                type="button"
                aria-pressed={on}
                onClick={() => setHeat(on ? null : h.value)}
                className={`flex-1 rounded-[10px] text-body font-semibold ${
                  on ? "bg-charcoal text-cream" : "text-muted"
                }`}
              >
                {h.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-cream/95 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto max-w-md px-4">
          <button
            type="submit"
            disabled={!valid || saving}
            className="h-14 w-full rounded-[16px] bg-jollof text-lead font-semibold text-white disabled:opacity-40"
          >
            {saving ? "Saving…" : "Save dish"}
          </button>
        </div>
      </div>
    </form>
  );
}
