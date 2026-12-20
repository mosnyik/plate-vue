export type AssetKind = "photo" | "glb" | "usdz" | "poster";

export interface DishAsset {
  id: string;
  dish_id: string;
  kind: AssetKind;
  url: string;
  bytes?: number | null;
  updated_at?: string;
}

/** A size or protein option with its own price, e.g. Veg / Chicken / Prawns. */
export interface DishVariant {
  label: string;
  price_kobo: number;
  /** This option's own photo. Falls back to the dish photo. */
  photo?: string | null;
  /** This option's own 3D model. Falls back to the dish's model. */
  glb?: string | null;
}

export interface Dish {
  id: string;
  restaurant_id: string;
  name: string;
  description: string;
  /**
   * Price in kobo (1 NGN = 100 kobo). Integer to avoid float rounding.
   * For a dish with variants this is the lowest variant price.
   */
  price_kobo: number;
  category: string;
  sold_out: boolean;
  sort_order: number;
  updated_at: string;
  deleted_at?: string | null;
  /** Optional details shown to diners when present. */
  heat?: Heat | null;
  serves?: number | null;
  prep_minutes?: number | null;
  /** Real-world width of the plate/serving, shown on the 3D stage. */
  width_cm?: number | null;
  variants?: DishVariant[] | null;
}

export type Heat = "mild" | "medium" | "hot";

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  currency: string;
  /** Optional landing-page details; shown on the welcome screen when present. */
  area?: string | null;
  hours?: string | null;
  cover_url?: string | null;
  /** Dish categories listed under Drinks on the menu; the rest are Food. Defaults to "Drinks". */
  drink_categories?: string[] | null;
  /** Added on top of the menu prices at the bill. */
  charges?: Charge[] | null;
}

/** A tax or charge as a percentage of the menu prices. */
export interface Charge {
  name: string;
  percent: number;
}

export interface MenuDish extends Dish {
  assets: DishAsset[];
}

export interface Menu {
  restaurant: Restaurant;
  dishes: MenuDish[];
}

export type ViewEventType = "menu_open" | "dish_open" | "model_view" | "ar_launch";

export interface ViewEvent {
  restaurant_id: string;
  dish_id?: string | null;
  type: ViewEventType;
  duration_ms?: number | null;
  session_id: string;
  source: string;
  created_at: string;
}

export function assetOf(dish: MenuDish, kind: AssetKind): string | undefined {
  return dish.assets.find((a) => a.kind === kind)?.url;
}

/** "₦16,000", or "From ₦9,500" when the options have different prices. */
export function priceLabel(
  dish: Pick<Dish, "price_kobo" | "variants">,
  currency = "NGN",
): string {
  const price = formatPrice(dish.price_kobo, currency);
  return dish.variants?.some((v) => v.price_kobo !== dish.price_kobo) ? `From ${price}` : price;
}

export function formatPrice(kobo: number, currency = "NGN"): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(kobo / 100);
}
