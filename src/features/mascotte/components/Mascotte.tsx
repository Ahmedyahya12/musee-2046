"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconeFleche, PortraitGuide } from "@/components/ui";
import { useMusee } from "@/store";
import { useAnnonceLimitee } from "../lib/annonce";
import { texteChemin, type Chemin } from "../lib/chemin";
import { nomMascotte, useMascotte } from "../lib/guide";
import { direInsistant, effacerMessage, INSISTANT_MS, phrase, signaler, useParole } from "../lib/parole";
import { changerReglages, useReglagesMascotte } from "../lib/reglages";
import { useSituationsMusee } from "../lib/situations";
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

/** Page où vit la mascotte : ses situations et son message d'arrivée en dépendent */
export type Contexte = "musee" | "reves" | "simple";

const FOND: Record<Exclude<Contexte, "musee">, string> = { reves: "arriveeReves", simple: "arriveeSimple" };

/** Situations du musée (monté seulement dans le musée : les hooks ne sont jamais conditionnels) */
function SuiviMusee({ prochaine }: { prochaine: () => string | null }) {
  useSituationsMusee(prochaine);
  return null;
}

type Props = {
  /** coin : musée (portrait sous la bulle, colonne étroite) ; ligne : /simple, /reves (dans la page) */
  disposition: Disposition;
  contexte: Contexte;
  /** Musée : le conseil permanent de la bulle (sinon : le message d'arrivée de la page) */
  message?: ReactNode;
  /** Musée : le même conseil en texte, annoncé quand il change (au plus une fois toutes les 5 s) */
  messageAnnonce?: string;
  /** Musée : la prochaine étape de la mission (« Me montrer le chemin ») */
  chemin?: Chemin | null;
  /** /reves : le message d'arrivée est masqué sur un écran bas (la place va au livre) */
  fondMasqueSiBas?: boolean;
  /** Bouton(s) d'aide propres à la page (ex. « Me montrer le chemin » dans le musée) */
  aide?: ReactNode;
  /** Classe en plus sur la bulle (musée : jeu-bulle, mesurée par la galerie) */
  classeBulle?: string;
};

const classeIcone =
  "rounded-bouton border-encre/35 bg-sable-clair text-encre pointer-events-auto inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 border px-2 text-sm font-medium whitespace-nowrap";

/**
 * Défi « Faire revenir une mascotte d'antan » : la mascotte, c'est le GUIDE CHOISI (sinon Nour), avec
 * son portrait et sa bulle. Le portrait est un bouton : réglages (Dialog), ou réactivation si la
 * mascotte est réduite ou muette. « Réduire » et « Faire taire » sont à côté du portrait.
 */
export function Mascotte({
  disposition,
  contexte,
  message,
  messageAnnonce,
  chemin = null,
  fondMasqueSiBas = false,
  aide,
  classeBulle = "",
}: Props) {
  const id = useMascotte();
  const { reduite, muette, niveau, insistant } = useReglagesMascotte();
  const parole = useParole();
  // Un seul message à la fois : pendant un « Bravo » de la mission, la bulle s'efface (le portrait rebondit)
  const bravo = useMusee((s) => (contexte === "musee" ? (s.bravo?.n ?? 0) : 0));
  // Mobile, dans le musée : une feuille (Mission, fiche) ouverte prend la place ; la bulle se cache
  // (portrait et boutons restent) et revient à la fermeture
  const feuilleOuverte = useMusee(
    (s) => contexte === "musee" && (s.oeuvreOuverte !== null || s.missionDepliee),
  );
  const [reglagesOuverts, setReglagesOuverts] = useState(false);
  const portrait = useRef<HTMLButtonElement>(null);

  // Une seule région aria-live (polite) : les messages de la mascotte et, dans le musée, le conseil
  // quand il change. Rien au chargement, au plus une annonce toutes les 5 s, rien si elle est réduite
  // ou muette (le visiteur l'a fait taire). Les arrivées sur une page ne sont jamais annoncées.
  const ecoute = !muette && (!reduite || insistant);
  // Pendant un Bravo, rien : il a sa propre annonce (un seul message à la fois)
  const aAnnoncer =
    !ecoute || bravo
      ? null
      : parole
        ? parole.annoncer
          ? parole.texte
          : null
        : niveau === "discrete"
          ? null
          : (messageAnnonce ?? null);
  const annonce = useAnnonceLimitee(aAnnoncer, parole?.n ?? "fond");

  // Mode insistant : une phrase toutes les 10 s, tant qu'il est coché (jamais réactivé tout seul)
  useEffect(() => {
    if (!insistant || muette) return;
    const premier = setTimeout(direInsistant, 2000);
    const suivants = setInterval(direInsistant, INSISTANT_MS);
    return () => {
      clearTimeout(premier);
      clearInterval(suivants);
    };
  }, [insistant, muette]);

  if (!id) return null;
  const nom = nomMascotte(id);
  // Mode insistant : il revient même réduit (c'est le principe… et la raison de le désactiver)
  const bulleVisible = !muette && (!reduite || insistant);
  // Message du moment, sinon le fond : conseil du musée, ou arrivée sur la page (pas en Discrète)
  const fond =
    niveau === "discrete" ? null : contexte === "musee" ? message : phrase(id, FOND[contexte], {}, 0);
  const texte = parole ? parole.texte : fond;
  const fondSeul = !parole;

  // Réduire / Faire taire : les boutons disparaissent, le focus va au portrait (toujours là)
  const appliquer = (partiel: Parameters<typeof changerReglages>[0]) => {
    if (partiel.muette) effacerMessage();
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
      data-insistant={insistant && !muette ? "oui" : undefined}
      className={`mascotte-portrait pointer-events-auto relative flex-none rounded-full ${disposition === "coin" ? "size-12 sm:size-[72px]" : "size-14"}`}
    >
      {/* Rebond quand il parle (nouvelle phrase, Bravo) : la clé relance l'animation CSS */}
      <span key={`${parole?.n ?? 0}-${bravo}`} className="mascotte-rebond block size-full">
        <PortraitGuide guide={id} className="size-full" />
      </span>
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

  const texteDuChemin = chemin ? texteChemin(chemin) : null;
  // « Me montrer le chemin » : la caméra va à la prochaine étape, la bulle la dit (flèche ET texte)
  const classeChemin =
    "rounded-bouton border-encre group flex min-h-11 w-full items-center gap-2 border-[1.5px] bg-white px-2 py-1 text-left text-sm font-semibold no-underline";
  const contenuChemin = chemin ? (
    <>
      {chemin.type === "livre" || chemin.sens === "ici" ? null : (
        <IconeFleche direction={chemin.sens === "avant" ? "droite" : "gauche"} taille={20} />
      )}
      <span className="flex min-w-0 flex-col">
        <span>{chemin.type === "livre" ? T.ouvrirLivre : T.montrerChemin}</span>
        <span className="text-encre-moyenne text-xs font-normal">{texteDuChemin}</span>
      </span>
    </>
  ) : null;
  const direAide = () => {
    if (texteDuChemin) signaler("aide", { chemin: texteDuChemin });
  };
  const boutonChemin = !chemin ? null : chemin.type === "livre" ? (
    <Link href={chemin.href} onClick={direAide} className={classeChemin}>
      {contenuChemin}
    </Link>
  ) : (
    <button
      type="button"
      onClick={() => {
        chemin.aller();
        direAide();
      }}
      className={classeChemin}
    >
      {contenuChemin}
    </button>
  );
  const boutonInsistant = insistant ? (
    <button
      type="button"
      onClick={() => {
        effacerMessage();
        appliquer({ insistant: false });
      }}
      className="rounded-bouton border-encre min-h-11 w-full border-2 bg-white px-2 py-1 text-sm font-bold"
    >
      {T.desactiverInsistant}
    </button>
  ) : null;
  const aides =
    boutonChemin || aide || boutonInsistant ? (
      <>
        {boutonInsistant}
        {boutonChemin}
        {aide}
      </>
    ) : null;

  const bulle =
    bulleVisible && !bravo && (texte || aides) ? (
      <div
        className={`mascotte-bulle ${insistant ? "mascotte-insistant border-porte border-2 text-base" : "border"} ${fondSeul && fondMasqueSiBas ? "[@media(max-height:799.98px)]:hidden" : ""} ${disposition === "coin" ? `max-sm:col-span-3 max-sm:row-start-1 ${feuilleOuverte ? "max-sm:hidden" : ""}` : ""} bg-sable-clair text-encre border-ligne shadow-vitre-sm rounded-vitre pointer-events-auto flex flex-col gap-1.5 px-2.5 py-1.5 text-sm leading-snug font-medium ${classeBulle}`}
      >
        {insistant ? (
          <p className="bg-porte text-encre rounded-bouton self-start px-2 text-xs font-bold tracking-wide uppercase">
            {T.etiquetteInsistant}
          </p>
        ) : null}
        {/* Mobile, dans le musée : le conseil permanent laisse la place au bouton du chemin (qui le dit) */}
        {texte ? (
          <p className={fondSeul && boutonChemin && disposition === "coin" ? "max-sm:hidden" : ""}>{texte}</p>
        ) : null}
        {aides}
      </div>
    ) : null;

  // Fermeture (Échap, ✕, Réduire, Faire taire) : le focus revient au portrait. Radix le rend à
  // l'élément d'origine… après son propre délai : on passe juste après lui (le portrait est toujours là).
  const changerReglagesOuverts = (ouvert: boolean) => {
    setReglagesOuverts(ouvert);
    if (!ouvert) setTimeout(() => portrait.current?.focus(), 50);
  };
  const reglages = <ReglagesMascotte ouvert={reglagesOuverts} onChange={changerReglagesOuverts} nom={nom} />;

  const suivi = (
    <>
      {contexte === "musee" ? <SuiviMusee prochaine={() => texteDuChemin} /> : null}
      <p aria-live="polite" className="sr-only">
        {annonce ? `${nom} : ${annonce}` : ""}
      </p>
    </>
  );

  if (disposition === "coin") {
    return (
      // Mobile : « contents », la bulle et la ligne du portrait se placent dans la grille de la piste
      <div className="flex max-w-44 flex-col items-start gap-1.5 max-sm:contents sm:max-w-72">
        {suivi}
        {bulle}
        <div className="flex items-end max-sm:col-start-1 max-sm:row-start-2 max-sm:justify-self-start sm:gap-1">
          {boutonPortrait}
          {boutonsControle}
        </div>
        {reglages}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      {suivi}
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
