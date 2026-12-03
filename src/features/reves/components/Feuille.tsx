"use client";

import { m } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/** Durée du tour de page (s) ; un garde-fou termine la feuille 200 ms après, quoi qu'il arrive */
const DUREE = 0.75;
const GARDE_FOU_MS = DUREE * 1000 + 200;

type Props = {
  /** Bord autour duquel la feuille tourne (la reliure) */
  origine: "gauche" | "droite";
  de: number;
  a: number;
  recto: ReactNode;
  verso?: ReactNode;
  onFin: () => void;
};

/**
 * Livre d'or : une feuille qui tourne en 3D (rotateY), recto et verso visibles.
 * Décorative (aria-hidden) : le vrai contenu est déjà dans la page dessous.
 * Jamais affichée si le visiteur demande moins d'animations (LivreOr la remplace par un fondu).
 * PUREMENT DÉCORATIVE : la page logique a déjà changé au clic. onFin n'est appelé qu'une fois,
 * à la fin de l'animation OU par le garde-fou si l'événement de fin n'arrive jamais.
 */
export function Feuille({ origine, de, a, recto, verso, onFin }: Props) {
  const terminee = useRef(false);
  const onFinRef = useRef(onFin);
  useEffect(() => {
    onFinRef.current = onFin;
  });
  const terminer = () => {
    if (terminee.current) return;
    terminee.current = true;
    onFinRef.current();
  };
  const terminerRef = useRef(terminer);
  useEffect(() => {
    const t = setTimeout(() => terminerRef.current(), GARDE_FOU_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <m.div
      aria-hidden="true"
      className="livre-feuille"
      style={{ transformOrigin: `${origine === "gauche" ? "left" : "right"} center` }}
      initial={{ rotateY: de }}
      animate={{ rotateY: a }}
      transition={{ duration: DUREE, ease: [0.45, 0.05, 0.25, 1] }}
      onAnimationComplete={terminer}
    >
      <div className="livre-face livre-page">{recto}</div>
      <div className="livre-face livre-dos livre-verso">{verso}</div>
    </m.div>
  );
}
