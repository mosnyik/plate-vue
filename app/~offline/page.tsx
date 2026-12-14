import type { Metadata } from "next";
import { WifiOff } from "@/components/icons";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="flex w-full flex-1 flex-col items-center justify-center bg-charcoal px-6 text-center text-cream">
      <WifiOff size={36} className="text-plantain" />
      <h1 className="mt-4 text-h3 font-extrabold">No network right now</h1>
      <p className="mt-2 max-w-sm text-body text-dark-muted">
        This page isn&apos;t saved on your phone yet. Menus you&apos;ve opened before still work.
        Try again when you have a connection.
      </p>
    </main>
  );
}
