import { getMenu, staticMenuSlugs } from "@/lib/menu";

export async function generateStaticParams() {
  return staticMenuSlugs();
}

/** Menu JSON for a restaurant. The service worker serves this stale-while-revalidate. */
export async function GET(_req: Request, ctx: RouteContext<"/api/menu/[slug]">) {
  const { slug } = await ctx.params;
  const menu = await getMenu(slug);
  if (!menu) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(menu);
}
