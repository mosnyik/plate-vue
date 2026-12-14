import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Platevue",
    short_name: "Platevue",
    description: "See every dish in 3D and on your table before you order.",
    start_url: "/r/demo-grill",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1A1614",
    theme_color: "#1A1614",
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
