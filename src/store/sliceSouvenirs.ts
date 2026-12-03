import type { StateCreator } from "zustand";
import { ANNEE_DEBUT } from "@/lib/constantes";
import type { EtatMusee } from "./index";
import { POINTS } from "./sliceJeu";

/** Responsable : Ingénieur A (scène). Souvenirs du futur sauvés avec la lanterne. */
export type SliceSouvenirs = {
  souvenirsSauves: string[];
  sauver: (id: string) => void;
  oublierTout: () => void;
};

export const creerSliceSouvenirs: StateCreator<EtatMusee, [], [], SliceSouvenirs> = (set, get) => ({
  souvenirsSauves: [],
  sauver: (id) => {
    set((s) => (s.souvenirsSauves.includes(id) ? s : { souvenirsSauves: [...s.souvenirsSauves, id] }));
    // Sprint 10 (lot 2) : +50 au premier sauvetage de ce souvenir (clé unique)
    get().gagner(`souvenir:${id}`, POINTS.souvenir, "Souvenir sauvé");
  },
  // Sprint 10 : « Recommencer la visite » repart de 2006 (garde du livre d'or) et d'une mission neuve
  oublierTout: () => {
    set({ souvenirsSauves: [], anneeMax: ANNEE_DEBUT });
    get().recommencerJeu();
  },
});
