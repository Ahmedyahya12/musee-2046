import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Color, Group, MeshBasicMaterial } from "three";
import { ANNEE_FIN, ANNEE_PORTE } from "@/lib/constantes";
import { FUTUR } from "@/lib/oeuvres";
import { useMusee, type EtatMusee } from "@/store";
import { anneeVersZ } from "../lib/chemin";
import { courbe } from "../lib/layout";
import { PLACEMENTS } from "./Oeuvres";

const NOMBRE = 3;
const ECART = 1.3;
/** Plus près que ça de la cible : on est arrivé, les flèches s'éteignent */
const ARRIVEE = 2.2;
/** Les flèches partent de quelques pas devant la caméra */
const AVANCE = 4;

/**
 * Profondeur (z) de la prochaine destination :
 * pavillon choisi → son prochain stand non visité (devant d'abord, sinon derrière) ;
 * visite libre → la Porte de 2026, puis le prochain souvenir à sauver, puis la sortie (2046).
 */
function cibleZ(etat: EtatMusee, zDepart: number): number | null {
  const pavillon = etat.pavillon;
  if (pavillon && pavillon !== "libre") {
    const restants = PLACEMENTS.filter(
      (p) => p.oeuvre.salle === pavillon && !etat.standsVisites.includes(p.oeuvre.id),
    );
    if (restants.length === 0) return null;
    const devant = restants.filter((p) => p.position[2] < zDepart);
    const liste = devant.length > 0 ? devant : restants;
    return liste.reduce((a, b) =>
      Math.abs(a.position[2] - zDepart) < Math.abs(b.position[2] - zDepart) ? a : b,
    ).position[2];
  }
  if (etat.anneeMax < ANNEE_PORTE) return anneeVersZ(ANNEE_PORTE);
  const souvenir = PLACEMENTS.find(
    (p) => FUTUR.some((o) => o.id === p.oeuvre.id) && !etat.souvenirsSauves.includes(p.oeuvre.id),
  );
  return souvenir ? souvenir.position[2] : anneeVersZ(ANNEE_FIN);
}

/**
 * J5 (mode jeu) : chevrons lumineux au sol, devant l'avatar, vers la prochaine destination.
 * Position et clignotement dans useFrame (refs, aucun re-rendu). Mouvement réduit : flèches fixes.
 */
export function FlechesSol({ couleur, reduit }: { couleur: Color; reduit: boolean }) {
  const groupes = useRef<(Group | null)[]>([]);
  const materiaux = useRef<(MeshBasicMaterial | null)[]>([]);
  const temps = useRef(0);

  useFrame(({ camera }, delta) => {
    temps.current += Math.min(delta, 0.1);
    const z0 = camera.position.z - AVANCE;
    const cible = cibleZ(useMusee.getState(), z0);
    const visible = cible !== null && Math.abs(cible - z0) > ARRIVEE;
    const sens = cible !== null && cible > z0 ? 1 : -1;
    const glisse = reduit ? 0 : (temps.current * 1.2) % 1;

    for (let i = 0; i < NOMBRE; i++) {
      const g = groupes.current[i];
      const m = materiaux.current[i];
      if (!g || !m) continue;
      g.visible = visible;
      if (!visible) continue;
      const z = z0 + sens * (1.2 + (i + glisse) * ECART);
      g.position.set(courbe(z), 0.06, z);
      // La pointe du triangle (axe x local) regarde vers la cible
      g.rotation.y = sens < 0 ? Math.PI / 2 : -Math.PI / 2;
      m.opacity = reduit ? 0.85 : 0.35 + 0.55 * Math.sin(((i + glisse) / NOMBRE) * Math.PI);
    }
  });

  return (
    <group name="fleches-sol">
      {Array.from({ length: NOMBRE }, (_, i) => (
        <group
          key={i}
          ref={(g) => {
            groupes.current[i] = g;
          }}
          visible={false}
        >
          <mesh rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.42, 3]} />
            <meshBasicMaterial
              ref={(m) => {
                materiaux.current[i] = m;
              }}
              color={couleur}
              transparent
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
