import Dexie, { type EntityTable } from "dexie";
import type { Dish, DishAsset } from "@/lib/types";

/** A pending write made while offline (or before Supabase is configured). */
export interface OutboxEntry {
  id?: number;
  table: "dishes" | "dish_assets";
  op: "upsert" | "delete";
  row_id: string;
  payload: Record<string, unknown>;
  created_at: string;
  attempts: number;
}

/** Owner-side local store. The owner app reads and writes here first; sync pushes the outbox. */
export const ownerDb = new Dexie("visual-menu-owner") as Dexie & {
  dishes: EntityTable<Dish, "id">;
  dish_assets: EntityTable<DishAsset, "id">;
  outbox: EntityTable<OutboxEntry, "id">;
};

ownerDb.version(1).stores({
  dishes: "id, restaurant_id, sort_order, updated_at",
  dish_assets: "id, dish_id, kind",
  outbox: "++id, table, row_id, created_at",
});

/** Save a dish locally and queue it for sync, in one transaction. */
export async function saveDish(dish: Dish): Promise<void> {
  const row = { ...dish, updated_at: new Date().toISOString() };
  await ownerDb.transaction("rw", ownerDb.dishes, ownerDb.outbox, async () => {
    await ownerDb.dishes.put(row);
    await ownerDb.outbox.add({
      table: "dishes",
      op: "upsert",
      row_id: row.id,
      payload: row as unknown as Record<string, unknown>,
      created_at: row.updated_at,
      attempts: 0,
    });
  });
}

/** Ask the browser not to evict IndexedDB under storage pressure. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return false;
  if (await navigator.storage.persisted()) return true;
  return navigator.storage.persist();
}
