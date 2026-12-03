"use client";

import { useState } from "react";
import { Bouton, Dialog, LienBouton } from "@/components/ui";
import { Billet } from "@/components/ui/Billet";
import { ROUTES } from "@/lib/constantes";
import { prenomAffiche } from "@/lib/visiteur";
import { useMusee } from "@/store";

/**
 * Sprint 11 : « Mon billet » dans le Menu : le billet (sans impression), recto ou verso.
 * Sans billet : un lien vers l'Accueil pour en prendre un.
 */
export function MonBillet() {
  const billet = useMusee((s) => s.billet);
  const [ouvert, setOuvert] = useState(false);
  const [retourne, setRetourne] = useState(false);

  return (
    <>
      <Bouton variante="secondaire" onClick={() => setOuvert(true)}>
        Mon billet
      </Bouton>
      <Dialog
        ouvert={ouvert}
        onChange={(o) => {
          setOuvert(o);
          if (!o) setRetourne(false);
        }}
        titre="Mon billet"
        description={billet ? "Votre billet d'entrée pour la Khaïma 2046." : "Vous êtes entré sans billet."}
      >
        <div className="mt-4 flex flex-col items-center gap-4">
          {billet ? (
            <>
              <Billet
                numero={billet.numero}
                prenom={prenomAffiche(billet)}
                retourne={retourne}
                onClic={() => setRetourne(!retourne)}
              />
              <Bouton variante="secondaire" onClick={() => setRetourne(!retourne)}>
                {retourne ? "Revoir le recto" : "Retourner le billet"}
              </Bouton>
            </>
          ) : (
            <LienBouton href={ROUTES.accueil} variante="secondaire">
              Prendre mon billet à l&apos;accueil
            </LienBouton>
          )}
        </div>
      </Dialog>
    </>
  );
}
