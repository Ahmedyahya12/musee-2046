/**
 * Bureau du conservateur : données des signatures, calculées CÔTÉ NAVIGATEUR (aucun serveur).
 * Les droits viennent des règles RLS de la base : l'admin (est_admin()) lit tous les mots,
 * y compris masqués, et peut les modifier ou les supprimer.
 */
export type Signature = {
  id: string;
  created_at: string;
  texte: string;
  prenom: string | null;
  billet: string | null;
  guide: string | null;
  mission_accomplie: boolean | null;
  score: number | null;
  rang: string | null;
  visible: boolean;
};

export const COLONNES_ADMIN =
  "id, created_at, texte, prenom, billet, guide, mission_accomplie, score, rang, visible";
export const LIMITE_ADMIN = 1000;

export const propre = (texte: string | null | undefined) => (texte ?? "").replace(/\s+/g, " ").trim();

const memeJour = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export type Chiffres = { total: number; aujourdhui: number; missions: number; scoreMoyen: number };

export function chiffres(signatures: Signature[]): Chiffres {
  const total = signatures.length;
  const maintenant = new Date();
  const aujourdhui = signatures.filter((s) => memeJour(new Date(s.created_at), maintenant)).length;
  const accomplies = signatures.filter((s) => s.mission_accomplie).length;
  const somme = signatures.reduce((acc, s) => acc + (s.score ?? 0), 0);
  return {
    total,
    aujourdhui,
    missions: total ? Math.round((accomplies / total) * 100) : 0,
    scoreMoyen: total ? Math.round(somme / total) : 0,
  };
}

export type Jour = { date: Date; nombre: number };

/** Signatures par jour, sur les 14 derniers jours (aujourd'hui compris) */
export function parJour(signatures: Signature[], jours = 14): Jour[] {
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  return Array.from({ length: jours }, (_, i) => {
    const date = new Date(aujourdhui);
    date.setDate(aujourdhui.getDate() - (jours - 1 - i));
    const nombre = signatures.filter((s) => memeJour(new Date(s.created_at), date)).length;
    return { date, nombre };
  });
}

export const GUIDES_BUREAU = ["mariem", "cheikh", "nour"] as const;

/** Part (en %) de chaque guide parmi les signatures qui en ont un */
export function partsGuides(signatures: Signature[]): Record<(typeof GUIDES_BUREAU)[number], number> {
  const avecGuide = signatures.filter((s) => s.guide);
  const part = (g: string) => {
    if (!avecGuide.length) return 0;
    return Math.round((avecGuide.filter((s) => s.guide === g).length / avecGuide.length) * 100);
  };
  return { mariem: part("mariem"), cheikh: part("cheikh"), nour: part("nour") };
}

export const FORMAT_JOUR = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
export const FORMAT_DATE_HEURE = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
