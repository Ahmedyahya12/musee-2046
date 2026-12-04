"use client";

import { useRef, useState } from "react";
import { Bouton } from "@/components/ui";
import textes from "@/data/registre.json";
import { analyser, type Copie, type Source } from "../lib/registre";
import { IconeEtoileDouble } from "./IconesRegistre";
import { CLASSES_TITRE_SECTION, Comparaison, ListeDoublons } from "./PreuvesRegistre";

/**
 * Scénario de démonstration : données INVENTÉES (src/data/registre.json), séparées du vrai livre.
 * Elles ne passent ni par le store, ni par useLivre, ni par le livre en ligne : le vrai compteur ne
 * change jamais.
 */
const COPIES_DEMO: Copie[] = textes.scenario.copies.map((c) => ({
  ...c,
  source: c.source as Source,
  recuA: Date.parse(c.recuA),
}));

export function ScenarioGardien() {
  const [rejoue, setRejoue] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const analyse = analyser(COPIES_DEMO);

  const rejouer = () => {
    setRejoue(true);
    // Le lecteur d'écran repart du scénario qui vient d'apparaître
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
            gauche={{ libelle: textes.scenario.affiche, valeur: analyse.copies }}
            droite={{ libelle: textes.scenario.corrige, valeur: analyse.uniques }}
          />
          <ListeDoublons analyse={analyse} />
        </>
      )}
    </section>
  );
}
