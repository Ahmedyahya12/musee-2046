"use client";

import { Dialog } from "@/components/ui";
import textes from "@/data/registre.json";
import { classesPolices } from "../lib/polices";
import { analyser, type Copie } from "../lib/registre";
import { IconeEtoile } from "./IconesRegistre";
import { CLASSES_TITRE_SECTION, Comparaison, ListeDoublons, remplir } from "./PreuvesRegistre";
import { ScenarioGardien } from "./ScenarioGardien";

type Props = {
  ouvert: boolean;
  onChange: (ouvert: boolean) => void;
  /** Le vrai compteur affiché par le livre (lecture seule) */
  total: number | null;
  /** Les copies réellement reçues par la page (lecture seule) */
  copies: Copie[];
  horsLigne: boolean;
};

/**
 * Défi Data Detective : « Le registre du gardien ». Explique la règle du compteur du livre d'or et
 * la vérifie sur les copies réellement reçues (lecture seule : rien n'est écrit, le compteur ne change pas).
 */
export function Registre({ ouvert, onChange, total, copies, horsLigne }: Props) {
  const analyse = analyser(copies);
  const enAttente = !horsLigne && total === null;

  return (
    <Dialog
      ouvert={ouvert}
      onChange={onChange}
      titre={textes.titre}
      description={textes.description}
      largeur="etroite"
      className={classesPolices}
    >
      <div className="mt-4 flex flex-col gap-6">
        <p className="text-encre-moyenne text-[15px] leading-relaxed">{textes.intro}</p>

        <section aria-labelledby="registre-regle" className="flex flex-col gap-2">
          <h3 id="registre-regle" className={CLASSES_TITRE_SECTION}>
            {textes.titreRegle}
          </h3>
          <div className="border-or flex flex-col gap-2 border-l-4 pl-4 text-[15px]">
            <p className="font-semibold">{textes.regle}</p>
            <p>{textes.reglePrudence}</p>
          </div>
        </section>

        <section aria-labelledby="registre-direct" className="flex flex-col gap-3">
          <h3 id="registre-direct" className={CLASSES_TITRE_SECTION}>
            <IconeEtoile />
            {textes.titreDirect}
          </h3>
          {horsLigne ? <p className="text-sm">{textes.horsLigne}</p> : null}
          {total !== null ? (
            <p className="text-sm">{remplir(textes.compteurLivre, { n: total, s: total > 1 ? "s" : "" })}</p>
          ) : null}
          {enAttente ? (
            <p>{textes.attente}</p>
          ) : (
            <>
              <Comparaison
                gauche={{ libelle: textes.copiesRecues, valeur: analyse.copies }}
                droite={{ libelle: textes.signaturesUniques, valeur: analyse.uniques }}
              />
              <ListeDoublons analyse={analyse} />
            </>
          )}
          <p className="text-encre-douce text-xs">{textes.mentionDirect}</p>
        </section>

        <ScenarioGardien />
      </div>
    </Dialog>
  );
}
