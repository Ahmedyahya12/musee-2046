import { OEUVRES, trouverOeuvre } from "@/lib/oeuvres";
import type { Oeuvre } from "@/lib/types";
import { useMusee } from "@/store";

/** Écart (en années) au-delà duquel on considère que le visiteur a défilé ailleurs que sur la cible. */
const TOLERANCE = 2;

/**
 * Œuvre précédente (-1) ou suivante (1).
 *
 * B7 (Sprint 5) : la référence est, dans l'ordre :
 * 1. l'œuvre VISÉE (`cible`), même si la caméra est encore en route vers elle. Avant, au 2e appui
 *    rapide sur →, la caméra était encore loin : la cible était ignorée, on repartait de l'année
 *    courante et on revisait la même œuvre (« ça bloque »). La cible est effacée dès que le visiteur
 *    défile lui-même (scene/components/CameraTemps.tsx), elle reste donc fiable ;
 * 2. l'œuvre ouverte, si la caméra est encore près d'elle ;
 * 3. sinon l'année courante.
 */
export function voisine(
  sens: 1 | -1,
  cibleId: string | null,
  ouverteId: string | null,
  annee: number,
): Oeuvre | null {
  const iCible = OEUVRES.findIndex((o) => o.id === cibleId);
  if (iCible >= 0) return OEUVRES[iCible + sens] ?? null;

  const i = OEUVRES.findIndex((o) => o.id === ouverteId);
  if (i >= 0 && Math.abs(OEUVRES[i].annee - annee) <= TOLERANCE) return OEUVRES[i + sens] ?? null;

  if (sens === 1) return OEUVRES.find((o) => o.annee >= annee) ?? null;
  for (let j = OEUVRES.length - 1; j >= 0; j--) {
    if (OEUVRES[j].annee < annee) return OEUVRES[j];
  }
  return null;
}

/** Œuvre juste avant / après une œuvre donnée (ordre chronologique), pour le cartel ouvert. */
export function adjacente(id: string, sens: 1 | -1): Oeuvre | null {
  const i = OEUVRES.findIndex((o) => o.id === id);
  return i < 0 ? null : (OEUVRES[i + sens] ?? null);
}

/** Œuvre la plus proche de l'année courante (à TOLERANCE près). */
export function oeuvreProche(annee: number): Oeuvre | null {
  let meilleure: Oeuvre | null = null;
  for (const o of OEUVRES) {
    const ecart = Math.abs(o.annee - annee);
    if (ecart <= TOLERANCE && (!meilleure || ecart < Math.abs(meilleure.annee - annee))) meilleure = o;
  }
  return meilleure;
}

/** Vise l'œuvre voisine ; si un cartel est ouvert, il suit. Utilisé par ← → et les boutons. */
export function naviguer(sens: 1 | -1): boolean {
  const etat = useMusee.getState();
  const cible = voisine(sens, etat.cible?.id ?? null, etat.oeuvreOuverte, etat.annee);
  if (!cible) return false;
  etat.viser(cible.id);
  if (etat.oeuvreOuverte) ouvrirFiche(cible.id);
  return true;
}

/**
 * Ouvrir la fiche d'un souvenir du futur le sauve, par tous les chemins (clic, Entrée, ← → fiche
 * ouverte, « précédente / suivante ») : on sauve d'abord, puis on ouvre (même ordre que le clic,
 * donc un seul Bravo, une seule phrase de la mascotte). Points : une seule fois (clé unique du store).
 */
function ouvrirFiche(id: string) {
  const etat = useMusee.getState();
  if (trouverOeuvre(id)?.futur && !etat.souvenirsSauves.includes(id)) etat.sauver(id);
  etat.ouvrir(id);
}

/**
 * Action explicite sur une œuvre (Entrée) : quitte la visite de Mariem si elle est en cours,
 * sauve l'œuvre si c'est un souvenir du futur pas encore sauvé (US-3.3), puis vise et ouvre.
 * La scène fait la même chose au clic (scene/components/Oeuvres.tsx).
 */
export function ouvrirAvecSauvegarde(id: string) {
  const etat = useMusee.getState();
  if (etat.etapeGuide !== null) etat.quitterGuide();
  etat.viser(id);
  ouvrirFiche(id);
}

/** Vise et ouvre une œuvre (clic sur précédente / suivante dans le cartel ouvert). */
export function allerA(id: string) {
  useMusee.getState().viser(id);
  ouvrirFiche(id);
}
