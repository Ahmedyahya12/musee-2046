"use client";

import { useEffect, useState } from "react";
import { ANNEE_PORTE } from "@/lib/constantes";
import { guidePourMessages, useGuideChoisi } from "@/lib/guides";
import { useMusee } from "@/store";

const DUREE_AFFICHAGE = 5000;

type Sens = "futur" | "passe";

/**
 * US-3.1 : « Vous franchissez la Porte », une fois par franchissement, dans les deux sens.
 * Jamais au chargement ni à la remise à zéro : l'abonnement est posé dans un useEffect,
 * donc APRÈS la remise à zéro faite par Galerie (useLayoutEffect).
 */
export function MessagePorte() {
  const [sens, setSens] = useState<Sens | null>(null);
  const guide = useGuideChoisi();

  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    const desabonner = useMusee.subscribe((etat, avant) => {
      // Un Bravo efface le message de la Porte en cours : il ne réapparaît pas après
      if (etat.bravo && etat.bravo !== avant.bravo) {
        setSens(null);
        clearTimeout(minuteur);
      }
      const avantAuDela = avant.annee >= ANNEE_PORTE;
      const apresAuDela = etat.annee >= ANNEE_PORTE;
      if (avantAuDela === apresAuDela) return;
      // V2 (phase 1) : le PREMIER franchissement de la mission valide l'objectif « Porte » :
      // seul le message « Bravo ! … » s'affiche alors (jamais deux messages en même temps)
      const objectifPorte =
        etat.missionCommencee && avant.anneeMaxMission < ANNEE_PORTE && etat.anneeMaxMission >= ANNEE_PORTE;
      if (objectifPorte) {
        setSens(null);
        clearTimeout(minuteur);
        return;
      }
      setSens(apresAuDela ? "futur" : "passe");
      clearTimeout(minuteur);
      minuteur = setTimeout(() => setSens(null), DUREE_AFFICHAGE);
    });
    return () => {
      desabonner();
      clearTimeout(minuteur);
    };
  }, []);

  // V2 (phase 1) : « Bravo ! … Prochain objectif : … » (mode jeu) passe AVANT le message de la Porte,
  // dans la même région : un seul message visible et annoncé à la fois
  const bravo = useMusee((s) => s.bravo?.texte ?? null);

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="flex justify-center">
      {bravo ? (
        <p className="bg-lumiere text-encre border-porte rounded-vitre max-w-md border-2 px-4 py-2 text-center font-semibold">
          {bravo}
        </p>
      ) : sens ? (
        // Fond lumière bordé de porte : encre sur lumière très contrasté (encre sur porte, 4,77:1, était déjà conforme)
        <p className="bg-lumiere text-encre border-porte rounded-vitre flex flex-col items-center border-2 px-4 py-2 text-center">
          <strong className="font-semibold">Vous franchissez la Porte</strong>
          <span className="text-sm">
            {/* C4 (Sprint 6) : dans le ton du guide choisi ; neutre en visite libre ou sans choix */}
            {sens === "futur" ? guidePourMessages(guide).messages.porte : "Retour dans le passé."}
          </span>
        </p>
      ) : null}
    </div>
  );
}
