import { chargesNote } from "@/lib/charges";
import type { Charge } from "@/lib/types";

/** Small, bright notice of the taxes and charges added to the prices. Nothing when there are none. */
export function ChargesNote({
  charges,
  className = "",
}: {
  charges?: Charge[] | null;
  className?: string;
}) {
  const note = chargesNote(charges);
  return note ? <p className={`text-small font-medium text-plantain ${className}`}>{note}</p> : null;
}
