/**
 * Icônes en trait (SVG inline, héritent de la couleur du texte). Toujours décoratives : aria-hidden.
 * B1 (Sprint 5) : la taille est aussi posée en classe (`flex-none` + largeur/hauteur explicites),
 * pour que l'icône ne soit jamais écrasée dans un bouton flex (elle apparaissait comme un point).
 */
import type { ReactNode } from "react";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";

type P = { taille?: number };

function Svg({
  taille,
  epaisseur = 2,
  children,
}: {
  taille: number;
  epaisseur?: number;
  children: ReactNode;
}) {
  return (
    <svg
      width={taille}
      height={taille}
      style={{ width: taille, height: taille }}
      className="block flex-none"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={epaisseur}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** B2 (Sprint 6) : les ondes « ondulent » au survol du bouton parent (classe group), sauf mouvement réduit. */
export function IconeSon({ taille = 22 }: P) {
  return (
    <Svg taille={taille}>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path
        d="M17 8a5 5 0 0 1 0 8"
        className="origin-left [transform-box:fill-box] motion-safe:group-hover:animate-[onde-son_0.9s_ease-in-out_infinite]"
      />
    </Svg>
  );
}

/** A4 (Sprint 6) : haut-parleur barré (son coupé). */
export function IconeSonCoupe({ taille = 22 }: P) {
  return (
    <Svg taille={taille}>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16 9l6 6M22 9l-6 6" />
    </Svg>
  );
}

export function IconeFermer({ taille = 22 }: P) {
  return (
    <Svg taille={taille} epaisseur={2.2}>
      <path d="M6 6l12 12M18 6L6 18" />
    </Svg>
  );
}

export function IconeFleche({
  taille = 22,
  direction = "bas",
}: P & { direction?: "bas" | "gauche" | "droite" | "haut" }) {
  const d = {
    bas: "M12 5v14M6 13l6 6 6-6",
    haut: "M12 19V5M6 11l6-6 6 6",
    gauche: "M19 12H5M11 6l-6 6 6 6",
    droite: "M5 12h14M13 6l6 6-6 6",
  }[direction];
  // B2 (Sprint 6) : la flèche glisse dans sa direction au survol du bouton parent
  const glisse = {
    bas: "motion-safe:group-hover:translate-y-0.5",
    haut: "motion-safe:group-hover:-translate-y-0.5",
    gauche: "motion-safe:group-hover:-translate-x-0.5",
    droite: "motion-safe:group-hover:translate-x-0.5",
  }[direction];
  return (
    <span className={`inline-flex transition-transform duration-150 ${glisse}`}>
      <Svg taille={taille} epaisseur={2.2}>
        <path d={d} />
      </Svg>
    </span>
  );
}

/** Sprint 10 (lot 1) : icône d'une salle (tracé unique, partagé avec les enseignes 3D : SALLES). */
export function IconeSalle({ salle, taille = 20 }: P & { salle: Salle }) {
  return (
    <Svg taille={taille}>
      <path d={SALLES[salle].icone} />
    </Svg>
  );
}
