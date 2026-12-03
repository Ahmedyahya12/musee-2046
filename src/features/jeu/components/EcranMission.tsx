"use client";

import { useState } from "react";
import { Bouton, PortraitGuide } from "@/components/ui";
import { guidePourVisite } from "@/lib/guides";
import type { Salle } from "@/lib/types";
import { prenomAffiche } from "@/lib/visiteur";
import { useMusee, type EtatMusee } from "@/store";
import { NOMS_COURTS, premierStandNonVisite } from "../lib/objectifs";
import { ID_BOUTON_MENU } from "../lib/panneau";
import { EcranPlein, IconeJouer } from "./EcranPlein";
import { ListeObjectifs } from "./ListeObjectifs";

/** Une progression existe déjà (mission commencée, souvenirs, points) : on demande avant d'effacer */
const aUneProgression = (s: EtatMusee) =>
  s.missionCommencee || s.score > 0 || s.souvenirsSauves.length > 0 || s.standsVisites.length > 0;

/** Salle choisie de la mission en cours (reprise, rechargement), sinon aucune */
const salleEnCours = (s: EtatMusee): Salle | null =>
  s.missionCommencee && s.pavillon !== "libre" ? s.pavillon : null;

/**
 * Applique la salle choisie (ou la visite libre) et mène la caméra à son premier stand non visité.
 * Ne remet rien à zéro : la progression est gardée.
 */
function allerALaSalle(salle: Salle | null) {
  const etat = useMusee.getState();
  if (!salle) {
    etat.choisirPavillon("libre");
    return;
  }
  etat.choisirPavillon(salle);
  const prochain = premierStandNonVisite(useMusee.getState(), salle);
  if (prochain) etat.viser(prochain.id);
}

/**
 * J1 : ÉCRAN DE DÉPART, plein écran (voile nuit), avec le guide qui parle et les 4 objectifs.
 * Affiché dès que le guide est choisi et que la mission n'est pas commencée — quelle que soit la
 * façon d'arriver (accueil, /guide, rechargement, ancienne sauvegarde) — et quand on le rouvre depuis
 * le Menu. Avant de commencer, rien ne le ferme (ni Échap, ni un clic à côté) : pas de scène vide.
 * V2 (phase 1) : on y choisit sa première salle (pastilles, sans fermer l'écran ni lancer la mission).
 * - Pas de mission : « Commencer par la salle X » (ou « Commencer la mission », visite libre).
 * - Mission en cours : « Continuer la mission » (principal) applique la salle si elle a changé, sans
 *   rien remettre à zéro ; « Recommencer… » est secondaire et passe par « Nouvelle partie ? ».
 */
export function EcranMission() {
  const guide = useMusee((s) => s.guide);
  const billet = useMusee((s) => s.billet);
  const enCours = useMusee((s) => s.missionCommencee);
  const visible = useMusee((s) => s.guide !== null && (s.ecranMission || !s.missionCommencee));
  const salleActuelle = useMusee(salleEnCours);
  // Ouvert à la demande (« Revoir la mission » / « Commencer la mission » du Menu, qui s'est refermé) :
  // à la fermeture, le focus revient au bouton « Menu » (le bouton d'origine a disparu avec le Menu)
  const demande = useMusee((s) => s.ecranMission);
  const [ouvertDepuisMenu, setOuvertDepuisMenu] = useState(demande);
  const focusApresFermeture = () => (ouvertDepuisMenu ? document.getElementById(ID_BOUTON_MENU) : null);
  const [confirmer, setConfirmer] = useState(false);
  const [choix, setChoix] = useState<Salle | null>(salleActuelle);
  // À chaque ouverture (ajustement pendant le rendu) : la sélection repart de la salle de la mission
  // en cours, et on retient si l'écran a été demandé depuis le Menu
  const [visibleAvant, setVisibleAvant] = useState(visible);
  if (visible !== visibleAvant) {
    setVisibleAvant(visible);
    if (visible) {
      setChoix(salleActuelle);
      setOuvertDepuisMenu(demande);
    }
  }

  const g = guidePourVisite(guide);
  const parole = g.etapes.bienvenue ?? "Les souvenirs de 2046 s'effacent. Aidez-moi à les sauver !";
  const nomChoix = choix ? NOMS_COURTS[choix] : null;

  const fermer = () => {
    setConfirmer(false);
    useMusee.getState().ouvrirEcranMission(false);
  };
  /** Mission en cours : la salle change si besoin, rien n'est remis à zéro */
  const continuer = () => {
    if (choix !== salleActuelle) allerALaSalle(choix);
    fermer();
  };
  const commencer = () => {
    if (!confirmer && aUneProgression(useMusee.getState())) {
      setConfirmer(true);
      return;
    }
    setConfirmer(false);
    // Mêmes règles qu'avant (chrono, objectifs remis à zéro), puis la salle choisie et son 1er stand
    useMusee.getState().commencerMission();
    allerALaSalle(choix);
  };

  if (confirmer) {
    return (
      <EcranPlein
        ouvert={visible}
        titre="Nouvelle partie ?"
        description="Vos souvenirs sauvés et vos points seront remis à zéro. Vos mots dans le livre d'or sont gardés."
        onEchap={() => setConfirmer(false)}
        focusApresFermeture={focusApresFermeture}
      >
        <Bouton taille="lg" onClick={commencer}>
          {nomChoix ? `Commencer par la salle ${nomChoix}` : "Commencer"}
        </Bouton>
        <Bouton variante="secondaire" onClick={() => setConfirmer(false)}>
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
          Votre mission, <bdi>{prenomAffiche(billet)}</bdi>
        </>
      }
      description="Sauvez les souvenirs de 2046 avant que le sable ne les efface."
      onEchap={enCours ? fermer : undefined}
      focusApresFermeture={focusApresFermeture}
    >
      <figure className="m-0 flex items-start gap-3">
        <PortraitGuide guide={g.id} className="size-16 flex-none" />
        <blockquote className="bg-sable border-ligne rounded-vitre m-0 border p-3 text-base leading-relaxed">
          <span className="font-bold">{g.nom} : </span>
          {parole}
        </blockquote>
      </figure>
      <ListeObjectifs choixDepart={{ choisie: choix, onChoisir: setChoix }} />
      {enCours ? (
        <>
          <Bouton taille="lg" onClick={continuer}>
            <IconeJouer />
            Continuer la mission
          </Bouton>
          <Bouton variante="secondaire" onClick={commencer}>
            {nomChoix ? `Recommencer par la salle ${nomChoix}` : "Recommencer la mission"}
          </Bouton>
        </>
      ) : (
        <Bouton taille="lg" onClick={commencer}>
          <IconeJouer />
          {nomChoix ? `Commencer par la salle ${nomChoix}` : "Commencer la mission"}
        </Bouton>
      )}
    </EcranPlein>
  );
}
