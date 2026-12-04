"use client";

import { Bouton, BoutonEcouter, Dialog, IconeFleche, ImageOeuvre } from "@/components/ui";
import Link from "next/link";
import { ROUTES } from "@/lib/constantes";
import { numero, SALLES, texteAudio } from "@/lib/oeuvres";
import type { Oeuvre } from "@/lib/types";
import { useMusee } from "@/store";
import { adjacente, allerA } from "../lib/navigation";

type Props = {
  oeuvre: Oeuvre;
  ouvert: boolean;
  onChange: (ouvert: boolean) => void;
};

const domaine = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/** US-2.5 : le cartel ouvert (Dialog Radix : piège du focus, Échap, retour du focus). */
export function CartelOuvert({ oeuvre, ouvert, onChange }: Props) {
  const precedente = adjacente(oeuvre.id, -1);
  const suivante = adjacente(oeuvre.id, 1);
  // Un souvenir du futur est sauvé dès que sa fiche s'ouvre (lib/navigation.ts) : la fiche le dit
  const sauve = useMusee((s) => s.souvenirsSauves.includes(oeuvre.id));

  const rubriques = [
    { titre: "Qui ?", texte: oeuvre.qui },
    { titre: "L'idée", texte: oeuvre.idee },
    { titre: "Ce qui a changé", texte: oeuvre.changement },
  ];

  return (
    <Dialog ouvert={ouvert} onChange={onChange} titre={oeuvre.titre} description={oeuvre.court}>
      <div className="mt-4 flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-chiffre text-encre-douce text-sm font-bold">
            {numero(oeuvre.numero)} · {oeuvre.annee} · Salle {SALLES[oeuvre.salle].nom}
          </p>
          {oeuvre.futur ? (
            <p className="rounded-bouton bg-brume/30 px-3 py-1 text-sm font-medium">
              {sauve ? "Souvenir sauvé !" : "Souvenir du futur"}
            </p>
          ) : null}
          <span className="flex-1" />
          {/* US-3.6 : la key coupe la lecture au changement d'œuvre ; la fermeture démonte le Dialog */}
          <BoutonEcouter key={oeuvre.id} cle={`histoire-${oeuvre.id}`} texte={texteAudio(oeuvre)} />
        </div>

        {/* I3 (Sprint 5) : image chargée tout de suite (pas de lazy dans le Dialog), crédit en petit */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {oeuvre.image ? (
            <figure className="m-0 flex flex-none flex-col gap-2 sm:w-60">
              <ImageOeuvre
                key={oeuvre.id}
                src={oeuvre.image}
                alt={oeuvre.imageAlt}
                taille={240}
                differe={false}
                className="w-full max-w-60"
              />
              {oeuvre.imageCredit ? (
                <figcaption className="text-encre-douce text-xs">{oeuvre.imageCredit}</figcaption>
              ) : null}
            </figure>
          ) : null}
          <p className="text-encre-moyenne max-w-[62ch] text-lg leading-relaxed">{oeuvre.histoire}</p>
        </div>

        <dl className="border-encre/20 grid gap-6 border-t pt-6 sm:grid-cols-3">
          {rubriques.map((r) => (
            <div key={r.titre} className="flex flex-col gap-1">
              <dt className="text-encre-douce text-xs tracking-[0.12em] uppercase">{r.titre}</dt>
              <dd className="m-0 text-base leading-normal">{r.texte}</dd>
            </div>
          ))}
        </dl>

        {!oeuvre.futur && oeuvre.source ? (
          <p className="text-[15px]">
            Source :{" "}
            <a
              href={oeuvre.source}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              {domaine(oeuvre.source)}
              <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
            </a>
          </p>
        ) : null}

        {/* W6 : page de l'œuvre, sans 3D (lien à partager) */}
        <p className="text-[15px]">
          <Link
            href={ROUTES.oeuvre(oeuvre.id)}
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Ouvrir la page de cette œuvre
          </Link>
        </p>

        <nav aria-label="Autres œuvres" className="flex flex-wrap items-center gap-3">
          {precedente ? (
            <Bouton
              variante="secondaire"
              aria-label={`Œuvre précédente : ${precedente.annee}, ${precedente.titre}`}
              onClick={() => allerA(precedente.id)}
            >
              <IconeFleche direction="gauche" />
              <span className="sm:hidden">{precedente.annee}</span>
              <span className="hidden sm:inline">
                {precedente.annee} · {precedente.titre}
              </span>
            </Bouton>
          ) : null}
          <span className="flex-1" />
          {suivante ? (
            <Bouton
              aria-label={`Œuvre suivante : ${suivante.annee}, ${suivante.titre}`}
              onClick={() => allerA(suivante.id)}
            >
              <span className="sm:hidden">{suivante.annee}</span>
              <span className="hidden sm:inline">
                {suivante.annee} · {suivante.titre}
              </span>
              <IconeFleche direction="droite" />
            </Bouton>
          ) : null}
        </nav>
      </div>
    </Dialog>
  );
}
