import { useEffect, useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, type Color } from "three";
import { LARGEUR_CHEMIN, LONGUEUR_CHEMIN } from "../lib/chemin";
import { courbe } from "../lib/layout";

const MARGE = 40;
const LARGEUR_BORD = 0.15;
/** Un segment toutes les 2 unités : la courbe reste lisse */
const PAS = 2;

/**
 * Bande au sol entre deux décalages latéraux (gauche, droite), qui suit la courbe du chemin (W3).
 * Va de z = +MARGE (avant 2006) jusqu'au-delà de 2046.
 */
function creerBande(gauche: number, droite: number): BufferGeometry {
  const sommets: number[] = [];
  const indices: number[] = [];
  const debut = MARGE;
  const fin = -LONGUEUR_CHEMIN - MARGE;
  let rang = 0;
  for (let z = debut; z >= fin; z -= PAS, rang++) {
    const x = courbe(z);
    sommets.push(x + gauche, 0, z, x + droite, 0, z);
    if (rang > 0) {
      const a = (rang - 1) * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometrie = new BufferGeometry();
  geometrie.setAttribute("position", new Float32BufferAttribute(sommets, 3));
  geometrie.setIndex(indices);
  geometrie.computeVertexNormals();
  return geometrie;
}

/** Bande lumineuse au sol, de 2006 (z = 0) jusqu'à l'horizon ; le brouillard la fond au loin. */
export function CheminLumiere({ lumiere, bord }: { lumiere: Color; bord: Color }) {
  const bandes = useMemo(() => {
    const demi = LARGEUR_CHEMIN / 2;
    return {
      centre: creerBande(-demi, demi),
      bords: [creerBande(-demi - LARGEUR_BORD, -demi), creerBande(demi, demi + LARGEUR_BORD)],
    };
  }, []);

  useEffect(
    () => () => {
      bandes.centre.dispose();
      bandes.bords.forEach((b) => b.dispose());
    },
    [bandes],
  );

  return (
    <group position-y={0.03}>
      <mesh geometry={bandes.centre}>
        <meshBasicMaterial color={lumiere} />
      </mesh>
      {bandes.bords.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={bord} />
        </mesh>
      ))}
    </group>
  );
}
