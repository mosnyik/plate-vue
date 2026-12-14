import { cacheLife } from "next/cache";
import { demoMenus } from "@/data/demo-menu";
import { supabase } from "@/lib/supabase";
import type { Menu, MenuDish } from "@/lib/types";

/**
 * Load a restaurant's menu. Reads Supabase when configured, otherwise the
 * bundled demo data so the app runs without keys.
 */
export async function getMenu(slug: string): Promise<Menu | null> {
  "use cache";
  cacheLife("minutes");

  if (!supabase) {
    return demoMenus.find((m) => m.restaurant.slug === slug) ?? null;
  }

  const { data: restaurant, error } = await supabase
    .from("restaurants")
    .select("id, name, slug, currency")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!restaurant) return null;

  const { data: dishes, error: dishError } = await supabase
    .from("dishes")
    .select("*, assets:dish_assets(*)")
    .eq("restaurant_id", restaurant.id)
    .is("deleted_at", null)
    .order("sort_order");
  if (dishError) throw dishError;

  return { restaurant, dishes: (dishes ?? []) as MenuDish[] };
}

/** Slugs to prerender at build time (at least one is required with Cache Components). */
export function staticMenuSlugs(): { slug: string }[] {
  return demoMenus.map((m) => ({ slug: m.restaurant.slug }));
}
