import type { DecisionGardien } from "./gardien";
import { obtenirClient } from "./supabase";

/**
 * Data Detective : décisions du gardien dans Supabase (table public.gardien_decisions,
 * voir supabase/gardien.sql). Lecture et ajout publics (RLS), jamais de modification.
 * Sans Supabase (variables absentes, table pas encore créée, réseau coupé) : rien ne casse, les
 * décisions restent sur cet appareil (store sauvegardé) et partent au prochain chargement.
 */
const DELAI_MS = 4000;
const LIMITE = 50;
const COLONNES =
  "decision_id, result, kind, message_id, duplicate_of, before_count, after_count, choice, reason, decided_at, demo";

type Ligne = {
  decision_id: string;
  result: string;
  kind: DecisionGardien["type"];
  message_id: string;
  duplicate_of: string | null;
  before_count: number;
  after_count: number;
  choice: "accepted" | "to_check";
  reason: string;
  decided_at: string;
  demo: boolean | null;
};

const versDecision = (l: Ligne): DecisionGardien => ({
  id: l.decision_id,
  resultat: "ciel",
  type: l.kind,
  messageId: l.message_id,
  doubleDe: l.duplicate_of ?? l.message_id,
  avant: l.before_count,
  apres: l.after_count,
  choix: l.choice === "accepted" ? "acceptee" : "a_verifier",
  motif: l.reason,
  decideA: l.decided_at,
  demo: Boolean(l.demo),
  partagee: true,
});

const versLigne = (d: DecisionGardien): Ligne => ({
  decision_id: d.id,
  result: "sky-counter",
  kind: d.type,
  message_id: d.messageId,
  duplicate_of: d.doubleDe,
  before_count: d.avant,
  after_count: d.apres,
  choice: d.choix === "acceptee" ? "accepted" : "to_check",
  reason: d.motif,
  decided_at: d.decideA,
  demo: d.demo,
});

function avecDelai<T>(operation: PromiseLike<T>): Promise<T> {
  return new Promise<T>((resoudre, rejeter) => {
    const minuterie = setTimeout(() => rejeter(new Error("délai dépassé")), DELAI_MS);
    Promise.resolve(operation).then(
      (v) => {
        clearTimeout(minuterie);
        resoudre(v);
      },
      (e: unknown) => {
        clearTimeout(minuterie);
        rejeter(e);
      },
    );
  });
}

/** Les décisions partagées les plus récentes ; null si Supabase est indisponible */
export async function lireDecisionsPartagees(): Promise<DecisionGardien[] | null> {
  const client = await obtenirClient();
  if (!client) return null;
  try {
    const requete = client
      .from("gardien_decisions")
      .select(COLONNES)
      .order("decided_at", { ascending: false })
      .limit(LIMITE);
    const { data, error } = await avecDelai(requete);
    if (error) return null;
    return ((data ?? []) as Ligne[]).map(versDecision);
  } catch {
    return null;
  }
}

/** Partage une décision ; true si elle est dans Supabase (un renvoi de la même décision est ignoré) */
export async function partagerDecision(decision: DecisionGardien): Promise<boolean> {
  const client = await obtenirClient();
  if (!client) return false;
  try {
    const requete = client
      .from("gardien_decisions")
      .upsert(versLigne(decision), { onConflict: "decision_id", ignoreDuplicates: true });
    const { error } = await avecDelai(requete);
    return !error;
  } catch {
    return false;
  }
}
