import type { StateCreator } from "zustand";
import type { EtatMusee } from "./index";

/** Responsable : Ingénieur B (interface). Visite guidée de Mariem. null = visite libre. */
export type SliceGuide = {
  etapeGuide: number | null;
  /**
   * B6 (Sprint 5) : augmente à chaque démarrage. Relancer la visite alors qu'elle est déjà
   * à l'étape 1 ne change pas `etapeGuide` : ce compteur permet quand même de renvoyer la caméra.
   */
  lancementGuide: number;
  demarrerGuide: () => void;
  etapeSuivante: (total: number) => void;
  etapePrecedente: () => void;
  quitterGuide: () => void;
};

export const creerSliceGuide: StateCreator<EtatMusee, [], [], SliceGuide> = (set) => ({
  etapeGuide: null,
  lancementGuide: 0,
  demarrerGuide: () => set((s) => ({ etapeGuide: 0, lancementGuide: s.lancementGuide + 1 })),
  etapeSuivante: (total) => set((s) => ({ etapeGuide: Math.min((s.etapeGuide ?? -1) + 1, total - 1) })),
  etapePrecedente: () => set((s) => ({ etapeGuide: Math.max((s.etapeGuide ?? 0) - 1, 0) })),
  quitterGuide: () => set({ etapeGuide: null }),
});
