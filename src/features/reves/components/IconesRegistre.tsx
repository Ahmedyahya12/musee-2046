import type { ReactNode } from "react";

/**
 * Défi Data Detective : icônes du registre du gardien, dans le style des icônes des salles
 * (trait de 2 sur une grille de 24, couleur du texte). Toujours décoratives : le texte reste à côté.
 */
function Svg({ taille = 20, children }: { taille?: number; children: ReactNode }) {
  return (
    <svg
      width={taille}
      height={taille}
      style={{ width: taille, height: taille }}
      className="block flex-none"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

type P = { taille?: number };

const BRANCHES = "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4l-5.3 3 1.2-6L3.4 9.3l6-.7z";

/** Lanterne du gardien : « Vérifier ce chiffre » */
export const IconeLanterne = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d="M9 3h6M12 3v2M8 7h8l-1 11H9z" />
    <path d="M12 11v3M7 21h10" />
  </Svg>
);

/** Une étoile = une signature unique */
export const IconeEtoile = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d={BRANCHES} />
  </Svg>
);

/** Étoile double : un doublon */
export const IconeEtoileDouble = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d="M9 4l1.8 3.9 4.2.5-3.1 2.9.8 4.2L9 13.4l-3.7 2.1.8-4.2L3 8.4l4.2-.5z" />
    <path d="M16.5 10.5l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z" />
  </Svg>
);

/** Loupe : la preuve */
export const IconeLoupe = ({ taille }: P) => (
  <Svg taille={taille}>
    <circle cx="10.5" cy="10.5" r="6" />
    <path d="M15 15l5.5 5.5" />
  </Svg>
);

/** Coche : accepter la correction */
export const IconeCoche = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d="M4.5 12.5l5 5L19.5 7" />
  </Svg>
);

/** Sablier : laisser à vérifier */
export const IconeSablier = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />
  </Svg>
);

/** Parchemin : décisions du gardien */
export const IconeParchemin = ({ taille }: P) => (
  <Svg taille={taille}>
    <path d="M7 4h11a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H6a2 2 0 0 1 0-4h1z" />
    <path d="M10 9h4M10 12.5h4" />
  </Svg>
);
