import { Bouton, BoutonEcouter, IconeFermer, IconeSalle, ImageOeuvre, Vitre } from "@/components/ui";
import { numero, SALLES, texteAudio } from "@/lib/oeuvres";
import type { Oeuvre } from "@/lib/types";
import { useMusee } from "@/store";
import { ID_BOUTON_HISTOIRE } from "../lib/useClavier";

type Props = {
  oeuvre: Oeuvre;
  /** Masqué (mais monté) pendant le Dialog : le focus pourra revenir sur « Lire l'histoire ». */
  masque: boolean;
  onLire: () => void;
  onFermer: () => void;
  /**
   * V2 (phase 1, mode jeu) : sur mobile, le cartel est une feuille en bas, à la place de la frise
   * (le chemin et l'avatar restent visibles au-dessus).
   */
  feuille?: boolean;
};

/**
 * US-2.5 : petit cartel de l'œuvre ouverte. V2 (phase 1) : à partir de 640 px, EXACTEMENT à la place du
 * panneau Mission (même ancrage top-36 left-8, même largeur : w-80, 28rem dès 1024 px, même hauteur max) ;
 * il le remplace. La croix est en haut à droite à partir de 640 px.
 * V2 (phase 3) : à partir de 1024 px, à DROITE, sous l'année, la ligne points · temps et l'audioguide,
 * au-dessus des flèches (--fiche-haut et --fiche-hauteur mesurées par la galerie) ; la Mission reste à
 * gauche. Trop haute, la fiche défile à l'intérieur.
 */
export function Cartel({ oeuvre, masque, onLire, onFermer, feuille = false }: Props) {
  // Un souvenir du futur est sauvé dès que sa fiche s'ouvre (lib/navigation.ts) : la fiche le dit
  const sauve = useMusee((s) => s.souvenirsSauves.includes(oeuvre.id));
  return (
    <Vitre
      as="section"
      aria-labelledby="titre-cartel"
      className={`pointer-events-auto flex flex-col gap-3 p-4 sm:absolute sm:top-40 sm:left-8 sm:max-h-[min(var(--panneau-hauteur,100svh),max(12rem,calc(100svh-28rem)))] sm:w-[19rem] sm:overflow-y-auto sm:p-5 lg:top-(--fiche-haut) lg:right-8 lg:left-auto lg:max-h-(--fiche-hauteur) lg:w-96 xl:w-[28rem] ${feuille ? "max-sm:order-last max-sm:max-h-[50svh] max-sm:overflow-y-auto" : ""} ${masque ? "invisible" : ""}`}
    >
      <p className="font-chiffre text-encre-douce flex justify-between text-xs sm:pr-12 sm:text-[13px]">
        <span>{numero(oeuvre.numero)}</span>
        <span className="inline-flex items-center gap-1">
          <IconeSalle salle={oeuvre.salle} taille={14} />
          Salle {SALLES[oeuvre.salle].nom}
        </span>
      </p>
      <div className="bg-encre/25 h-px" aria-hidden="true" />
      <div className="flex items-start gap-3">
        {/* I3 (Sprint 5) : vignette carrée ; le texte alternatif est lu, le titre reste à côté */}
        <ImageOeuvre
          key={oeuvre.id}
          src={oeuvre.image}
          alt={oeuvre.imageAlt}
          taille={80}
          className="size-16 sm:size-20"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="font-chiffre text-encre-douce text-sm font-bold">
            {oeuvre.annee}
            {oeuvre.futur ? (
              <span className="font-texte font-medium">
                {" "}
                · {sauve ? "Souvenir sauvé !" : "Souvenir du futur"}
              </span>
            ) : null}
          </p>
          <h2 id="titre-cartel" className="font-titre text-[24px] leading-tight font-semibold sm:text-[28px]">
            {oeuvre.titre}
          </h2>
        </div>
      </div>
      <p className="text-encre-moyenne text-[15px] leading-relaxed">{oeuvre.court}</p>
      <div className="flex flex-wrap gap-2">
        <Bouton id={ID_BOUTON_HISTOIRE} className="flex-1" onClick={onLire}>
          Lire l&apos;histoire
        </Bouton>
        {/* US-3.6 : la key coupe la lecture quand l'œuvre change (démontage du bouton). U6 : icône + texte. */}
        <BoutonEcouter
          key={oeuvre.id}
          cle={`cartel-${oeuvre.id}`}
          texte={texteAudio(oeuvre)}
          nom="le cartel"
        />
        <Bouton
          variante="secondaire"
          // À partir de 640 px : en haut à droite, pour que « Lire l'histoire » et « Écouter » tiennent
          // toujours sur une ligne dans la largeur du panneau Mission (dernier dans l'ordre du clavier)
          className="w-12 flex-none px-0 sm:absolute sm:top-2 sm:right-2"
          aria-label="Fermer le cartel"
          onClick={onFermer}
        >
          <IconeFermer />
        </Bouton>
      </div>
    </Vitre>
  );
}
