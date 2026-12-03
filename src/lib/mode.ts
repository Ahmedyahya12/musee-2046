/**
 * Sprint 10 : mode de navigation du musée.
 * « defilement » = comportement d'origine (défilement, ← →, frise, ±), intact.
 * « jeu » = mini-jeu « Les pavillons du temps ». Revenir en arrière : changer CETTE ligne.
 * Module sans three.js : l'accueil, le choix du guide et les pages peuvent le lire sans alourdir
 * leur JavaScript. scene/lib/layout.ts le réexporte pour la scène.
 */
export type ModeNavigation = "jeu" | "defilement";
export const MODE_NAVIGATION: ModeNavigation = "jeu";
export const MODE_JEU = MODE_NAVIGATION === "jeu";
