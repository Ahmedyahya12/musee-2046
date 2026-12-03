"use client";

import { Bouton } from "@/components/ui";
import { useMusee } from "@/store";
import { LegendeSalles } from "./LegendeSalles";
import { ListeObjectifs } from "./ListeObjectifs";

const ouvrirCarte = () => useMusee.getState().ouvrirCarte(true);

/**
 * Partie « jeu » du Menu : objectifs, revoir la mission, carte des pavillons (facultative),
 * légende des salles, temps affiché ou masqué. Seul endroit des objectifs détaillés sur mobile.
 */
export function MenuJeu() {
  const score = useMusee((s) => s.score);
  const tempsMasque = useMusee((s) => s.tempsMasque);
  const commencee = useMusee((s) => s.missionCommencee);
  return (
    <section aria-labelledby="titre-menu-jeu" className="border-ligne flex flex-col gap-3 border-y py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="titre-menu-jeu" className="font-titre text-xl font-semibold">
          Mission
        </h3>
        <p className="font-chiffre font-bold">{score} pts</p>
      </div>
      <ListeObjectifs compacte sallesCliquables />
      <Bouton variante="secondaire" onClick={() => useMusee.getState().ouvrirEcranMission(true)}>
        {commencee ? "Revoir la mission" : "Commencer la mission"}
      </Bouton>
      <Bouton variante="secondaire" onClick={ouvrirCarte}>
        Carte des salles
      </Bouton>
      <LegendeSalles onChoisir={ouvrirCarte} />
      {/* Temps écoulé (jamais de compte à rebours) : affiché ou masqué */}
      <Bouton
        variante="secondaire"
        aria-pressed={!tempsMasque}
        onClick={() => useMusee.getState().basculerTemps()}
      >
        Afficher le temps : {tempsMasque ? "non" : "oui"}
      </Bouton>
    </section>
  );
}
