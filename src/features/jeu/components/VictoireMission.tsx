"use client";

import { useEffect, useState } from "react";
import { Bouton, LienBouton, PortraitGuide } from "@/components/ui";
import { couperAudioguide } from "@/features/audioguide";
import { ROUTES } from "@/lib/constantes";
import { declencherEclat } from "@/lib/eclats";
import { guidePourVisite } from "@/lib/guides";
import { rangPour } from "@/lib/rang";
import { prenomAffiche } from "@/lib/visiteur";
import { useMusee } from "@/store";
import { useObjectifs } from "../lib/objectifs";
import { EcranPlein } from "./EcranPlein";
import { formatTemps, useTempsEcoule } from "./PastilleMission";

/**
 * J1 : la VRAIE fin du jeu, plein écran : « Mission accomplie ! » quand les 4 objectifs sont faits.
 * Score, temps (chrono arrêté), rang, message du guide ; éclats dorés (aucun en mouvement réduit).
 * Reste affiché, même après rechargement, tant qu'on n'a pas choisi :
 * « Voir mon rang dans le livre d'or » (principal) ou « Rejouer » (avec « Nouvelle partie ? »).
 * `surLivre` : affiché sur /reves (le livre est souvent le dernier objectif).
 */
export function VictoireMission({ surLivre = false }: { surLivre?: boolean }) {
  const objectifs = useObjectifs();
  const commencee = useMusee((s) => s.missionCommencee);
  const vue = useMusee((s) => s.victoireVue);
  const score = useMusee((s) => s.score);
  const guide = useMusee((s) => s.guide);
  const billet = useMusee((s) => s.billet);
  const temps = useTempsEcoule();
  const [rejouer, setRejouer] = useState(false);
  const gagne = commencee && objectifs.every((o) => o.fait);
  const visible = gagne && !vue;

  useEffect(() => {
    if (!gagne) return;
    useMusee.getState().arreterChrono();
  }, [gagne]);

  useEffect(() => {
    if (!visible) return;
    void declencherEclat("grand");
    // V2 (phase 3) : l'écran de victoire coupe l'audioguide
    couperAudioguide();
  }, [visible]);

  const g = guidePourVisite(guide);
  const voirRang = () => useMusee.getState().marquerVictoire();
  const nouvellePartie = () => {
    setRejouer(false);
    useMusee.getState().commencerMission();
  };

  if (rejouer) {
    return (
      <EcranPlein
        ouvert={visible}
        titre="Nouvelle partie ?"
        description="Vos souvenirs sauvés et vos points seront remis à zéro. Vos mots dans le livre d'or sont gardés."
        onEchap={() => setRejouer(false)}
      >
        {surLivre ? (
          <LienBouton href={ROUTES.musee} taille="lg" onClick={nouvellePartie}>
            Commencer
          </LienBouton>
        ) : (
          <Bouton taille="lg" onClick={nouvellePartie}>
            Commencer
          </Bouton>
        )}
        <Bouton variante="secondaire" onClick={() => setRejouer(false)}>
          Annuler
        </Bouton>
      </EcranPlein>
    );
  }

  return (
    <EcranPlein
      ouvert={visible}
      titre={
        <>
          Mission accomplie, <bdi>{prenomAffiche(billet)}</bdi> !
        </>
      }
      description="Les souvenirs de 2046 sont sauvés."
    >
      <dl className="font-chiffre grid grid-cols-2 gap-3 text-center">
        <div className="border-ligne rounded-vitre border p-3">
          <dt className="text-encre-douce text-xs uppercase">Score</dt>
          <dd className="m-0 text-3xl font-bold">{score}</dd>
        </div>
        <div className="border-ligne rounded-vitre border p-3">
          <dt className="text-encre-douce text-xs uppercase">Temps</dt>
          <dd className="m-0 text-3xl font-bold">{temps === null ? "—" : formatTemps(temps)}</dd>
        </div>
      </dl>
      <p className="text-center text-lg">
        Votre rang : <strong className="font-titre text-2xl">{rangPour(score)}</strong>
      </p>
      <figure className="m-0 flex items-start gap-3">
        <PortraitGuide guide={g.id} className="size-14 flex-none" />
        <blockquote className="bg-sable border-ligne rounded-vitre m-0 border p-3 text-base leading-relaxed">
          <span className="font-bold">{g.nom} : </span>
          {g.messages.tousSauves}
        </blockquote>
      </figure>
      {surLivre ? (
        <Bouton taille="lg" onClick={voirRang}>
          Voir mon rang dans le livre d&apos;or
        </Bouton>
      ) : (
        <LienBouton href={ROUTES.reves} taille="lg" onClick={voirRang}>
          Voir mon rang dans le livre d&apos;or
        </LienBouton>
      )}
      <Bouton variante="secondaire" onClick={() => setRejouer(true)}>
        Rejouer
      </Bouton>
    </EcranPlein>
  );
}
