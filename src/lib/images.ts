import manifeste from "@/data/images-optimisees.json";

/**
 * Images optimisées (WebP, générées par `npm run images` dans public/opt/, commitées).
 * Le manifeste donne la largeur RÉELLE de chaque variante : le srcset est exact.
 * Une image absente du manifeste (SVG, nouvelle image pas encore optimisée) garde son original.
 */
const VARIANTES = manifeste as Record<string, Record<string, number>>;

const dossierPour = (src: string) => (src.startsWith("/guides/") ? "guides" : "oeuvres");
const nomDe = (src: string) => (src.split("/").pop() ?? "").replace(/\.[^.]+$/, "");
const chemin = (src: string, variante: string) => `/opt/${dossierPour(src)}/${nomDe(src)}-${variante}.webp`;

/** srcset WebP d'une image (« … 480w, … 800w »), ou null s'il n'y a pas de version optimisée */
export function srcsetOptimise(src: string | undefined): string | null {
  const v = src ? VARIANTES[src] : undefined;
  if (!src || !v) return null;
  return Object.entries(v)
    .sort((a, b) => a[1] - b[1])
    .map(([variante, largeur]) => `${chemin(src, variante)} ${largeur}w`)
    .join(", ");
}

/** Plus petite version optimisée (textures 3D des vitrines : 480 px), sinon l'original */
export function versionLegere(src: string): string {
  const v = VARIANTES[src];
  if (!v) return src;
  const [plusPetite] = Object.entries(v).sort((a, b) => a[1] - b[1]);
  return plusPetite ? chemin(src, plusPetite[0]) : src;
}
