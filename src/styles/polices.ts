import localFont from "next/font/local";

/**
 * Polices du site via next/font (perf) : fichiers woff2 auto-hébergés, servis par le site
 * (les mêmes que Fontsource, lus dans node_modules : aucun téléchargement externe au build).
 * - display "swap" : le texte s'affiche tout de suite avec un repli aux métriques ajustées (pas de saut).
 * - Préchargement : les 2 polices principales (Fraunces pour les titres, DM Sans pour le texte).
 * - Variables CSS posées sur <html> : tokens.css (--font-titre, --font-texte, --font-chiffre) les utilise.
 * Sous-ensemble latin seulement : il couvre le français (é, è, ê, ç, ï, œ…).
 */
export const fraunces = localFont({
  src: "../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-normal.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--police-fraunces",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: "Times New Roman",
});

export const dmSans = localFont({
  src: [
    { path: "../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2", weight: "700" },
  ],
  display: "swap",
  variable: "--police-dm-sans",
  fallback: ["system-ui", "sans-serif"],
  adjustFontFallback: "Arial",
});

export const spaceMono = localFont({
  src: "../../node_modules/@fontsource/space-mono/files/space-mono-latin-700-normal.woff2",
  weight: "700",
  display: "swap",
  preload: false,
  variable: "--police-space-mono",
  fallback: ["ui-monospace", "monospace"],
  adjustFontFallback: false,
});

export const classesPolices = `${fraunces.variable} ${dmSans.variable} ${spaceMono.variable}`;
