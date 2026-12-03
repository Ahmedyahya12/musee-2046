"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { arreterVent, demarrerVent, jouerCarillon, sonPret } from "@/lib/audio/ambiance";
import { ROUTES } from "@/lib/constantes";
import { useMusee } from "@/store";

/**
 * W2 (finalisation) : pilote le son d'ambiance pour tout le site (monté une fois dans app/layout.tsx).
 * - vent tant que `son` est actif, sauf sur le mode simple (lecteurs d'écran, lecture audio) ;
 * - carillon quand un souvenir est sauvé, si le son est actif.
 * Après un rechargement, le navigateur attend un geste : le vent démarre au premier clic ou à la première touche.
 */
export function SonAmbiance() {
  const pathname = usePathname();
  // Pages de lecture (mode simple, page d'une œuvre) : pas de vent, il gênerait la lecture audio
  const modeSimple =
    !!pathname &&
    [ROUTES.simple, ROUTES.oeuvre("")].some((route) => pathname.startsWith(route.replace(/\/+$/, "")));

  useEffect(() => {
    const appliquer = (actif: boolean) => (actif && !modeSimple ? demarrerVent() : arreterVent());
    // Navigation entre pages : le son était déjà autorisé, on applique tout de suite.
    // Sinon on attend un geste (créer l'AudioContext avant afficherait un avertissement en console).
    if (sonPret()) appliquer(useMusee.getState().son);

    const premierGeste = () => {
      if (useMusee.getState().son && !modeSimple) demarrerVent();
    };
    window.addEventListener("pointerdown", premierGeste, { once: true });
    window.addEventListener("keydown", premierGeste, { once: true });

    const desabonner = useMusee.subscribe((etat, avant) => {
      if (etat.son !== avant.son) appliquer(etat.son);
      if (etat.son && etat.souvenirsSauves.length > avant.souvenirsSauves.length && sonPret())
        jouerCarillon();
    });

    return () => {
      desabonner();
      window.removeEventListener("pointerdown", premierGeste);
      window.removeEventListener("keydown", premierGeste);
    };
  }, [modeSimple]);

  return null;
}
