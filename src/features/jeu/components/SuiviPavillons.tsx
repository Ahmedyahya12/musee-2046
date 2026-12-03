"use client";

import { useEffect } from "react";
import { SALLES } from "@/lib/salles";
import { useMusee } from "@/store";
import { POINTS } from "@/store/sliceJeu";
import { ORDRE_SALLES, salleComplete } from "../lib/objectifs";

/**
 * J7 : +50 et badge de salle quand un pavillon est complet (tous ses stands visités).
 * Hors du store (qui ne connaît pas les œuvres) : on écoute les stands visités.
 * `gagner` a une clé unique : un pavillon ne rapporte qu'une fois. N'affiche rien.
 */
export function SuiviPavillons() {
  useEffect(() => {
    const verifier = () => {
      const etat = useMusee.getState();
      for (const salle of ORDRE_SALLES) {
        if (salleComplete(etat, salle)) {
          etat.gagner(`pavillon:${salle}`, POINTS.pavillon, `Salle ${SALLES[salle].nom} complétée`);
        }
      }
    };
    verifier();
    return useMusee.subscribe((s, avant) => {
      if (s.standsVisites !== avant.standsVisites) verifier();
    });
  }, []);
  return null;
}
