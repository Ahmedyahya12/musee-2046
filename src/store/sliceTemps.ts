import type { StateCreator } from "zustand";
import { ANNEE_DEBUT } from "@/lib/constantes";
import { ficheEtMissionEnsemble } from "@/lib/ecran";
import type { EtatMusee } from "./index";

/**
 * Destination de la caméra : une œuvre (clic, ← →, cartel précédent / suivant, guide)
 * ou une année (étape du guide sans œuvre).
 * Un nouvel objet est créé à chaque demande : la caméra y retourne même si la valeur est la même.
 */
export type Cible = { id: string; annee?: undefined } | { id?: undefined; annee: number };

/** Responsable : Ingénieur A (scène). Position dans le temps, destination de la caméra et œuvre ouverte. */
export type SliceTemps = {
  annee: number;
  oeuvreOuverte: string | null;
  cible: Cible | null;
  setAnnee: (annee: number) => void;
  /**
   * Sprint 10 (lot 1) : année la plus lointaine atteinte dans le musée (sauvegardée).
   * Sert à la garde douce de /reves (« Vous n'avez pas encore traversé le temps »).
   */
  anneeMax: number;
  ouvrir: (id: string | null) => void;
  viser: (id: string | null) => void;
  viserAnnee: (annee: number) => void;
  /**
   * A9 (Sprint 7) : année à retrouver en revenant au musée (ex. après « Changer de guide »).
   * Non sauvegardée : vit seulement pendant la navigation dans le site.
   */
  anneeRetour: number | null;
  garderAnneeRetour: (annee: number | null) => void;
  /**
   * V2 (phase 3) : stand en face de l'avatar (calculé par la scène, lu par l'audioguide), null entre
   * deux stands. Non sauvegardé (absent de partialize) : aucune migration.
   */
  standEnFace: string | null;
  setStandEnFace: (id: string | null) => void;
};

export const creerSliceTemps: StateCreator<EtatMusee, [], [], SliceTemps> = (set, get) => ({
  annee: ANNEE_DEBUT,
  oeuvreOuverte: null,
  cible: null,
  // Même année et maximum déjà atteint : on rend le même état (aucun abonné réveillé, aucune écriture)
  setAnnee: (annee) =>
    set((s) => {
      // Sprint 10 : l'objectif « Porte » ne compte que l'année atteinte PENDANT la mission
      const mission = s.missionCommencee ? Math.max(s.anneeMaxMission, annee) : s.anneeMaxMission;
      if (s.annee === annee && s.anneeMax >= annee && mission === s.anneeMaxMission) return s;
      return { annee, anneeMax: Math.max(s.anneeMax, annee), anneeMaxMission: mission };
    }),
  anneeMax: ANNEE_DEBUT,
  ouvrir: (id) => {
    // V2 (phase 1) : un cartel ouvert replie le panneau « Mission » (un seul panneau à la fois).
    // V2 (phase 3) : sauf à partir de 1024 px, où la fiche s'ouvre à droite de la Mission.
    set(
      id && !ficheEtMissionEnsemble() ? { oeuvreOuverte: id, missionDepliee: false } : { oeuvreOuverte: id },
    );
    // Sprint 10 (lot 2) : ouvrir le cartel d'un stand = stand visité (+10 la première fois)
    if (id) get().visiterStand(id);
  },
  viser: (id) => set({ cible: id ? { id } : null }),
  viserAnnee: (annee) => set({ cible: { annee } }),
  anneeRetour: null,
  garderAnneeRetour: (anneeRetour) => set({ anneeRetour }),
  standEnFace: null,
  setStandEnFace: (standEnFace) => set({ standEnFace }),
});
