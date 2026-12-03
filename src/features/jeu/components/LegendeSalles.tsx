"use client";

import { IconeSalle } from "@/components/ui";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";

const ORDRE = Object.keys(SALLES) as Salle[];

/**
 * Sprint 10 (lot 2) : légende compacte des salles (pastille de couleur + icône + nom :
 * la couleur n'est jamais seule). Avec `onChoisir`, chaque salle est un bouton qui ouvre la
 * Carte des pavillons ; sans, une simple liste.
 */
export function LegendeSalles({ onChoisir }: { onChoisir?: (salle: Salle) => void }) {
  return (
    <ul
      aria-label={`Les ${ORDRE.length} salles du musée`}
      className="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0"
    >
      {ORDRE.map((salle) => {
        const contenu = (
          <>
            <span
              aria-hidden="true"
              className={`${SALLES[salle].classeFond} size-3 flex-none rounded-full`}
            />
            <IconeSalle salle={salle} taille={16} />
            <span>{SALLES[salle].nom}</span>
          </>
        );
        return (
          <li key={salle}>
            {onChoisir ? (
              <button
                type="button"
                onClick={() => onChoisir(salle)}
                aria-label={`Salle ${SALLES[salle].nom} : ouvrir la carte des salles`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-medium hover:underline"
              >
                {contenu}
              </button>
            ) : (
              <span className="inline-flex min-h-8 items-center gap-1.5 text-sm font-medium">{contenu}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
