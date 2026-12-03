"use client";

import { OEUVRES, trouverOeuvre } from "@/lib/oeuvres";
import { useMusee } from "@/store";

/**
 * Annonce aux lecteurs d'écran l'œuvre visée. `cible` et `oeuvreOuverte` ne changent
 * que sur une action explicite (clic, ← →, Entrée, précédente / suivante) :
 * le défilement ne déclenche donc jamais d'annonce.
 */
export function Annonce() {
  const cible = useMusee((s) => s.cible);
  const ouverte = useMusee((s) => s.oeuvreOuverte);
  // Pendant la visite de Mariem, c'est son texte qui est annoncé (pas de double annonce)
  const enVisite = useMusee((s) => s.etapeGuide !== null);
  const oeuvre = enVisite ? null : trouverOeuvre(cible?.id ?? null);

  // B7 (Sprint 5) : on dit quand on arrive au bout de la liste (les flèches ne vont pas plus loin)
  const rang = oeuvre ? OEUVRES.indexOf(oeuvre) : -1;
  const bout = rang === 0 ? " Première œuvre." : rang === OEUVRES.length - 1 ? " Dernière œuvre." : "";
  const texte = oeuvre
    ? `${oeuvre.annee}, ${oeuvre.titre}. ${
        ouverte === oeuvre.id ? "Cartel ouvert." : "Appuyez sur Entrée pour ouvrir son cartel."
      }${bout}`
    : "";

  return (
    <p className="sr-only" aria-live="polite" aria-atomic="true">
      {texte}
    </p>
  );
}
