import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MenuBrowser } from "@/components/diner/MenuBrowser";
import { DinerSkeleton } from "@/components/diner/Skeleton";
import { getMenu, staticMenuSlugs } from "@/lib/menu";

export async function generateStaticParams() {
  return staticMenuSlugs();
}

export async function generateMetadata({ params }: PageProps<"/r/[slug]/menu">): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getMenu(slug);
  return { title: menu ? `${menu.restaurant.name} · Menu` : "Menu" };
}

// params are awaited inside <Suspense> (Partial Prefetching), like the other diner pages.
export default function MenuPage({ params }: PageProps<"/r/[slug]/menu">) {
  return (
    <Suspense fallback={<DinerSkeleton />}>
      <MenuContent params={params} />
    </Suspense>
  );
}

async function MenuContent({ params }: Pick<PageProps<"/r/[slug]/menu">, "params">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) notFound();
  return <MenuBrowser restaurant={menu.restaurant} dishes={menu.dishes} />;
}
