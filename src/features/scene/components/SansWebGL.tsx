import { LienBouton, Vitre } from "@/components/ui";
import { ROUTES } from "@/lib/constantes";

/** US-2.7 : l'appareil ne peut pas afficher la 3D. Aucune redirection automatique. */
export function SansWebGL() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <Vitre as="section" aria-labelledby="titre-sans-3d" className="flex max-w-md flex-col gap-4 p-6 sm:p-8">
        <h2 id="titre-sans-3d" className="font-titre text-2xl font-semibold">
          La 3D n&apos;est pas disponible
        </h2>
        <p className="text-encre-moyenne leading-relaxed">
          Votre navigateur ou votre appareil ne peut pas afficher le désert en 3D. Toutes les œuvres restent à
          découvrir en mode simple : texte, gros caractères et lecture audio.
        </p>
        <LienBouton href={ROUTES.simple}>Voir le musée en mode simple</LienBouton>
      </Vitre>
    </div>
  );
}
