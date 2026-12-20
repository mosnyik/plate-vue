import type { Charge } from "@/lib/types";

/**
 * Each charge on a subtotal, worked out on the menu prices (not on top of one another) and
 * rounded to whole naira so the lines on screen add up to the total.
 */
export function chargeLines(subtotalKobo: number, charges?: Charge[] | null) {
  return (charges ?? []).map((c) => ({
    ...c,
    amount: Math.round((subtotalKobo * c.percent) / 10_000) * 100,
  }));
}

/** "Prices don't include 7.5% VAT, 5% service charge and 5% entertainment tax." */
export function chargesNote(charges?: Charge[] | null): string | null {
  if (!charges?.length) return null;
  const parts = charges.map(
    // "Service charge" reads better in lower case mid-sentence; "VAT" doesn't.
    ({ name, percent }) =>
      `${percent}% ${name === name.toUpperCase() ? name : name.toLowerCase()}`,
  );
  const last = parts.pop();
  return `Prices don’t include ${parts.length ? `${parts.join(", ")} and ` : ""}${last}.`;
}
