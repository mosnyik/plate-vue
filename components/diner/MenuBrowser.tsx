"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PicksBar } from "@/components/diner/PicksBar";
import { StatusPill } from "@/components/diner/StatusPill";
import { Search } from "@/components/icons";
import { assetOf, priceLabel, type MenuDish, type Restaurant } from "@/lib/types";

const ALL = "All";

/** Diner menu: search, category chips and dish cards. Data comes prerendered from the server. */
export function MenuBrowser({ restaurant, dishes }: { restaurant: Restaurant; dishes: MenuDish[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(dishes.map((d) => d.category)))],
    [dishes],
  );

  const q = query.trim().toLowerCase();
  const shown = dishes.filter(
    (d) =>
      (category === ALL || d.category === category) &&
      (!q || d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)),
  );

  return (
    <main className="mx-auto w-full max-w-md flex-1 pb-28">
      <header className="sticky top-0 z-10 bg-charcoal/95 px-4 pb-3 pt-5 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <h1 className="truncate text-h3 font-extrabold">{restaurant.name}</h1>
          <StatusPill />
        </div>

        <label className="mt-4 flex h-12 items-center gap-2 rounded-[14px] bg-surface-2 px-4 text-dark-faint focus-within:ring-2 focus-within:ring-plantain">
          <Search size={18} />
          <span className="sr-only">Search the menu</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes"
            className="h-full flex-1 bg-transparent text-body text-cream outline-none placeholder:text-dark-faint"
          />
        </label>

        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4" role="tablist">
          {categories.map((c) => {
            const active = c === category;
            return (
              <button
                key={c}
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(c)}
                className={`h-11 shrink-0 rounded-full px-4 text-body font-medium ${
                  active ? "bg-cream text-charcoal" : "border border-surface-4 text-dark-muted"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </header>

      {shown.length === 0 ? (
        <p className="px-6 pt-10 text-center text-body text-dark-muted">
          Nothing matches that. Try another word.
        </p>
      ) : (
        <ul className="space-y-3 px-4 pt-2">
          {shown.map((d) => (
            <li key={d.id}>
              <DishCard dish={d} slug={restaurant.slug} currency={restaurant.currency} />
            </li>
          ))}
        </ul>
      )}

      <PicksBar slug={restaurant.slug} currency={restaurant.currency} dishes={dishes} />
    </main>
  );
}

function DishCard({ dish, slug, currency }: { dish: MenuDish; slug: string; currency: string }) {
  const photo = assetOf(dish, "photo");
  const has3d = Boolean(assetOf(dish, "glb"));
  return (
    <Link
      href={`/r/${slug}/d/${dish.id}`}
      className={`flex gap-3 rounded-[20px] bg-surface-1 p-3 active:scale-[0.99] ${
        dish.sold_out ? "opacity-50 grayscale" : ""
      }`}
    >
      <div className="relative h-[100px] w-[100px] shrink-0 overflow-hidden rounded-[14px] bg-surface-4">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" width={100} height={100} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        )}
        {has3d && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-plantain px-2 py-0.5 text-[11px] font-bold text-charcoal">
            3D
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <h3 className="truncate font-sans text-lead font-semibold tracking-normal">{dish.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-small text-dark-faint">{dish.description}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-body font-semibold text-plantain">
            {priceLabel(dish, currency)}
          </span>
          {dish.sold_out && <span className="text-small font-medium text-dark-muted">Sold out</span>}
        </div>
      </div>
    </Link>
  );
}
