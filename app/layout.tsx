import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SerwistProvider } from "@serwist/turbopack/react";
import "./globals.css";

// Self-hosted (app/fonts) so builds don't need Google Fonts and the PWA has them offline.
// Bricolage Grotesque 700/800 for headings, Inter 400/500/600 for UI.
const bricolage = localFont({
  src: "./fonts/BricolageGrotesque-latin-var.woff2",
  variable: "--font-bricolage",
  weight: "700 800",
  display: "swap",
});

const inter = localFont({
  src: "./fonts/Inter-latin-var.woff2",
  variable: "--font-inter",
  weight: "400 600",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Platevue", template: "%s · Platevue" },
  description: "See every dish in 3D and on your table before you order.",
  applicationName: "Platevue",
  authors: [{ name: "ZorexTech" }],
  creator: "ZorexTech",
  appleWebApp: { capable: true, title: "Platevue", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1A1614",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* Service worker is off in `next dev`; test offline with `pnpm build && pnpm start`. */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"}>
          {children}
        </SerwistProvider>
      </body>
    </html>
  );
}
