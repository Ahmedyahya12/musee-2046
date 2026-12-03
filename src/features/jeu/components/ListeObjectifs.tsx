"use client";

import { FUTUR } from "@/lib/oeuvres";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import { useMusee, type EtatMusee } from "@/store";
import {
  NOMS_COURTS,
  ORDRE_SALLES,
  premierStandNonVisite,
  standsDe,
  useObjectifs,
  vuesDans,
} from "../lib/objectifs";
import { estMobile, replierMission } from "../lib/panneau";

/** Œuvres vues par salle (dans l'ordre de ORDRE_SALLES), en une chaîne : pas de re-rendu inutile */
const vuesTexte = (s: EtatMusee) =>
  ORDRE_SALLES.map((salle) => (s.missionCommencee ? vuesDans(s, salle) : 0)).join(",");

/** Choix de salle de l'écran de départ : sélection locale, sans fermer l'écran ni lancer la mission */
export type ChoixSalle = { choisie: Salle | null; onChoisir: (salle: Salle | null) => void };

type PropsPastilles = {
  /** Salle sélectionnée (aria-pressed) */
  choisie: Salle | null;
  /** Clic sur une salle non complète */
  onChoisir: (salle: Salle) => void;
  /** Phrase au-dessus des pastilles */
  intro: string;
  /** Fin de l'aria-label : ce que fait le clic */
  action: string;
};

/**
 * V2 (phase 1) : objectif « Visiter toutes les œuvres d'une salle » = N'IMPORTE QUELLE salle.
 * Toutes les salles en pastilles avec leur progression (« Santé 1/3 »), noms courts partout.
 * Une salle complète n'est pas cliquable (style terminé, « salle complète » lu).
 */
function PastillesSalles({ choisie, onChoisir, intro, action }: PropsPastilles) {
  const vues = useMusee(vuesTexte).split(",").map(Number);

  return (
    <div className="flex flex-col">
      <span className="text-encre-douce text-sm">{intro}</span>
      <ul aria-label="Progression par salle" className="m-0 flex list-none flex-wrap gap-x-1 p-0">
        {ORDRE_SALLES.map((salle, i) => {
          const total = standsDe(salle).length;
          if (total === 0) return null;
          const n = vues[i] ?? 0;
          const complete = n >= total;
          const selectionnee = choisie === salle;
          // Complète : style « terminé » (encre). Sélectionnée : fond plein de la couleur de la salle
          // (encre dessus ≥ 4,5:1, voir tokens.css), bordure encre épaisse et point encre plein :
          // la sélection ne repose jamais sur la couleur seule.
          const style = complete
            ? "border-2 border-encre bg-encre text-sable-clair"
            : selectionnee
              ? `border-[3px] border-encre ${SALLES[salle].classeFond} text-encre`
              : "border-2 border-ligne bg-sable-clair text-encre";
          // Survol discret, seulement sur une pastille cliquable (le bouton porte la classe `group`)
          const survol = complete
            ? ""
            : selectionnee
              ? "group-hover:shadow-vitre-sm"
              : "group-hover:border-encre-douce group-hover:bg-white group-hover:shadow-vitre-sm";
          const contenu = (
            <span
              className={`font-texte inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold transition-shadow motion-reduce:transition-none ${style} ${survol}`}
            >
              <span
                aria-hidden="true"
                className={`${selectionnee && !complete ? "bg-encre" : SALLES[salle].classeFond} size-2.5 flex-none rounded-full`}
              />
              <span aria-hidden="true">{NOMS_COURTS[salle]}</span>
              <span className="sr-only">Salle {SALLES[salle].nom} :</span>
              <span className="font-chiffre font-bold">
                {n}/{total}
              </span>
              {complete ? <span aria-hidden="true">✓</span> : null}
            </span>
          );
          return (
            <li key={salle}>
              {complete ? (
                <span title={SALLES[salle].nom} className="inline-flex min-h-11 cursor-default items-center">
                  {contenu}
                  <span className="sr-only"> : salle complète{selectionnee ? " (salle choisie)" : ""}</span>
                </span>
              ) : (
                <button
                  type="button"
                  aria-pressed={selectionnee}
                  title={SALLES[salle].nom}
                  aria-label={`Salle ${SALLES[salle].nom} : ${n} œuvre${n > 1 ? "s" : ""} vue${n > 1 ? "s" : ""} sur ${total}. ${action}`}
                  onClick={() => onChoisir(salle)}
                  className="group inline-flex min-h-11 cursor-pointer items-center rounded-full"
                >
                  {contenu}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Panneau Mission et Menu : la salle choisie est celle du store (suivie par le guide, arche en 3D).
 * Un clic la choisit et mène la caméra à son premier stand non visité (progression gardée).
 */
function PastillesSallesMission() {
  const choisie = useMusee((s) => (s.missionCommencee && s.pavillon !== "libre" ? s.pavillon : null));
  const aller = (salle: Salle) => {
    const etat = useMusee.getState();
    const prochain = premierStandNonVisite(etat, salle);
    if (!prochain) return;
    etat.choisirPavillon(salle);
    etat.viser(prochain.id);
    // Mobile : la feuille Mission se replie pour laisser voir le chemin jusqu'au stand
    if (estMobile()) replierMission();
  };
  return (
    <PastillesSalles
      choisie={choisie}
      onChoisir={aller}
      intro="N'importe quelle salle :"
      action="Aller à la prochaine œuvre de cette salle"
    />
  );
}

/** Souvenirs sauvés, en une chaîne (valeur simple : pas de re-rendu inutile) */
const sauvesTexte = (s: { souvenirsSauves: string[]; missionCommencee: boolean }) =>
  s.missionCommencee ? s.souvenirsSauves.join(",") : "";

/**
 * Une pastille par souvenir du futur, avec son année : pleine = sauvé, grise = à sauver.
 * Une pastille grise est un bouton : la caméra va au stand (le clic sur le stand le sauve).
 */
function PastillesSouvenirs() {
  const sauves = useMusee(sauvesTexte).split(",");
  return (
    <ul aria-label="Souvenirs du futur" className="m-0 grid list-none grid-cols-5 gap-1 p-0">
      {FUTUR.map((o) => {
        const sauve = sauves.includes(o.id);
        const pastille = `font-chiffre rounded-full border-2 px-2 py-0.5 text-xs font-bold ${sauve ? "border-encre bg-encre text-sable-clair" : "border-brume bg-sable-clair text-encre-douce"}`;
        return (
          <li key={o.id}>
            {sauve ? (
              <span className="inline-flex min-h-11 items-center">
                <span className={pastille}>
                  {o.annee}
                  <span className="sr-only"> : {o.titre}, sauvé</span>
                </span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => useMusee.getState().viser(o.id)}
                aria-label={`Aller au souvenir de ${o.annee} à sauver : ${o.titre}`}
                className="inline-flex min-h-11 items-center"
              >
                <span aria-hidden="true" className={pastille}>
                  {o.annee}
                </span>
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** J1 : objectifs cochés (✓) ou non (cercle) ; l'état est aussi écrit en toutes lettres pour les lecteurs d'écran. */
type Props = {
  compacte?: boolean;
  /** Pastilles des souvenirs (années) sous l'objectif « souvenirs » (panneau Mission) */
  pastilles?: boolean;
  /**
   * Écran de départ : choix local de la première salle (sans fermer l'écran ni lancer la mission).
   * Sans lui (panneau Mission, Menu) : salle du store, un clic mène à son premier stand non visité.
   */
  choixDepart?: ChoixSalle;
};

export function ListeObjectifs({ compacte = false, pastilles = false, choixDepart }: Props) {
  const objectifs = useObjectifs();
  return (
    <ul className={`m-0 flex list-none flex-col p-0 ${compacte ? "gap-1 text-sm" : "gap-2 text-base"}`}>
      {objectifs.map((o) => (
        <li key={o.id} className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className={`mt-0.5 grid size-5 flex-none place-items-center rounded-full border-2 text-xs font-bold ${o.fait ? "border-encre bg-encre text-sable-clair" : "border-encre-douce"}`}
          >
            {o.fait ? "✓" : ""}
          </span>
          <div>
            {o.libelle}
            {o.detail ? <span className="font-chiffre text-encre-douce"> · {o.detail}</span> : null}
            <span className="sr-only">{o.fait ? " : fait" : " : à faire"}</span>
            {pastilles && o.id === "souvenirs" ? <PastillesSouvenirs /> : null}
            {o.id === "pavillon" ? (
              choixDepart ? (
                <PastillesSalles
                  choisie={choixDepart.choisie}
                  // Nouveau clic sur la salle choisie : retour à la visite libre
                  onChoisir={(salle) => choixDepart.onChoisir(salle === choixDepart.choisie ? null : salle)}
                  intro="Choisissez votre première salle (vous pourrez en changer)"
                  action="Choisir cette salle"
                />
              ) : (
                <PastillesSallesMission />
              )
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
