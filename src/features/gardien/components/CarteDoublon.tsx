"use client";

import { useId, useState, type ReactNode } from "react";
import { Bouton } from "@/components/ui";
import textes from "@/data/gardien.json";
import { nettoyerTexte, verifierTexte } from "@/lib/bienveillance";
import {
  corrigesAvec,
  derniereDecision,
  motifValide,
  MOTIF_MAX,
  type ChoixGardien,
  type DecisionGardien,
  type Doublon,
} from "@/lib/gardien";
import { partagerDecision } from "@/lib/gardienStockage";
import { supabaseConfigure } from "@/lib/supabase";
import type { Registre } from "@/lib/useRegistre";
import { useMusee } from "@/store";
import { idCourt, jourHeure, nouvelId } from "../lib/format";

/** Icône « attention » : le doublon n'est jamais signalé par la couleur seule (mot + icône) */
function IconeDoublon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 flex-none">
      <path
        d="M10 2 19 18H1L10 2Z"
        className="fill-lumiere stroke-encre"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10 8v4M10 14.5v.5" className="stroke-encre" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

type Props = {
  doublon: Doublon;
  registre: Registre;
  /** Texte annoncé par le aria-live du panneau */
  onAnnonce: (texte: string) => void;
  /** Les copies (preuves) : identifiant, source, heure */
  children: ReactNode;
};

/**
 * Un doublon et sa preuve. Doublon probable : décision du visiteur (Accepter la correction /
 * Laisser à vérifier) avec un motif obligatoire, enregistrée dans le registre (et Supabase si possible).
 */
export function CarteDoublon({ doublon, registre, onAnnonce, children }: Props) {
  const decisions = useMusee((s) => s.decisionsGardien);
  const [motif, setMotif] = useState("");
  const [erreur, setErreur] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const idMotif = useId();
  const idErreur = useId();
  const idAide = useId();
  const sur = doublon.type === "meme_id";
  const derniere = derniereDecision(doublon, decisions);

  const decider = (choix: ChoixGardien) => {
    if (!motifValide(motif)) {
      setErreur(textes.erreurMotif);
      setConfirmation("");
      document.getElementById(idMotif)?.focus();
      return;
    }
    const refus = verifierTexte(motif);
    if (refus) {
      setErreur(refus);
      document.getElementById(idMotif)?.focus();
      return;
    }
    const etat = useMusee.getState();
    const brouillon: DecisionGardien = {
      id: nouvelId(),
      resultat: "ciel",
      type: doublon.type,
      messageId: doublon.messageId,
      doubleDe: doublon.doubleDe,
      avant: registre.corriges,
      apres: registre.corriges,
      choix,
      motif: nettoyerTexte(motif),
      decideA: new Date().toISOString(),
      demo: doublon.demo,
      partagee: false,
    };
    const decision = {
      ...brouillon,
      apres: corrigesAvec(registre.copies, [...etat.decisionsGardien, brouillon]),
    };
    etat.enregistrerDecision(decision);
    setErreur("");
    setMotif("");
    setConfirmation(textes.confirmation);
    onAnnonce(`${textes.confirmation} ${decision.avant} → ${decision.apres} étoiles.`);
    if (!supabaseConfigure) {
      setConfirmation(textes.confirmationLocale);
      return;
    }
    void partagerDecision(decision).then((ok) => {
      if (ok) useMusee.getState().marquerPartagee(decision.id);
      else setConfirmation(textes.confirmationLocale);
    });
  };

  const decrit = [idAide, erreur ? idErreur : ""].filter(Boolean).join(" ");

  return (
    <article
      className={`rounded-vitre flex flex-col gap-2 border-2 p-4 ${
        derniere?.choix === "a_verifier"
          ? "border-porte bg-lumiere/15 border-dashed"
          : "border-or bg-lumiere/25"
      }`}
    >
      <p className="flex items-center gap-2 font-bold">
        <IconeDoublon />
        <span>
          {sur ? textes.doublonSur : textes.doublonProbable} · {doublon.prenom || "Un voyageur"}
          {doublon.demo ? (
            <span className="text-encre-douce font-normal"> (scénario de démonstration)</span>
          ) : null}
        </span>
      </p>
      <p dir="auto">« {doublon.texte} »</p>
      {children}
      <p className="text-encre-douce text-sm">{sur ? textes.explicationSur : textes.explicationProbable}</p>

      {sur ? null : (
        <div className="flex flex-col gap-2">
          {derniere ? (
            <p className="text-sm">
              <strong>{textes.choix[derniere.choix]}</strong> le {jourHeure(derniere.decideA)} · «{" "}
              {derniere.motif} »
              {derniere.choix === "acceptee"
                ? ` · le message ${idCourt(doublon.messageId)} n'est plus compté.`
                : " · les deux étoiles restent, entourées d'un anneau."}
            </p>
          ) : null}
          <label htmlFor={idMotif} className="text-sm font-bold">
            {textes.motif}
          </label>
          <textarea
            id={idMotif}
            value={motif}
            onChange={(e) => {
              setMotif(e.target.value);
              if (erreur) setErreur("");
            }}
            maxLength={MOTIF_MAX}
            rows={2}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={decrit}
            placeholder="Par exemple : même auteur, même texte, à 3 secondes d'écart"
            className="border-encre/35 rounded-bouton bg-papier w-full border p-2 text-[15px]"
          />
          <p id={idAide} className="text-encre-douce text-xs">
            {textes.motifAide}
          </p>
          {erreur ? (
            <p id={idErreur} role="alert" className="text-tampon text-sm font-bold">
              {erreur}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Bouton onClick={() => decider("acceptee")}>{textes.accepter}</Bouton>
            <Bouton variante="secondaire" onClick={() => decider("a_verifier")}>
              {textes.laisser}
            </Bouton>
          </div>
          {confirmation ? <p className="text-sm font-bold">{confirmation}</p> : null}
        </div>
      )}
    </article>
  );
}
