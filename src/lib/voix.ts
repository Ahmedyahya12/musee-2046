"use client";

import { useSyncExternalStore } from "react";
import { attenuerVent } from "@/lib/audio/ambiance";

/**
 * V2 (phase 3) : LE module de lecture à voix haute (Web Speech API), partagé par les boutons
 * « Écouter » (useLecture), l'audioguide du musée et le lecteur du mode simple.
 * - Une seule lecture à la fois : chaque nouvelle lecture remplace la précédente.
 * - Les textes sont découpés en phrases, lues l'une après l'autre (Chrome coupe les lectures longues).
 * - Pause = on annule la phrase en cours en gardant sa place ; « Reprendre » la relit depuis son début
 *   (speechSynthesis.pause() est peu fiable, surtout sur Chrome Android).
 * - Le son d'ambiance (vent) baisse pendant la lecture, puis remonte.
 * Rien n'est lu sans un geste du visiteur : lire() doit être appelé depuis un clic (au moins la 1re fois).
 */

export type StatutVoix = "arret" | "lecture" | "pause";

export type EtatVoix = {
  /** Clé de la lecture en cours (une œuvre, une étape, l'audioguide…), null à l'arrêt */
  cle: string | null;
  statut: StatutVoix;
  /** Morceau en cours (un texte de la liste passée à lire()), -1 à l'arrêt */
  morceau: number;
  /** Nombre de morceaux de la lecture en cours */
  morceaux: number;
};

/** Débit et hauteur (voix d'un guide) */
export type ReglagesVoix = { rate: number; pitch: number };

const REGLAGES_DEFAUT: ReglagesVoix = { rate: 0.95, pitch: 1 };
/** Au-delà, une phrase est recoupée aux virgules, deux-points et points-virgules */
const LONGUEUR_MAX = 200;

const ETAT_ARRET: EtatVoix = { cle: null, statut: "arret", morceau: -1, morceaux: 0 };

type Phrase = { texte: string; morceau: number };

let phrases: Phrase[] = [];
let position = 0;
let reglages = REGLAGES_DEFAUT;
let etat: EtatVoix = ETAT_ARRET;
/** Change à chaque annulation : les fins de phrases annulées (onend tardifs) sont ignorées */
let generation = 0;
const abonnes = new Set<() => void>();

export const voixDisponible = (): boolean => typeof window !== "undefined" && "speechSynthesis" in window;

/* ---------- Choix d'une voix française ---------- */

let voixFr: SpeechSynthesisVoice | null = null;
let voixPreparees = false;

function chercherVoixFr() {
  const voix = window.speechSynthesis.getVoices();
  voixFr =
    voix.find((v) => v.lang.replace("_", "-").toLowerCase() === "fr-fr") ??
    voix.find((v) => v.lang.toLowerCase().startsWith("fr")) ??
    null;
}

/**
 * Charge la liste des voix (souvent vide au premier appel : elle arrive avec « voiceschanged »).
 * Sans voix française trouvée, la voix par défaut du navigateur lit le texte (langue fr-FR demandée).
 */
export function preparerVoix() {
  if (voixPreparees || !voixDisponible()) return;
  voixPreparees = true;
  chercherVoixFr();
  window.speechSynthesis.addEventListener("voiceschanged", chercherVoixFr);
}

/* ---------- Découpage en phrases ---------- */

/** Recoupe une phrase trop longue aux virgules, deux-points et points-virgules. */
function recouper(phrase: string): string[] {
  if (phrase.length <= LONGUEUR_MAX) return [phrase];
  const parts = phrase.split(/(?<=[,;:])\s+/u);
  const resultat: string[] = [];
  let courant = "";
  for (const part of parts) {
    if (courant && courant.length + part.length + 1 > LONGUEUR_MAX) {
      resultat.push(courant);
      courant = part;
    } else {
      courant = courant ? `${courant} ${part}` : part;
    }
  }
  if (courant) resultat.push(courant);
  return resultat;
}

/** Découpe un texte en phrases (fin de phrase suivie d'une majuscule, d'un chiffre ou de « ). */
export function decouperPhrases(texte: string): string[] {
  return texte
    .split(/(?<=[.!?…]\s?»?)\s+(?=[«"0-9\p{Lu}])/u)
    .map((p) => p.trim())
    .filter(Boolean)
    .flatMap(recouper);
}

/* ---------- État partagé ---------- */

function changer(suivant: Partial<EtatVoix>) {
  const avant = etat.statut;
  etat = { ...etat, ...suivant };
  if (avant !== etat.statut) attenuerVent(etat.statut === "lecture");
  abonnes.forEach((f) => f());
}

export function abonnerVoix(f: () => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

export const etatVoix = (): EtatVoix => etat;

/** État de la voix dans un composant (re-rendu à chaque changement) */
export function useVoix(): EtatVoix {
  return useSyncExternalStore(abonnerVoix, etatVoix, () => ETAT_ARRET);
}

/* ---------- Lecture ---------- */

function annuler() {
  generation++;
  window.speechSynthesis.cancel();
}

/** Dit la phrase à la position courante, puis enchaîne sur la suivante quand elle se termine. */
function dire() {
  const phrase = phrases[position];
  if (!phrase) {
    phrases = [];
    changer(ETAT_ARRET);
    return;
  }
  if (phrase.morceau !== etat.morceau) changer({ morceau: phrase.morceau });
  const u = new SpeechSynthesisUtterance(phrase.texte);
  u.lang = "fr-FR";
  if (voixFr) u.voice = voixFr;
  u.rate = reglages.rate;
  u.pitch = reglages.pitch;
  const g = generation;
  const apres = () => {
    if (g !== generation) return;
    position++;
    dire();
  };
  u.onend = apres;
  // Une phrase en erreur est sautée (une annulation, elle, a changé la génération)
  u.onerror = apres;
  window.speechSynthesis.speak(u);
}

/**
 * Lit un texte, ou une liste de textes (« morceaux » : une œuvre chacun, pour « Suivant »).
 * Remplace toute lecture en cours. À appeler DANS un gestionnaire de clic la première fois.
 */
export function lire(cle: string, textes: string | string[], voix?: ReglagesVoix) {
  if (!voixDisponible()) return;
  preparerVoix();
  annuler();
  const liste = Array.isArray(textes) ? textes : [textes];
  phrases = enPhrases(liste, 0);
  position = 0;
  reglages = voix ?? REGLAGES_DEFAUT;
  changer({ cle, statut: "lecture", morceau: -1, morceaux: liste.length });
  dire();
}

const enPhrases = (textes: string | string[], premierMorceau: number): Phrase[] =>
  (Array.isArray(textes) ? textes : [textes]).flatMap((t, i) =>
    decouperPhrases(t).map((texte) => ({ texte, morceau: premierMorceau + i })),
  );

/**
 * V2 (phase 3) : ajoute des textes à la FIN de la lecture en cours, sans l'interrompre (ex. une œuvre
 * après « Vous quittez … ») ; sans lecture en cours, lit tout de suite.
 */
export function ajouter(cle: string, textes: string | string[], voix?: ReglagesVoix) {
  if (!voixDisponible()) return;
  if (etat.statut !== "lecture") {
    lire(cle, textes, voix);
    return;
  }
  const ajout = enPhrases(textes, etat.morceaux);
  phrases.push(...ajout);
  changer({ cle, morceaux: etat.morceaux + (Array.isArray(textes) ? textes.length : 1) });
}

/**
 * V2 (phase 3) : insère un texte juste APRÈS la phrase en cours (ex. « Bravo ! »), sans la couper ;
 * la lecture reprend ensuite où elle en était. Renvoie false s'il n'y a pas de lecture en cours.
 */
export function insererApres(texte: string): boolean {
  if (!voixDisponible() || etat.statut !== "lecture") return false;
  const morceau = phrases[position]?.morceau ?? etat.morceau;
  phrases.splice(position + 1, 0, ...enPhrases(texte, morceau).map((p) => ({ ...p, morceau })));
  return true;
}

/** Arrête la lecture ; avec une clé, seulement si c'est elle qui est en cours. */
export function arreter(cle?: string) {
  if (!voixDisponible() || etat.statut === "arret") return;
  if (cle !== undefined && etat.cle !== cle) return;
  annuler();
  phrases = [];
  changer(ETAT_ARRET);
}

/** Met en pause en gardant la phrase en cours (relue depuis son début par reprendre()). */
export function pause() {
  if (!voixDisponible() || etat.statut !== "lecture") return;
  annuler();
  changer({ statut: "pause" });
}

export function reprendre() {
  if (!voixDisponible() || etat.statut !== "pause") return;
  changer({ statut: "lecture" });
  dire();
}

/** Passe au morceau suivant (l'œuvre suivante) ; à la fin de la liste, la lecture s'arrête. */
export function suivant() {
  if (!voixDisponible() || etat.statut === "arret") return;
  annuler();
  const courant = phrases[position]?.morceau ?? etat.morceau;
  const i = phrases.findIndex((p) => p.morceau > courant);
  position = i < 0 ? phrases.length : i;
  if (etat.statut === "lecture") dire();
  else changer({ morceau: phrases[position]?.morceau ?? etat.morceau });
}

/**
 * V2 (phase 3) : revient au DÉBUT du morceau précédent (l'œuvre précédente) ; sur le premier morceau,
 * le relit depuis son début. En pause, la lecture reste en pause à la nouvelle place.
 */
export function precedent() {
  if (!voixDisponible() || etat.statut === "arret") return;
  annuler();
  const courant = phrases[position]?.morceau ?? etat.morceau;
  const cible = Math.max(courant - 1, phrases[0]?.morceau ?? 0);
  const i = phrases.findIndex((p) => p.morceau === cible);
  position = i < 0 ? 0 : i;
  if (etat.statut === "lecture") dire();
  else changer({ morceau: phrases[position]?.morceau ?? etat.morceau });
}
