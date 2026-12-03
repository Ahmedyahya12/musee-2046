"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import {
  arreter,
  lire as lireVoix,
  preparerVoix,
  useVoix,
  voixDisponible,
  type ReglagesVoix,
} from "@/lib/voix";

const rien = () => () => {};

/**
 * Lecture à voix haute avec la Web Speech API (aucune dépendance).
 * V2 (phase 3) : passe par le module partagé `lib/voix.ts` (une seule lecture à la fois, découpage en
 * phrases, voix française). Au démontage, le composant n'arrête QUE la lecture qu'il a lancée :
 * fermer un cartel ne coupe plus l'audioguide, et quitter une page arrête toujours sa propre voix.
 */
export function useLecture() {
  // false côté serveur, vrai si le navigateur sait lire à voix haute
  const disponible = useSyncExternalStore(rien, voixDisponible, () => false);
  const voix = useVoix();
  const enCours = voix.statut === "arret" ? null : voix.cle;
  // Dernière lecture lancée par CE composant
  const lancee = useRef<string | null>(null);

  useEffect(() => {
    preparerVoix();
    const suivi = lancee;
    return () => {
      if (suivi.current) arreter(suivi.current);
    };
  }, []);

  /** `voix` (Sprint 6) : débit et hauteur propres à un guide (facultatif). Même clé : arrête. */
  const lire = useCallback(
    (cle: string, texte: string | string[], reglages?: ReglagesVoix) => {
      if (!disponible) return;
      if (enCours === cle) {
        arreter(cle);
        return;
      }
      lancee.current = cle;
      lireVoix(cle, texte, reglages);
    },
    [disponible, enCours],
  );

  return { disponible, enCours, lire };
}
