"use client";

import type { Taille } from "@/lib/types";
import { useMusee } from "@/store";

const TAILLES: Taille[] = ["normal", "grand", "tres-grand"];

/** V2 (phase 3B) : « Tout lire à voix haute » est remplacé par le lecteur de la visite (LecteurVisite), placé à côté */
export function BarreReglages() {
  const taille = useMusee((s) => s.taille);
  const setTaille = useMusee((s) => s.setTaille);
  const i = TAILLES.indexOf(taille);
  const classeCarre =
    "simple-bouton h-12 min-w-12 rounded-bouton border-[1.5px] border-encre bg-white px-4 font-bold disabled:opacity-40";

  return (
    <div role="toolbar" aria-label="Réglages de lecture" className="flex flex-wrap gap-2.5">
      <button
        type="button"
        onClick={() => setTaille(TAILLES[Math.max(i - 1, 0)])}
        disabled={i === 0}
        aria-label="Réduire la taille du texte"
        className={classeCarre}
      >
        A−
      </button>
      <button
        type="button"
        onClick={() => setTaille(TAILLES[Math.min(i + 1, TAILLES.length - 1)])}
        disabled={i === TAILLES.length - 1}
        aria-label="Agrandir la taille du texte"
        className={`${classeCarre} text-xl`}
      >
        A+
      </button>
    </div>
  );
}
