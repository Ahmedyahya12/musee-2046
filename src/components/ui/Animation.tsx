"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import animations from "@/data/animations.json";

/**
 * W7 (finalisation) : composant UNIQUE pour les animations Lottie (public/lottie/<nom>.lottie).
 * - La bibliothèque n'est téléchargée qu'après l'affichage (next/dynamic, ssr: false), et seulement
 *   si le fichier est déclaré présent dans src/data/animations.json (pas de requête 404 sinon).
 * - Tant que l'animation n'est pas prête, ou si elle échoue : l'image fixe `secours`.
 * - Mouvement réduit : première image figée, aucune lecture.
 * - Toujours décorative (aria-hidden) : le texte reste à côté.
 * Ne pas l'utiliser sur /simple (page sans animation).
 */
const LecteurLottie = dynamic(() => import("./LecteurLottie"), { ssr: false, loading: () => null });

export type NomAnimation = keyof typeof animations;

const REQUETE = "(prefers-reduced-motion: reduce)";
function abonner(rappel: () => void) {
  const media = window.matchMedia(REQUETE);
  media.addEventListener("change", rappel);
  return () => media.removeEventListener("change", rappel);
}

type Props = {
  nom: NomAnimation;
  /** Image fixe affichée avant le chargement, en cas d'erreur, ou si le fichier n'est pas déclaré */
  secours: ReactNode;
  /** false : jouée une seule fois (ex. souvenir) */
  boucle?: boolean;
  className?: string;
};

export function Animation({ nom, secours, boucle = true, className = "" }: Props) {
  const fige = useSyncExternalStore(
    abonner,
    () => window.matchMedia(REQUETE).matches,
    () => false,
  );
  const [pret, setPret] = useState(false);
  const [echec, setEchec] = useState(false);
  const surPret = useCallback(() => setPret(true), []);
  const surEchec = useCallback(() => setEchec(true), []);

  if (!animations[nom] || echec) {
    return (
      <span aria-hidden="true" className={className}>
        {secours}
      </span>
    );
  }

  return (
    <span aria-hidden="true" className={`relative ${className}`}>
      {pret ? null : secours}
      <LecteurLottie
        src={`/lottie/${nom}.lottie`}
        boucle={boucle}
        fige={fige}
        onPret={surPret}
        onEchec={surEchec}
        className={pret ? "block size-full" : "absolute inset-0 size-full opacity-0"}
      />
    </span>
  );
}
