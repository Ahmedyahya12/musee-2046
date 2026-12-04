"use client";

import { useSyncExternalStore } from "react";
import donnees from "@/data/mascotte.json";
import { direAvecAudioguide } from "@/features/audioguide";
import { useMusee } from "@/store";
import { mascottePour, type IdMascotte } from "./guide";
import { reglagesMascotte, type Niveau } from "./reglages";

/** Situations où la mascotte prend la parole d'elle-même (ou parce qu'on le lui demande) */
export type Situation =
  | "arriveeMission"
  | "objectif"
  | "souvenir"
  | "inactivite"
  | "tourneEnRond"
  | "stand"
  | "livreVide"
  | "livreCourt"
  | "livreRefuse"
  | "livreHorsLigne"
  | "aide"
  | "insistant";

type Categorie = "erreur" | "aide" | "arrivee" | "reussite" | "spontanee" | "bavardage" | "insistant";

const CATEGORIES: Record<Situation, Categorie> = {
  arriveeMission: "arrivee",
  objectif: "reussite",
  souvenir: "reussite",
  inactivite: "spontanee",
  tourneEnRond: "spontanee",
  stand: "bavardage",
  livreVide: "erreur",
  livreCourt: "erreur",
  livreRefuse: "erreur",
  livreHorsLigne: "erreur",
  aide: "aide",
  insistant: "insistant",
};

/**
 * Ce que chaque niveau laisse dire :
 * - Discrète : seulement les erreurs et l'aide demandée ;
 * - Normale (défaut) : + arrivées, réussites, inactivité, allers-retours ;
 * - Bavarde : tout, + un mot à chaque œuvre.
 */
const PERMIS: Record<Niveau, Categorie[]> = {
  discrete: ["erreur", "aide"],
  normale: ["erreur", "aide", "arrivee", "reussite", "spontanee"],
  bavarde: ["erreur", "aide", "arrivee", "reussite", "spontanee", "bavardage"],
};

/** Écart minimal entre deux prises de parole SPONTANÉES (réussite, inactivité, allers-retours, œuvre) */
export const INTERVALLE_MS: Record<Niveau, number> = { discrete: Infinity, normale: 20_000, bavarde: 8_000 };
/** Inactivité avant la proposition d'aide (mission en cours) */
export const INACTIVITE_MS: Record<Niveau, number> = { discrete: Infinity, normale: 45_000, bavarde: 25_000 };
/** Durée d'affichage d'un message avant le retour au conseil de la bulle */
const DUREE_MS: Record<Categorie, number> = {
  erreur: 12_000,
  aide: 12_000,
  arrivee: 9_000,
  reussite: 8_000,
  spontanee: 10_000,
  bavardage: 6_000,
  insistant: 9_000,
};

type Phrases = Record<string, string | string[]>;
const PHRASES = donnees.guides as Record<IdMascotte, Phrases>;

/** Une phrase du guide pour la situation ; `variante` fixe le choix (sinon tour à tour) */
let tour = 0;
export function phrase(
  id: IdMascotte,
  cle: string,
  params: Record<string, string> = {},
  variante?: number,
): string {
  const brut = PHRASES[id]?.[cle] ?? PHRASES.nour[cle] ?? "";
  const liste = Array.isArray(brut) ? brut : [brut];
  const texte = liste[(variante ?? tour++) % liste.length] ?? "";
  return texte.replace(/\{(\w+)\}/g, (_, nom: string) => params[nom] ?? "");
}

export type Message = {
  texte: string;
  situation: Situation;
  /** Augmente à chaque message (rebond du portrait, annonce) */
  n: number;
  /** false : affiché sans être annoncé (arrivée sur une page : rien au chargement) */
  annoncer: boolean;
};

let message: Message | null = null;
let compteur = 0;
let derniereSpontanee = 0;
let minuterie: ReturnType<typeof setTimeout> | undefined;
/** Réussite reçue pendant un Bravo : dite APRÈS lui (un seul message à la fois) */
let enAttente: { situation: Situation; params: Record<string, string> } | null = null;
const abonnes = new Set<() => void>();

const notifier = () => abonnes.forEach((f) => f());

export function abonnerParole(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export const messageMascotte = () => message;

export function useParole(): Message | null {
  return useSyncExternalStore(abonnerParole, messageMascotte, () => null);
}

export function effacerMessage() {
  clearTimeout(minuterie);
  enAttente = null;
  if (message === null) return;
  message = null;
  notifier();
}

/** Livre d'or : le visiteur corrige son mot, l'explication de l'erreur n'a plus lieu d'être */
export function effacerErreurMascotte() {
  if (message && CATEGORIES[message.situation] === "erreur") effacerMessage();
}

const bravoAffiche = () => useMusee.getState().bravo !== null;

/**
 * La mascotte veut dire quelque chose. Filtré par les réglages (muette, niveau, écart minimal) ;
 * pendant un Bravo, la réussite attend sa fin ; avec l'audioguide actif, la phrase est aussi dite à
 * voix haute APRÈS la phrase en cours (insererApres).
 */
export function signaler(
  situation: Situation,
  params: Record<string, string> = {},
  options: { annoncer?: boolean } = {},
): boolean {
  const reglages = reglagesMascotte();
  const categorie = CATEGORIES[situation];
  if (reglages.muette || !PERMIS[reglages.niveau].includes(categorie)) return false;
  const spontanee = categorie === "reussite" || categorie === "spontanee" || categorie === "bavardage";
  if (spontanee && Date.now() - derniereSpontanee < INTERVALLE_MS[reglages.niveau]) return false;
  if (categorie !== "erreur" && categorie !== "aide" && bravoAffiche()) {
    enAttente = { situation, params };
    return true;
  }
  if (spontanee) derniereSpontanee = Date.now();
  const id = mascottePour(useMusee.getState().guide);
  afficher(phrase(id, situation, params), situation, categorie, options.annoncer ?? true);
  return true;
}

function afficher(texte: string, situation: Situation, categorie: Categorie, annoncer: boolean) {
  if (!texte) return;
  clearTimeout(minuterie);
  message = { texte, situation, n: ++compteur, annoncer };
  notifier();
  if (annoncer) direAvecAudioguide(texte);
  minuterie = setTimeout(() => {
    message = null;
    notifier();
  }, DUREE_MS[categorie]);
}

/** Fin d'un Bravo : la réussite mise de côté est dite maintenant */
export function apresBravo() {
  if (!enAttente || bravoAffiche()) return;
  const { situation, params } = enAttente;
  enAttente = null;
  // L'écart minimal a déjà été vérifié à la réception
  derniereSpontanee = 0;
  signaler(situation, params);
}

/** Mode insistant : toutes les 10 s (le niveau ne compte plus) */
export const INSISTANT_MS = 10_000;

/**
 * Bonus du défi, mode insistant (façon vieux trombone de bureau) : une phrase drôle et bienveillante
 * à chaque appel, quel que soit le niveau. Jamais à voix haute (l'audioguide n'est pas interrompu
 * par ces plaisanteries). Muette : rien.
 */
export function direInsistant() {
  const reglages = reglagesMascotte();
  if (reglages.muette || !reglages.insistant || bravoAffiche()) return;
  const id = mascottePour(useMusee.getState().guide);
  clearTimeout(minuterie);
  message = { texte: phrase(id, "insistant"), situation: "insistant", n: ++compteur, annoncer: true };
  notifier();
  minuterie = setTimeout(() => {
    message = null;
    notifier();
  }, DUREE_MS.insistant);
}
