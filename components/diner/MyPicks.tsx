"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Minus, Plus } from "@/components/icons";
import { ChargesNote } from "@/components/diner/ChargesNote";
import { chargeLines } from "@/lib/charges";
import { pickLines, picksTotal, usePicks } from "@/lib/picks";
import { assetOf, formatPrice, type MenuDish, type Restaurant } from "@/lib/types";

/** The diner's picks, and a big "show to waiter" card. Nothing is sent anywhere. */
export function MyPicks({ restaurant, dishes }: { restaurant: Restaurant; dishes: MenuDish[] }) {
  const { picks, setQty, setNote, clear } = usePicks(restaurant.slug);
  const [showing, setShowing] = useState(false);
  const menuHref = `/r/${restaurant.slug}/menu`;

  const picked = pickLines(picks.items, dishes);
  const subtotal = picksTotal(picks.items, dishes);
  const charges = chargeLines(subtotal, restaurant.charges);
  const total = formatPrice(
    charges.reduce((sum, c) => sum + c.amount, subtotal),
    restaurant.currency,
  );
  // Shown above the total, both here and to the waiter.
  const breakdown = charges.length > 0 && (
    <dl className="space-y-1 text-body">
      {[
        { label: "Subtotal", amount: subtotal },
        ...charges.map((c) => ({ label: `${c.name} (${c.percent}%)`, amount: c.amount })),
      ].map(({ label, amount }) => (
        <div key={label} className="flex items-baseline justify-between gap-3">
          <dt>{label}</dt>
          <dd>{formatPrice(amount, restaurant.currency)}</dd>
        </div>
      ))}
    </dl>
  );

  if (showing && picked.length > 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-8 pt-6">
        <div className="flex-1 rounded-[24px] bg-cream p-6 text-charcoal">
          <p className="text-body text-muted">For the waiter · {restaurant.name}</p>
          <ul className="mt-5 space-y-3">
            {picked.map(({ dish, qty, key, variant }) => (
              <li key={key} className="font-display text-h2 font-extrabold leading-tight">
                {qty} × {dish.name}
                {/* Section too: some names repeat, e.g. Strawberry juice and milk shake. */}
                <span className="block font-sans text-body font-medium text-muted">
                  {[variant, dish.category].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
          {picks.note.trim() && (
            <div className="mt-6 border-t border-line pt-4">
              <p className="text-small font-semibold uppercase tracking-wide text-muted">Note</p>
              <p className="mt-1 whitespace-pre-wrap text-lead">{picks.note}</p>
            </div>
          )}
          <div className="mt-6 space-y-3 border-t border-line pt-4">
            {breakdown}
            <div className="flex items-baseline justify-between">
              <span className="text-lead font-medium">Total</span>
              <span className="font-display text-h2 font-extrabold text-jollof">{total}</span>
            </div>
          </div>
        </div>
        <button
          onClick={() => setShowing(false)}
          className="mt-4 h-14 w-full rounded-[16px] bg-jollof-light text-lead font-semibold text-charcoal"
        >
          Done
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 pb-10">
      <header className="flex items-center gap-3 py-4">
        <Link
          href={menuHref}
          aria-label="Back to the menu"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-2"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-h3 font-extrabold">My picks</h1>
      </header>

      {picked.length === 0 ? (
        <div className="mt-10 text-center">
          <p className="text-lead text-dark-muted">Nothing picked yet.</p>
          <Link
            href={menuHref}
            className="mt-6 inline-flex h-12 items-center rounded-[14px] bg-jollof-light px-6 font-semibold text-charcoal"
          >
            See the menu
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {picked.map(({ dish, qty, key, variant, price, photo: optionPhoto }) => {
              const photo = optionPhoto ?? assetOf(dish, "photo");
              return (
                <li key={key} className="flex items-center gap-3 rounded-[20px] bg-surface-1 p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[12px] bg-surface-4">
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lead font-semibold">{dish.name}</p>
                    <p className="truncate text-small text-dark-faint">
                      {[variant, dish.category].filter(Boolean).join(" · ")}
                    </p>
                    <p className="text-small text-plantain">
                      {formatPrice(price * qty, restaurant.currency)}
                    </p>
                  </div>
                  <div className="flex items-center rounded-full bg-surface-2">
                    <button
                      onClick={() => setQty(key, qty - 1)}
                      aria-label={`One less ${dish.name}`}
                      className="flex h-11 w-11 items-center justify-center"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-5 text-center font-semibold">{qty}</span>
                    <button
                      onClick={() => setQty(key, qty + 1)}
                      aria-label={`One more ${dish.name}`}
                      className="flex h-11 w-11 items-center justify-center"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <label className="mt-5 block">
            <span className="text-body font-medium">Note for the kitchen</span>
            <textarea
              value={picks.note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="No onions, extra pepper…"
              className="mt-2 w-full rounded-[14px] bg-surface-2 px-4 py-3 text-body text-cream outline-none placeholder:text-dark-faint focus:ring-2 focus:ring-plantain"
            />
          </label>

          <p className="mt-4 text-small text-dark-faint">
            Your picks stay on this phone. Nothing is sent until you tell the waiter.
          </p>

          <section className="mt-5 space-y-3 rounded-[20px] bg-surface-1 p-4 text-dark-muted">
            <h2 className="text-lead font-extrabold text-cream">Order summary</h2>
            {breakdown}
            <div className="flex items-baseline justify-between">
              <span className="text-lead">Total</span>
              <span className="font-display text-h3 font-extrabold text-plantain">{total}</span>
            </div>
            <ChargesNote charges={restaurant.charges} />
          </section>

          <button
            onClick={() => setShowing(true)}
            className="mt-5 h-14 w-full rounded-[16px] bg-jollof-light text-lead font-semibold text-charcoal active:scale-[0.99]"
          >
            Show to waiter
          </button>
          <button
            onClick={clear}
            className="mt-2 h-12 w-full rounded-[14px] text-body font-medium text-dark-faint"
          >
            Clear my picks
          </button>
        </>
      )}
    </main>
  );
}
