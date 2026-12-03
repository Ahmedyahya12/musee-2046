import type { ComponentProps, ElementType } from "react";

type Props<T extends ElementType> = {
  as?: T;
  nuit?: boolean;
} & Omit<ComponentProps<T>, "as">;

/**
 * Panneau de verre posé sur la scène.
 * Règle de performance : 4 vitres maximum visibles en même temps.
 */
export function Vitre<T extends ElementType = "div">({
  as,
  nuit = false,
  className = "",
  ...props
}: Props<T>) {
  const Balise = as ?? "div";
  return <Balise className={`${nuit ? "vitre-nuit text-sable-clair" : "vitre"} ${className}`} {...props} />;
}
