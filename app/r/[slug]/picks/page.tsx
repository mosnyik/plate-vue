import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { MyPicks } from "@/components/diner/MyPicks";
import { DinerSkeleton } from "@/components/diner/Skeleton";
import { getMenu, staticMenuSlugs } from "@/lib/menu";

export async function generateStaticParams() {
  return staticMenuSlugs();
}

export const metadata: Metadata = { title: "My picks" };

export default function PicksPage({ params }: PageProps<"/r/[slug]/picks">) {
  return (
    <Suspense fallback={<DinerSkeleton />}>
      <PicksContent params={params} />
    </Suspense>
  );
}

async function PicksContent({ params }: Pick<PageProps<"/r/[slug]/picks">, "params">) {
  const { slug } = await params;
  const menu = await getMenu(slug);
  if (!menu) notFound();
  return <MyPicks restaurant={menu.restaurant} dishes={menu.dishes} />;
}
