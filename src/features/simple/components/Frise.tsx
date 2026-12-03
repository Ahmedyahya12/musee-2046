import { ANNEE_DEBUT, ANNEE_FIN, ANNEE_PORTE } from "@/lib/constantes";
import type { Oeuvre } from "@/lib/types";

const position = (annee: number) => `${((annee - ANNEE_DEBUT) / (ANNEE_FIN - ANNEE_DEBUT)) * 100}%`;

/**
 * Sprint 9 : frise discrète 2006 → 2046 au-dessus de la liste (un point par œuvre affichée).
 * Décorative : les mêmes informations sont dans la liste (aria-hidden). Statique, aucun JavaScript.
 */
export function Frise({ oeuvres }: { oeuvres: Oeuvre[] }) {
  return (
    <div aria-hidden="true" className="flex flex-col gap-1 pt-2">
      <div className="relative mx-2 h-4">
        <div className="bg-ligne absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full" />
        <div
          className="bg-or absolute top-1/2 left-0 h-0.5 -translate-y-1/2 rounded-full"
          style={{ width: position(ANNEE_PORTE) }}
        />
        {oeuvres.map((o) => (
          <span
            key={o.id}
            className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${o.futur ? "bg-nuit" : "bg-terre"}`}
            style={{ left: position(o.annee) }}
          />
        ))}
        <span
          className="bg-porte absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: position(ANNEE_PORTE) }}
        />
      </div>
      <div className="font-chiffre text-encre-douce flex justify-between text-xs font-bold">
        <span>{ANNEE_DEBUT}</span>
        <span>{ANNEE_PORTE} · aujourd&apos;hui</span>
        <span>{ANNEE_FIN}</span>
      </div>
    </div>
  );
}
