/**
 * A1 (Sprint 6) : éclats de sable et d'étincelles dorées (canvas-confetti).
 * - La bibliothèque est importée AU MOMENT de l'éclat : rien dans le premier chargement,
 *   et jamais sur /simple (aucun appel n'y existe).
 * - disableForReducedMotion : rien si le visiteur demande moins d'animations.
 * - Couleurs lues dans les tokens (src/styles/tokens.css) : or, lumière, porte, sable clair, dune.
 * - Décoratif : canvas-confetti crée un canvas sans contenu lisible, transparent aux clics.
 */
export type TailleEclat = "grand" | "petit";

const TOKENS = ["--color-or", "--color-lumiere", "--color-porte", "--color-sable-clair", "--color-dune"];

function couleurs(): string[] {
  const style = getComputedStyle(document.documentElement);
  return TOKENS.map((t) => style.getPropertyValue(t).trim()).filter(Boolean);
}

/** Position (0 → 1) du centre d'un élément dans la fenêtre, pour faire partir le jet de lui. */
function originePour(element?: Element | null) {
  if (!element) return { x: 0.5, y: 0.4 };
  const r = element.getBoundingClientRect();
  return {
    x: (r.left + r.width / 2) / window.innerWidth,
    y: (r.top + r.height / 2) / window.innerHeight,
  };
}

/**
 * « grand » : deux jets depuis les côtés vers le centre (~1,5 s).
 * « petit » : un jet court depuis `depuis` (souvenir sauvé, tous sauvés, étoile allumée).
 */
export async function declencherEclat(taille: TailleEclat, depuis?: Element | null) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let confetti: typeof import("canvas-confetti");
  try {
    confetti = (await import("canvas-confetti")).default;
  } catch {
    return; // hors ligne ou chunk indisponible : pas d'éclat, rien de cassé
  }

  const commun = {
    colors: couleurs(),
    shapes: ["circle", "star"] as ("circle" | "star")[],
    disableForReducedMotion: true,
    zIndex: 60,
  };

  if (taille === "grand") {
    const cotes = [
      { angle: 60, origin: { x: 0, y: 0.75 } },
      { angle: 120, origin: { x: 1, y: 0.75 } },
    ];
    for (const c of cotes) {
      void confetti({
        ...commun,
        ...c,
        particleCount: 70,
        spread: 55,
        startVelocity: 55,
        ticks: 120, // ≈ 1,5 s à 60 images/s
        scalar: 0.9,
      });
    }
    return;
  }

  void confetti({
    ...commun,
    origin: originePour(depuis),
    particleCount: 28,
    spread: 70,
    startVelocity: 22,
    ticks: 70,
    scalar: 0.7,
  });
}
