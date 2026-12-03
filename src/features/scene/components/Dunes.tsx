import { useMemo } from "react";
import { MathUtils, PlaneGeometry, type Color } from "three";
import { LONGUEUR_CHEMIN } from "../lib/chemin";
import { courbe, KHAIMA, KHAIMA_VISIBLE } from "../lib/layout";

type Couche = {
  largeur: number;
  /** Marge ajoutée devant et derrière le chemin */
  marge: number;
  segments: [number, number];
  amplitude: number;
  frequence: number;
  /** Demi-largeur du couloir plat laissé autour du chemin */
  couloir: number;
  graine: number;
  y: number;
};

/** De la plus proche à la plus lointaine : chaque couche dépasse de la précédente. */
const COUCHES: Couche[] = [
  {
    largeur: 480,
    marge: 60,
    segments: [160, 200],
    amplitude: 1.2,
    frequence: 0.25,
    couloir: 3,
    graine: 1,
    y: 0,
  },
  {
    largeur: 1200,
    marge: 200,
    segments: [120, 120],
    amplitude: 8,
    frequence: 0.06,
    couloir: 18,
    graine: 4,
    y: -0.5,
  },
  {
    largeur: 3000,
    marge: 600,
    segments: [96, 80],
    amplitude: 30,
    frequence: 0.015,
    couloir: 60,
    graine: 7,
    y: -1,
  },
];

function creerGeometrieDune(c: Couche): PlaneGeometry {
  const geometrie = new PlaneGeometry(c.largeur, LONGUEUR_CHEMIN + 2 * c.marge, ...c.segments);
  geometrie.rotateX(-Math.PI / 2);

  const positions = geometrie.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);
    // W3 : le couloir plat suit la courbe du chemin (z du monde = z local - LONGUEUR_CHEMIN / 2)
    const zMonde = z - LONGUEUR_CHEMIN / 2;
    let ouverture = MathUtils.smoothstep(Math.abs(x - courbe(zMonde)), c.couloir, c.couloir * 2);
    // A5 (Sprint 7) : sol plat autour de la khaïma (posée à côté du départ)
    if (KHAIMA_VISIBLE) {
      const distance = Math.hypot(x - (courbe(KHAIMA.z) + KHAIMA.ecart), zMonde - KHAIMA.z);
      ouverture *= MathUtils.smoothstep(distance, KHAIMA.rayon, KHAIMA.rayon * 1.8);
    }
    const relief =
      Math.sin(x * c.frequence + c.graine) * Math.cos(z * c.frequence * 0.7 + c.graine * 1.3) +
      0.5 * Math.sin((x + z) * c.frequence * 1.9 + c.graine * 2);
    // Sur les 20 % extérieurs, le bord plonge sous la couche suivante : aucune arête visible.
    const bord = MathUtils.smoothstep(Math.abs(x), c.largeur * 0.4, c.largeur / 2);
    positions.setY(i, (relief * 0.5 + 0.6) * c.amplitude * ouverture - bord * (c.amplitude + 20));
  }

  geometrie.computeVertexNormals();
  return geometrie;
}

/** Trois couches de dunes en facettes, centrées sur le chemin. */
export function Dunes({ couleurs }: { couleurs: [Color, Color, Color] }) {
  const geometries = useMemo(() => COUCHES.map(creerGeometrieDune), []);

  return (
    <group position-z={-LONGUEUR_CHEMIN / 2}>
      {COUCHES.map((couche, i) => (
        <mesh key={couche.graine} geometry={geometries[i]} position-y={couche.y}>
          <meshLambertMaterial color={couleurs[i]} flatShading />
        </mesh>
      ))}
    </group>
  );
}
