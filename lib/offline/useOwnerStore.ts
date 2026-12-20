"use client";

import { useEffect } from "react";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, requestPersistentStorage } from "@/lib/offline/db";
import { startSync } from "@/lib/offline/sync";

/** The three placeholder dishes the first demo menu shipped with. */
const OLD_DEMO_IDS = ["101", "102", "103"].map((n) => `00000000-0000-4000-8000-000000000${n}`);

/**
 * Seed the local store from the demo menu the first time the owner app opens. Phones that
 * still hold the old three-dish demo get the new menu; dishes the owner edited or added stay.
 */
export async function seedIfEmpty() {
  const { dishes, dish_assets, outbox } = ownerDb;
  await ownerDb.transaction("rw", dishes, dish_assets, outbox, async () => {
    if (await dishes.get(demoMenu.dishes[0].id)) return;
    const count = await dishes.count();
    const old = (await dishes.bulkGet(OLD_DEMO_IDS)).filter((d) => d !== undefined);
    // Someone else's dishes (no demo data at all): leave them alone.
    if (count > 0 && old.length === 0) return;
    for (const { id } of old) {
      if ((await outbox.where("row_id").equals(id).count()) > 0) continue;
      await dishes.delete(id);
      await dish_assets.where("dish_id").equals(id).delete();
    }
    for (const { assets, ...dish } of demoMenu.dishes) {
      await ownerDb.dishes.put(dish);
      await ownerDb.dish_assets.bulkPut(assets);
    }
  });
}

/** Owner pages call this once: persistent storage, first-run seed, outbox sync. */
export function useOwnerStore() {
  useEffect(() => {
    void requestPersistentStorage();
    void seedIfEmpty();
    return startSync();
  }, []);
}
