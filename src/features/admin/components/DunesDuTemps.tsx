"use client";

import { useState } from "react";
import { FORMAT_JOUR, type Jour } from "../lib/donnees";

const L = 700;
const H = 200;
const MARGE = 12;

/** « 3 déc. : 5 signatures » */
const libelleJour = (j: Jour) => {
  const pluriel = j.nombre > 1 ? "s" : "";
  return `${FORMAT_JOUR.format(j.date)} : ${j.nombre} signature${pluriel}`;
};

/** Courbe douce (dune) passant par les points : segments de Bézier par milieux */
function chemin(points: [number, number][]): string {
  if (points.length === 0) return "";
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

/**
 * « Les dunes du temps » : signatures par jour (14 jours), en aires SVG dessinées comme des dunes dorées.
 * Info-bulle au survol ET au focus (une colonne focusable par jour) ; tableau équivalent pour les
 * lecteurs d'écran (caption, masqué visuellement). Le dessin lui-même est décoratif.
 */
export function DunesDuTemps({ jours }: { jours: Jour[] }) {
  const [actif, setActif] = useState<number | null>(null);
  const max = Math.max(1, ...jours.map((j) => j.nombre));
  const pas = (L - MARGE * 2) / Math.max(1, jours.length - 1);
  const points: [number, number][] = jours.map((j, i) => [
    MARGE + i * pas,
    H - MARGE - (j.nombre / max) * (H - MARGE * 3),
  ]);
  // Dune de derrière, un peu plus basse (profondeur)
  const arriere = points.map(([x, y]): [number, number] => [x, y + 18]);
  const ligne = chemin(points);
  const aire = `${ligne} L ${L - MARGE} ${H} L ${MARGE} ${H} Z`;
  const jourActif = actif === null ? null : jours[actif];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${L} ${H}`} aria-hidden="true" focusable="false" className="block h-auto w-full">
        <path d={aire} className="fill-or" opacity="0.35" />
        <path d={`${chemin(arriere)} L ${L - MARGE} ${H} L ${MARGE} ${H} Z`} className="fill-dune" />
        <path d={ligne} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-terre" />
        {points.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={actif === i ? 7 : 4}
            className={actif === i ? "fill-porte" : "fill-terre"}
          />
        ))}
      </svg>

      {/* Une colonne focusable par jour : info-bulle au survol et au clavier */}
      <div className="absolute inset-0 flex">
        {jours.map((j, i) => (
          <button
            key={j.date.toISOString()}
            type="button"
            aria-label={libelleJour(j)}
            onMouseEnter={() => setActif(i)}
            onMouseLeave={() => setActif(null)}
            onFocus={() => setActif(i)}
            onBlur={() => setActif(null)}
            className="h-full flex-1"
          />
        ))}
      </div>

      {jourActif ? (
        <p
          role="status"
          className="bg-sable-clair text-encre border-ligne rounded-vitre shadow-vitre-sm pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 border px-3 py-1 text-sm font-medium"
        >
          {libelleJour(jourActif)}
        </p>
      ) : null}

      <div className="font-chiffre text-encre-douce flex justify-between text-xs" aria-hidden="true">
        <span>{jours[0] ? FORMAT_JOUR.format(jours[0].date) : ""}</span>
        <span>aujourd&apos;hui</span>
      </div>

      <table className="sr-only">
        <caption>Signatures par jour, sur les 14 derniers jours</caption>
        <thead>
          <tr>
            <th scope="col">Jour</th>
            <th scope="col">Signatures</th>
          </tr>
        </thead>
        <tbody>
          {jours.map((j) => (
            <tr key={j.date.toISOString()}>
              <td>{FORMAT_JOUR.format(j.date)}</td>
              <td>{j.nombre}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
