"use client";

import { m, useReducedMotion } from "motion/react";
import { useRef, useState, type FormEvent } from "react";
import { Bouton, Vitre } from "@/components/ui";

type Props = {
  /** Tente la connexion ; renvoie un message d'erreur (français) ou null si elle a réussi */
  onConnexion: (email: string, motDePasse: string) => Promise<string | null>;
  /** Message affiché à l'arrivée (ex. « Accès réservé ») */
  message?: string | null;
};

const ID_EMAIL = "conservateur-email";
const ID_MDP = "conservateur-mdp";
const ID_ERREUR = "conservateur-erreur";

/**
 * « La porte du conservateur » : connexion par email + mot de passe (Supabase Auth). AUCUNE inscription.
 * Porte de khaïma en CSS 3D : les deux battants s'ouvrent quand la connexion réussit (mouvement réduit :
 * simple fondu). Erreurs claires (role="alert"), focus remis dans le champ email.
 */
export function PorteConservateur({ onConnexion, message = null }: Props) {
  const reduit = useReducedMotion() ?? false;
  const email = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState<string | null>(message);
  const [enCours, setEnCours] = useState(false);
  const [ouverte, setOuverte] = useState(false);

  const entrer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (enCours) return;
    const donnees = new FormData(e.currentTarget);
    const adresse = String(donnees.get("email") ?? "").trim();
    const mdp = String(donnees.get("mot-de-passe") ?? "");
    if (!adresse || !mdp) {
      setErreur("Indiquez votre email et votre mot de passe.");
      email.current?.focus();
      return;
    }
    setEnCours(true);
    setErreur(null);
    setOuverte(true);
    const resultat = await onConnexion(adresse, mdp);
    if (resultat) {
      setOuverte(false);
      setErreur(resultat);
      setEnCours(false);
      email.current?.focus();
    }
  };

  const battant = (sens: 1 | -1) =>
    reduit ? { opacity: ouverte ? 0 : 1 } : { rotateY: ouverte ? sens * 105 : 0, opacity: 1 };

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
      {/* Porte de khaïma (décor) : deux battants de toile rayée, en perspective */}
      <div aria-hidden="true" className="admin-porte relative h-40 w-56">
        <div className="admin-porte-arche absolute inset-0" />
        <m.div
          className="admin-battant absolute inset-y-3 left-3 w-[calc(50%-0.75rem)] origin-left"
          animate={battant(-1)}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
        <m.div
          className="admin-battant absolute inset-y-3 right-3 w-[calc(50%-0.75rem)] origin-right"
          animate={battant(1)}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      </div>

      <Vitre as="section" aria-labelledby="titre-porte" className="flex w-full flex-col gap-4 p-6 sm:p-8">
        <h1 id="titre-porte" className="font-titre text-3xl font-semibold">
          La porte du conservateur
        </h1>
        <p className="text-encre-moyenne">Espace réservé à l&apos;équipe du musée.</p>
        <form noValidate onSubmit={entrer} className="flex flex-col gap-3">
          <label htmlFor={ID_EMAIL} className="font-medium">
            Email
          </label>
          <input
            ref={email}
            id={ID_EMAIL}
            name="email"
            type="email"
            autoComplete="username"
            required
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? ID_ERREUR : undefined}
            className="rounded-bouton border-encre/40 bg-sable-clair h-12 border px-4 text-base"
          />
          <label htmlFor={ID_MDP} className="font-medium">
            Mot de passe
          </label>
          <input
            id={ID_MDP}
            name="mot-de-passe"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? ID_ERREUR : undefined}
            className="rounded-bouton border-encre/40 bg-sable-clair h-12 border px-4 text-base"
          />
          <p id={ID_ERREUR} role="alert" className="text-tampon min-h-6 font-medium">
            {erreur}
          </p>
          <Bouton type="submit" taille="lg" disabled={enCours}>
            {enCours ? "Ouverture…" : "Ouvrir la porte"}
          </Bouton>
        </form>
      </Vitre>
    </div>
  );
}
