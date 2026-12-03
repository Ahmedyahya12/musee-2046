"use client";

import { useState } from "react";
import { propre, type Signature } from "../lib/donnees";

const MAX_ETOILES = 150;

/** Position stable (pseudo-aléatoire) d'une étoile, à partir de son id : pas de hasard au rendu */
function position(id: string): { x: number; y: number } {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return { x: 4 + (h % 92), y: 6 + ((h >>> 8) % 84) };
}

const extrait = (texte: string) => {
  const t = propre(texte);
  return t.length > 60 ? `${t.slice(0, 57)}…` : t;
};

/**
 * « Le ciel des visiteurs » : une étoile par signature (taille selon le score), au survol ou au focus :
 * prénom + extrait du mot. Chaque étoile est un vrai bouton (clavier), l'info est aussi dans son nom.
 */
export function CielVisiteurs({ signatures }: { signatures: Signature[] }) {
  const [active, setActive] = useState<Signature | null>(null);
  const etoiles = signatures.slice(0, MAX_ETOILES);

  return (
    <div className="bg-nuit rounded-vitre relative h-64 overflow-hidden">
      {etoiles.map((s) => {
        const { x, y } = position(s.id);
        const taille = Math.min(26, 8 + Math.round((s.score ?? 0) / 40));
        const nom = propre(s.prenom) || "Un voyageur";
        return (
          <button
            key={s.id}
            type="button"
            aria-label={`${nom} : ${extrait(s.texte)}`}
            onMouseEnter={() => setActive(s)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(s)}
            onBlur={() => setActive(null)}
            className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span
              aria-hidden="true"
              className={`bg-lumiere shadow-lumiere block rounded-full shadow-[0_0_10px] ${s.visible ? "" : "opacity-40"}`}
              style={{ width: taille / 2, height: taille / 2 }}
            />
          </button>
        );
      })}
      {active ? (
        <p
          role="status"
          className="bg-sable-clair text-encre rounded-vitre pointer-events-none absolute inset-x-3 bottom-3 px-3 py-2 text-sm"
        >
          <span className="font-bold">{propre(active.prenom) || "Un voyageur"} : </span>
          {extrait(active.texte)}
        </p>
      ) : null}
    </div>
  );
}
