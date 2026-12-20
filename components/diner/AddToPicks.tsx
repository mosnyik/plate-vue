"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "@/components/icons";
import { useDishOption } from "@/components/diner/DishOption";
import { pickKey, usePicks } from "@/lib/picks";
import { formatPrice, type DishVariant } from "@/lib/types";

/** Quantity stepper + "Add to my picks". Picks are kept on this phone only. */
export function AddToPicks({
  slug,
  dishId,
  soldOut,
  variants,
  currency,
}: {
  slug: string;
  dishId: string;
  soldOut: boolean;
  variants?: DishVariant[] | null;
  currency: string;
}) {
  const { picks, add } = usePicks(slug);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { variant: chosen, choose } = useDishOption();
  const variant = chosen?.label;
  const key = pickKey(dishId, variant);
  const inPicks = picks.items[key] ?? 0;

  if (soldOut) {
    return (
      <p className="rounded-[16px] bg-surface-1 px-4 py-4 text-center text-body text-dark-muted">
        Sold out today. Ask your waiter what&apos;s good instead.
      </p>
    );
  }

  return (
    <div>
      {variants && variants.length > 0 && (
        <fieldset className="mb-4">
          <legend className="text-body font-medium">Choose one</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {variants.map((v) => {
              const on = v.label === variant;
              return (
                <button
                  key={v.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    choose(v.label);
                    setAdded(false);
                  }}
                  className={`flex min-h-12 items-center gap-3 rounded-[14px] p-2 text-left text-body font-medium ${
                    on ? "bg-cream text-charcoal" : "bg-surface-2 text-cream"
                  }`}
                >
                  {v.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={v.photo}
                      alt=""
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-[10px] object-cover"
                    />
                  )}
                  <span className="min-w-0">
                    <span className="block">{v.label}</span>
                    <span className={`block text-small ${on ? "" : "text-plantain"}`}>
                      {formatPrice(v.price_kobo, currency)}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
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
            add(key, qty);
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
