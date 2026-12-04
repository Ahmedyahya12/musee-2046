"use client";

import { useRef, useState, type ReactNode } from "react";
import { PortraitGuide } from "@/components/ui";
import { nomMascotte, useMascotte } from "../lib/guide";
import { changerReglages, useReglagesMascotte } from "../lib/reglages";
import { avecNom, INTERFACE as T } from "../lib/textes";
import { ReglagesMascotte } from "./ReglagesMascotte";

/** Réduire : un chevron vers le bas (décoratif) */
function IconeReduire() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 flex-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/** Faire taire : une bulle barrée (décorative) */
function IconeTaire() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 flex-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 5h14v10H10l-4 4v-4H5z" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

export type Disposition = "coin" | "ligne";

type Props = {
  /** coin : musée (portrait sous la bulle, colonne étroite) ; ligne : /simple, /reves (dans la page) */
  disposition: Disposition;
  /** Texte de la bulle */
  message?: ReactNode;
  /** Bouton(s) d'aide propres à la page (ex. « Me montrer le chemin » dans le musée) */
  aide?: ReactNode;
  /** Classe en plus sur la bulle (musée : jeu-bulle, mesurée par la galerie) */
  classeBulle?: string;
};

const classeIcone =
  "rounded-bouton border-encre/35 bg-sable-clair text-encre pointer-events-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 border px-2.5 text-sm font-medium";

/**
 * Défi « Faire revenir une mascotte d'antan » : la mascotte, c'est le GUIDE CHOISI (sinon Nour), avec
 * son portrait et sa bulle. Le portrait est un bouton : réglages (Dialog), ou réactivation si la
 * mascotte est réduite ou muette. « Réduire » et « Faire taire » sont à côté du portrait.
 */
export function Mascotte({ disposition, message, aide, classeBulle = "" }: Props) {
  const id = useMascotte();
  const { reduite, muette } = useReglagesMascotte();
  const [reglagesOuverts, setReglagesOuverts] = useState(false);
  const portrait = useRef<HTMLButtonElement>(null);

  if (!id) return null;
  const nom = nomMascotte(id);
  const bulleVisible = !reduite && !muette;

  // Réduire / Faire taire : les boutons disparaissent, le focus va au portrait (toujours là)
  const appliquer = (partiel: Parameters<typeof changerReglages>[0]) => {
    changerReglages(partiel);
    requestAnimationFrame(() => portrait.current?.focus());
  };

  const surPortrait = () => {
    if (muette || reduite) changerReglages({ muette: false, reduite: false });
    else setReglagesOuverts(true);
  };
  const nomPortrait = muette ? T.reactiver : reduite ? T.reafficher : T.reglagesDe;

  const boutonPortrait = (
    <button
      ref={portrait}
      type="button"
      onClick={surPortrait}
      aria-label={avecNom(nomPortrait, nom)}
      aria-haspopup={bulleVisible ? "dialog" : undefined}
      title={avecNom(muette ? T.muetActif : reduite ? T.reduiteActive : nomPortrait, nom)}
      data-muette={muette ? "oui" : undefined}
      className={`mascotte-portrait pointer-events-auto relative flex-none rounded-full ${disposition === "coin" ? "size-12 sm:size-[72px]" : "size-14"}`}
    >
      <PortraitGuide guide={id} className="size-full" />
      {muette ? (
        <span className="bg-encre text-sable-clair absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full">
          <IconeTaire />
        </span>
      ) : null}
    </button>
  );

  const boutonsControle = bulleVisible ? (
    <>
      <button
        type="button"
        onClick={() => appliquer({ reduite: true })}
        aria-label={avecNom(T.nomReduire, nom)}
        title={T.reduire}
        className={classeIcone}
      >
        <IconeReduire />
        <span aria-hidden="true" className="max-sm:hidden">
          {T.reduire}
        </span>
      </button>
      <button
        type="button"
        onClick={() => appliquer({ muette: true })}
        aria-label={avecNom(T.nomFaireTaire, nom)}
        title={T.faireTaire}
        className={classeIcone}
      >
        <IconeTaire />
        <span aria-hidden="true" className="max-sm:hidden">
          {T.faireTaire}
        </span>
      </button>
    </>
  ) : null;

  const bulle =
    bulleVisible && (message || aide) ? (
      <div
        className={`mascotte-bulle bg-sable-clair text-encre border-ligne shadow-vitre-sm rounded-vitre pointer-events-auto flex flex-col gap-1.5 border px-2.5 py-1.5 text-sm leading-snug font-medium ${classeBulle}`}
      >
        {message ? <p aria-live="polite">{message}</p> : null}
        {aide}
      </div>
    ) : null;

  const reglages = <ReglagesMascotte ouvert={reglagesOuverts} onChange={setReglagesOuverts} nom={nom} />;

  if (disposition === "coin") {
    return (
      <div className="flex max-w-44 flex-col items-start gap-1.5 sm:max-w-72">
        {bulle}
        <div className="flex items-end sm:gap-1">
          {boutonPortrait}
          {boutonsControle}
        </div>
        {reglages}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      {boutonPortrait}
      {bulleVisible ? (
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          {bulle}
          <div className="flex gap-1">{boutonsControle}</div>
        </div>
      ) : null}
      {reglages}
    </div>
  );
}
