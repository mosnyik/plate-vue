import type { Metadata } from "next";
import Link from "next/link";
import { StatusPill } from "@/components/diner/StatusPill";
import { ChevronRight, Orbit } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { demoMenus } from "@/data/demo-menu";
import { menuCategories } from "@/lib/categories";
import { assetOf, type Menu } from "@/lib/types";

export const metadata: Metadata = { title: "Choose a menu" };

/** Home: pick which restaurant's menu to open. QR codes skip this and go to /r/<slug>. */
export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-charcoal text-cream">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10 pt-6">
        <div className="flex h-8 items-center justify-between gap-3">
          <Logo size={28} onDark />
          <StatusPill />
        </div>
        <h1 className="mt-8 text-h1 font-extrabold leading-tight">Choose a menu</h1>
        <p className="mt-2 text-lead text-dark-muted">Where are you eating today?</p>

        <ul className="mt-6 space-y-4">
          {demoMenus.map((menu) => (
            <li key={menu.restaurant.id}>
              <MenuCard menu={menu} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

function MenuCard({ menu: { restaurant, dishes } }: { menu: Menu }) {
  const in3d = dishes.filter((d) => assetOf(d, "glb")).length;
  // One photo from each of the first three food categories.
  const photos = menuCategories(restaurant, dishes)
    .filter((c) => c.section === "food")
    .flatMap((c) => assetOf(c.dishes[0], "photo") ?? [])
    .slice(0, 3);

  return (
    <Link
      href={`/r/${restaurant.slug}`}
      className="block overflow-hidden rounded-[20px] bg-surface-1 active:scale-[0.99]"
    >
      <span className="grid h-36 grid-cols-3 gap-0.5 bg-surface-4">
        {photos.map((src) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={src} src={src} alt="" decoding="async" className="h-36 w-full object-cover" />
        ))}
      </span>
      <span className="flex items-center gap-3 p-4">
        <span className="min-w-0 flex-1">
          <span className="block font-display text-h4 font-extrabold">{restaurant.name}</span>
          {restaurant.area && (
            <span className="mt-0.5 block text-body text-dark-muted">{restaurant.area}</span>
          )}
          <span className="mt-2 flex items-center gap-1.5 text-small text-dark-faint">
            {dishes.length} items
            {in3d > 0 && (
              <>
                <span aria-hidden>·</span>
                <Orbit size={14} className="text-plantain" />
                {in3d} in 3D
              </>
            )}
          </span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-plantain" />
      </span>
    </Link>
  );
}
