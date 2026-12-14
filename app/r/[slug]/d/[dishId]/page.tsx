import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DishViewer } from "@/components/DishViewer";
import { TrackView } from "@/components/TrackView";
import { demoMenus } from "@/data/demo-menu";
import { getMenu } from "@/lib/menu";
import { assetOf, formatPrice } from "@/lib/types";

export async function generateStaticParams() {
  return demoMenus.flatMap((m) =>
    m.dishes.map((d) => ({ slug: m.restaurant.slug, dishId: d.id })),
  );
}

async function load(slug: string, dishId: string) {
  const menu = await getMenu(slug);
  const dish = menu?.dishes.find((d) => d.id === dishId);
  return menu && dish ? { restaurant: menu.restaurant, dish } : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/r/[slug]/d/[dishId]">): Promise<Metadata> {
  const { slug, dishId } = await params;
  const found = await load(slug, dishId);
  return { title: found ? `${found.dish.name} · ${found.restaurant.name}` : "Dish" };
}

// params are awaited inside <Suspense> (Partial Prefetching), like the menu page.
export default function DishPage({ params }: PageProps<"/r/[slug]/d/[dishId]">) {
  return (
    <Suspense fallback={<DishSkeleton />}>
      <DishContent params={params} />
    </Suspense>
  );
}

function DishSkeleton() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-14" aria-busy="true">
      <div className="aspect-square w-full animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />
      <div className="mt-4 h-8 w-48 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
    </main>
  );
}

async function DishContent({ params }: Pick<PageProps<"/r/[slug]/d/[dishId]">, "params">) {
  const { slug, dishId } = await params;
  const found = await load(slug, dishId);
  if (!found) notFound();
  const { restaurant, dish } = found;

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10">
      <TrackView restaurantId={restaurant.id} type="dish_open" dishId={dish.id} />
      <nav className="py-4">
        <Link href={`/r/${restaurant.slug}`} className="text-sm font-medium">
          ← {restaurant.name}
        </Link>
      </nav>

      <DishViewer
        restaurantId={restaurant.id}
        dishId={dish.id}
        name={dish.name}
        glb={assetOf(dish, "glb")}
        usdz={assetOf(dish, "usdz")}
        poster={assetOf(dish, "poster")}
        photo={assetOf(dish, "photo")}
      />

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h1 className="text-2xl font-bold">{dish.name}</h1>
        <span className="text-xl font-semibold">
          {formatPrice(dish.price_kobo, restaurant.currency)}
        </span>
      </div>
      {dish.sold_out && (
        <p className="mt-1 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
          Sold out today
        </p>
      )}
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">{dish.description}</p>
      <p className="mt-6 text-xs text-neutral-500">
        Tap “View on your table” to place the dish in front of you with your camera. Shown at
        real size; the actual serving may vary slightly.
      </p>
    </main>
  );
}
