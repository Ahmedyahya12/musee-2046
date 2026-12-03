"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const rien = () => () => {};

/** Lecture à voix haute avec la Web Speech API (aucune dépendance). */
export function useLecture() {
  // false côté serveur, vrai si le navigateur sait lire à voix haute
  const disponible = useSyncExternalStore(
    rien,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [enCours, setEnCours] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  /** `voix` (Sprint 6) : débit et hauteur propres à un guide (facultatif). */
  const lire = useCallback(
    (cle: string, texte: string, voix?: { rate: number; pitch: number }) => {
      if (!disponible) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      if (enCours === cle) {
        setEnCours(null);
        return;
      }
      const u = new SpeechSynthesisUtterance(texte);
      u.lang = "fr-FR";
      u.rate = voix?.rate ?? 0.95;
      u.pitch = voix?.pitch ?? 1;
      u.onend = () => setEnCours(null);
      u.onerror = () => setEnCours(null);
      setEnCours(cle);
      synth.speak(u);
    },
    [disponible, enCours],
  );

  return { disponible, enCours, lire };
}
