import type { ReactNode } from "react";

/**
 * Sprint 9 : en-tête « aube » calme pour /simple — dégradé du ciel d'aube, soleil, deux dunes en SVG.
 * Statique : aucun JavaScript, aucune animation (le mode simple reste léger et accessible).
 * Contraste vérifié sur le haut du dégradé (ciel-aube-haut) : encre 8,5:1, encre-moyenne 7,2:1.
 */
export function EnteteAube({ children }: { children: ReactNode }) {
  return (
    <div className="from-ciel-aube-haut to-ciel-aube-bas relative overflow-hidden bg-linear-to-b">
      <div
        aria-hidden="true"
        className="bg-sable-clair shadow-lumiere absolute top-6 right-[10%] size-14 rounded-full shadow-[0_0_48px] sm:size-20"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        width="1440"
        height="120"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full sm:h-20"
      >
        <path
          d="M0 70 C240 30 480 80 760 50 C1040 20 1260 60 1440 40 L1440 120 L0 120 Z"
          className="fill-dune"
        />
        <path
          d="M0 100 C300 70 560 110 880 85 C1140 66 1300 95 1440 80 L1440 120 L0 120 Z"
          className="fill-papier"
        />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}
