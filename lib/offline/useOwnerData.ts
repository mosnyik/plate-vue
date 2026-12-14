"use client";

import { liveQuery } from "dexie";
import { useEffect, useState } from "react";
import { ownerDb } from "@/lib/offline/db";
import type { Dish } from "@/lib/types";

function useLive<T>(query: () => Promise<T>, initial: T): T {
  const [value, setValue] = useState<T>(initial);
  useEffect(() => {
    const sub = liveQuery(query).subscribe({ next: setValue });
    return () => sub.unsubscribe();
    // The query functions below are module-level constants.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return value;
}

const dishesQuery = () =>
  ownerDb.dishes
    .orderBy("sort_order")
    .filter((d) => !d.deleted_at)
    .toArray();

/** Live list of the owner's dishes (null while loading). */
export function useDishes(): Dish[] | null {
  return useLive<Dish[] | null>(dishesQuery, null);
}

const assetsQuery = async () => {
  const assets = await ownerDb.dish_assets.toArray();
  const glb = new Set<string>();
  const photo = new Map<string, string>();
  for (const a of assets) {
    if (a.kind === "glb") glb.add(a.dish_id);
    if (a.kind === "photo") photo.set(a.dish_id, a.url);
  }
  return { glb, photo };
};

/** Which dishes have a 3D model, and each dish's photo URL. */
export function useDishAssets() {
  return useLive(assetsQuery, { glb: new Set<string>(), photo: new Map<string, string>() });
}

const outboxQuery = async () => {
  const entries = await ownerDb.outbox.toArray();
  return { count: entries.length, rowIds: new Set(entries.map((e) => e.row_id)) };
};

/** Pending outbox: how many changes are waiting, and for which rows. */
export function useOutbox() {
  return useLive(outboxQuery, { count: 0, rowIds: new Set<string>() });
}
