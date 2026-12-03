import { useTexture } from "@react-three/drei";
import { versionLegere } from "@/lib/images";
import { Component, useLayoutEffect, type ReactNode } from "react";
import { SRGBColorSpace, type Color, type Texture } from "three";

/** Plus grand côté de l'image (même ordre de grandeur que les formes 3D, ~1,4). */
const COTE_MAX = 1.4;
const BORDURE = 0.06;
const PIED = 0.08;
const OPACITE_EFFACEE = 0.5;

/** Couleurs justes (sRGB) et netteté de biais modérée. Fonction à part : on ne modifie pas une valeur de hook dans le composant. */
function preparer(texture: Texture) {
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
}

type Props = {
  src: string;
  /** Teinte multipliée à l'image : blanc = couleurs réelles, gris = souvenir effacé */
  teinte: Color;
  cadre: Color;
  efface: boolean;
};

/**
 * I2 (Sprint 5) : image de l'œuvre dans un cadre fin, posée sur le plateau, face au chemin.
 * À rendre dans <Suspense> (chargement) et <LimiteErreur> (image absente → forme 3D).
 */
export function Vitrine({ src, teinte, cadre, efface }: Props) {
  // Perf : version WebP 480 px (largement assez pour une vitrine à l'écran)
  const texture = useTexture(versionLegere(src));

  useLayoutEffect(() => preparer(texture), [texture]);

  // Ratio respecté : l'image est contenue dans un carré COTE_MAX, sans étirement
  const image = texture.image as { width?: number; height?: number } | undefined;
  const ratio = image?.width && image?.height ? image.width / image.height : 1;
  const largeur = ratio >= 1 ? COTE_MAX : COTE_MAX * ratio;
  const hauteur = ratio >= 1 ? COTE_MAX / ratio : COTE_MAX;

  return (
    <group position-y={PIED + hauteur / 2}>
      <mesh>
        <boxGeometry args={[largeur + BORDURE * 2, hauteur + BORDURE * 2, 0.05]} />
        <meshLambertMaterial color={cadre} transparent={efface} opacity={efface ? OPACITE_EFFACEE : 1} />
      </mesh>
      <mesh position-z={0.03}>
        <planeGeometry args={[largeur, hauteur]} />
        <meshBasicMaterial
          map={texture}
          color={teinte}
          toneMapped={false}
          transparent={efface}
          opacity={efface ? OPACITE_EFFACEE : 1}
          depthWrite={!efface}
        />
      </mesh>
      {/* Pied du cadre */}
      <mesh position-y={-hauteur / 2 - PIED / 2}>
        <boxGeometry args={[0.3, PIED, 0.12]} />
        <meshLambertMaterial color={cadre} transparent={efface} opacity={efface ? OPACITE_EFFACEE : 1} />
      </mesh>
    </group>
  );
}

/** Si l'image ne se charge pas, on affiche `secours` (la forme 3D d'origine). */
export class LimiteErreur extends Component<
  { secours: ReactNode; children: ReactNode },
  { erreur: boolean }
> {
  state = { erreur: false };

  static getDerivedStateFromError() {
    return { erreur: true };
  }

  render() {
    return this.state.erreur ? this.props.secours : this.props.children;
  }
}
