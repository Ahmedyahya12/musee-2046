"use client";

import { useEffect, useRef, useState } from "react";

/** Au plus une annonce (aria-live) toutes les 5 s */
export const ECART_ANNONCES_MS = 5000;

/**
 * Défi mascotte, accessibilité : texte de la région aria-live="polite" de la mascotte.
 * - Rien au chargement : la valeur présente au premier rendu n'est jamais annoncée.
 * - Au plus une annonce toutes les 5 s : une phrase arrivée trop tôt attend son tour (seule la
 *   dernière compte ; une phrase remplacée entre-temps n'est pas lue).
 * - `texte` null : rien de nouveau à annoncer (la région garde son contenu).
 */
export function useAnnonceLimitee(texte: string | null, cle: string | number): string {
  const [annonce, setAnnonce] = useState("");
  const derniere = useRef(0);
  // Valeur du chargement : jamais annoncée (même si l'effet est rejoué, en mode strict)
  const auChargement = useRef(`${cle}|${texte}`);

  useEffect(() => {
    if (!texte || `${cle}|${texte}` === auChargement.current) return;
    const attente = Math.max(0, derniere.current + ECART_ANNONCES_MS - Date.now());
    const minuterie = setTimeout(() => {
      derniere.current = Date.now();
      setAnnonce(texte);
    }, attente);
    return () => clearTimeout(minuterie);
    // La clé change à chaque nouveau message, même si son texte est identique
  }, [texte, cle]);

  return annonce;
}
