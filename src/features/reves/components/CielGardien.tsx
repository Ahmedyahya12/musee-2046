import textes from "@/data/registre.json";
import type { Analyse, Copie } from "../lib/registre";
import { remplir } from "./PreuvesRegistre";

/**
 * Défi Data Detective (bonus) : le petit ciel du scénario, une étoile par copie reçue.
 * Pleine = signature comptée ; vide = copie en double, éteinte ; pointillés = doublon probable à décider.
 * Les trois états diffèrent par la FORME (pas seulement la couleur) ; la légende et le résumé les disent.
 * La transition (fondu) n'a lieu que sans « mouvement réduit » (motion-safe).
 */
type Etat = "allumee" | "eteinte" | "douteuse";

const BRANCHES = "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4l-5.3 3 1.2-6L3.4 9.3l6-.7z";

const CLASSES: Record<Etat, string> = {
  allumee: "fill-lumiere stroke-or",
  eteinte: "fill-transparent stroke-nuit-texte opacity-60",
  douteuse: "fill-transparent stroke-porte [stroke-dasharray:3_2]",
};

function Etoile({ etat, taille = 24 }: { etat: Etat; taille?: number }) {
  return (
    <svg
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className="block flex-none"
    >
      <path
        d={BRANCHES}
        strokeWidth={2}
        strokeLinejoin="round"
        className={`${CLASSES[etat]} motion-safe:transition-[fill,opacity] motion-safe:duration-700`}
      />
    </svg>
  );
}

export function CielGardien({
  copies,
  analyse,
  acceptes,
}: {
  copies: Copie[];
  analyse: Analyse;
  /** Doublons probables dont la correction est acceptée (clés) */
  acceptes: Set<string>;
}) {
  // Copies en trop : les suivantes d'un même identifiant, et la seconde signature d'un doublon probable
  const eteintes = new Set<Copie>(analyse.surs.flatMap((d) => d.copies.slice(1)));
  const douteuses = new Set<Copie>();
  for (const p of analyse.probables) (acceptes.has(p.cle) ? eteintes : douteuses).add(p.signatures[1]);
  const etat = (c: Copie): Etat => (eteintes.has(c) ? "eteinte" : douteuses.has(c) ? "douteuse" : "allumee");

  const nb = { e: eteintes.size, d: douteuses.size };
  const resume = remplir(textes.ciel.resume, {
    total: copies.length,
    allumees: copies.length - nb.e - nb.d,
    eteintes: nb.e,
    se: nb.e > 1 ? "s" : "",
    douteuses: nb.d,
  });

  return (
    <figure className="bg-nuit rounded-vitre m-0 flex flex-col gap-3 p-4">
      <ul aria-hidden="true" className="flex flex-wrap gap-2">
        {copies.map((c, i) => (
          <li key={i}>
            <Etoile etat={etat(c)} />
          </li>
        ))}
      </ul>
      <figcaption className="text-nuit-texte text-sm">{resume}</figcaption>
      <ul className="text-nuit-texte flex flex-col gap-1 text-xs">
        {(["allumee", "eteinte", "douteuse"] as const).map((e) => (
          <li key={e} className="flex items-center gap-2">
            <Etoile etat={e} taille={16} />
            {textes.ciel[e]}
          </li>
        ))}
      </ul>
    </figure>
  );
}
