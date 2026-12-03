/**
 * Sprint 10 (lot 2) : rang final du mini-jeu, d'après le score (affiché sur /reves).
 * Voyageur (< 200), Gardien du temps (< 400), Mémoire de 2046 (≥ 400).
 */
export function rangPour(score: number): string {
  if (score >= 400) return "Mémoire de 2046";
  if (score >= 200) return "Gardien du temps";
  return "Voyageur";
}
