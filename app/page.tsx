import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-12">
      <h1 className="text-3xl font-bold">Visual Menu</h1>
      <p className="text-neutral-500">
        Prototype: diners scan one QR code and see each dish in 3D and on their table. Owners
        update the menu from their phone, even offline.
      </p>
      <Link
        href="/r/demo-grill"
        className="rounded-2xl bg-foreground px-5 py-4 text-center font-semibold text-background"
      >
        Open the diner menu (Demo Grill)
      </Link>
      <Link
        href="/admin"
        className="rounded-2xl border border-neutral-300 px-5 py-4 text-center font-semibold dark:border-neutral-700"
      >
        Open the owner app
      </Link>
    </main>
  );
}
