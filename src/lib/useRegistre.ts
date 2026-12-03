import { useMemo } from "react";
import { bilan, type Bilan, type CopieRecue } from "@/lib/gardien";
import { memeMot, motsLocaux, type MotLivre } from "@/lib/livreStockage";
import { useMusee } from "@/store";

export const versCopie = (mot: MotLivre, source: CopieRecue["source"]): CopieRecue => ({
  id: mot.id,
  texte: mot.texte,
  prenom: mot.prenom,
  date: mot.date,
  source,
  recuA: new Date().toISOString(),
});

const versMot = (c: CopieRecue): MotLivre => ({
  id: c.id,
  texte: c.texte,
  prenom: c.prenom,
  billet: null,
  date: c.date,
  guide: null,
  missionAccomplie: false,
  rang: null,
  score: 0,
});

/** Date de tri : les mots sans date d'abord, puis du plus ancien au plus récent */
const quand = (c: CopieRecue) => (c.date ? Date.parse(c.date) || 0 : 0);

/**
 * Les copies RÉELLES qui font le ciel (jamais les exemples du livre ni la démonstration), dans
 * l'ordre des étoiles : du plus ancien au plus récent (le mot que le visiteur vient de signer est
 * donc la dernière étoile).
 * - Copies reçues du livre en ligne : journal de la page (chargement, temps réel, envoi).
 * - Mots de cet appareil : copies « appareil ». Une copie locale déjà reliée au livre en ligne porte
 *   l'id Supabase ; une copie pas encore reliée prend l'id du mot en ligne qui lui correspond (même
 *   billet, même texte, date à 1 min : la règle existante du livre).
 */
export function copiesDuCiel(journal: CopieRecue[], reves: Parameters<typeof motsLocaux>[0]): CopieRecue[] {
  const locales = motsLocaux(reves).map((mot): CopieRecue => {
    const relie = mot.id.startsWith("local-") ? journal.find((c) => memeMot(versMot(c), mot)) : undefined;
    return {
      id: relie?.id ?? mot.id,
      texte: mot.texte,
      prenom: mot.prenom,
      date: mot.date,
      source: "appareil",
      recuA: mot.date,
    };
  });
  return [...journal, ...locales].sort((a, b) => quand(a) - quand(b));
}

export type Registre = Bilan & { copies: CopieRecue[] };

/**
 * Le registre du gardien pour le VRAI ciel (compteur en direct), calculé à partir du store.
 * À n'utiliser qu'après l'hydratation du store (le livre d'or est derrière sa garde).
 */
export function useRegistre(): Registre {
  const journal = useMusee((s) => s.journalCopies);
  const reves = useMusee((s) => s.reves);
  const decisions = useMusee((s) => s.decisionsGardien);
  return useMemo(() => {
    const copies = copiesDuCiel(journal, reves);
    return { ...bilan(copies, decisions), copies };
  }, [journal, reves, decisions]);
}

/** Le scénario de démonstration rejoué (null tant qu'il n'a pas été rejoué), compté à part */
export function useScenario(): Registre | null {
  const scenario = useMusee((s) => s.scenarioCopies);
  const decisions = useMusee((s) => s.decisionsGardien);
  return useMemo(
    () => (scenario ? { ...bilan(scenario, decisions), copies: scenario } : null),
    [scenario, decisions],
  );
}

/** « 0 étoile · 0 idée » / « 1 étoile · 1 idée » / « 37 étoiles · 37 idées pour 2046 » */
export function texteCompteur(n: number): string {
  return `${n} étoile${n > 1 ? "s" : ""} · ${n} idée${n > 1 ? "s" : ""} pour 2046`;
}
