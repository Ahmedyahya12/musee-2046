"use client";

import { useSyncExternalStore } from "react";
import { trouverOeuvre } from "@/lib/oeuvres";
import { abonnerVoix, ajouter, arreter, etatVoix, insererApres, lire, pause, reprendre } from "@/lib/voix";
import { useMusee, type EtatMusee } from "@/store";
import { texteAudioguide } from "./texte";
import { TEXTES } from "./textes";

/** Clé des lectures de l'audioguide dans lib/voix.ts */
export const CLE_AUDIOGUIDE = "audioguide";

/** L'œuvre active doit rester la même pendant ce temps avant d'être lue */
const STABILITE = 600;

export type EtatAudioguide = {
  actif: boolean;
  /** En pause : rien n'est lu tant que le visiteur n'a pas cliqué « Reprendre » */
  enPause: boolean;
};

const COUPE: EtatAudioguide = { actif: false, enPause: false };

/**
 * V2 (phase 3) : état de l'audioguide, dans ce module et PAS dans le store : il n'est jamais
 * sauvegardé (après un rechargement, le navigateur exige un nouveau clic avant de parler).
 */
let etat: EtatAudioguide = COUPE;
/** Dernière œuvre lue : elle n'est pas relue tant que le visiteur ne l'a pas quittée */
let lue: string | null = null;
const abonnes = new Set<() => void>();

function changer(suivant: EtatAudioguide) {
  etat = suivant;
  abonnes.forEach((f) => f());
}

const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => abonnes.delete(f);
};

export function useAudioguide(): EtatAudioguide {
  return useSyncExternalStore(
    abonner,
    () => etat,
    () => COUPE,
  );
}

/**
 * L'œuvre « devant » le visiteur :
 * 1. le cartel ouvert ;
 * 2. sinon le stand visé (clic, ← →, ◀ ▶, pastille), une fois la caméra arrivée à son année
 *    (en route : aucune) ;
 * 3. sinon le stand en face de l'avatar, calculé par la scène (`standEnFace`) : pour une année à
 *    plusieurs stands, celui qui est vraiment en face ; entre deux stands, aucun.
 */
export function oeuvreActive(s: EtatMusee): string | null {
  if (s.oeuvreOuverte) return s.oeuvreOuverte;
  if (s.cible?.id !== undefined) {
    const visee = trouverOeuvre(s.cible.id);
    return visee && visee.annee === s.annee ? visee.id : null;
  }
  return s.standEnFace;
}

const enVisite = (s: EtatMusee) => s.etapeGuide !== null;

/** Œuvre dont le texte est en train d'être lu (null : rien, ou une phrase courte de l'audioguide) */
let enCours: string | null = null;

const voixDeLAudioguide = () => {
  const v = etatVoix();
  return v.cle === CLE_AUDIOGUIDE ? v.statut : "arret";
};

/**
 * « M-Pesa, l'argent par SMS » → « M-Pesa » (titre jusqu'à la première virgule). En milieu de phrase,
 * l'article initial passe en minuscule : « Vous quittez le smartphone tactile ».
 */
const titreCourt = (titre: string) =>
  titre
    .split(",")[0]
    .trim()
    .replace(/^(L['’]|Les? |La )/u, (article) => article.toLocaleLowerCase("fr"));

/**
 * Lit une œuvre. Si l'audioguide dit une phrase courte (activation, « Vous quittez … »), l'œuvre est
 * lue juste après, sans la couper ; sinon elle remplace la lecture en cours.
 */
function lireOeuvre(id: string) {
  const oeuvre = trouverOeuvre(id);
  if (!oeuvre) return;
  lue = id;
  const phraseCourte = enCours === null && voixDeLAudioguide() === "lecture";
  if (phraseCourte) ajouter(CLE_AUDIOGUIDE, texteAudioguide(oeuvre));
  else lire(CLE_AUDIOGUIDE, texteAudioguide(oeuvre));
  enCours = id;
}

/** À appeler DANS le gestionnaire du clic : la première phrase est dite tout de suite. */
export function activerAudioguide() {
  changer({ actif: true, enPause: false });
  enCours = null;
  lire(CLE_AUDIOGUIDE, TEXTES.activation);
  // Déjà devant une œuvre : elle suit la phrase d'activation
  const s = useMusee.getState();
  const id = enVisite(s) ? null : oeuvreActive(s);
  lue = null;
  if (id) lireOeuvre(id);
}

/** Bouton « Couper », changement de page, écran de victoire */
export function couperAudioguide() {
  if (!etat.actif) return;
  changer(COUPE);
  lue = null;
  enCours = null;
  arreter(CLE_AUDIOGUIDE);
}

/** Pause (bouton, onglet caché) : la phrase en cours est gardée ; les boutons « Écouter » ne sont pas touchés */
export function mettreEnPause() {
  if (!etat.actif || etat.enPause) return;
  changer({ actif: true, enPause: true });
  if (etatVoix().cle === CLE_AUDIOGUIDE) pause();
}

/**
 * Reprendre : l'œuvre devant laquelle on est si elle n'a pas été lue ; la phrase interrompue si l'on
 * est toujours devant la même œuvre ; sinon (parti entre-temps) l'ancienne lecture est abandonnée.
 */
export function reprendreAudioguide() {
  if (!etat.actif || !etat.enPause) return;
  changer({ actif: true, enPause: false });
  const s = useMusee.getState();
  if (enVisite(s)) return;
  const id = oeuvreActive(s);
  const enPauseIci = voixDeLAudioguide() === "pause";
  if (id && id !== lue) {
    if (enPauseIci) arreter(CLE_AUDIOGUIDE);
    enCours = null;
    lireOeuvre(id);
  } else if (enPauseIci && (id === enCours || enCours === null)) reprendre();
  else if (enPauseIci) {
    arreter(CLE_AUDIOGUIDE);
    enCours = null;
  }
}

/** Après STABILITE ms sans changement : lit l'œuvre active si elle n'a pas déjà été lue */
function verifier() {
  if (!etat.actif || etat.enPause) return;
  const s = useMusee.getState();
  if (enVisite(s)) return;
  const id = oeuvreActive(s);
  if (id === null) {
    // Le visiteur a quitté l'œuvre : il pourra la réentendre en y revenant
    lue = null;
    return;
  }
  if (id !== lue) lireOeuvre(id);
}

/**
 * Le visiteur quitte l'œuvre dont la lecture est EN COURS : arrêt immédiat et « Vous quittez … ».
 * Lecture déjà finie (ou en pause) : rien n'est dit.
 */
function quitter(nouvelle: string | null) {
  if (!etat.actif || etat.enPause || enCours === null || nouvelle === enCours) return;
  if (voixDeLAudioguide() !== "lecture") return;
  const oeuvre = trouverOeuvre(enCours);
  enCours = null;
  // Revenir ensuite devant cette œuvre la fera relire depuis le début
  lue = null;
  lire(CLE_AUDIOGUIDE, TEXTES.quitter.replace("{titre}", titreCourt(oeuvre?.titre ?? "")));
}

/**
 * V2 (phase 3) : message de la mission (« Bravo ! … », « Souvenir sauvé (2/5) … ») dit à voix haute
 * juste APRÈS la phrase en cours, sans la couper ; rien en cours : dit tout de suite.
 */
function direBravo(texte: string) {
  if (!etat.actif || etat.enPause || enVisite(useMusee.getState())) return;
  if (!insererApres(texte)) {
    enCours = null;
    lire(CLE_AUDIOGUIDE, texte);
  }
}

/**
 * Défi mascotte : une phrase de la mascotte dite à voix haute SEULEMENT si l'audioguide est actif
 * (le visiteur a choisi le son), juste APRÈS la phrase en cours, sans la couper (même chemin que le Bravo).
 */
export const direAvecAudioguide = (texte: string) => direBravo(texte);

/** Nombre de boutons montés (la galerie en place un pour mobile et un pour ordinateur) */
let montages = 0;
let arreterSuivi: (() => void) | null = null;

/**
 * Suit le musée (monté avec le bouton) : œuvre active, visite de Mariem, onglet caché.
 * Un seul suivi, quel que soit le nombre de boutons. Renvoie la fonction de nettoyage : quand le
 * dernier bouton est démonté (changement de page), l'audioguide est coupé.
 */
export function suivreLeMusee(): () => void {
  montages++;
  if (montages === 1) arreterSuivi = demarrerSuivi();
  return () => {
    montages--;
    if (montages > 0) return;
    arreterSuivi?.();
    arreterSuivi = null;
  };
}

function demarrerSuivi(): () => void {
  const situation = (s: EtatMusee) => (enVisite(s) ? "visite" : `oeuvre:${oeuvreActive(s)}`);
  let suivie = situation(useMusee.getState());
  let minuteur: ReturnType<typeof setTimeout> | undefined;

  const desabonner = useMusee.subscribe((s, avant) => {
    if (s.bravo && s.bravo.n !== avant.bravo?.n) direBravo(s.bravo.texte);
    const actuelle = situation(s);
    if (actuelle === suivie) return;
    suivie = actuelle;
    clearTimeout(minuteur);
    // La visite de Mariem suspend l'audioguide (sa vitre a son propre « Écouter ») ; il reprend après
    if (actuelle === "visite") {
      enCours = null;
      arreter(CLE_AUDIOGUIDE);
    } else quitter(oeuvreActive(s));
    // Arrivée devant une œuvre (ou entre deux stands : silence) : décision après la stabilité
    minuteur = setTimeout(verifier, STABILITE);
  });
  // Une lecture remplacée (bouton « Écouter ») ou terminée : plus rien « en cours » pour l'audioguide
  const desabonnerVoix = abonnerVoix(() => {
    if (voixDeLAudioguide() === "arret") enCours = null;
  });

  const surVisibilite = () => {
    if (document.visibilityState === "hidden") mettreEnPause();
  };
  document.addEventListener("visibilitychange", surVisibilite);

  return () => {
    desabonner();
    desabonnerVoix();
    clearTimeout(minuteur);
    document.removeEventListener("visibilitychange", surVisibilite);
    couperAudioguide();
  };
}
