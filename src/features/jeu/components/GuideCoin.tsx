"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Mascotte, type Chemin } from "@/features/mascotte";
import { ANNEE_FIN, ANNEE_PORTE, ROUTES } from "@/lib/constantes";
import { FUTUR, OEUVRES } from "@/lib/oeuvres";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import { prenomAffiche } from "@/lib/visiteur";
import { useMusee, type EtatMusee } from "@/store";

/** La bulle ne change pas plus d'une fois toutes les 3 s (pas de clignotement) ; annonces : features/mascotte */
const INTERVALLE_MS = 3000;
/** « Salle … complétée ! » reste 6 s, puis la bulle reprend les conseils (Porte, souvenirs, livre) */
const DUREE_FELICITATIONS_MS = 6000;

/** « court|long » : version courte sur mobile, longue ailleurs (jamais coupée : 3 lignes au plus sur mobile) */
const BULLE_STANDS_GRIS =
  "Stands gris : cliquez pour les sauver !|Les stands gris sont des souvenirs effacés : cliquez dessus pour les sauver !";

/** Astuce de départ : la salle qui a le moins d'œuvres, avec leurs années (« court|long ») */
const SALLE_COURTE = (Object.keys(SALLES) as Salle[])
  .map((salle) => ({ salle, oeuvres: OEUVRES.filter((o) => o.salle === salle) }))
  .filter((x) => x.oeuvres.length > 0)
  .sort((a, b) => a.oeuvres.length - b.oeuvres.length)[0];
const ANNEES_COURTE = SALLE_COURTE ? SALLE_COURTE.oeuvres.map((o) => o.annee).join(" et ") : "";
const NOM_COURT = SALLE_COURTE ? SALLES[SALLE_COURTE.salle].nom.split(" ")[0] : "";
const ASTUCE = SALLE_COURTE
  ? `Astuce : salle ${NOM_COURT}, ${SALLE_COURTE.oeuvres.length} œuvres !|Astuce : la salle ${NOM_COURT} n'a que ${SALLE_COURTE.oeuvres.length} œuvres (${ANNEES_COURTE}) !`
  : "";

/** Message de la situation (valeur simple : la bulle ne se recalcule que si elle change) */
/** `apresFelicitations` : la salle choisie est complète et le message a déjà été vu (conseils normaux) */
function situation(s: EtatMusee, apresFelicitations = false): string {
  // Salle choisie dans la carte : le guide mène à SES œuvres, puis la félicite (6 s)
  if (s.missionCommencee && s.pavillon !== "libre") {
    const salle = s.pavillon;
    const nom = SALLES[salle].nom;
    const reste = OEUVRES.filter((o) => o.salle === salle && !s.standsVisites.includes(o.id));
    if (reste.length > 0) {
      // La plus proche devant ; sinon la plus proche derrière
      const devant = reste.find((o) => o.annee >= s.annee);
      const prochaine = devant ?? reste[reste.length - 1];
      return `Prochaine œuvre : ${prochaine.annee}|Prochaine œuvre de la salle ${nom} : ${prochaine.annee}`;
    }
    if (!apresFelicitations) return `Salle ${nom} complétée !`;
  }
  // Au début (aucune œuvre vue) : la salle la plus courte à finir
  if (s.missionCommencee && s.standsVisites.length === 0) return ASTUCE;
  if (s.annee >= ANNEE_PORTE - 4 && s.annee < ANNEE_PORTE && s.anneeMaxMission < ANNEE_PORTE) {
    return `La Porte de ${ANNEE_PORTE} approche`;
  }
  const prochain = OEUVRES.find(
    (o) => o.annee >= s.annee && o.annee <= s.annee + 1 && !s.standsVisites.includes(o.id),
  );
  if (prochain?.futur && !s.souvenirsSauves.includes(prochain.id)) {
    return "Stand gris devant : cliquez !|Un stand gris devant : cliquez pour le sauver !";
  }
  if (prochain) return "Un stand devant : cliquez !|Un stand juste devant : cliquez dessus !";
  const aSauver = FUTUR.filter((o) => !s.souvenirsSauves.includes(o.id));
  // Souvenirs déjà dépassés sans être sauvés : on les nomme par leur année
  const depasses = aSauver.filter((o) => o.annee < s.annee).map((o) => String(o.annee));
  if (depasses.length > 0) {
    const fin = depasses[depasses.length - 1];
    const liste = depasses.length > 1 ? `${depasses.slice(0, -1).join(", ")} et ${fin}` : fin;
    return `Il reste ${liste} : revenez en arrière !`;
  }
  if (aSauver.length > 0 && s.annee >= ANNEE_PORTE) {
    return BULLE_STANDS_GRIS;
  }
  if (aSauver.length === 0 && !s.livreSigne) return `Direction le livre d'or, en ${ANNEE_FIN} !`;
  return "Par ici, ¤ ! La route continue →";
}

/** Moins d'un demi-an d'écart : la prochaine étape est « ici même » */
const ICI = 0.5;

/** La plus proche devant, sinon la plus proche derrière (liste triée par années) */
const plusProche = <T extends { annee: number }>(liste: T[], annee: number) =>
  liste.find((o) => o.annee >= annee - ICI) ?? liste.at(-1);

/**
 * Défi mascotte, « Me montrer le chemin » : prochaine étape de la mission, en valeur simple
 * (« type|id|année|sens ») pour ne re-rendre que si elle change :
 * 1. le prochain stand non visité de la salle choisie ; 2. sinon la Porte de 2026 ;
 * 3. sinon le prochain souvenir gris ; 4. sinon le livre d'or ; mission finie : rien.
 */
function prochaineEtape(s: EtatMusee): string {
  if (!s.missionCommencee) return "";
  const sens = (annee: number) =>
    Math.abs(annee - s.annee) < ICI ? "ici" : annee > s.annee ? "avant" : "arriere";
  if (s.pavillon !== "libre") {
    const salle = s.pavillon;
    const oeuvre = plusProche(
      OEUVRES.filter((o) => o.salle === salle && !s.standsVisites.includes(o.id)),
      s.annee,
    );
    if (oeuvre) return `oeuvre|${oeuvre.id}|${oeuvre.annee}|${sens(oeuvre.annee)}`;
  }
  if (s.anneeMaxMission < ANNEE_PORTE) return `porte||${ANNEE_PORTE}|${sens(ANNEE_PORTE)}`;
  const souvenir = plusProche(
    FUTUR.filter((o) => !s.souvenirsSauves.includes(o.id)),
    s.annee,
  );
  if (souvenir) return `souvenir|${souvenir.id}|${souvenir.annee}|${sens(souvenir.annee)}`;
  return s.livreSigne ? "" : "livre";
}

/** Valeur simple → chemin de la mascotte (la caméra va à l'œuvre visée, ou à l'année de la Porte) */
function versChemin(valeur: string): Chemin | null {
  if (!valeur) return null;
  if (valeur === "livre") return { type: "livre", href: ROUTES.reves };
  const [type, id, annee, sens] = valeur.split("|");
  const etat = useMusee.getState();
  return {
    type: type as "oeuvre" | "porte" | "souvenir",
    annee: Number(annee),
    sens: sens as "avant" | "arriere" | "ici",
    aller: () => (id ? etat.viser(id) : etat.viserAnnee(Number(annee))),
  };
}

/**
 * J3 : le guide en coin (bas à gauche, au-dessus de la barre) : portrait (72 px, 48 px sur mobile)
 * et bulle courte selon la situation, jamais coupée. Défi mascotte : affiché par features/mascotte
 * (réglages, Réduire, Faire taire), aussi en visite libre (Nour).
 * Annoncée par la mascotte (une seule région aria-live polite) seulement quand le message change,
 * au plus une fois toutes les 5 s.
 */
export function GuideCoin() {
  const billet = useMusee((s) => s.billet);
  // Félicitations « Salle … complétée ! » : affichées 6 s, puis retour aux conseils normaux
  const avecFelicitations = useMusee((s) => situation(s));
  const conseilsNormaux = useMusee((s) => situation(s, true));
  const [felicitationsVues, setFelicitationsVues] = useState<string | null>(null);
  const felicitations = avecFelicitations !== conseilsNormaux;
  const aMontrer = felicitations && felicitationsVues !== avecFelicitations;
  const voulu = aMontrer ? avecFelicitations : conseilsNormaux;
  const [affiche, setAffiche] = useState(voulu);
  const dernierChangement = useRef(0);
  const etape = useMusee(prochaineEtape);
  const chemin = useMemo(() => versChemin(etape), [etape]);

  // Les 6 s comptent à partir du moment où les félicitations sont réellement affichées
  useEffect(() => {
    if (!felicitations || affiche !== avecFelicitations) return;
    const minuterie = setTimeout(() => setFelicitationsVues(affiche), DUREE_FELICITATIONS_MS);
    return () => clearTimeout(minuterie);
  }, [felicitations, affiche, avecFelicitations]);

  useEffect(() => {
    if (voulu === affiche) return;
    const attente = Math.max(0, dernierChangement.current + INTERVALLE_MS - Date.now());
    const minuterie = setTimeout(() => {
      dernierChangement.current = Date.now();
      setAffiche(voulu);
    }, attente);
    return () => clearTimeout(minuterie);
  }, [voulu, affiche]);

  // « court|long » : version courte sur mobile, longue ailleurs (jamais coupée)
  const [court, long = court] = affiche.split("|");
  const prenom = prenomAffiche(billet);
  // ¤ = prénom du billet, toujours isolé dans un <bdi> (prénoms dans toutes les écritures)
  const avecPrenom = (texte: string) =>
    texte.includes("¤") ? (
      <>
        {texte.split("¤")[0]}
        <bdi>{prenom}</bdi>
        {texte.split("¤")[1]}
      </>
    ) : (
      texte
    );

  // Défi mascotte : le guide choisi (Nour en visite libre) devient la mascotte, avec ses réglages
  return (
    <Mascotte
      disposition="coin"
      contexte="musee"
      chemin={chemin}
      messageAnnonce={long.replace("¤", prenom)}
      classeBulle="jeu-bulle"
      message={
        court === long ? (
          avecPrenom(affiche)
        ) : (
          <>
            <span className="sm:hidden">{avecPrenom(court)}</span>
            <span className="hidden sm:inline">{avecPrenom(long)}</span>
          </>
        )
      }
    />
  );
}
