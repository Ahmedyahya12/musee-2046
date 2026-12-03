import type { StateCreator } from "zustand";
import type { CopieRecue, DecisionGardien } from "@/lib/gardien";
import type { EtatMusee } from "./index";

/** Au plus 3000 copies dans le journal de la session (1000 au chargement + le temps réel), 100 décisions */
const MAX_COPIES = 3000;
const MAX_DECISIONS = 100;

/**
 * Data Detective : le registre du gardien.
 * - `scenarioCopies` : le scénario de démonstration, compté à part (le vrai compteur n'en tient pas compte).
 * - `journalCopies` : chaque copie reçue par la page du livre d'or (chargement, temps réel, envoi),
 *   même si l'identifiant est déjà connu. En mémoire seulement (jamais sauvegardé).
 * - `decisionsGardien` : décisions des visiteurs (sauvegardées ; partagées dans Supabase si possible).
 * - `dernierRetrait` : étoile qui vient d'être retirée (elle s'efface en fondu, une seule fois).
 */
export type SliceGardien = {
  journalCopies: CopieRecue[];
  /** Scénario de démonstration rejoué (données fixes) : jamais mélangé au vrai ciel ni au compteur */
  scenarioCopies: CopieRecue[] | null;
  decisionsGardien: DecisionGardien[];
  dernierRetrait: string | null;
  noterCopies: (copies: CopieRecue[]) => void;
  /** « Rejouer une anomalie » : charge (ou recharge) le scénario de démonstration */
  rejouerScenario: (copies: CopieRecue[]) => void;
  enregistrerDecision: (decision: DecisionGardien) => void;
  /** Décisions lues dans Supabase : ajoutées sans doublon (même id), marquées partagées */
  fusionnerDecisions: (decisions: DecisionGardien[]) => void;
  marquerPartagee: (id: string) => void;
};

export const creerSliceGardien: StateCreator<EtatMusee, [], [], SliceGardien> = (set) => ({
  journalCopies: [],
  scenarioCopies: null,
  decisionsGardien: [],
  dernierRetrait: null,
  noterCopies: (copies) =>
    set((s) => ({ journalCopies: [...s.journalCopies, ...copies].slice(-MAX_COPIES) })),
  rejouerScenario: (copies) =>
    set({ scenarioCopies: copies.map((c) => ({ ...c, demo: true })), dernierRetrait: null }),
  enregistrerDecision: (decision) =>
    set((s) => ({
      decisionsGardien: [...s.decisionsGardien, decision].slice(-MAX_DECISIONS),
      dernierRetrait: decision.choix === "acceptee" ? decision.messageId : null,
    })),
  fusionnerDecisions: (decisions) =>
    set((s) => {
      const connues = new Set(s.decisionsGardien.map((d) => d.id));
      const nouvelles = decisions.filter((d) => !connues.has(d.id));
      if (nouvelles.length === 0) return {};
      const toutes = [...s.decisionsGardien, ...nouvelles].sort(
        (a, b) => Date.parse(a.decideA) - Date.parse(b.decideA),
      );
      return { decisionsGardien: toutes.slice(-MAX_DECISIONS) };
    }),
  marquerPartagee: (id) =>
    set((s) => ({
      decisionsGardien: s.decisionsGardien.map((d) => (d.id === id ? { ...d, partagee: true } : d)),
    })),
});
