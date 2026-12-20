import items from "@/data/cilantro-maitama.json";
import type { Menu, MenuDish } from "@/lib/types";

// Menu from https://cilantrorestaurants.com/menu/abuja/maitama/ (20 Dec 2026).
// Photo sources and licences: data/photo-credits.json.
// After editing the JSON, run `pnpm seed:sql` to regenerate supabase/seed.sql.

// Fixed IDs so the demo data matches supabase/seed.sql.
export const DEMO_RESTAURANT_ID = "00000000-0000-4000-8000-000000000001";
const UPDATED = "2026-12-20T00:00:00.000Z";

interface SeedItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price_kobo: number;
  variants?: { label: string; price_kobo: number; photo?: string }[];
  photo: string;
  /** Placeholder 3D model, on the few dishes that have one. */
  glb?: string;
}

const dishes: MenuDish[] = (items as SeedItem[]).map(({ photo, glb, variants, ...item }, i) => ({
  ...item,
  variants: variants ?? null,
  restaurant_id: DEMO_RESTAURANT_ID,
  sold_out: false,
  sort_order: i + 1,
  updated_at: UPDATED,
  deleted_at: null,
  assets: [
    { id: `${item.id}-photo`, dish_id: item.id, kind: "photo", url: photo },
    ...(glb ? [{ id: `${item.id}-glb`, dish_id: item.id, kind: "glb" as const, url: glb }] : []),
  ],
}));

// Prices are in kobo: 950000 kobo = ₦9,500.
export const demoMenu: Menu = {
  restaurant: {
    id: DEMO_RESTAURANT_ID,
    name: "Cilantro",
    slug: "cilantro",
    currency: "NGN",
  },
  dishes,
};

export const demoMenus: Menu[] = [demoMenu];
