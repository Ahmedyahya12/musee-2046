import type { MotLivre } from "@/lib/livreStockage";

/**
 * Défi Data Detective : « Le registre du gardien ». Fonctions pures, sans effet de bord :
 * elles lisent des copies reçues et ne modifient jamais le livre ni son compteur.
 *
 * Règle : 1 voyageur compté = 1 signature unique (même identifiant = même signature).
 * Même auteur, même texte, moins de 2 minutes d'écart et identifiants différents : doublon
 * probable, à décider par un humain (jamais corrigé automatiquement).
 */

/** D'où vient une copie reçue par la page */
export type Source = "chargement" | "temps-reel" | "envoi" | "appareil";

/** Une copie reçue d'une signature (la même signature peut arriver plusieurs fois) */
export type Copie = {
  id: string;
  prenom: string;
  billet: string | null;
  texte: string;
  /** Date de signature (ISO) */
  date: string;
  /** Heure de réception par la page (ms) */
  recuA: number;
  source: Source;
};

/** Même identifiant reçu plusieurs fois : corrigé automatiquement */
export type DoublonSur = { id: string; copies: Copie[] };

/** Même auteur et même texte, à moins de 2 minutes, identifiants différents : décision humaine */
export type DoublonProbable = { cle: string; signatures: [Copie, Copie]; ecartMs: number };

export type Analyse = {
  copies: number;
  uniques: number;
  surs: DoublonSur[];
  probables: DoublonProbable[];
};

export const ECART_PROBABLE_MS = 2 * 60 * 1000;

const normaliser = (s: string | null | undefined) =>
  (s ?? "").trim().toLocaleLowerCase("fr").replace(/\s+/g, " ");

/** L'auteur : son billet s'il en a un, sinon son prénom */
const auteur = (c: Copie) => `${normaliser(c.billet)}|${normaliser(c.prenom)}`;

export function versCopie(mot: MotLivre, source: Source, recuA: number): Copie {
  return {
    id: mot.id,
    prenom: mot.prenom,
    billet: mot.billet,
    texte: mot.texte,
    date: mot.date,
    recuA,
    source,
  };
}

export function analyser(copies: Copie[]): Analyse {
  // 1. Même identifiant = même signature (doublon sûr)
  const parId = new Map<string, Copie[]>();
  for (const c of copies) parId.set(c.id, [...(parId.get(c.id) ?? []), c]);
  const surs = [...parId.entries()]
    .filter(([, liste]) => liste.length > 1)
    .map(([id, liste]) => ({ id, copies: liste }));

  // 2. Parmi les signatures uniques : même auteur, même texte, < 2 min, identifiants différents
  const uniques = [...parId.values()].map((liste) => liste[0]);
  const probables: DoublonProbable[] = [];
  for (let i = 0; i < uniques.length; i++) {
    for (let j = i + 1; j < uniques.length; j++) {
      const a = uniques[i];
      const b = uniques[j];
      if (!a.date || !b.date || auteur(a) !== auteur(b) || normaliser(a.texte) !== normaliser(b.texte))
        continue;
      const ecartMs = Math.abs(Date.parse(a.date) - Date.parse(b.date));
      if (ecartMs >= ECART_PROBABLE_MS) continue;
      const [premier, second] = Date.parse(a.date) <= Date.parse(b.date) ? [a, b] : [b, a];
      probables.push({ cle: `${premier.id}+${second.id}`, signatures: [premier, second], ecartMs });
    }
  }

  return { copies: copies.length, uniques: uniques.length, surs, probables };
}

/** « 3 secondes », « 1 minute 20 secondes » */
export function ecartLisible(ms: number): string {
  const s = Math.round(ms / 1000);
  const min = Math.floor(s / 60);
  const sec = s % 60;
  const partie = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  if (min === 0) return partie(sec, "seconde");
  return sec === 0 ? partie(min, "minute") : `${partie(min, "minute")} ${partie(sec, "seconde")}`;
}

const FORMAT_HEURE = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export const heure = (date: string | number) => FORMAT_HEURE.format(new Date(date));
