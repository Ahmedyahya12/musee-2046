import { MathUtils, type Color } from "three";
import { ANNEE_DEBUT, ANNEE_FIN, ANNEE_PORTE } from "@/lib/constantes";
import type { CouleursScene } from "./couleurs";

/** Couleurs [zénith, horizon] du ciel à trois moments (tokens --color-ciel-*). */
export type PaletteCiel = {
  aube: [Color, Color];
  midi: [Color, Color];
  couchant: [Color, Color];
};

export function paletteCiel(c: CouleursScene): PaletteCiel {
  return {
    aube: [c.cielAubeHaut, c.cielAubeBas],
    midi: [c.cielMidiHaut, c.cielMidiBas],
    couchant: [c.cielCouchantHaut, c.cielCouchantBas],
  };
}

/**
 * US-3.7 : aube (2006) → midi (2026) → couchant (2046), puis voile de brume au-delà
 * de la Porte (facteur `futur` de 0 à 1). Écrit le résultat dans `haut` et `bas`
 * (aucune allocation : appelé à chaque image).
 */
export function couleursCiel(
  p: PaletteCiel,
  brume: Color,
  annee: number,
  futur: number,
  haut: Color,
  bas: Color,
) {
  if (annee <= ANNEE_PORTE) {
    const t = MathUtils.clamp((annee - ANNEE_DEBUT) / (ANNEE_PORTE - ANNEE_DEBUT), 0, 1);
    haut.lerpColors(p.aube[0], p.midi[0], t);
    bas.lerpColors(p.aube[1], p.midi[1], t);
  } else {
    const t = MathUtils.clamp((annee - ANNEE_PORTE) / (ANNEE_FIN - ANNEE_PORTE), 0, 1);
    haut.lerpColors(p.midi[0], p.couchant[0], t);
    bas.lerpColors(p.midi[1], p.couchant[1], t);
  }
  haut.lerp(brume, futur * 0.5);
  bas.lerp(brume, futur);
}
