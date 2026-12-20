"use client";

import Link from "next/link";
import { picksTotal, usePicks, type PickableDish } from "@/lib/picks";
import { formatPrice, type Charge } from "@/lib/types";

/** Floating "My picks" bar. Only shows once the diner has picked something. */
export function PicksBar({
  slug,
  currency,
  charges,
  dishes,
}: {
  slug: string;
  currency: string;
  charges?: Charge[] | null;
  dishes: PickableDish[];
}) {
  const { picks, count } = usePicks(slug);
  if (count === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 mx-auto max-w-md px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
      <Link
        href={`/r/${slug}/picks`}
        className="pointer-events-auto flex h-[60px] items-center gap-3 rounded-[18px] bg-jollof-light px-4 text-charcoal shadow-[0_10px_30px_rgba(0,0,0,0.45)] active:scale-[0.99]"
      >
        <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-charcoal px-2 text-small font-semibold text-cream">
          {count}
        </span>
        <span className="flex-1 text-lead font-semibold">My picks</span>
        <span className="text-right text-lead font-semibold leading-tight">
          {formatPrice(picksTotal(picks.items, dishes), currency)}
          {charges?.length ? (
            <span className="block text-small font-medium">+ taxes and charges</span>
          ) : null}
        </span>
      </Link>
    </div>
  );
}
