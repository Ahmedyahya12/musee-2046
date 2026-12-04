"use client";

import { useId } from "react";
import { Bouton, Dialog } from "@/components/ui";
import { changerReglages, NIVEAUX, useReglagesMascotte } from "../lib/reglages";
import { avecNom, INTERFACE as T } from "../lib/textes";

type Props = { ouvert: boolean; onChange: (ouvert: boolean) => void; nom: string };

/**
 * Réglages de la mascotte, dans le Dialog Radix existant : piège du focus, Échap ferme et rend le
 * focus au portrait (l'élément qui l'a ouvert). Chaque choix s'applique et se mémorise tout de suite.
 */
export function ReglagesMascotte({ ouvert, onChange, nom }: Props) {
  const reglages = useReglagesMascotte();
  const id = useId();

  const fermerPuis = (partiel: Parameters<typeof changerReglages>[0]) => {
    changerReglages(partiel);
    onChange(false);
  };

  return (
    <Dialog
      ouvert={ouvert}
      onChange={onChange}
      titre={avecNom(T.titreReglages, nom)}
      description={avecNom(T.descriptionReglages, nom)}
      largeur="etroite"
      className="flex flex-col gap-6"
    >
      <p className="text-encre-moyenne">{avecNom(T.descriptionReglages, nom)}</p>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 font-semibold">{T.niveau}</legend>
        {NIVEAUX.map((niveau) => (
          <label
            key={niveau}
            className="border-ligne has-checked:border-encre rounded-bouton flex min-h-11 cursor-pointer items-start gap-3 border p-3 has-checked:border-2"
          >
            <input
              type="radio"
              name={`${id}-niveau`}
              value={niveau}
              checked={reglages.niveau === niveau}
              onChange={() => changerReglages({ niveau })}
              className="accent-encre mt-1 size-5 flex-none"
            />
            <span className="flex flex-col">
              <span className="font-medium">{T.niveaux[niveau].nom}</span>
              <span className="text-encre-douce text-sm">{T.niveaux[niveau].aide}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <label className="border-ligne rounded-bouton flex min-h-11 cursor-pointer items-start gap-3 border p-3">
        <input
          type="checkbox"
          checked={reglages.insistant}
          onChange={(e) => changerReglages({ insistant: e.target.checked })}
          className="accent-encre mt-1 size-5 flex-none"
        />
        <span className="flex flex-col">
          <span className="font-medium">{T.insistant}</span>
          <span className="text-encre-douce text-sm">{T.aideInsistant}</span>
        </span>
      </label>

      <p className="text-encre-douce text-sm">{T.voixAudioguide}</p>

      <div className="flex flex-wrap gap-2">
        <Bouton variante="secondaire" onClick={() => fermerPuis({ reduite: true })}>
          {T.reduire}
        </Bouton>
        <Bouton variante="secondaire" onClick={() => fermerPuis({ muette: true })}>
          {T.faireTaire}
        </Bouton>
      </div>
    </Dialog>
  );
}
