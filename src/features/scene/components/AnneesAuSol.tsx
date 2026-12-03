import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MathUtils, type Color, type MeshBasicMaterial } from "three";
import { ANNEE_DEBUT, ANNEE_FIN, ANNEE_PORTE } from "@/lib/constantes";
import { quandInactif } from "@/lib/inactif";
import { useMusee } from "@/store";
import { anneeVersZ } from "../lib/chemin";
import { creerTexteSol, RATIO_SOL } from "../lib/enseigne";
import { courbe, penteCourbe } from "../lib/layout";

/** Années peintes au sol, tous les 5 ans (la Porte de 2026 a la sienne) */
const TOUTES = [2010, 2015, 2020, ANNEE_PORTE, 2030, 2035, 2040, 2045];
const ANNEES = TOUTES.filter((a) => a > ANNEE_DEBUT && a < ANNEE_FIN);
type TexteSol = ReturnType<typeof creerTexteSol>;
const libelle = (a: number) => (a === ANNEE_PORTE ? `PORTE ${a}` : String(a));
const LARGEUR = 6;
const OPACITE_ETEINTE = 0.45;
const OPACITE_ALLUMEE = 0.95;
/** Vitesse de l'allumage (amortissement exponentiel) */
const VITESSE = 4;

type Props = { eteinte: Color; allumee: Color; reduit: boolean };

/**
 * Sprint 10 (lot 1) : années géantes posées sur le chemin (2010, 2015, 2020, Porte 2026, 2030…).
 * Elles s'allument quand on les dépasse (or → lumière). Lecture du store dans useFrame avec
 * getState() : aucun re-rendu React. Mouvement réduit : changement d'état sans transition.
 */
export function AnneesAuSol({ eteinte, allumee, reduit }: Props) {
  // Perf : chaque texture est dessinée quand le navigateur est libre (pas 8 canvas au montage)
  const [textes, setTextes] = useState<(TexteSol | null)[]>(() => ANNEES.map(() => null));
  useEffect(() => {
    const crees: TexteSol[] = [];
    const annulations = ANNEES.map((a, i) =>
      quandInactif(() => {
        const t = creerTexteSol(libelle(a));
        crees.push(t);
        setTextes((avant) => avant.map((x, j) => (j === i ? t : x)));
      }),
    );
    return () => {
      annulations.forEach((annuler) => annuler());
      crees.forEach((t) => t.liberer());
    };
  }, []);

  const materiaux = useRef<(MeshBasicMaterial | null)[]>([]);
  const niveaux = useRef(ANNEES.map(() => 0));

  useFrame((_, delta) => {
    const annee = useMusee.getState().annee;
    ANNEES.forEach((a, i) => {
      const materiau = materiaux.current[i];
      if (!materiau) return;
      const cible = annee >= a ? 1 : 0;
      const avant = niveaux.current[i];
      // Déjà à l'état voulu : rien à recalculer
      if (avant === cible && materiau.userData.pret) return;
      let niveau = cible;
      if (!reduit) niveau = MathUtils.damp(avant, cible, VITESSE, Math.min(delta, 0.1));
      if (Math.abs(niveau - cible) < 1e-3) niveau = cible;
      niveaux.current[i] = niveau;
      materiau.color.copy(eteinte).lerp(allumee, niveau);
      materiau.opacity = MathUtils.lerp(OPACITE_ETEINTE, OPACITE_ALLUMEE, niveau);
      materiau.userData.pret = true;
    });
  });

  return (
    <group name="annees-au-sol">
      {ANNEES.map((a, i) => {
        const z = anneeVersZ(a);
        const texte = textes[i];
        // Pas encore dessinée : rien à afficher (elle arrive quand le navigateur est libre)
        if (!texte) return null;
        return (
          <group key={a} position={[courbe(z), 0.05, z]} rotation-y={Math.atan(penteCourbe(z))}>
            <mesh rotation-x={-Math.PI / 2}>
              <planeGeometry args={[LARGEUR, LARGEUR / RATIO_SOL]} />
              <meshBasicMaterial
                ref={(m) => {
                  materiaux.current[i] = m;
                }}
                map={texte.texture}
                transparent
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
