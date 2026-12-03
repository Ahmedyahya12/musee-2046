/**
 * Data Detective : « Le registre du gardien ».
 * Le résultat vérifié : le compteur du ciel du livre d'or (« N étoiles · N idées pour 2046 »).
 * Règle : 1 étoile = 1 message unique (même identifiant = même message).
 *
 * Fonctions PURES (aucun accès au store ni au réseau) : faciles à relire et à tester.
 * - Doublon SÛR (même identifiant reçu deux fois) : compté une seule fois, automatiquement.
 * - Doublon PROBABLE (même auteur + même texte à 2 min près, identifiants différents) : compté
 *   deux fois tant qu'un visiteur n'a pas accepté la correction (deux personnes peuvent avoir la
 *   même idée : un humain décide).
 */

/** D'où vient une copie reçue par la page */
export type SourceCopie = "chargement" | "temps-reel" | "envoi" | "appareil";

export type CopieRecue = {
  /** Identifiant du message (Supabase ou « local-… » ; identifiants fixes pour la démonstration) */
  id: string;
  texte: string;
  prenom: string;
  /** Date d'écriture du message (ISO) ; vide si inconnue */
  date: string;
  source: SourceCopie;
  /** Heure de réception par la page (ISO) */
  recuA: string;
  /** Copie venue de « Rejouer une anomalie » (données fixes de démonstration) */
  demo?: boolean;
};

export type MessageCompte = {
  id: string;
  texte: string;
  prenom: string;
  date: string;
  demo: boolean;
  copies: CopieRecue[];
};

export type TypeDoublon = "meme_id" | "meme_texte";

export type Doublon = {
  type: TypeDoublon;
  /** Le message (ou la copie) en trop */
  messageId: string;
  /** Le message gardé */
  doubleDe: string;
  prenom: string;
  texte: string;
  demo: boolean;
  /** Toutes les copies concernées, dans l'ordre de réception */
  preuves: CopieRecue[];
};

export type ChoixGardien = "acceptee" | "a_verifier";

export type DecisionGardien = {
  /** Identifiant de la décision (créé dans le navigateur) */
  id: string;
  resultat: "ciel";
  type: TypeDoublon;
  messageId: string;
  doubleDe: string;
  avant: number;
  apres: number;
  choix: ChoixGardien;
  motif: string;
  /** ISO */
  decideA: string;
  demo: boolean;
  /** true : enregistrée dans Supabase (visible par tous) ; false : sur cet appareil seulement */
  partagee: boolean;
};

export const FENETRE_MEME_TEXTE_MS = 2 * 60 * 1000;
export const MOTIF_MIN = 3;
export const MOTIF_MAX = 200;

/** Texte comparable : minuscules, espaces en trop retirés */
export const normaliser = (texte: string) => texte.toLowerCase().replace(/\s+/g, " ").trim();

/** Ce que montrerait une application naïve : une étoile par copie reçue */
export const compterAffiches = (copies: CopieRecue[]) => copies.length;

/** Regroupe les copies par identifiant, dans l'ordre de première réception */
export function messagesUniques(copies: CopieRecue[]): MessageCompte[] {
  const parId = new Map<string, MessageCompte>();
  for (const copie of copies) {
    const existant = parId.get(copie.id);
    if (existant) existant.copies.push(copie);
    else
      parId.set(copie.id, {
        id: copie.id,
        texte: copie.texte,
        prenom: copie.prenom,
        date: copie.date,
        demo: Boolean(copie.demo),
        copies: [copie],
      });
  }
  return [...parId.values()];
}

const ecart = (a: string, b: string) => {
  if (!a || !b) return Number.POSITIVE_INFINITY;
  return Math.abs(Date.parse(a) - Date.parse(b));
};

/** Même auteur + même texte à 2 min près (identifiants différents) */
export function memeIdeeProche(a: MessageCompte, b: MessageCompte): boolean {
  if (a.id === b.id) return false;
  if (normaliser(a.prenom) !== normaliser(b.prenom)) return false;
  if (normaliser(a.texte) !== normaliser(b.texte)) return false;
  return ecart(a.date, b.date) <= FENETRE_MEME_TEXTE_MS;
}

/**
 * Tous les doublons : sûrs (même id reçu plusieurs fois) puis probables (même auteur + même texte
 * à 2 min près). Pour un doublon probable, on garde le message le plus ancien.
 */
export function trouverDoublons(copies: CopieRecue[]): Doublon[] {
  const messages = messagesUniques(copies);
  const doublons: Doublon[] = [];

  for (const m of messages) {
    if (m.copies.length > 1) {
      doublons.push({
        type: "meme_id",
        messageId: m.id,
        doubleDe: m.id,
        prenom: m.prenom,
        texte: m.texte,
        demo: m.demo,
        preuves: m.copies,
      });
    }
  }

  // Du plus ancien au plus récent : chaque message est comparé aux messages gardés avant lui
  const chronologique = [...messages].sort((a, b) => (Date.parse(a.date) || 0) - (Date.parse(b.date) || 0));
  const gardes: MessageCompte[] = [];
  for (const m of chronologique) {
    const original = gardes.find((g) => memeIdeeProche(g, m));
    if (!original) {
      gardes.push(m);
      continue;
    }
    doublons.push({
      type: "meme_texte",
      messageId: m.id,
      doubleDe: original.id,
      prenom: m.prenom,
      texte: m.texte,
      demo: m.demo || original.demo,
      preuves: [...original.copies, ...m.copies],
    });
  }
  return doublons;
}

/** La décision la plus récente pour ce doublon (null : pas encore décidé) */
export function derniereDecision(
  doublon: Pick<Doublon, "type" | "messageId">,
  decisions: DecisionGardien[],
): DecisionGardien | null {
  let derniere: DecisionGardien | null = null;
  for (const d of decisions) {
    if (d.type !== doublon.type || d.messageId !== doublon.messageId) continue;
    if (!derniere || Date.parse(d.decideA) > Date.parse(derniere.decideA)) derniere = d;
  }
  return derniere;
}

/** Identifiants retirés du ciel : doublons probables dont la dernière décision est « acceptée » */
export function idsRetires(doublons: Doublon[], decisions: DecisionGardien[]): Set<string> {
  const retires = new Set<string>();
  for (const d of doublons) {
    if (d.type === "meme_texte" && derniereDecision(d, decisions)?.choix === "acceptee") {
      retires.add(d.messageId);
    }
  }
  return retires;
}

/** Messages qui font une étoile : uniques par identifiant, moins les corrections acceptées */
export function appliquerDecisions(
  messages: MessageCompte[],
  doublons: Doublon[],
  decisions: DecisionGardien[],
): MessageCompte[] {
  const retires = idsRetires(doublons, decisions);
  return messages.filter((m) => !retires.has(m.id));
}

export const compterUniques = (messages: MessageCompte[]) => messages.length;

export type Bilan = {
  /** Copies reçues (application naïve) */
  affiches: number;
  /** Messages uniques par identifiant */
  uniques: number;
  /** Étoiles du ciel : uniques moins les corrections acceptées */
  corriges: number;
  doublons: Doublon[];
  /** Tous les messages uniques (par identifiant), dans l'ordre des étoiles */
  messages: MessageCompte[];
  etoiles: MessageCompte[];
  /** Doublons probables laissés « à vérifier » (anneau autour de l'étoile) */
  aVerifier: Set<string>;
};

export function bilan(copies: CopieRecue[], decisions: DecisionGardien[]): Bilan {
  const messages = messagesUniques(copies);
  const doublons = trouverDoublons(copies);
  const etoiles = appliquerDecisions(messages, doublons, decisions);
  const aVerifier = new Set(
    doublons
      .filter((d) => d.type === "meme_texte" && derniereDecision(d, decisions)?.choix === "a_verifier")
      .map((d) => d.messageId),
  );
  return {
    affiches: compterAffiches(copies),
    uniques: compterUniques(messages),
    corriges: compterUniques(etoiles),
    doublons,
    messages,
    etoiles,
    aVerifier,
  };
}

/** Nombre d'étoiles si l'on ajoutait cette décision (avant / après de l'historique) */
export function corrigesAvec(copies: CopieRecue[], decisions: DecisionGardien[]): number {
  return bilan(copies, decisions).corriges;
}

/** Motif valide : 3 à 200 caractères utiles */
export const motifValide = (motif: string) => {
  const propre = motif.trim();
  return propre.length >= MOTIF_MIN && propre.length <= MOTIF_MAX;
};
