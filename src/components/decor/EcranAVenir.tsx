import Link from "next/link";
import { Vitre } from "@/components/ui";
import { ROUTES } from "@/lib/constantes";
import { DesertBackdrop } from "./DesertBackdrop";

/** Écran temporaire pour les pages des prochains sprints. À supprimer quand la page est livrée. */
export function EcranAVenir({ titre, sprint }: { titre: string; sprint?: number }) {
  return (
    <main id="contenu" className="relative flex min-h-svh items-center justify-center p-6">
      <DesertBackdrop />
      <Vitre as="section" className="relative flex max-w-md flex-col gap-4 p-8 text-center">
        <h1 className="font-titre text-3xl font-semibold">{titre}</h1>
        {sprint ? <p>Cette salle ouvre au sprint {sprint}.</p> : null}
        <Link
          href={ROUTES.simple}
          className="inline-flex min-h-11 items-center justify-center underline underline-offset-4"
        >
          Visiter le musée en mode simple
        </Link>
        <Link
          href={ROUTES.accueil}
          className="inline-flex min-h-11 items-center justify-center underline underline-offset-4"
        >
          Retour à l&apos;accueil
        </Link>
      </Vitre>
    </main>
  );
}
