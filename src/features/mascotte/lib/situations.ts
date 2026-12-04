"use client";

import { useEffect, useRef } from "react";
import { useMusee } from "@/store";
import { apresBravo, effacerMessage, INACTIVITE_MS, signaler } from "./parole";
import { abonnerReglages, reglagesMascotte } from "./reglages";
import { INTERFACE } from "./textes";

/** Allers-retours : 3 demi-tours (d'au moins 1 an chacun) en 60 s, sans nouveau stand visité */
const DEMI_TOURS = 3;
const FENETRE_DEMI_TOURS_MS = 60_000;
const ECART_DEMI_TOUR = 1;

/** Événements qui comptent comme une action du visiteur (inactivité) */
const ACTIONS = ["keydown", "pointerdown", "wheel", "touchstart"] as const;

/**
 * Défi mascotte : les situations du MUSÉE, pendant la mission.
 * - arrivée (début de la mission) : message affiché sans être annoncé (rien au chargement) ;
 * - réussite : objectif atteint / souvenir sauvé (le message « Bravo » de la mission passe d'abord) ;
 * - inactivité : aucune action pendant 45 s (25 s en Bavarde) → proposition d'aide ;
 * - allers-retours sans nouveau stand → prochaine étape ;
 * - Bavarde : un mot à chaque nouvelle œuvre visitée.
 * `prochaine()` : la prochaine étape, en mots (« Prochaine œuvre : 2041, devant vous »).
 */
export function useSituationsMusee(prochaine: () => string | null) {
  const prochaineRef = useRef(prochaine);
  useEffect(() => {
    prochaineRef.current = prochaine;
  });

  useEffect(() => {
    signaler("arriveeMission", {}, { annoncer: false });

    // ── Réussites, œuvres, allers-retours (abonnement au store, sans re-rendu) ──
    let demiTours: number[] = [];
    let sens = 0;
    let pivot = useMusee.getState().annee;
    const desabonner = useMusee.subscribe((s, avant) => {
      if (s.bravo && s.bravo.n !== avant.bravo?.n) {
        signaler(s.bravo.texte.startsWith("Souvenir") ? "souvenir" : "objectif");
      }
      if (!s.bravo && avant.bravo) apresBravo();

      if (s.standsVisites.length > avant.standsVisites.length) {
        demiTours = [];
        pivot = s.annee;
        if (!s.bravo) signaler("stand");
      }

      if (s.annee !== avant.annee) {
        const nouveauSens = Math.sign(s.annee - avant.annee);
        if (nouveauSens !== 0 && nouveauSens !== sens) {
          // Demi-tour : il compte si l'on a parcouru au moins 1 an depuis le précédent
          if (sens !== 0 && Math.abs(avant.annee - pivot) >= ECART_DEMI_TOUR) {
            const maintenant = Date.now();
            demiTours = [...demiTours.filter((t) => maintenant - t < FENETRE_DEMI_TOURS_MS), maintenant];
            if (demiTours.length >= DEMI_TOURS) {
              demiTours = [];
              signaler("tourneEnRond", {
                prochaine: prochaineRef.current() ?? INTERFACE.prochaineParDefaut,
              });
            }
          }
          sens = nouveauSens;
          pivot = avant.annee;
        }
      }
    });

    // ── Inactivité : une proposition d'aide par période d'inactivité ──
    let minuterie: ReturnType<typeof setTimeout> | undefined;
    const armer = () => {
      clearTimeout(minuterie);
      const delai = INACTIVITE_MS[reglagesMascotte().niveau];
      if (!Number.isFinite(delai)) return;
      minuterie = setTimeout(() => {
        if (document.visibilityState === "visible" && useMusee.getState().missionCommencee) {
          signaler("inactivite");
        }
      }, delai);
    };
    ACTIONS.forEach((e) => window.addEventListener(e, armer, { passive: true }));
    const desabonnerMarche = useMusee.subscribe((s, avant) => {
      if (s.annee !== avant.annee) armer();
    });
    // Un changement de niveau relance le décompte avec le bon délai
    const desabonnerReglages = abonnerReglages(armer);
    armer();

    return () => {
      desabonner();
      desabonnerMarche();
      desabonnerReglages();
      clearTimeout(minuterie);
      ACTIONS.forEach((e) => window.removeEventListener(e, armer));
      effacerMessage();
    };
  }, []);
}
