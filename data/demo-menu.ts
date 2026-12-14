import type { Menu, MenuDish } from "@/lib/types";

// Fixed IDs so the demo data matches supabase/seed.sql.
export const DEMO_RESTAURANT_ID = "00000000-0000-4000-8000-000000000001";
const UPDATED = "2026-12-14T00:00:00.000Z";

function dish(
  id: string,
  slug: string,
  name: string,
  description: string,
  price_kobo: number,
  category: string,
  sort_order: number,
): MenuDish {
  return {
    id,
    restaurant_id: DEMO_RESTAURANT_ID,
    name,
    description,
    price_kobo,
    category,
    sold_out: false,
    sort_order,
    updated_at: UPDATED,
    deleted_at: null,
    assets: [
      { id: `${id}-photo`, dish_id: id, kind: "photo", url: `/images/${slug}.svg` },
      { id: `${id}-poster`, dish_id: id, kind: "poster", url: `/images/${slug}.svg` },
      { id: `${id}-glb`, dish_id: id, kind: "glb", url: `/models/${slug}.glb` },
    ],
  };
}

// Placeholder prices (kobo). 650000 kobo = ₦6,500.
export const demoMenu: Menu = {
  restaurant: {
    id: DEMO_RESTAURANT_ID,
    name: "Demo Grill",
    slug: "demo-grill",
    currency: "NGN",
  },
  dishes: [
    dish(
      "00000000-0000-4000-8000-000000000101",
      "burger",
      "Burger",
      "Flame-grilled beef patty, cheddar, lettuce, tomato and house sauce.",
      650000,
      "Mains",
      1,
    ),
    dish(
      "00000000-0000-4000-8000-000000000102",
      "milkshake",
      "Milkshake",
      "Thick vanilla milkshake topped with whipped cream.",
      400000,
      "Drinks",
      2,
    ),
    dish(
      "00000000-0000-4000-8000-000000000103",
      "arabian-tea",
      "Arabian tea",
      "Spiced black tea with cardamom and milk, served hot.",
      250000,
      "Drinks",
      3,
    ),
  ],
};

export const demoMenus: Menu[] = [demoMenu];
