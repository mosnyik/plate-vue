import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";
import {
  CacheFirst,
  CacheableResponsePlugin,
  ExpirationPlugin,
  Serwist,
  StaleWhileRevalidate,
} from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const DAY = 24 * 60 * 60;

// Our rules come first; anything they don't match falls through to Serwist's Next.js defaults.
const runtimeCaching: RuntimeCaching[] = [
  {
    // "/" redirects to the diner menu. Offline, do that redirect here so the home
    // screen icon still opens the (precached) menu.
    matcher: ({ sameOrigin, url, request }) =>
      sameOrigin && request.mode === "navigate" && url.pathname === "/",
    handler: async ({ request }) => {
      try {
        return await fetch(request);
      } catch {
        return Response.redirect("/r/demo-grill", 302);
      }
    },
  },
  {
    // Menu JSON: answer instantly from cache, refresh in the background.
    matcher: ({ sameOrigin, url, request }) =>
      sameOrigin && request.method === "GET" && url.pathname.startsWith("/api/menu/"),
    handler: new StaleWhileRevalidate({
      cacheName: "menu-api",
      plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
    }),
  },
  {
    // 3D models: large and rarely change, so cache-first.
    matcher: ({ url }) => /\.(glb|usdz)$/i.test(url.pathname),
    handler: new CacheFirst({
      cacheName: "models",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * DAY }),
      ],
    }),
  },
  {
    // Dish photos and posters.
    matcher: ({ request, url }) =>
      request.destination === "image" || /\.(png|jpe?g|webp|avif|svg)$/i.test(url.pathname),
    handler: new CacheFirst({
      cacheName: "images",
      plugins: [
        new CacheableResponsePlugin({ statuses: [0, 200] }),
        new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 30 * DAY }),
      ],
    }),
  },
  ...defaultCache,
];

const serwist = new Serwist({
  // App shell: the build injects the list of static assets and prerendered pages here.
  precacheEntries: self.__SW_MANIFEST,
  // Match /admin/dish?id=… to the one precached /admin/dish page.
  precacheOptions: { ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^id$/, /^src$/] },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
  fallbacks: {
    entries: [
      {
        url: "/~offline",
        matcher: ({ request }) => request.destination === "document",
      },
    ],
  },
});

serwist.addEventListeners();
