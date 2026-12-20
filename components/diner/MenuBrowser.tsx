"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChargesNote } from "@/components/diner/ChargesNote";
import { PicksBar } from "@/components/diner/PicksBar";
import { StatusPill } from "@/components/diner/StatusPill";
import { ChevronRight, Grid, Search } from "@/components/icons";
import { menuCategories, type MenuCategory, type SectionId } from "@/lib/categories";
import { assetOf, priceLabel, type MenuDish, type Restaurant } from "@/lib/types";
import { setHash, useHash } from "@/lib/useHash";

const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "food", label: "Food" },
  { id: "drinks", label: "Drinks" },
];

/**
 * Diner menu: Food / Drinks, then sub-category tiles, then that sub-category's dishes.
 * Search looks through everything. Data comes prerendered from the server.
 */
export function MenuBrowser({ restaurant, dishes }: { restaurant: Restaurant; dishes: MenuDish[] }) {
  const [query, setQuery] = useState("");
  const hash = useHash();

  const categories = useMemo(() => menuCategories(restaurant, dishes), [restaurant, dishes]);
  const sections = SECTIONS.filter((s) => categories.some((c) => c.section === s.id));

  // The hash is a sub-category (#soups) or a section (#drinks); anything else opens the first section.
  const opened = categories.find((c) => c.slug === hash);
  const section =
    opened?.section ?? sections.find((s) => s.id === hash)?.id ?? sections[0]?.id ?? "food";
  const siblings = categories.filter((c) => c.section === section);
  // No point showing a single tile: go straight to its dishes.
  const current = opened ?? (siblings.length === 1 ? siblings[0] : undefined);
  const next = current && siblings[siblings.indexOf(current) + 1];

  const q = query.trim().toLowerCase();
  const results = q
    ? dishes.filter((d) =>
        [d.name, d.description, d.category].some((text) => text.toLowerCase().includes(q)),
      )
    : [];

  const open = (to: string, mode: "push" | "replace") => {
    setHash(to, mode);
    window.scrollTo(0, 0);
  };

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
            placeholder={sections.length > 1 ? "Search food and drinks" : "Search the menu"}
            className="h-full flex-1 bg-transparent text-body text-cream outline-none placeholder:text-dark-faint"
          />
        </label>

        {!q && sections.length > 1 && (
          <div
            role="group"
            aria-label="Menu section"
            className="mt-3 flex gap-1 rounded-[14px] bg-surface-2 p-1"
          >
            {sections.map((s) => (
              <button
                key={s.id}
                aria-pressed={s.id === section}
                onClick={() => open(s.id, "replace")}
                className={`h-11 flex-1 rounded-[10px] text-body font-semibold ${
                  s.id === section ? "bg-cream text-charcoal" : "text-dark-muted"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        {!q && current && siblings.length > 1 && (
          <CategoryChips
            categories={siblings}
            current={current}
            onSelect={(c) => open(c.slug, "replace")}
            onBrowse={() => open(section, "push")}
          />
        )}
      </header>

      <ChargesNote charges={restaurant.charges} className="px-4 pb-3 pt-1" />

      {q ? (
        results.length === 0 ? (
          <p className="px-6 pt-10 text-center text-body text-dark-muted">
            Nothing matches that. Try another word.
          </p>
        ) : (
          <DishList dishes={results} restaurant={restaurant} showCategory />
        )
      ) : current ? (
        <>
          <div className="flex items-baseline justify-between gap-3 px-4 pb-3 pt-2">
            <h2 className="text-h4 font-extrabold">{current.name}</h2>
            <span className="shrink-0 text-small text-dark-faint">{countLabel(current)}</span>
          </div>
          <DishList dishes={current.dishes} restaurant={restaurant} />
          {next && (
            <div className="px-4 pt-4">
              <button
                onClick={() => open(next.slug, "replace")}
                className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[16px] border border-surface-4 px-4 py-2 text-left text-body font-semibold active:scale-[0.99]"
              >
                <span>
                  <span className="font-medium text-dark-faint">Next: </span>
                  {next.name}
                </span>
                <ChevronRight size={18} className="shrink-0 text-plantain" />
              </button>
            </div>
          )}
        </>
      ) : (
        <ul className="grid grid-cols-2 gap-3 px-4 pt-2">
          {siblings.map((c) => (
            <li key={c.slug}>
              <CategoryTile category={c} onOpen={() => open(c.slug, "push")} />
            </li>
          ))}
        </ul>
      )}

      <PicksBar
        slug={restaurant.slug}
        currency={restaurant.currency}
        charges={restaurant.charges}
        dishes={dishes}
      />
    </main>
  );
}

const countLabel = ({ dishes }: MenuCategory) =>
  `${dishes.length} ${dishes.length === 1 ? "item" : "items"}`;

function CategoryTile({ category, onOpen }: { category: MenuCategory; onOpen: () => void }) {
  const photo = category.dishes.map((d) => assetOf(d, "photo")).find(Boolean);
  // "Chinese Dining - Rice" reads better as "Rice" with "Chinese Dining" above it.
  const [title, parent] = category.name.split(" - ").reverse();
  return (
    <button
      onClick={onOpen}
      className="flex h-full w-full flex-col overflow-hidden rounded-[20px] bg-surface-1 text-left active:scale-[0.99]"
    >
      <span className="relative block aspect-[16/10] w-full bg-surface-4">
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        )}
      </span>
      <span className="flex flex-1 flex-col px-3 pb-3 pt-2.5">
        {parent && <span className="text-small text-dark-muted">{parent}</span>}
        <span className="text-body font-semibold leading-snug">{title}</span>
        <span className="mt-0.5 text-small text-dark-faint">{countLabel(category)}</span>
      </span>
    </button>
  );
}

/** Hop between sub-categories without going back to the tiles. */
function CategoryChips({
  categories,
  current,
  onSelect,
  onBrowse,
}: {
  categories: MenuCategory[];
  current: MenuCategory;
  onSelect: (c: MenuCategory) => void;
  onBrowse: () => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chip = row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!row.current || !chip) return;
    const rowBox = row.current.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    row.current.scrollLeft +=
      chipBox.left + chipBox.width / 2 - (rowBox.left + rowBox.width / 2);
  }, [current.slug]);

  return (
    <div className="mt-3 flex items-center gap-2">
      <button
        onClick={onBrowse}
        aria-label="All categories"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-2 text-plantain"
      >
        <Grid size={18} />
      </button>
      <div
        ref={row}
        role="group"
        aria-label="Categories"
        className="no-scrollbar -mr-4 flex min-w-0 flex-1 gap-2 overflow-x-auto pr-4"
      >
        {categories.map((c) => {
          const active = c === current;
          return (
            <button
              key={c.slug}
              aria-pressed={active}
              onClick={() => onSelect(c)}
              className={`h-11 shrink-0 rounded-full px-4 text-body font-medium ${
                active ? "bg-cream text-charcoal" : "border border-surface-4 text-dark-muted"
              }`}
            >
              {c.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DishList({
  dishes,
  restaurant,
  showCategory,
}: {
  dishes: MenuDish[];
  restaurant: Restaurant;
  showCategory?: boolean;
}) {
  return (
    <ul className="space-y-3 px-4">
      {dishes.map((d) => (
        <li key={d.id}>
          <DishCard
            dish={d}
            slug={restaurant.slug}
            currency={restaurant.currency}
            showCategory={showCategory}
          />
        </li>
      ))}
    </ul>
  );
}

function DishCard({
  dish,
  slug,
  currency,
  showCategory,
}: {
  dish: MenuDish;
  slug: string;
  currency: string;
  showCategory?: boolean;
}) {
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
        {showCategory && <p className="truncate text-small text-dark-muted">{dish.category}</p>}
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
