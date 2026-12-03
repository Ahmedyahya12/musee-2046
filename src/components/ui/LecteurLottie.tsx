"use client";

import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { useCallback } from "react";

type DotLottie = Parameters<NonNullable<Parameters<typeof DotLottieReact>[0]["dotLottieRefCallback"]>>[0];

type Props = {
  src: string;
  boucle: boolean;
  /** Mouvement réduit : première image figée, aucune lecture */
  fige: boolean;
  onPret: () => void;
  onEchec: () => void;
  className?: string;
};

/**
 * Lecteur .lottie (chargé uniquement par Animation.tsx, via next/dynamic ssr: false).
 * Ne s'importe jamais directement ailleurs : la bibliothèque reste hors du premier chargement.
 */
export default function LecteurLottie({ src, boucle, fige, onPret, onEchec, className }: Props) {
  const brancher = useCallback(
    (lecteur: DotLottie) => {
      if (!lecteur) return;
      lecteur.addEventListener("load", onPret);
      lecteur.addEventListener("loadError", onEchec);
    },
    [onPret, onEchec],
  );

  return (
    <DotLottieReact
      src={src}
      autoplay={!fige}
      loop={boucle && !fige}
      dotLottieRefCallback={brancher}
      className={className}
    />
  );
}
