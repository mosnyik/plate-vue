import charges from "@/data/charges.json";
import cilantroItems from "@/data/cilantro-maitama.json";
import drinkCategories from "@/data/drink-categories.json";
import tkmallItems from "@/data/tkmall-lounge.json";
import type { Menu, Restaurant } from "@/lib/types";

// Menus from https://cilantrorestaurants.com/menu/abuja/maitama/ (20 Dec 2026) and the
// "Talk Restaurant & Grill" à la carte menu on Canva (23 Dec 2026), used for TK Mall.
// Photo sources and licences: data/photo-credits.json.
// After editing the JSON, run `pnpm seed:sql` to regenerate supabase/seed.sql.

// Fixed IDs so the demo data matches supabase/seed.sql.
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

function menuOf(restaurant: Restaurant, items: SeedItem[]): Menu {
  return {
    restaurant,
    dishes: items.map(({ photo, glb, variants, ...item }, i) => ({
      ...item,
      variants: variants ?? null,
      restaurant_id: restaurant.id,
      sold_out: false,
      sort_order: i + 1,
      updated_at: UPDATED,
      deleted_at: null,
      assets: [
        { id: `${item.id}-photo`, dish_id: item.id, kind: "photo", url: photo },
        ...(glb ? [{ id: `${item.id}-glb`, dish_id: item.id, kind: "glb" as const, url: glb }] : []),
      ],
    })),
  };
}

// Prices are in kobo: 950000 kobo = ₦9,500.
/** The restaurant the owner app opens. "/" lists every menu. */
export const demoMenu = menuOf(
  {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Cilantro",
    slug: "cilantro",
    currency: "NGN",
    area: "Maitama, Abuja",
    drink_categories: drinkCategories.cilantro,
    charges: charges.cilantro,
  },
  cilantroItems,
);

const tkmallMenu = menuOf(
  {
    id: "00000000-0000-4000-8000-000000000002",
    name: "TK Mall Lounge",
    slug: "tkmall-lounge",
    currency: "NGN",
    area: "Kubwa, Abuja",
    drink_categories: drinkCategories["tkmall-lounge"],
    charges: charges["tkmall-lounge"],
  },
  tkmallItems,
);

export const demoMenus: Menu[] = [demoMenu, tkmallMenu];
