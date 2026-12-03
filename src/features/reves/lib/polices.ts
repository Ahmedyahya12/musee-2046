import { Aref_Ruqaa, Caveat } from "next/font/google";

/**
 * Livre d'or : polices manuscrites, chargées UNIQUEMENT sur /reves (importées par MurDesReves).
 * Les fichiers sont téléchargés au moment du build puis servis par le site (aucun appel à Google
 * pendant la visite). display "swap" + repli Segoe Print / Bradley Hand / cursive (jamais Comic Sans en premier) : la page reste utilisable si la police tarde.
 * Pile utilisée par la classe font-plume (tokens.css) : Caveat (latin) puis Aref Ruqaa (arabe).
 */
export const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  fallback: ["Segoe Print", "Bradley Hand", "cursive"],
  variable: "--font-manuscrite",
});

// Arabe : pas de préchargement, la police n'est téléchargée que si un texte arabe s'affiche (unicode-range)
export const arefRuqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
  fallback: ["Segoe Print", "Bradley Hand", "cursive"],
  preload: false,
  variable: "--font-manuscrite-ar",
});

export const classesPolices = `${caveat.variable} ${arefRuqaa.variable}`;
