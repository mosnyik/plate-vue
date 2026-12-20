"use client";

import { createContext, useContext, useState, type ComponentProps, type ReactNode } from "react";
import { DishViewer } from "@/components/DishViewer";
import type { DishVariant } from "@/lib/types";

const OptionContext = createContext<{
  variant: DishVariant | undefined;
  choose: (label: string) => void;
}>({ variant: undefined, choose: () => {} });

/** Holds the chosen option, so the photo at the top and the buttons below stay in step. */
export function DishOptionProvider({
  variants,
  children,
}: {
  variants?: DishVariant[] | null;
  children: ReactNode;
}) {
  const [label, choose] = useState(variants?.[0]?.label);
  const variant = variants?.find((v) => v.label === label);
  return <OptionContext value={{ variant, choose }}>{children}</OptionContext>;
}

export const useDishOption = () => useContext(OptionContext);

/** The dish stage, showing the chosen option's own photo and 3D model when it has one. */
export function DishOptionViewer({ photo, glb, name, ...rest }: ComponentProps<typeof DishViewer>) {
  const { variant } = useDishOption();
  return (
    <DishViewer
      {...rest}
      name={variant ? `${name}, ${variant.label}` : name}
      photo={variant?.photo ?? photo}
      glb={variant?.glb ?? glb}
    />
  );
}
