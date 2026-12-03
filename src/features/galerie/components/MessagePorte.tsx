"use client";

import { useEffect, useState } from "react";
import { IconeFermer } from "@/components/ui";
import { ANNEE_PORTE } from "@/lib/constantes";
import { useMusee } from "@/store";

const DUREE_AFFICHAGE = 5000;

/**
 * V2 (phase 1) : marge (en années) pour repasser la Porte vers le passé. Sans elle, une caméra qui
 * oscille autour de 2026 (défilement, inertie) répétait le message à chaque petit aller-retour.
 */
const MARGE_RETOUR = 0.5;

type Sens = "futur" | "passe";

/** Textes exacts (V2, phase 1) */
const TEXTES: Record<Sens, string> = {
  futur: `Vous franchissez la Porte de ${ANNEE_PORTE} : bienvenue dans le futur`,
  passe: "Vous repassez la Porte : retour dans le passé",
};

/**
 * US-3.1 : message de la Porte, UNE fois par passage, dans les deux sens.
 * Jamais au chargement ni à la remise à zéro : l'abonnement est posé dans un useEffect,
 * donc APRÈS la remise à zéro faite par Galerie (useLayoutEffect).
 * V2 (phase 1) : le côté de la Porte n'est mis à jour qu'à un vrai passage (marge au retour) ;
 * « Bravo ! … » (objectif atteint) passe avant et partage la même région : un seul message à la fois.
 */
export function MessagePorte() {
  const [sens, setSens] = useState<Sens | null>(null);

  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    // Côté de la Porte où se trouve le visiteur, changé seulement à un vrai passage
    let cote: Sens = useMusee.getState().annee >= ANNEE_PORTE ? "futur" : "passe";
    const desabonner = useMusee.subscribe((etat, avant) => {
      // Un Bravo efface le message de la Porte en cours : il ne réapparaît pas après
      if (etat.bravo && etat.bravo !== avant.bravo) {
        setSens(null);
        clearTimeout(minuteur);
      }
      if (etat.annee === avant.annee) return;
      const passage: Sens | null =
        cote === "passe" && etat.annee >= ANNEE_PORTE
          ? "futur"
          : cote === "futur" && etat.annee < ANNEE_PORTE - MARGE_RETOUR
            ? "passe"
            : null;
      if (!passage) return;
      cote = passage;
      clearTimeout(minuteur);
      // Le PREMIER franchissement de la mission valide l'objectif « Porte » :
      // seul le message « Bravo ! … » s'affiche alors (jamais deux messages en même temps)
      const objectifPorte =
        etat.missionCommencee && avant.anneeMaxMission < ANNEE_PORTE && etat.anneeMaxMission >= ANNEE_PORTE;
      if (objectifPorte) {
        setSens(null);
        return;
      }
      setSens(passage);
      minuteur = setTimeout(() => setSens(null), DUREE_AFFICHAGE);
    });
    return () => {
      desabonner();
      clearTimeout(minuteur);
    };
  }, []);

  const bravo = useMusee((s) => s.bravo?.texte ?? null);
  const texte = bravo ?? (sens ? TEXTES[sens] : null);
  // V2 (phase 3) : le message peut être fermé (✕) avant la fin de ses 5 s
  const fermer = () => {
    if (bravo) useMusee.getState().annoncerBravo(null);
    setSens(null);
  };

  return (
    <div className="flex justify-center">
      {/* Fond lumière bordé de porte : encre sur lumière très contrasté. La région annoncée (polite)
          ne contient que le texte : le bouton ✕ est à côté, il n'est pas relu. */}
      <div
        className={
          texte
            ? "bg-lumiere text-encre border-porte rounded-vitre pointer-events-auto flex max-w-md items-center border-2 pl-4"
            : undefined
        }
      >
        <div role="status" aria-live="polite" aria-atomic="true">
          {texte ? <p className="m-0 py-2 text-center font-semibold">{texte}</p> : null}
        </div>
        {texte ? (
          <button
            type="button"
            aria-label="Fermer le message"
            onClick={fermer}
            className="grid size-11 flex-none place-items-center"
          >
            <IconeFermer taille={18} />
          </button>
        ) : null}
      </div>
    </div>
  );
}
