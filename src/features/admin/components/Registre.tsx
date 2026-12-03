"use client";

import { useState } from "react";
import { Bouton, Dialog } from "@/components/ui";
import { FORMAT_DATE_HEURE, propre, type Signature } from "../lib/donnees";

type Filtre = "tous" | "visibles" | "masques";
const PAR_PAGE = 30;

type Props = {
  signatures: Signature[];
  onVisibilite: (s: Signature, visible: boolean) => void;
  onSupprimer: (s: Signature) => void;
};

/**
 * « Le registre » : les derniers mots, avec recherche, filtre visibles / masqués,
 * « Masquer » / « Afficher » et « Supprimer » (avec confirmation). Textes affichés tels quels
 * (React échappe tout ; aucun HTML injecté).
 */
export function Registre({ signatures, onVisibilite, onSupprimer }: Props) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [nombre, setNombre] = useState(PAR_PAGE);
  const [aSupprimer, setASupprimer] = useState<Signature | null>(null);

  const terme = recherche.trim().toLowerCase();
  const liste = signatures.filter((s) => {
    if (filtre === "visibles" && !s.visible) return false;
    if (filtre === "masques" && s.visible) return false;
    if (!terme) return true;
    return [s.texte, s.prenom, s.billet].some((champ) => (champ ?? "").toLowerCase().includes(terme));
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
          Rechercher (mot, prénom, billet)
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            className="rounded-bouton border-encre/40 bg-sable-clair h-11 border px-3 text-base font-normal"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Afficher
          <select
            value={filtre}
            onChange={(e) => setFiltre(e.target.value as Filtre)}
            className="rounded-bouton border-encre/40 bg-sable-clair h-11 border px-3 text-base font-normal"
          >
            <option value="tous">Tous les mots</option>
            <option value="visibles">Visibles</option>
            <option value="masques">Masqués</option>
          </select>
        </label>
      </div>

      <p aria-live="polite" className="text-encre-douce text-sm">
        {liste.length} mot{liste.length > 1 ? "s" : ""}
      </p>

      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {liste.slice(0, nombre).map((s) => (
          <li key={s.id} className="border-ligne bg-sable-clair rounded-vitre flex flex-col gap-2 border p-3">
            <p dir="auto" className="text-base leading-relaxed">
              {propre(s.texte)}
            </p>
            <p className="text-encre-douce flex flex-wrap gap-x-2 text-sm">
              <span>
                <bdi>{propre(s.prenom) || "Un voyageur"}</bdi>
              </span>
              {s.billet ? <span className="font-chiffre">· {s.billet}</span> : null}
              <span>· {FORMAT_DATE_HEURE.format(new Date(s.created_at))}</span>
              {s.mission_accomplie ? <span>· Mission accomplie ✓</span> : null}
              {s.visible ? null : <span className="text-tampon font-bold">· Masqué</span>}
            </p>
            <div className="flex flex-wrap gap-2">
              <Bouton variante="secondaire" onClick={() => onVisibilite(s, !s.visible)}>
                {s.visible ? "Masquer" : "Afficher"}
                <span className="sr-only"> le mot de {propre(s.prenom) || "un voyageur"}</span>
              </Bouton>
              <Bouton variante="secondaire" onClick={() => setASupprimer(s)}>
                Supprimer
                <span className="sr-only"> le mot de {propre(s.prenom) || "un voyageur"}</span>
              </Bouton>
            </div>
          </li>
        ))}
      </ul>
      {liste.length > nombre ? (
        <Bouton variante="secondaire" onClick={() => setNombre(nombre + PAR_PAGE)}>
          Voir plus de mots
        </Bouton>
      ) : null}

      <Dialog
        ouvert={aSupprimer !== null}
        onChange={(o) => {
          if (!o) setASupprimer(null);
        }}
        titre="Supprimer ce mot ?"
        description="Il disparaîtra définitivement du livre d'or. Pour le cacher seulement, utilisez « Masquer »."
        largeur="etroite"
      >
        <div className="mt-4 flex flex-col gap-3">
          {aSupprimer ? (
            <blockquote dir="auto" className="border-ligne m-0 border-l-4 pl-3">
              {propre(aSupprimer.texte)}
            </blockquote>
          ) : null}
          <Bouton
            onClick={() => {
              if (aSupprimer) onSupprimer(aSupprimer);
              setASupprimer(null);
            }}
          >
            Supprimer définitivement
          </Bouton>
          <Bouton variante="secondaire" onClick={() => setASupprimer(null)}>
            Annuler
          </Bouton>
        </div>
      </Dialog>
    </div>
  );
}
