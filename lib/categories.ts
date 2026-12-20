import type { MenuDish, Restaurant } from "@/lib/types";

export type SectionId = "food" | "drinks";

/** One sub-category of the menu, e.g. Soups under Food. */
export interface MenuCategory {
  name: string;
  /** URL hash that opens it: /r/<slug>/menu#soups */
  slug: string;
  section: SectionId;
  dishes: MenuDish[];
}

/** "Biryani & Rice" → "biryani-rice" */
export const categorySlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** The menu's categories in menu order, each placed under Food or Drinks. */
export function menuCategories(restaurant: Restaurant, dishes: MenuDish[]): MenuCategory[] {
  const drinks = new Set(restaurant.drink_categories ?? ["Drinks"]);
  const byName = new Map<string, MenuCategory>();
  for (const dish of dishes) {
    const name = dish.category;
    let category = byName.get(name);
    if (!category) {
      category = {
        name,
        slug: categorySlug(name),
        section: drinks.has(name) ? "drinks" : "food",
        dishes: [],
      };
      byName.set(name, category);
    }
    category.dishes.push(dish);
  }
  return [...byName.values()];
}
