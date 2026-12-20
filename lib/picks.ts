"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Dish } from "@/lib/types";

/**
 * "My picks": the dishes a diner wants to show the waiter. Kept in localStorage per
 * restaurant, so it works offline and nothing leaves the phone.
 */
export interface Picks {
  items: Record<string, number>; // pickKey -> quantity
  note: string;
}

const EMPTY: Picks = { items: {}, note: "" };
const EVENT = "platevue:picks";
const keyFor = (slug: string) => `platevue:picks:${slug}`;

// Cache parsed values by raw string so useSyncExternalStore gets a stable snapshot.
const cache = new Map<string, { raw: string | null; value: Picks }>();

function read(slug: string): Picks {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(keyFor(slug));
  } catch {
    // storage blocked (private mode): picks just won't persist
  }
  const hit = cache.get(slug);
  if (hit && hit.raw === raw) return hit.value;
  let value = EMPTY;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<Picks>;
      value = { items: parsed.items ?? {}, note: parsed.note ?? "" };
    } catch {
      value = EMPTY;
    }
  }
  cache.set(slug, { raw, value });
  return value;
}

function write(slug: string, next: Picks) {
  try {
    localStorage.setItem(keyFor(slug), JSON.stringify(next));
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function usePicks(slug: string) {
  const picks = useSyncExternalStore(
    subscribe,
    () => read(slug),
    () => EMPTY,
  );

  const setQty = useCallback(
    (dishId: string, qty: number) => {
      const cur = read(slug);
      const items = { ...cur.items };
      if (qty <= 0) delete items[dishId];
      else items[dishId] = Math.min(qty, 99);
      write(slug, { ...cur, items });
    },
    [slug],
  );

  const add = useCallback(
    (dishId: string, qty = 1) => setQty(dishId, (read(slug).items[dishId] ?? 0) + qty),
    [slug, setQty],
  );

  const setNote = useCallback(
    (note: string) => write(slug, { ...read(slug), note }),
    [slug],
  );

  const clear = useCallback(() => write(slug, EMPTY), [slug]);

  const count = Object.values(picks.items).reduce((a, b) => a + b, 0);
  return { picks, count, setQty, add, setNote, clear };
}

/** What the picks code needs to know about a dish. */
export type PickableDish = Pick<Dish, "id" | "price_kobo" | "variants">;

/** Key for one pick: the dish id, plus the option for dishes with variants. */
export const pickKey = (dishId: string, variant?: string) =>
  variant ? `${dishId}::${variant}` : dishId;

/** Picks that are still on the menu, in menu order, one line per dish option. */
export function pickLines<D extends PickableDish>(items: Record<string, number>, dishes: D[]) {
  return dishes.flatMap((dish) => {
    const options = dish.variants?.length
      ? dish.variants.map((v) => ({ variant: v.label, price: v.price_kobo, photo: v.photo }))
      : [{ variant: undefined, price: dish.price_kobo, photo: undefined }];
    return options
      .map((o) => ({ ...o, dish, key: pickKey(dish.id, o.variant) }))
      .map((o) => ({ ...o, qty: items[o.key] ?? 0 }))
      .filter((o) => o.qty > 0);
  });
}

/** Sum of price × qty for dishes that are still on the menu. */
export function picksTotal(items: Record<string, number>, dishes: PickableDish[]): number {
  return pickLines(items, dishes).reduce((sum, l) => sum + l.qty * l.price, 0);
}
