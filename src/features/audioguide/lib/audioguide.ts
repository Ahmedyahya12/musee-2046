"use client";

import { useSyncExternalStore } from "react";
import { OEUVRES, trouverOeuvre } from "@/lib/oeuvres";
import { arreter, etatVoix, lire, pause, reprendre } from "@/lib/voix";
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
 * 2. sinon le stand visé (clic, ← →, ◀ ▶, pastille), une fois la caméra arrivée à son année ;
 * 3. sinon, quand le visiteur ne marche pas, une œuvre de l'année où il s'est arrêté
 *    (plusieurs stands la même année : le premier ; un clic choisit le bon).
 */
export function oeuvreActive(s: EtatMusee): string | null {
  if (s.oeuvreOuverte) return s.oeuvreOuverte;
  if (s.cible) {
    const visee = trouverOeuvre(s.cible.id ?? null);
    return visee && visee.annee === s.annee ? visee.id : null;
  }
  if (s.marche !== 0) return null;
  return OEUVRES.find((o) => o.annee === s.annee)?.id ?? null;
}

const enVisite = (s: EtatMusee) => s.etapeGuide !== null;

function lireOeuvre(id: string) {
  const oeuvre = trouverOeuvre(id);
  if (!oeuvre) return;
  lue = id;
  lire(CLE_AUDIOGUIDE, texteAudioguide(oeuvre));
}

/** À appeler DANS le gestionnaire du clic : la première phrase est dite tout de suite. */
export function activerAudioguide() {
  changer({ actif: true, enPause: false });
  const s = useMusee.getState();
  const oeuvre = enVisite(s) ? null : trouverOeuvre(oeuvreActive(s));
  // Déjà devant une œuvre : elle suit la phrase d'activation, dans la même lecture
  lue = oeuvre?.id ?? null;
  lire(CLE_AUDIOGUIDE, oeuvre ? [TEXTES.activation, texteAudioguide(oeuvre)] : TEXTES.activation);
}

/** Bouton « Couper », changement de page, écran de victoire */
export function couperAudioguide() {
  if (!etat.actif) return;
  changer(COUPE);
  lue = null;
  arreter(CLE_AUDIOGUIDE);
}

/** Pause (bouton, onglet caché) : la phrase en cours est gardée ; les boutons « Écouter » ne sont pas touchés */
export function mettreEnPause() {
  if (!etat.actif || etat.enPause) return;
  changer({ actif: true, enPause: true });
  if (etatVoix().cle === CLE_AUDIOGUIDE) pause();
}

/** Reprendre : l'œuvre devant laquelle on est si elle a changé, sinon la phrase interrompue */
export function reprendreAudioguide() {
  if (!etat.actif || !etat.enPause) return;
  changer({ actif: true, enPause: false });
  const s = useMusee.getState();
  if (enVisite(s)) return;
  const id = oeuvreActive(s);
  if (id && id !== lue) {
    lireOeuvre(id);
    return;
  }
  const voix = etatVoix();
  if (voix.cle === CLE_AUDIOGUIDE && voix.statut === "pause") reprendre();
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

  const desabonner = useMusee.subscribe((s) => {
    const actuelle = situation(s);
    if (actuelle === suivie) return;
    // La visite de Mariem suspend l'audioguide (sa vitre a son propre « Écouter ») ; il reprend après
    if (actuelle === "visite") arreter(CLE_AUDIOGUIDE);
    suivie = actuelle;
    clearTimeout(minuteur);
    minuteur = setTimeout(verifier, STABILITE);
  });

  const surVisibilite = () => {
    if (document.visibilityState === "hidden") mettreEnPause();
  };
  document.addEventListener("visibilitychange", surVisibilite);

  return () => {
    desabonner();
    clearTimeout(minuteur);
    document.removeEventListener("visibilitychange", surVisibilite);
    couperAudioguide();
  };
}
