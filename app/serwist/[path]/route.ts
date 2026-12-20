import { spawnSync } from "node:child_process";
import { createSerwistRoute } from "@serwist/turbopack";
import { demoMenus } from "@/data/demo-menu";

// Revision for entries that aren't content-hashed (prerendered pages, menu JSON).
const revision =
  spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout?.trim() ||
  crypto.randomUUID();

// Pages saved on the phone at install so the menu opens with no signal.
// Once menus live in Supabase, precache only the shell and let runtime caching
// pick up each restaurant's pages the first time a diner opens them.
const pages = [
  // "/" redirects to the menu; it is not precached (a redirect can't be), the menu below is.
  "/admin",
  "/admin/dishes",
  "/admin/qr",
  "/admin/settings",
  "/admin/dish", // one page serves every dish: ?id= is ignored when matching (see app/sw.ts)
  ...demoMenus.flatMap((m) => [
    `/r/${m.restaurant.slug}`,
    `/r/${m.restaurant.slug}/menu`,
    `/r/${m.restaurant.slug}/picks`,
    `/api/menu/${m.restaurant.slug}`,
    ...m.dishes.map((d) => `/r/${m.restaurant.slug}/d/${d.id}`),
  ]),
];

// Builds app/sw.ts and serves it at /serwist/sw.js.
// Cache Components doesn't allow the `dynamic`/`dynamicParams`/`revalidate` segment
// configs that createSerwistRoute also returns, so only these two are exported.
export const { generateStaticParams, GET } = createSerwistRoute({
  swSrc: "app/sw.ts",
  useNativeEsbuild: true,
  // 3D models are saved when first opened (see app/sw.ts), not all at install.
  globIgnores: ["**/node_modules/**/*", "public/models/**/*"],
  additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
});
