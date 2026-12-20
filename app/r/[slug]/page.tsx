import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DinerSkeleton } from "@/components/diner/Skeleton";
import { SavedOfflineChip } from "@/components/diner/SavedOfflineChip";
import { Orbit } from "@/components/icons";
import { LogoMark } from "@/components/Logo";
import { TrackView } from "@/components/TrackView";
import { getMenu, staticMenuSlugs } from "@/lib/menu";
import { assetOf } from "@/lib/types";

export async function generateStaticParams() {
  return staticMenuSlugs();
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getMenu(slug);
  return { title: menu ? menu.restaurant.name : "Menu" };
}

/**
 * Welcome screen: where the restaurant's QR code lands (/r/<slug>?src=qr).
 * With Partial Prefetching, params are awaited inside <Suspense> so a menu that wasn't
 * prerendered still gets an instant shell (see Next.js "ISR with Cache Components").
 */
export default function WelcomePage({ params }: PageProps<"/r/[slug]">) {
  return (
    <Suspense fallback={<DinerSkeleton stage />}>
      <WelcomeContent params={params} />
    </Suspense>
  );
}

async function WelcomeContent({ params }: Pick<PageProps<"/r/[slug]">, "params">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) notFound();

  const { restaurant, dishes } = menu;
  const in3d = dishes.filter((d) => assetOf(d, "glb")).length;
  const details = [restaurant.area, restaurant.hours].filter(Boolean).join(" · ");
  const menuUrl = `/r/${restaurant.slug}/menu`;

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col">
      <TrackView restaurantId={restaurant.id} type="menu_open" />
      <div className="relative h-[380px] w-full overflow-hidden bg-surface-4">
        {restaurant.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={restaurant.cover_url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-surface-1">
            <LogoMark size={140} onDark className="opacity-60" />
          </div>
        )}
      </div>

      <section className="relative -mt-10 flex flex-1 flex-col rounded-t-[28px] bg-charcoal px-6 pb-8 pt-8">
        <p className="text-body text-dark-muted">Welcome to</p>
        <h1 className="mt-1 text-[36px] font-extrabold leading-[1.05]">{restaurant.name}</h1>
        {details && <p className="mt-2 text-body text-dark-faint">{details}</p>}

        <div className="mt-5 flex flex-wrap gap-2">
          {in3d > 0 && (
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-small font-medium">
              <Orbit size={16} className="text-plantain" />
              {in3d} {in3d === 1 ? "dish" : "dishes"} in 3D
            </span>
          )}
          <SavedOfflineChip url={menuUrl} />
        </div>

        <p className="mt-5 text-lead text-dark-muted">
          {in3d > 0
            ? "Spin any dish to see the size before you order."
            : "See every dish before you order."}
        </p>

        <div className="mt-auto pt-8">
          <Link
            href={menuUrl}
            className="flex h-14 w-full items-center justify-center rounded-[16px] bg-jollof-light text-lead font-semibold text-charcoal active:scale-[0.99]"
          >
            See the menu
          </Link>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-small text-dark-faint">
            Menu by
            <LogoMark size={16} onDark className="text-cream" />
            <span className="font-display font-extrabold text-cream">platevue</span>
          </p>
        </div>
      </section>
    </main>
  );
}
