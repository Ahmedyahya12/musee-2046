"use client";

import { FUTUR } from "@/lib/oeuvres";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import { useMusee, type EtatMusee } from "@/store";
import { ORDRE_SALLES, standsDe, useObjectifs, vuesDans } from "../lib/objectifs";
import { estMobile, replierMission } from "../lib/panneau";

/**
 * Noms courts des salles sur les pastilles (écran de départ, Mission, Menu) : deux lignes de
 * pastilles au plus dans le panneau. Le nom complet reste dans aria-label et title.
 */
const NOMS_COURTS: Record<Salle, string> = {
  numerique: "Numérique",
  sante: "Santé",
  environnement: "Environnement",
  espace: "Espace",
  education: "Éducation",
};

/** Œuvres vues par salle (dans l'ordre de ORDRE_SALLES), en une chaîne : pas de re-rendu inutile */
const vuesTexte = (s: EtatMusee) =>
  ORDRE_SALLES.map((salle) => (s.missionCommencee ? vuesDans(s, salle) : 0)).join(",");

/**
 * V2 (phase 1) : objectif « Visiter toutes les œuvres d'une salle » = N'IMPORTE QUELLE salle.
 * Toutes les salles en pastilles avec leur progression (« Santé 1/3 »), même texte partout.
 * - `cliquables` (panneau Mission, Menu) : une pastille mène au premier stand non visité de la salle
 *   (la salle est aussi choisie : ses stands s'illuminent, le guide la suit) ;
 * - sinon (écran de départ) : lecture seule, seul « Commencer la mission » lance la mission.
 */
function PastillesSalles({ cliquables }: { cliquables: boolean }) {
  const vues = useMusee(vuesTexte).split(",").map(Number);
  // Salle choisie (celle que suit le guide et dont l'arche s'illumine en 3D)
  const choisie = useMusee((s) => (s.missionCommencee && s.pavillon !== "libre" ? s.pavillon : null));
  const aller = (salle: Salle) => {
    const etat = useMusee.getState();
    const prochain = standsDe(salle).find((o) => !etat.standsVisites.includes(o.id));
    if (!prochain) return;
    etat.choisirPavillon(salle);
    etat.viser(prochain.id);
    // Mobile : la feuille Mission se replie pour laisser voir le chemin jusqu'au stand
    if (estMobile()) replierMission();
  };

  return (
    <div className="flex flex-col">
      <span className="text-encre-douce text-sm">N&apos;importe quelle salle :</span>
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
          const cliquable = cliquables && !complete;
          // Survol discret, seulement sur une pastille cliquable (le bouton porte la classe `group`)
          const survol = !cliquable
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
              {cliquable ? (
                <button
                  type="button"
                  aria-pressed={selectionnee}
                  title={SALLES[salle].nom}
                  onClick={() => aller(salle)}
                  aria-label={`Salle ${SALLES[salle].nom} : ${n} œuvre${n > 1 ? "s" : ""} vue${n > 1 ? "s" : ""} sur ${total}. Aller à la prochaine œuvre de cette salle`}
                  className="group inline-flex min-h-11 cursor-pointer items-center rounded-full"
                >
                  {contenu}
                </button>
              ) : (
                <span title={SALLES[salle].nom} className="inline-flex min-h-11 cursor-default items-center">
                  {contenu}
                  <span className="sr-only">
                    {complete ? " : salle complète" : ""}
                    {selectionnee ? " (salle choisie)" : ""}
                  </span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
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
  /** Pastilles de salles cliquables (panneau Mission, Menu) ; lecture seule sur l'écran de départ */
  sallesCliquables?: boolean;
};

export function ListeObjectifs({ compacte = false, pastilles = false, sallesCliquables = false }: Props) {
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
            {o.id === "pavillon" ? <PastillesSalles cliquables={sallesCliquables} /> : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
