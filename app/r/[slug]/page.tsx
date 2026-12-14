import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TrackView } from "@/components/TrackView";
import { getMenu, staticMenuSlugs } from "@/lib/menu";
import { assetOf, formatPrice, type MenuDish } from "@/lib/types";

export async function generateStaticParams() {
  return staticMenuSlugs();
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getMenu(slug);
  return { title: menu ? `${menu.restaurant.name} · Menu` : "Menu" };
}

// With Partial Prefetching, params are awaited inside <Suspense> so a menu that wasn't
// prerendered still gets an instant shell (see Next.js "ISR with Cache Components").
export default function MenuPage({ params }: PageProps<"/r/[slug]">) {
  return (
    <Suspense fallback={<MenuSkeleton />}>
      <MenuContent params={params} />
    </Suspense>
  );
}

function MenuSkeleton() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-4" aria-busy="true">
      <div className="h-8 w-40 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="mt-4 h-24 animate-pulse rounded-2xl bg-neutral-100 dark:bg-neutral-900" />
      ))}
    </main>
  );
}

async function MenuContent({ params }: Pick<PageProps<"/r/[slug]">, "params">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) notFound();

  const { restaurant, dishes } = menu;
  const byCategory = dishes.reduce<Record<string, MenuDish[]>>((acc, d) => {
    (acc[d.category] ??= []).push(d);
    return acc;
  }, {});

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10">
      <TrackView restaurantId={restaurant.id} type="menu_open" />
      <header className="sticky top-0 z-10 -mx-4 bg-background/90 px-4 py-4 backdrop-blur">
        <h1 className="text-2xl font-bold">{restaurant.name}</h1>
        <p className="text-sm text-neutral-500">Tap a dish to see it in 3D</p>
      </header>

      {Object.entries(byCategory).map(([category, items]) => (
        <section key={category} className="mt-4">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-500">
            {category}
          </h2>
          <ul className="space-y-3">
            {items.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/r/${restaurant.slug}/d/${d.id}`}
                  className={`flex gap-3 rounded-2xl border border-neutral-200 p-3 active:scale-[0.99] dark:border-neutral-800 ${
                    d.sold_out ? "opacity-50" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={assetOf(d, "photo")}
                    alt=""
                    width={80}
                    height={80}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="truncate font-semibold">{d.name}</h3>
                      <span className="shrink-0 font-semibold">
                        {formatPrice(d.price_kobo, restaurant.currency)}
                      </span>
                    </div>
                    <p className="line-clamp-2 text-sm text-neutral-500">{d.description}</p>
                    <span className="mt-1 inline-block text-xs font-medium">
                      {d.sold_out ? "Sold out" : assetOf(d, "glb") ? "View in 3D / AR →" : ""}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
