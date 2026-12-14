import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-bold">You&apos;re offline</h1>
      <p className="mt-2 text-neutral-500">
        This page hasn&apos;t been saved on your phone yet. Menus you&apos;ve opened before still
        work. Try again when you have a connection.
      </p>
    </main>
  );
}
