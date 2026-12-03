"use client";

import { Dialog, IconeSalle } from "@/components/ui";
import { SALLES } from "@/lib/salles";
import { useMusee, type EtatMusee } from "@/store";
import type { Pavillon } from "@/store/sliceJeu";
import { ORDRE_SALLES, salleComplete, standsDe, vuesDans } from "../lib/objectifs";

/** Salles complétées, en une chaîne (valeur simple : pas de re-rendu inutile) */
const completes = (s: EtatMusee) => ORDRE_SALLES.filter((salle) => salleComplete(s, salle)).join(",");

const classeCarte =
  "rounded-vitre border-ligne shadow-vitre-sm hover:shadow-vitre-md aria-pressed:border-encre flex min-h-11 w-full items-center gap-3 border-2 bg-white p-3 text-left transition-shadow aria-pressed:border-[3px]";

/**
 * J2 : « Choisissez un pavillon » : 5 cartes (couleur + icône + nom + nombre de stands + badge si
 * complété) et « Visite libre ». Choisir un pavillon illumine ses stands (arches) et atténue les autres.
 * Ouverte au départ de la mission, depuis la légende des salles et depuis le Menu.
 */
export function CartePavillons() {
  const ouverte = useMusee((s) => s.carteOuverte);
  const actuel = useMusee((s) => s.pavillon);
  const faites = useMusee(completes).split(",");
  const vuesTexte = useMusee((s) => ORDRE_SALLES.map((salle) => vuesDans(s, salle)).join(","));
  const vues = Object.fromEntries(ORDRE_SALLES.map((salle, i) => [salle, Number(vuesTexte.split(",")[i])]));
  const choisir = (p: Pavillon) => useMusee.getState().choisirPavillon(p);

  return (
    <Dialog
      ouvert={ouverte}
      onChange={(o) => useMusee.getState().ouvrirCarte(o)}
      titre="Choisissez une salle"
      description="Ses œuvres s'illuminent sur le chemin ; votre guide vous montre la prochaine."
    >
      <ul className="mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
        {ORDRE_SALLES.map((salle) => {
          const n = standsDe(salle).length;
          const fait = faites.includes(salle);
          return (
            <li key={salle}>
              <button
                type="button"
                aria-pressed={actuel === salle}
                onClick={() => choisir(salle)}
                className={classeCarte}
              >
                <span
                  aria-hidden="true"
                  className={`${SALLES[salle].classeFond} text-encre grid size-12 flex-none place-items-center rounded-full`}
                >
                  <IconeSalle salle={salle} taille={26} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-titre text-lg leading-tight font-semibold">{SALLES[salle].nom}</span>
                  <span className="text-encre-douce text-sm">
                    {vues[salle]}/{n} œuvre{n > 1 ? "s" : ""} vue{vues[salle] > 1 ? "s" : ""}
                  </span>
                </span>
                <span className="flex flex-none flex-col items-end gap-1">
                  {actuel === salle ? (
                    <span className="border-encre rounded-full border-2 px-2 py-0.5 text-xs font-bold">
                      Choisie ✓
                    </span>
                  ) : null}
                  {fait ? (
                    <span className="bg-encre text-sable-clair rounded-full px-2 py-1 text-xs font-bold">
                      Complété ✓
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            aria-pressed={actuel === "libre"}
            onClick={() => choisir("libre")}
            className={classeCarte}
          >
            <span
              aria-hidden="true"
              className="bg-lumiere text-encre font-chiffre grid size-12 flex-none place-items-center rounded-full text-sm font-bold"
            >
              2026
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-titre text-lg leading-tight font-semibold">Visite libre</span>
              <span className="text-encre-douce text-sm">
                Tout le chemin, jusqu&apos;à la Porte et au-delà
              </span>
            </span>
          </button>
        </li>
      </ul>
    </Dialog>
  );
}
