import type { Ref } from "react";

/**
 * Livre d'or : plume SVG qui suit la fin du texte pendant la frappe.
 * Décorative (aria-hidden), transparente aux clics (pointer-events: none dans le CSS).
 * Sa position (translate) et ses états (data-visible, data-ecrit) sont écrits directement
 * dans le DOM par PageEcriture : aucun re-rendu React à chaque lettre.
 */
export function Plume({ ref, sens }: { ref: Ref<HTMLDivElement>; sens: "ltr" | "rtl" }) {
  return (
    <div ref={ref} className="livre-plume" data-visible="non" data-sens={sens} aria-hidden="true">
      <svg className="livre-plume-dessin" width="48" height="48" viewBox="0 0 48 48" focusable="false">
        {/* Corps de la plume, bague dorée, puis la pointe (en bas à gauche : c'est elle qui écrit) */}
        <path d="M14 34 L40 8 L46 14 L20 40 Z" className="fill-cuir" />
        <path d="M36 12 L40 8 L46 14 L42 18 Z" className="fill-or" />
        <path d="M2 46 L14 34 L20 40 Z" className="fill-encre-plume" />
        <path d="M2 46 L12 39" className="stroke-papier-creme" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}
