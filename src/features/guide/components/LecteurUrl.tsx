"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { ROUTES } from "@/lib/constantes";
import { useMusee } from "@/store";

/**
 * `?guide=1` démarre la visite, son absence l'arrête.
 * Doit être rendu dans un <Suspense> : avec output: "export", useSearchParams
 * rend cette partie côté client (le reste de la page reste pré-rendu).
 */
export function LecteurUrl() {
  const parametres = useSearchParams();
  const guide = parametres.get("guide") === "1";

  useEffect(() => {
    const etat = useMusee.getState();
    if (!guide) etat.quitterGuide();
    else if (etat.etapeGuide === null) etat.demarrerGuide();
  }, [guide]);

  // Quelle que soit la façon de quitter (bouton, Échap, clic sur une œuvre), on retire ?guide=1
  // pour que le bouton « Visite avec … » puisse relancer la visite.
  // R3 (Sprint 7) : par history.replaceState (Next le synchronise avec useSearchParams) au lieu de
  // router.replace : AUCUNE navigation, donc aucun remontage de la page — la galerie ne repart pas
  // de 2006 et la caméra reste à l'année où la visite s'est terminée.
  useEffect(
    () =>
      useMusee.subscribe((etat, avant) => {
        if (avant.etapeGuide === null || etat.etapeGuide !== null) return;
        if (new URLSearchParams(window.location.search).get("guide") === "1") {
          window.history.replaceState(window.history.state, "", ROUTES.musee);
        }
      }),
    [],
  );

  return null;
}
