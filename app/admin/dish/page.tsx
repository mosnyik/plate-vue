import type { Metadata } from "next";
import { Suspense } from "react";
import { DishEditor } from "@/components/DishEditor";

export const metadata: Metadata = { title: "Edit dish" };

/** Owner dish editor. Client-only over IndexedDB; the dish id comes from ?id=. */
export default function DishEditPage() {
  return (
    <Suspense fallback={<p className="p-4 text-neutral-500">Loading…</p>}>
      <DishEditor />
    </Suspense>
  );
}
