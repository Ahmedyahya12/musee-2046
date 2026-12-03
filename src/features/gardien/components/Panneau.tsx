"use client";

import * as RadixDialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import { Bouton } from "@/components/ui";
import textes from "@/data/gardien.json";
import { derniereDecision, type CopieRecue, type DecisionGardien } from "@/lib/gardien";
import { useRegistre, useScenario, type Registre } from "@/lib/useRegistre";
import { useMusee } from "@/store";
import { heure, idCourt, jourHeure, resumeDoublons, texteResultat } from "../lib/format";
import { CarteDoublon } from "./CarteDoublon";
import "../gardien.css";

const CLASSES_CONTENU =
  "bg-sable-clair text-encre border-ligne shadow-vitre-lg fixed inset-x-0 bottom-0 z-50 flex max-h-[88svh] flex-col gap-6 overflow-y-auto rounded-t-feuille border p-5 text-[15px] leading-relaxed outline-none sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-[min(480px,100vw)] sm:rounded-none sm:border-y-0 sm:border-r-0 sm:p-8";

const CLASSES_COMPTE =
  "border-ligne flex flex-1 flex-col items-center gap-1 rounded-vitre border p-3 text-center";

function Lanterne() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 flex-none" fill="none">
      <path d="M12 2v3M9 5h6l1 3H8l1-3Z" className="stroke-encre" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 8h8l-1 11H9L8 8Z" className="fill-lumiere stroke-encre" strokeWidth="1.5" />
      <path d="M8 21h8" className="stroke-encre" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Une copie reçue : identifiant court · source · heure */
function LignePreuve({ copie }: { copie: CopieRecue }) {
  return (
    <li className="font-chiffre text-encre-douce text-xs">
      {idCourt(copie.id)} · {textes.sources[copie.source]}
      {copie.recuA ? ` à ${heure(copie.recuA)}` : ""}
    </li>
  );
}

const aDeciderDans = (r: Registre, decisions: DecisionGardien[]) =>
  r.doublons.filter((d) => d.type === "meme_texte" && !derniereDecision(d, decisions)).length;

/** Les deux nombres (copies reçues → messages uniques), la phrase de résultat */
function Nombres({ registre, decisions }: { registre: Registre; decisions: DecisionGardien[] }) {
  const resume = resumeDoublons(registre.doublons, aDeciderDans(registre, decisions));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-stretch gap-2">
        <div className={CLASSES_COMPTE}>
          <span className="text-encre-douce text-xs">{textes.affiches}</span>
          <span className="font-chiffre text-3xl font-bold">{registre.affiches}</span>
        </div>
        <div
          aria-hidden="true"
          className="text-encre-douce flex flex-col items-center justify-center text-xs"
        >
          <span>−{registre.affiches - registre.corriges}</span>
          <span className="text-lg">→</span>
        </div>
        <div className={`${CLASSES_COMPTE} border-porte bg-lumiere/25 border-2`}>
          <span className="text-encre-douce text-xs">{textes.corriges}</span>
          <span className="font-chiffre text-4xl font-bold">{registre.corriges}</span>
        </div>
      </div>
      <p className="text-sm">{texteResultat(registre.affiches, registre.uniques, resume)}</p>
    </div>
  );
}

/** Les doublons trouvés, chacun avec ses preuves (et la décision pour un doublon probable) */
function Doublons({ registre, onAnnonce }: { registre: Registre; onAnnonce: (t: string) => void }) {
  if (registre.doublons.length === 0)
    return <p className="text-encre-douce text-sm">{textes.aucunDoublon}</p>;
  return (
    <ul className="flex flex-col gap-3">
      {registre.doublons.map((d) => (
        <li key={`${d.type}:${d.messageId}`}>
          <CarteDoublon doublon={d} registre={registre} onAnnonce={onAnnonce}>
            <ul className="flex flex-col">
              {d.preuves.map((c, i) => (
                <LignePreuve key={`${c.id}:${c.source}:${i}`} copie={c} />
              ))}
            </ul>
          </CarteDoublon>
        </li>
      ))}
    </ul>
  );
}

/** Petit ciel de la démonstration : une étoile par message compté ; anneau si « à vérifier » */
function CielDemo({ registre }: { registre: Registre }) {
  const dernierRetrait = useMusee((s) => s.dernierRetrait);
  const comptees = new Set(registre.etoiles.map((m) => m.id));
  const visibles = registre.messages.filter((m) => comptees.has(m.id) || m.id === dernierRetrait);
  return (
    <div className="bg-nuit rounded-vitre flex flex-col gap-2 p-3">
      <p className="text-nuit-texte text-xs">{textes.demoCiel}</p>
      <div aria-hidden="true" className="flex min-h-6 flex-wrap items-center gap-3 px-1">
        {visibles.map((m) => {
          const sortante = !comptees.has(m.id);
          const anneau = registre.aVerifier.has(m.id)
            ? "outline-porte outline-2 outline-offset-4 outline"
            : "";
          return (
            <span
              key={m.id}
              data-etoile-demo={m.id}
              className={`bg-lumiere shadow-vitre-sm size-3 rounded-full ${anneau} ${
                sortante ? "gardien-etoile-sortante" : ""
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

/**
 * Le registre du gardien. Lecture de haut en bas : règle → le ciel en direct (deux nombres, preuves,
 * décision) → scénario de démonstration (à part, clairement signalé) → historique → messages comptés.
 * À l'ouverture, le focus va sur le titre ; Échap ferme et rend le focus au lien (Radix).
 */
export function Panneau() {
  const registre = useRegistre();
  const scenario = useScenario();
  const decisions = useMusee((s) => s.decisionsGardien);
  const titre = useRef<HTMLHeadingElement>(null);
  const [annonce, setAnnonce] = useState("");
  const historique = [...decisions]
    .sort((a, b) => Date.parse(b.decideA) - Date.parse(a.decideA))
    .slice(0, 20);

  const rejouer = async () => {
    const copies = (await import("@/data/gardien-scenario.json")).default as CopieRecue[];
    useMusee.getState().rejouerScenario(copies);
    const ids = new Set(copies.map((c) => c.id)).size;
    setAnnonce(
      `${textes.demoTitre} rejoué : ${copies.length} copies reçues, ${ids} identifiants différents. Les doublons trouvés sont listés.`,
    );
    // Amène la démonstration à l'écran (le panneau défile)
    requestAnimationFrame(() =>
      document.getElementById("titre-demo")?.scrollIntoView({ block: "start", behavior: "smooth" }),
    );
  };

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="bg-nuit/40 fixed inset-0 z-40" />
      <RadixDialog.Content
        className={CLASSES_CONTENU}
        aria-describedby="registre-intro"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          titre.current?.focus();
        }}
      >
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2">
            <Lanterne />
            <RadixDialog.Title
              ref={titre}
              tabIndex={-1}
              className="font-titre text-2xl leading-tight font-semibold"
            >
              {textes.titre}
            </RadixDialog.Title>
          </div>
          <RadixDialog.Close className="border-encre/35 rounded-bouton min-h-11 flex-none border px-3 text-sm">
            {textes.fermer}
          </RadixDialog.Close>
        </header>

        <div className="flex flex-col gap-2">
          <p id="registre-intro" className="font-medium">
            {textes.intro}
          </p>
          <p className="text-encre-douce text-sm">{textes.histoire}</p>
        </div>

        {/* 1. La règle */}
        <section aria-label="Règle de calcul" className="bg-sable rounded-vitre flex flex-col gap-2 p-4">
          <p className="font-bold">{textes.regle}</p>
          <p className="text-encre-douce text-sm">{textes.regleProbable}</p>
        </section>

        {/* Annonce pour les lecteurs d'écran : démonstration rejouée, décisions */}
        <p aria-live="polite" className="sr-only">
          {annonce}
        </p>

        {/* 2. Le vrai résultat : le ciel en direct */}
        <section aria-labelledby="titre-direct" className="flex flex-col gap-3">
          <div>
            <h3 id="titre-direct" className="font-titre text-lg font-semibold">
              {textes.enDirect}
            </h3>
            <p className="text-encre-douce text-sm">{textes.enDirectAide}</p>
          </div>
          <Nombres registre={registre} decisions={decisions} />
          <Doublons registre={registre} onAnnonce={setAnnonce} />
        </section>

        {/* 3. Rejouer une anomalie : données de test, à part du vrai ciel */}
        <section
          aria-labelledby="titre-demo"
          className="border-or rounded-vitre flex scroll-mt-4 flex-col gap-3 border-2 border-dashed p-4"
        >
          <h3 id="titre-demo" className="font-titre scroll-mt-6 text-lg font-semibold">
            {textes.demoTitre}
          </h3>
          <p className="text-sm font-bold">{textes.demoAvertissement}</p>
          <p className="text-encre-douce text-xs">{textes.rejouerAide}</p>
          <Bouton variante="secondaire" onClick={() => void rejouer()} className="self-start">
            {textes.rejouer}
          </Bouton>
          {scenario ? (
            <>
              <Nombres registre={scenario} decisions={decisions} />
              <CielDemo registre={scenario} />
              <Doublons registre={scenario} onAnnonce={setAnnonce} />
            </>
          ) : null}
        </section>

        {/* 4. L'historique des décisions */}
        <section
          aria-labelledby="titre-historique"
          className="border-ligne flex flex-col gap-2 border-t pt-4"
        >
          <h3 id="titre-historique" className="font-titre text-lg font-semibold">
            {textes.historique}
          </h3>
          {historique.length === 0 ? (
            <p className="text-encre-douce text-sm">{textes.historiqueVide}</p>
          ) : (
            <ol className="flex flex-col gap-2 text-sm">
              {historique.map((d) => (
                <li key={d.id}>
                  <span className="font-chiffre text-xs">
                    {jourHeure(d.decideA)} · {d.avant} → {d.apres}
                  </span>{" "}
                  · <strong>{textes.choix[d.choix]}</strong> · « {d.motif} »
                  <span className="text-encre-douce text-xs">
                    {d.demo ? " · scénario de démonstration" : ""}
                    {d.partagee ? " · partagée" : " · sur cet appareil"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* La source : chaque vrai message compté, avec ses copies */}
        <details className="border-ligne border-t pt-4">
          <summary className="font-titre min-h-11 cursor-pointer text-lg font-semibold">
            {textes.messagesComptes} ({registre.corriges})
          </summary>
          {registre.etoiles.length === 0 ? (
            <p className="text-encre-douce mt-2 text-sm">Le livre attend son premier mot.</p>
          ) : (
            <ol className="mt-2 flex flex-col gap-3">
              {registre.etoiles.map((m) => (
                <li key={m.id} className="text-sm">
                  <span dir="auto">« {m.texte} »</span>
                  {m.prenom ? <span className="text-encre-douce"> — {m.prenom}</span> : null}
                  <ul>
                    {m.copies.map((c, i) => (
                      <LignePreuve key={`${c.source}:${i}`} copie={c} />
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          )}
        </details>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
