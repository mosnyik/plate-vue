import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AddToPicks } from "@/components/diner/AddToPicks";
import { ChargesNote } from "@/components/diner/ChargesNote";
import { PicksBar } from "@/components/diner/PicksBar";
import { DinerSkeleton } from "@/components/diner/Skeleton";
import { DishOptionProvider, DishOptionViewer } from "@/components/diner/DishOption";
import { Clock, Flame, Users } from "@/components/icons";
import { TrackView } from "@/components/TrackView";
import { demoMenus } from "@/data/demo-menu";
import { categorySlug } from "@/lib/categories";
import { getMenu } from "@/lib/menu";
import { photoCredit } from "@/lib/photo-credit";
import { assetOf, priceLabel } from "@/lib/types";

export async function generateStaticParams() {
  return demoMenus.flatMap((m) =>
    m.dishes.map((d) => ({ slug: m.restaurant.slug, dishId: d.id })),
  );
}

async function load(slug: string, dishId: string) {
  const menu = await getMenu(slug);
  const dish = menu?.dishes.find((d) => d.id === dishId);
  return menu && dish ? { restaurant: menu.restaurant, dishes: menu.dishes, dish } : null;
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
    <Suspense fallback={<DinerSkeleton stage />}>
      <DishContent params={params} />
    </Suspense>
  );
}

const HEAT_LABEL = { mild: "Mild", medium: "Medium heat", hot: "Hot" } as const;

async function DishContent({ params }: Pick<PageProps<"/r/[slug]/d/[dishId]">, "params">) {
  const { slug, dishId } = await params;
  const found = await load(slug, dishId);
  if (!found) notFound();
  const { restaurant, dishes, dish } = found;
  const credit = photoCredit(assetOf(dish, "photo"));

  const chips = [
    dish.serves ? { icon: <Users size={16} />, text: `Serves ${dish.serves}` } : null,
    dish.heat ? { icon: <Flame size={16} />, text: HEAT_LABEL[dish.heat] } : null,
    dish.prep_minutes ? { icon: <Clock size={16} />, text: `About ${dish.prep_minutes} min` } : null,
  ].filter((c) => c !== null);

  return (
    <main className="mx-auto w-full max-w-md flex-1 pb-32">
      <TrackView restaurantId={restaurant.id} type="dish_open" dishId={dish.id} />

      <DishOptionProvider variants={dish.variants}>
        <DishOptionViewer
          restaurantId={restaurant.id}
          dishId={dish.id}
          name={dish.name}
          glb={assetOf(dish, "glb")}
          usdz={assetOf(dish, "usdz")}
          poster={assetOf(dish, "poster")}
          photo={assetOf(dish, "photo")}
          backHref={`/r/${restaurant.slug}/menu#${encodeURIComponent(categorySlug(dish.category))}`}
          widthCm={dish.width_cm}
        />

        <section className="px-5 pt-6">
          <h1 className="text-h2 font-extrabold leading-tight">{dish.name}</h1>
          <p className="mt-1 text-h4 font-semibold text-plantain">
            {priceLabel(dish, restaurant.currency)}
          </p>
          <ChargesNote charges={restaurant.charges} className="mt-1" />
          {dish.description && (
            <p className="mt-3 text-body leading-relaxed text-dark-muted">{dish.description}</p>
          )}

          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {chips.map((c) => (
                <li
                  key={c.text}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-small font-medium text-dark-muted"
                >
                  <span className="text-plantain">{c.icon}</span>
                  {c.text}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <AddToPicks
              slug={restaurant.slug}
              dishId={dish.id}
              soldOut={dish.sold_out}
              variants={dish.variants}
              currency={restaurant.currency}
            />
          </div>

          {assetOf(dish, "glb") && (
            <p className="mt-6 text-small text-dark-faint">
              Spin it to see the size. “On my table” uses your camera to place the dish in front of
              you at real size; the actual serving may vary slightly.
            </p>
          )}

          {credit && (
            <p className="mt-6 text-small text-dark-faint">
              Photo is for illustration:{" "}
              <a href={credit.source} target="_blank" rel="noreferrer" className="underline">
                {credit.author}
              </a>
              , {credit.license}
            </p>
          )}
        </section>
      </DishOptionProvider>

      <PicksBar
        slug={restaurant.slug}
        currency={restaurant.currency}
        charges={restaurant.charges}
        // Only what the total needs: this list is repeated in every dish page.
        dishes={dishes.map(({ id, price_kobo, variants }) => ({
          id,
          price_kobo,
          variants: variants?.map((v) => ({ label: v.label, price_kobo: v.price_kobo })),
        }))}
      />
    </main>
  );
}
