import { useSyncExternalStore } from "react";

let resultat: boolean | undefined;

/** Teste une seule fois si le navigateur peut créer un contexte WebGL. */
function webglDisponible(): boolean {
  if (resultat === undefined) {
    try {
      const canvas = document.createElement("canvas");
      resultat = Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
    } catch {
      resultat = false;
    }
  }
  return resultat;
}

const abonner = () => () => {};

/** null pendant le pré-rendu (pas de navigateur), puis true / false côté client. */
export function useWebGL(): boolean | null {
  return useSyncExternalStore(abonner, webglDisponible, () => null);
}
