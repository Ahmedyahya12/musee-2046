"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * Chiffre qui monte de 0 à sa valeur (≈ 1,2 s). Écrit directement dans le DOM (aucun re-rendu par
 * image). Mouvement réduit : la valeur finale tout de suite. Le vrai chiffre est toujours lisible.
 */
export function Compteur({ valeur, suffixe = "" }: { valeur: number; suffixe?: string }) {
  const reduit = useReducedMotion() ?? false;
  const noeud = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = noeud.current;
    if (!el) return;
    if (reduit) {
      el.textContent = `${valeur}${suffixe}`;
      return;
    }
    const controle = animate(0, valeur, {
      duration: 1.2,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffixe}`;
      },
    });
    return () => controle.stop();
  }, [valeur, suffixe, reduit]);

  return (
    <span ref={noeud}>
      {valeur}
      {suffixe}
    </span>
  );
}
