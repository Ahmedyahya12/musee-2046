import type { SupabaseClient } from "@supabase/supabase-js";
import type { Reve } from "@/lib/types";
import { useMusee } from "@/store";
import { obtenirClient } from "./supabase";

/**
 * Musée vivant : TOUTE lecture / écriture du livre d'or passe par cette interface.
 * - « enLigne » : Supabase (table public.signatures, RLS : lecture des mots visibles, ajout public).
 * - « locale » : le store (localStorage), comme avant.
 * Repli automatique : si Supabase n'est pas configuré, échoue ou met plus de 4 s, on passe en local.
 * Les textes sont affichés tels quels par React (échappés) : jamais de dangerouslySetInnerHTML.
 */
export type MotLivre = {
  /** id Supabase, ou « local-… » pour un mot jamais partagé */
  id: string;
  texte: string;
  prenom: string;
  billet: string | null;
  /** ISO ; vide pour les très anciens mots locaux */
  date: string;
  guide: string | null;
  missionAccomplie: boolean;
  rang: string | null;
  score: number;
};

export type NouveauMot = Omit<MotLivre, "id" | "date">;

export interface StockageLivre {
  readonly enLigne: boolean;
  /** Les mots les plus récents d'abord (60 au plus) */
  lire(): Promise<MotLivre[]>;
  compter(): Promise<number>;
  /**
   * Data Detective : les messages que le gardien compte (jusqu'à 1000, colonnes légères), pour que le
   * compteur du ciel ne s'arrête pas aux 60 mots affichés dans le livre
   */
  lireRegistre(): Promise<MotLivre[]>;
  /** Renvoie le mot enregistré (avec son id) ; erreur en français sinon */
  ajouter(mot: NouveauMot): Promise<MotLivre>;
  /** Nouveaux mots des autres visiteurs, en direct ; renvoie la fonction de désabonnement */
  ecouter(rappel: (mot: MotLivre) => void): () => void;
}

export const LIMITE_MOTS = 60;
export const LIMITE_REGISTRE = 1000;
const DELAI_MS = 4000;
const COLONNES = "id, created_at, texte, prenom, billet, guide, mission_accomplie, score, rang";

type Ligne = {
  id: string | number;
  created_at: string;
  texte: string | null;
  prenom: string | null;
  billet: string | null;
  guide: string | null;
  mission_accomplie: boolean | null;
  score: number | null;
  rang: string | null;
};

const propre = (texte: string | null | undefined) => (texte ?? "").replace(/\s+/g, " ").trim();

const versMot = (l: Ligne): MotLivre => ({
  id: String(l.id),
  texte: propre(l.texte),
  prenom: propre(l.prenom),
  billet: l.billet,
  date: l.created_at,
  guide: l.guide,
  missionAccomplie: Boolean(l.mission_accomplie),
  rang: l.rang,
  score: l.score ?? 0,
});

/** Délai maximal : au-delà de 4 s, on considère le livre en ligne indisponible */
function avecDelai<T>(operation: PromiseLike<T>): Promise<T> {
  return new Promise<T>((resoudre, rejeter) => {
    const minuterie = setTimeout(() => rejeter(new Error("Le livre en ligne ne répond pas.")), DELAI_MS);
    Promise.resolve(operation).then(
      (valeur) => {
        clearTimeout(minuterie);
        resoudre(valeur);
      },
      (erreur: unknown) => {
        clearTimeout(minuterie);
        rejeter(erreur);
      },
    );
  });
}

/** Message d'erreur lisible (les erreurs du trigger anti-spam sont déjà en français) */
export function messageErreur(erreur: unknown): string {
  if (erreur && typeof erreur === "object" && "message" in erreur && typeof erreur.message === "string") {
    return erreur.message;
  }
  return "Le livre en ligne est indisponible.";
}

function stockageEnLigne(client: SupabaseClient): StockageLivre {
  return {
    enLigne: true,
    async lire() {
      const requete = client
        .from("signatures")
        .select(COLONNES)
        .order("created_at", { ascending: false })
        .limit(LIMITE_MOTS);
      const { data, error } = await avecDelai(requete);
      if (error) throw error;
      return ((data ?? []) as Ligne[]).map(versMot);
    },
    async lireRegistre() {
      const requete = client
        .from("signatures")
        .select("id, created_at, texte, prenom")
        .order("created_at", { ascending: false })
        .limit(LIMITE_REGISTRE);
      const { data, error } = await avecDelai(requete);
      if (error) throw error;
      return ((data ?? []) as Ligne[]).map(versMot);
    },
    async compter() {
      const { data, error } = await avecDelai(client.rpc("compter_signatures"));
      if (error) throw error;
      return Number(data) || 0;
    },
    async ajouter(mot) {
      const requete = client
        .from("signatures")
        .insert({
          texte: propre(mot.texte),
          prenom: propre(mot.prenom) || null,
          billet: mot.billet,
          guide: mot.guide,
          mission_accomplie: mot.missionAccomplie,
          score: mot.score,
          rang: mot.rang,
        })
        .select(COLONNES)
        .single();
      const { data, error } = await avecDelai(requete);
      if (error) throw error;
      return versMot(data as Ligne);
    },
    ecouter(rappel) {
      const canal = client
        .channel("livre-2046")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "signatures" }, (charge) => {
          rappel(versMot(charge.new as Ligne));
        })
        .subscribe();
      return () => {
        void client.removeChannel(canal);
      };
    },
  };
}

/** Mots du store, au format du livre (les plus récents d'abord) */
export function motsLocaux(reves: Reve[]): MotLivre[] {
  return reves
    .map((r, i) => ({
      id: r.id ?? `local-${i}`,
      texte: propre(typeof r === "string" ? r : r.texte),
      prenom: propre(typeof r === "string" ? "" : r.signature),
      billet: r.billet ?? null,
      date: r.date ?? "",
      guide: r.guide ?? null,
      missionAccomplie: Boolean(r.missionAccomplie),
      rang: r.rang ?? null,
      score: 0,
    }))
    .reverse();
}

export const stockageLocal: StockageLivre = {
  enLigne: false,
  lire: async () => motsLocaux(useMusee.getState().reves),
  compter: async () => useMusee.getState().reves.length,
  lireRegistre: async () => motsLocaux(useMusee.getState().reves),
  // La copie locale est déjà écrite par le store (ajouterReve) : rien d'autre à faire
  ajouter: async (mot) => ({ ...mot, id: `local-${Date.now()}`, date: new Date().toISOString() }),
  ecouter: () => () => {},
};

/** Stockage à utiliser : en ligne si possible, local sinon (variables absentes, client indisponible) */
export async function obtenirStockage(): Promise<StockageLivre> {
  const client = await obtenirClient();
  return client ? stockageEnLigne(client) : stockageLocal;
}

/**
 * Même mot ? D'abord par id ; sinon (copie locale pas encore reliée) par billet + texte + date
 * à une minute près : mon mot ne s'affiche jamais deux fois.
 */
export function memeMot(a: MotLivre, b: MotLivre): boolean {
  if (a.id === b.id) return true;
  if (a.texte !== b.texte || (a.billet ?? "") !== (b.billet ?? "")) return false;
  if (!a.date || !b.date) return false;
  return Math.abs(Date.parse(a.date) - Date.parse(b.date)) <= 60_000;
}

/** Fusionne des mots sans doublon, les plus récents d'abord (les mots sans date en dernier) */
export function fusionner(...listes: MotLivre[][]): MotLivre[] {
  const resultat: MotLivre[] = [];
  for (const mot of listes.flat()) {
    if (!resultat.some((m) => memeMot(m, mot))) resultat.push(mot);
  }
  return resultat.sort((a, b) => (b.date ? Date.parse(b.date) : 0) - (a.date ? Date.parse(a.date) : 0));
}
