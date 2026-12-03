/** Positions fixes des étoiles du décor (viewBox 1440 × 900). */
const ETOILES: [number, number, number][] = [
  [120, 90, 1.5],
  [260, 180, 2],
  [400, 60, 1.2],
  [520, 220, 1.6],
  [700, 120, 2.2],
  [860, 70, 1.4],
  [980, 200, 1.8],
  [1120, 110, 1.3],
  [1260, 240, 2],
  [1360, 80, 1.5],
  [180, 300, 1.2],
  [640, 330, 1.4],
  [1050, 320, 1.6],
  [1320, 360, 1.2],
  [340, 400, 1.5],
  [60, 470, 1.3],
  [900, 450, 1.4],
  [1200, 500, 1.2],
];

/**
 * Étoile d'un mot du visiteur : position stable, dans la bande centrale du ciel
 * (toujours visible, même sur un téléphone où le décor est rogné sur les côtés).
 */
const etoileVisiteur = (i: number): [number, number] => [
  600 + ((i * 97 + 31) % 260),
  60 + ((i * 61 + 17) % 240),
];

type Props = {
  /** Nombre de mots signés par le visiteur : une étoile chacun */
  nombreReves?: number;
  /** La dernière étoile attend la fin de l'envol du mot (elle reste dans le DOM pour être visée) */
  cacherDerniere?: boolean;
};

/**
 * Décor du mur des rêves : ciel de nuit, étoiles qui scintillent, khaïma en silhouette et dunes sombres.
 * SVG statique, aucune 3D. Scintillement et naissance d'étoile en motion-safe uniquement.
 * La dernière étoile du visiteur porte data-nouvelle-etoile : le mot qui s'envole la vise.
 */
export function CielEtoile({ nombreReves = 0, cacherDerniere = false }: Props) {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
    >
      {ETOILES.map(([x, y, r], i) => (
        <circle
          key={`${x}:${y}`}
          cx={x}
          cy={y}
          r={r}
          className="fill-sable-clair livre-lumiere"
          style={{ animationDelay: `${(i * 0.37) % 3}s`, animationDuration: `${2.4 + (i % 4) * 0.6}s` }}
          opacity={0.6 + (i % 3) * 0.15}
        />
      ))}
      <circle cx="700" cy="120" r="10" className="fill-lumiere" opacity="0.3" />
      <circle cx="260" cy="180" r="9" className="fill-lumiere" opacity="0.25" />

      {/* Étoiles des mots du visiteur */}
      {Array.from({ length: nombreReves }, (_, i) => {
        const [x, y] = etoileVisiteur(i);
        const derniere = i === nombreReves - 1;
        return (
          <g key={`reve-${i}`} opacity={derniere && cacherDerniere ? 0 : 1}>
            <circle cx={x} cy={y} r="7" className="fill-lumiere" opacity="0.25" />
            <circle
              cx={x}
              cy={y}
              r="2.6"
              className={`fill-lumiere ${derniere && !cacherDerniere ? "livre-lumiere-nouvelle" : "livre-lumiere"}`}
              data-nouvelle-etoile={derniere ? "" : undefined}
            />
          </g>
        );
      })}

      <path
        d="M0 640 C220 600 420 650 700 620 C980 590 1200 640 1440 610 L1440 900 L0 900 Z"
        className="fill-sable-clair/5"
      />
      {/* Khaïma en silhouette, porte éclairée */}
      <path d="M820 770 L872 668 Q1000 612 1128 668 L1180 770 Z" className="fill-cuir-sombre" />
      <path d="M872 668 Q1000 640 1128 668" className="stroke-or/40" strokeWidth="3" fill="none" />
      <path d="M1000 612 L1000 590" className="stroke-cuir-sombre" strokeWidth="5" />
      <path d="M972 770 L982 700 L1018 700 L1028 770 Z" className="fill-lumiere" opacity="0.35" />
      <path
        d="M0 760 C300 720 560 780 860 740 C1120 708 1300 750 1440 730 L1440 900 L0 900 Z"
        className="fill-sable-clair/10"
      />
    </svg>
  );
}
