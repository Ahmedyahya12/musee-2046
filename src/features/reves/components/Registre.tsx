"use client";

import { Dialog } from "@/components/ui";
import textes from "@/data/registre.json";
import { classesPolices } from "../lib/polices";
import { type Analyse, analyser, type Copie, ecartLisible, heure } from "../lib/registre";
import { IconeEtoile, IconeEtoileDouble, IconeLoupe } from "./IconesRegistre";

type Props = {
  ouvert: boolean;
  onChange: (ouvert: boolean) => void;
  /** Le vrai compteur affiché par le livre (lecture seule) */
  total: number | null;
  /** Les copies réellement reçues par la page (lecture seule) */
  copies: Copie[];
  horsLigne: boolean;
};

const remplir = (modele: string, valeurs: Record<string, string | number>) =>
  modele.replace(/\{(\w+)\}/g, (_, cle: string) => String(valeurs[cle] ?? ""));

const CLASSES_TITRE_SECTION =
  "font-plume text-encre-plume flex items-center gap-2 text-2xl leading-tight font-bold";
const CLASSES_CHIFFRE = "font-chiffre text-encre text-[32px] leading-none font-bold";

/** « Affiché : 14 » → « Corrigé : 13 » (Space Mono, comme les compteurs du musée) */
export function Comparaison({
  gauche,
  droite,
}: {
  gauche: { libelle: string; valeur: number };
  droite: { libelle: string; valeur: number };
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <p className="border-ligne bg-papier-creme rounded-vitre flex flex-col gap-2 border p-3">
        <span className="text-encre-douce text-sm">{gauche.libelle}</span>
        <span className={CLASSES_CHIFFRE}>{gauche.valeur}</span>
      </p>
      <span aria-hidden="true" className="font-chiffre text-encre-douce text-xl">
        →
      </span>
      <p className="border-or bg-papier-creme rounded-vitre flex flex-col gap-2 border-2 p-3">
        <span className="text-encre-douce text-sm">{droite.libelle}</span>
        <span className={CLASSES_CHIFFRE}>{droite.valeur}</span>
      </p>
    </div>
  );
}

const nom = (c: Copie) => c.prenom.trim() || textes.anonyme;

/** Une ligne de preuve : identifiant, heure, source */
function LignePreuve({ copie, signature = false }: { copie: Copie; signature?: boolean }) {
  return (
    <li className="flex flex-wrap gap-x-2">
      <span>
        {textes.identifiant} <code className="font-chiffre text-encre text-[13px] font-bold">{copie.id}</code>
      </span>
      <span>
        {signature
          ? remplir(textes.signeA, { heure: heure(copie.date) })
          : `${remplir(textes.recuA, { heure: heure(copie.recuA) })}, ${textes.sources[copie.source]}`}
      </span>
    </li>
  );
}

/** Doublons détectés, chacun avec sa preuve. `decision` : zone de décision d'un doublon probable. */
export function ListeDoublons({
  analyse,
  decision,
}: {
  analyse: Analyse;
  decision?: (cle: string) => React.ReactNode;
}) {
  if (analyse.surs.length === 0 && analyse.probables.length === 0) {
    return (
      <p className="flex items-start gap-2">
        <IconeEtoile />
        <span>{textes.aucunDoublon}</span>
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {analyse.surs.map((d) => (
        <li key={d.id} className="border-ligne bg-papier-creme rounded-vitre border p-3">
          <p className="flex items-center gap-2 font-semibold">
            <IconeEtoileDouble />
            {textes.doublonSur} : {nom(d.copies[0])}, « {d.copies[0].texte} »
          </p>
          <p className="text-encre-douce mt-2 flex items-center gap-2 text-sm font-semibold">
            <IconeLoupe taille={16} />
            {textes.preuve}
          </p>
          <ul className="text-encre-moyenne mt-1 flex flex-col gap-1 pl-6 text-sm">
            {d.copies.map((c, i) => (
              <LignePreuve key={i} copie={c} />
            ))}
            <li>{remplir(textes.raisonSur, { n: d.copies.length })}</li>
          </ul>
        </li>
      ))}
      {analyse.probables.map((d) => (
        <li key={d.cle} className="border-tampon bg-papier-creme rounded-vitre border-2 border-dashed p-3">
          <p className="flex items-center gap-2 font-semibold">
            <IconeEtoileDouble />
            {textes.doublonProbable} : {nom(d.signatures[0])}, « {d.signatures[0].texte} »
          </p>
          <p className="text-encre-douce mt-2 flex items-center gap-2 text-sm font-semibold">
            <IconeLoupe taille={16} />
            {textes.preuve}
          </p>
          <ul className="text-encre-moyenne mt-1 flex flex-col gap-1 pl-6 text-sm">
            {d.signatures.map((c) => (
              <LignePreuve key={c.id} copie={c} signature />
            ))}
            <li>{remplir(textes.raisonProbable, { ecart: ecartLisible(d.ecartMs) })}</li>
          </ul>
          {decision?.(d.cle)}
        </li>
      ))}
    </ul>
  );
}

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
      </div>
    </Dialog>
  );
}
