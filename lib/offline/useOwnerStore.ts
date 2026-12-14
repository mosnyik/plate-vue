"use client";

import { useEffect } from "react";
import { demoMenu } from "@/data/demo-menu";
import { ownerDb, requestPersistentStorage } from "@/lib/offline/db";
import { startSync } from "@/lib/offline/sync";

/** Seed the local store from the demo menu the first time the owner app opens. */
export async function seedIfEmpty() {
  if ((await ownerDb.dishes.count()) > 0) return;
  await ownerDb.transaction("rw", ownerDb.dishes, ownerDb.dish_assets, async () => {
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
