"use client";

import type { ReactNode } from "react";
import { Vitre } from "@/components/ui";
import { chiffres, parJour, partsGuides, type Signature } from "../lib/donnees";
import { CielVisiteurs } from "./CielVisiteurs";
import { Compteur } from "./Compteur";
import { DunesDuTemps } from "./DunesDuTemps";
import { GuidesPreferes } from "./GuidesPreferes";
import { Registre } from "./Registre";

type Props = {
  signatures: Signature[];
  statut: string;
  onVisibilite: (s: Signature, visible: boolean) => void;
  onSupprimer: (s: Signature) => void;
  deconnexion: ReactNode;
};

/** Section du bureau sur papier (pas une vitre : 4 vitres au plus sur l'écran) */
function Panneau({ titre, id, children }: { titre: string; id: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="bg-sable-clair border-ligne rounded-vitre shadow-vitre-sm flex flex-col gap-4 border p-4 sm:p-6"
    >
      <h2 id={id} className="font-titre text-2xl font-semibold">
        {titre}
      </h2>
      {children}
    </section>
  );
}

/**
 * Le tableau de bord créatif du conservateur : 4 vitrines de chiffres, les dunes du temps,
 * les guides préférés, le ciel des visiteurs et le registre. Tout est calculé ici, côté navigateur.
 */
export function TableauDeBord({ signatures, statut, onVisibilite, onSupprimer, deconnexion }: Props) {
  const c = chiffres(signatures);
  const vitrines = [
    { libelle: "Signatures", valeur: c.total, suffixe: "" },
    { libelle: "Aujourd'hui", valeur: c.aujourdhui, suffixe: "" },
    { libelle: "Missions accomplies", valeur: c.missions, suffixe: " %" },
    { libelle: "Score moyen", valeur: c.scoreMoyen, suffixe: "" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Vitre as="header" className="flex flex-col gap-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-titre text-3xl font-semibold sm:text-4xl">Bonjour, conservateur</h1>
          {deconnexion}
        </div>
        <dl className="m-0 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {vitrines.map((v) => (
            <div key={v.libelle} className="bg-sable-clair border-or rounded-vitre border-2 p-3 text-center">
              <dt className="text-encre-douce text-sm font-medium">{v.libelle}</dt>
              <dd className="font-chiffre m-0 text-3xl font-bold sm:text-4xl">
                <Compteur valeur={v.valeur} suffixe={v.suffixe} />
              </dd>
            </div>
          ))}
        </dl>
        <p role="status" className="text-encre min-h-6 font-medium">
          {statut}
        </p>
      </Vitre>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panneau titre="Les dunes du temps" id="titre-dunes">
          <DunesDuTemps jours={parJour(signatures)} />
        </Panneau>
        <Panneau titre="Les guides préférés" id="titre-guides">
          <GuidesPreferes parts={partsGuides(signatures)} />
        </Panneau>
      </div>

      <Panneau titre="Le ciel des visiteurs" id="titre-ciel">
        <CielVisiteurs signatures={signatures} />
      </Panneau>

      <Vitre as="section" aria-labelledby="titre-registre" className="flex flex-col gap-4 p-4 sm:p-6">
        <h2 id="titre-registre" className="font-titre text-2xl font-semibold">
          Le registre
        </h2>
        <Registre signatures={signatures} onVisibilite={onVisibilite} onSupprimer={onSupprimer} />
      </Vitre>
    </div>
  );
}
