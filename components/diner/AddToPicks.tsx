"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "@/components/icons";
import { usePicks } from "@/lib/picks";

/** Quantity stepper + "Add to my picks". Picks are kept on this phone only. */
export function AddToPicks({
  slug,
  dishId,
  soldOut,
}: {
  slug: string;
  dishId: string;
  soldOut: boolean;
}) {
  const { picks, add } = usePicks(slug);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inPicks = picks.items[dishId] ?? 0;

  if (soldOut) {
    return (
      <p className="rounded-[16px] bg-surface-1 px-4 py-4 text-center text-body text-dark-muted">
        Sold out today. Ask your waiter what&apos;s good instead.
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <div className="flex h-14 items-center rounded-[16px] bg-surface-2">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            aria-label="One less"
            className="flex h-14 w-12 items-center justify-center text-cream disabled:opacity-40"
            disabled={qty <= 1}
          >
            <Minus size={18} />
          </button>
          <span className="w-6 text-center text-lead font-semibold" aria-live="polite">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(99, q + 1))}
            aria-label="One more"
            className="flex h-14 w-12 items-center justify-center text-cream"
          >
            <Plus size={18} />
          </button>
        </div>
        <button
          onClick={() => {
            add(dishId, qty);
            setAdded(true);
            setQty(1);
          }}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-[16px] bg-jollof-light text-lead font-semibold text-charcoal active:scale-[0.99]"
        >
          {added ? <Check size={18} /> : null}
          {added ? "Added" : "Add to my picks"}
        </button>
      </div>
      {inPicks > 0 && (
        <p className="mt-3 text-center text-small text-dark-faint">
          {inPicks} in your picks
        </p>
      )}
    </div>
  );
}
