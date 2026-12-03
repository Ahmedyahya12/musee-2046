"use client";

import { useEffect, useRef } from "react";
import { FUTUR } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import { useObjectifs } from "../lib/objectifs";

/** Durée d'affichage du message « Bravo ! … » (V2 phase 3 : 5 s ; il peut aussi être fermé) */
const DUREE_BRAVO_MS = 5000;

/** « Franchir la Porte de 2026 » → « franchir la Porte de 2026 » (milieu de phrase) */
const enMinuscule = (texte: string) => texte.charAt(0).toLocaleLowerCase("fr") + texte.slice(1);

/**
 * V2 (phase 1) : à chaque objectif atteint, « Bravo ! [objectif]. Il vous reste N objectif(s) :
 * [suivant]. » pendant 5 s (V2 phase 3), avec un bouton ✕ (galerie/MessagePorte). Le texte est
 * déposé dans le store (bravo) et affiché par la galerie à la place du message de la Porte (une seule région aria-live polite : jamais deux messages en même temps).
 * Rien n'est annoncé au chargement ni à la reprise d'une sauvegarde : seul un passage
 * « à faire → fait » observé pendant la visite compte. N'affiche rien lui-même.
 */
export function SuiviObjectifs() {
  const objectifs = useObjectifs();
  const faits = objectifs.map((o) => (o.fait ? "1" : "0")).join("");
  const precedents = useRef<string | null>(null);

  useEffect(() => {
    const avant = precedents.current;
    precedents.current = faits;
    if (avant === null || avant.length !== faits.length) return;
    // Le dernier objectif passé de « à faire » à « fait » (en pratique, un seul à la fois)
    const atteint = objectifs.filter((o, i) => o.fait && avant[i] === "0").at(-1);
    if (!atteint) return;
    const restants = objectifs.filter((o) => !o.fait);
    const suivant = restants[0];
    const texte = suivant
      ? `Bravo ! ${atteint.bravo}. Il vous reste ${restants.length} objectif${restants.length > 1 ? "s" : ""} : ${enMinuscule(suivant.libelle)}.`
      : `Bravo ! ${atteint.bravo}.`;
    useMusee.getState().annoncerBravo(texte);
  }, [faits, objectifs]);

  // V2 (phase 3) : chaque souvenir sauvé pendant la mission, sauf le dernier (son Bravo suffit) :
  // « Souvenir sauvé (2/5). Il en reste 3. », une seule fois par souvenir, au même endroit que le Bravo
  useEffect(
    () =>
      useMusee.subscribe((etat, avant) => {
        if (!etat.missionCommencee) return;
        const n = FUTUR.filter((o) => etat.souvenirsSauves.includes(o.id)).length;
        const nAvant = FUTUR.filter((o) => avant.souvenirsSauves.includes(o.id)).length;
        if (n <= nAvant || n >= FUTUR.length) return;
        etat.annoncerBravo(`Souvenir sauvé (${n}/${FUTUR.length}). Il en reste ${FUTUR.length - n}.`);
      }),
    [],
  );

  // Le message s'efface au bout de 5 s (un nouveau Bravo relance le délai)
  const n = useMusee((s) => s.bravo?.n ?? 0);
  useEffect(() => {
    if (n === 0) return;
    const minuterie = setTimeout(() => {
      if (useMusee.getState().bravo?.n === n) useMusee.getState().annoncerBravo(null);
    }, DUREE_BRAVO_MS);
    return () => clearTimeout(minuterie);
  }, [n]);

  return null;
}
