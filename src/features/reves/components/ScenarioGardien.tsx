"use client";

import { useId, useRef, useState } from "react";
import { Bouton } from "@/components/ui";
import textes from "@/data/registre.json";
import {
  type Choix,
  derniereDecision,
  enregistrerDecision,
  MOTIF_MIN,
  reinitialiserScenario,
  rejouerScenario,
  useRegistre,
} from "../lib/decisions";
import { analyser, type Copie, type Source } from "../lib/registre";
import { CielGardien } from "./CielGardien";
import { IconeCoche, IconeEtoileDouble, IconeParchemin, IconeSablier } from "./IconesRegistre";
import { CLASSES_TITRE_SECTION, Comparaison, ListeDoublons, remplir } from "./PreuvesRegistre";

/**
 * Scénario de démonstration : données INVENTÉES (src/data/registre.json), séparées du vrai livre.
 * Elles ne passent ni par le store, ni par useLivre, ni par le livre en ligne : le vrai compteur ne
 * change jamais. Les décisions du gardien sont gardées sous la clé dédiée « khaima-registre ».
 */
const COPIES_DEMO: Copie[] = textes.scenario.copies.map((c) => ({
  ...c,
  source: c.source as Source,
  recuA: Date.parse(c.recuA),
}));
const ANALYSE_DEMO = analyser(COPIES_DEMO);

const T = textes.decision;
const H = textes.historique;

const majuscule = (s: string) => s.charAt(0).toLocaleUpperCase("fr") + s.slice(1);

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "medium" });

/** Formulaire de décision d'un doublon probable : motif obligatoire, puis accepter ou laisser à vérifier */
function Decision({
  doublon,
  corrige,
  onDecide,
}: {
  doublon: string;
  corrige: number;
  onDecide: (m: string) => void;
}) {
  const id = useId();
  const champ = useRef<HTMLInputElement>(null);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState("");
  const { decisions } = useRegistre();
  const actuelle = derniereDecision(decisions, doublon);

  const decider = (choix: Choix) => {
    const propre = motif.trim();
    if (propre.length < MOTIF_MIN) {
      setErreur(T.erreurMotif);
      champ.current?.focus();
      return;
    }
    const apres = choix === "acceptee" ? ANALYSE_DEMO.uniques - 1 : ANALYSE_DEMO.uniques;
    enregistrerDecision({
      date: new Date().toISOString(),
      doublon,
      choix,
      motif: propre,
      avant: corrige,
      apres,
    });
    setErreur("");
    setMotif("");
    onDecide(remplir(T.enregistree, { choix: T.choix[choix], avant: corrige, apres }));
  };

  return (
    <div className="border-ligne mt-3 flex flex-col gap-3 border-t pt-3">
      <p className="font-semibold">{T.titre}</p>
      <p className="text-sm">{T.consigne}</p>
      {actuelle ? (
        <p className="text-sm font-semibold">{remplir(T.actuelle, { choix: T.choix[actuelle.choix] })}</p>
      ) : null}
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-motif`} className="text-sm font-semibold">
          {T.motif}
        </label>
        <input
          id={`${id}-motif`}
          ref={champ}
          value={motif}
          onChange={(e) => {
            setMotif(e.target.value);
            if (erreur) setErreur("");
          }}
          maxLength={120}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${id}-aide ${id}-erreur`}
          className="border-encre/35 bg-sable-clair text-encre rounded-bouton min-h-11 border px-3 text-[15px]"
        />
        <p id={`${id}-aide`} className="text-encre-douce text-xs">
          {T.aideMotif}
        </p>
        {/* Erreur annoncée (aria-live) et écrite, pas seulement en couleur */}
        <p id={`${id}-erreur`} aria-live="assertive" className="text-tampon text-sm font-bold">
          {erreur}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton className="gap-2" onClick={() => decider("acceptee")}>
          <IconeCoche />
          {T.accepter}
        </Bouton>
        <Bouton variante="secondaire" className="gap-2" onClick={() => decider("a-verifier")}>
          <IconeSablier />
          {T.laisser}
        </Bouton>
      </div>
    </div>
  );
}

export function ScenarioGardien() {
  const { rejoue, decisions } = useRegistre();
  const titre = useRef<HTMLHeadingElement>(null);
  const [statut, setStatut] = useState("");

  // Le résultat corrigé tient compte de la dernière décision sur chaque doublon probable
  const acceptes = new Set(
    ANALYSE_DEMO.probables
      .filter((p) => derniereDecision(decisions, p.cle)?.choix === "acceptee")
      .map((p) => p.cle),
  );
  const corrige = ANALYSE_DEMO.uniques - acceptes.size;

  const rejouer = () => {
    rejouerScenario();
    setStatut("");
    // Le lecteur d'écran repart du scénario qui vient d'apparaître
    setTimeout(() => titre.current?.focus(), 0);
  };

  const reinitialiser = () => {
    reinitialiserScenario();
    setStatut(H.reinitialisee);
    setTimeout(() => titre.current?.focus(), 0);
  };

  return (
    <section aria-labelledby="registre-scenario" className="border-ligne flex flex-col gap-3 border-t pt-6">
      <h3 id="registre-scenario" ref={titre} tabIndex={-1} className={CLASSES_TITRE_SECTION}>
        <IconeEtoileDouble />
        {textes.scenario.titre}
      </h3>
      {!rejoue ? (
        <>
          <p className="text-[15px]">{textes.scenario.aide}</p>
          <Bouton variante="secondaire" className="self-start" onClick={rejouer}>
            {textes.scenario.bouton}
          </Bouton>
        </>
      ) : (
        <>
          <p className="border-tampon text-tampon rounded-bouton border-2 border-dashed px-3 py-2 text-sm font-bold">
            {textes.scenario.etiquette}
          </p>
          <p className="text-[15px]">{textes.scenario.recit}</p>
          <Comparaison
            gauche={{ libelle: textes.scenario.affiche, valeur: ANALYSE_DEMO.copies }}
            droite={{ libelle: textes.scenario.corrige, valeur: corrige }}
          />
          <ListeDoublons
            analyse={ANALYSE_DEMO}
            decision={(cle) => <Decision doublon={cle} corrige={corrige} onDecide={setStatut} />}
          />

          <CielGardien copies={COPIES_DEMO} analyse={ANALYSE_DEMO} acceptes={acceptes} />

          <section aria-labelledby="registre-historique" className="flex flex-col gap-2">
            <h4 id="registre-historique" className={CLASSES_TITRE_SECTION}>
              <IconeParchemin />
              {H.titre}
            </h4>
            {decisions.length === 0 ? (
              <p className="text-sm">{H.vide}</p>
            ) : (
              <ol className="flex flex-col gap-2">
                {[...decisions].reverse().map((d) => (
                  <li
                    key={d.date}
                    className="border-or bg-papier-creme rounded-vitre border-l-4 px-3 py-2 text-sm"
                  >
                    <p className="font-chiffre text-encre-douce text-xs">
                      <time dateTime={d.date}>{FORMAT_DATE.format(new Date(d.date))}</time> · {H.mention}
                    </p>
                    <p className="font-semibold">
                      {majuscule(T.choix[d.choix])} ·{" "}
                      {remplir(H.resultat, { avant: d.avant, apres: d.apres })}
                    </p>
                    <p>{remplir(H.motif, { motif: d.motif })}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <Bouton variante="secondaire" className="self-start" onClick={reinitialiser}>
            {H.reinitialiser}
          </Bouton>
        </>
      )}
      {/* Décision enregistrée, réinitialisation : annoncées sans déplacer le focus */}
      <p role="status" className="text-sm font-semibold">
        {statut}
      </p>
    </section>
  );
}
