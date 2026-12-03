import type { StateCreator } from "zustand";
import { ANNEE_DEBUT } from "@/lib/constantes";
import type { Salle } from "@/lib/types";
import type { EtatMusee } from "./index";
import { ficheEtMissionEnsemble } from "@/lib/ecran";

/** Pavillon choisi sur la carte (facultative) : une salle, ou la visite libre (par défaut) */
export type Pavillon = Salle | "libre";

/** Dernier gain de points (pour le « +10 » animé et l'annonce aria-live) ; `n` change à chaque gain */
export type Gain = { points: number; libelle: string; n: number };

/** Marche de l'avatar : -1 recule, 0 arrêt, 1 avance (boutons ▲ ▼ maintenus, ↑/W, ↓/S) */
export type Marche = -1 | 0 | 1;

/**
 * Sprint 10 : mini-jeu « Les pavillons du temps », version simplifiée.
 * - Une MISSION commence avec « Commencer la mission » : tout ce qui compte (stands, histoires,
 *   souvenirs, Porte, livre) repart de zéro à ce moment-là. Rien de fait avant ne compte (B2).
 * - Les OBJECTIFS ne sont pas stockés : ils se déduisent de l'état (features/jeu/lib/objectifs.ts).
 * - Les points passent tous par `gagner(cle, …)` : une clé déjà comptée ne rapporte plus rien,
 *   et aucun point n'est donné hors mission.
 * Ce fichier n'importe aucune donnée d'œuvre (le store reste léger sur toutes les pages).
 */
export type SliceJeu = {
  missionCommencee: boolean;
  pavillon: Pavillon;
  standsVisites: string[];
  histoiresLues: string[];
  gainsComptes: string[];
  score: number;
  livreSigne: boolean;
  /** Année la plus lointaine atteinte DEPUIS le début de la mission (objectif « Porte ») */
  anneeMaxMission: number;
  /** Temps écoulé depuis le début de la mission (ms, Date.now) ; arrêté à la victoire */
  chronoDepart: number | null;
  chronoFin: number | null;
  /** Le visiteur peut masquer le temps (Menu) */
  tempsMasque: boolean;
  /** L'écran de victoire a été vu (il ne revient pas à chaque page) */
  victoireVue: boolean;

  /** Non sauvegardés : état d'affichage */
  dernierGain: Gain | null;
  carteOuverte: boolean;
  /** Écran « Votre mission » demandé (Menu, choix du guide) ; fermé sans commencer = refermé */
  ecranMission: boolean;
  ecranMissionFerme: boolean;
  marche: Marche;
  /**
   * V2 (phase 1) : panneau « Mission » déplié. Mission, cartel et Menu sont exclusifs :
   * déplier la Mission ferme le cartel ; ouvrir un cartel ou le Menu la replie.
   * État d'affichage, NON sauvegardé (pas dans partialize) : aucune migration.
   */
  missionDepliee: boolean;
  /**
   * V2 (phase 1) : message « Bravo ! … Prochain objectif : … » en cours (4 s), affiché à la place du
   * message de la Porte (jamais deux messages en même temps). `n` change à chaque annonce.
   * État d'affichage, NON sauvegardé.
   */
  bravo: { texte: string; n: number } | null;

  commencerMission: () => void;
  ouvrirEcranMission: (ouvert: boolean) => void;
  choisirPavillon: (pavillon: Pavillon) => void;
  ouvrirCarte: (ouverte: boolean) => void;
  gagner: (cle: string, points: number, libelle: string) => void;
  visiterStand: (id: string) => void;
  lireHistoire: (id: string) => void;
  signerLivre: () => void;
  basculerTemps: () => void;
  arreterChrono: () => void;
  marquerVictoire: () => void;
  marcher: (marche: Marche) => void;
  deplierMission: (depliee: boolean) => void;
  annoncerBravo: (texte: string | null) => void;
  recommencerJeu: () => void;
};

/** Barème (J7) */
export const POINTS = { stand: 10, histoire: 25, souvenir: 50, pavillon: 50, livre: 100 } as const;

/** Progression d'une mission (remise à zéro à chaque nouvelle mission) */
const PROGRESSION = {
  missionCommencee: false,
  pavillon: "libre",
  standsVisites: [],
  histoiresLues: [],
  gainsComptes: [],
  score: 0,
  livreSigne: false,
  anneeMaxMission: ANNEE_DEBUT,
  chronoDepart: null,
  chronoFin: null,
  victoireVue: false,
  dernierGain: null,
} satisfies Partial<SliceJeu>;

/** Champs du jeu sauvegardés (store/index.ts : partialize, migration) */
export const CHAMPS_JEU_SAUVES = [
  "missionCommencee",
  "pavillon",
  "standsVisites",
  "histoiresLues",
  "gainsComptes",
  "score",
  "livreSigne",
  "anneeMaxMission",
  "chronoDepart",
  "chronoFin",
  "tempsMasque",
  "victoireVue",
] as const;

export const creerSliceJeu: StateCreator<EtatMusee, [], [], SliceJeu> = (set, get) => ({
  ...PROGRESSION,
  tempsMasque: false,
  carteOuverte: false,
  ecranMission: false,
  ecranMissionFerme: false,
  marche: 0,
  missionDepliee: false,
  bravo: null,

  // Nouvelle mission : tout repart de zéro, y compris les souvenirs (le sable les a recouverts).
  // L'année atteinte de LA MISSION part de l'année actuelle (l'année atteinte globale, qui sert à la
  // garde du livre d'or, n'est pas touchée). Les rêves du livre d'or sont gardés. La visite guidée
  // éventuelle s'arrête : on joue.
  commencerMission: () =>
    set((s) => ({
      ...PROGRESSION,
      missionCommencee: true,
      chronoDepart: Date.now(),
      souvenirsSauves: [],
      anneeMaxMission: s.annee,
      etapeGuide: null,
      ecranMission: false,
      ecranMissionFerme: false,
    })),
  ouvrirEcranMission: (ouvert) => {
    if (ouvert) set({ ecranMission: true, ecranMissionFerme: false });
    else set({ ecranMission: false, ecranMissionFerme: true });
  },
  choisirPavillon: (pavillon) => set({ pavillon, carteOuverte: false }),
  ouvrirCarte: (carteOuverte) => set({ carteOuverte }),

  gagner: (cle, points, libelle) =>
    set((s) => {
      if (!s.missionCommencee || s.gainsComptes.includes(cle)) return s;
      return {
        gainsComptes: [...s.gainsComptes, cle],
        score: s.score + points,
        dernierGain: { points, libelle, n: (s.dernierGain?.n ?? 0) + 1 },
      };
    }),

  visiterStand: (id) => {
    if (!get().missionCommencee) return;
    if (!get().standsVisites.includes(id)) set((s) => ({ standsVisites: [...s.standsVisites, id] }));
    get().gagner(`stand:${id}`, POINTS.stand, "Stand visité");
  },
  lireHistoire: (id) => {
    if (!get().missionCommencee) return;
    if (!get().histoiresLues.includes(id)) set((s) => ({ histoiresLues: [...s.histoiresLues, id] }));
    get().gagner(`histoire:${id}`, POINTS.histoire, "Histoire lue");
  },
  // B2 : le livre ne compte que s'il est signé PENDANT la mission
  signerLivre: () => {
    if (!get().missionCommencee) return;
    set({ livreSigne: true });
    get().gagner("livre", POINTS.livre, "Livre d'or signé");
  },

  basculerTemps: () => set((s) => ({ tempsMasque: !s.tempsMasque })),
  arreterChrono: () =>
    set((s) => (s.chronoDepart !== null && s.chronoFin === null ? { chronoFin: Date.now() } : s)),
  marquerVictoire: () => set({ victoireVue: true }),
  marcher: (marche) => set((s) => (s.marche === marche ? s : { marche })),
  deplierMission: (depliee) => {
    // Un seul panneau à la fois : la Mission dépliée prend la place du cartel
    // (V2 phase 3 : sauf à partir de 1024 px, où la fiche est à droite)
    if (depliee && get().oeuvreOuverte && !ficheEtMissionEnsemble()) get().ouvrir(null);
    set((s) => (s.missionDepliee === depliee ? s : { missionDepliee: depliee }));
  },
  annoncerBravo: (texte) =>
    set((s) => ({ bravo: texte === null ? null : { texte, n: (s.bravo?.n ?? 0) + 1 } })),
  recommencerJeu: () =>
    set({ ...PROGRESSION, ecranMission: false, ecranMissionFerme: false, marche: 0, bravo: null }),
});
