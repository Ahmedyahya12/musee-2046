"use client";

import { m, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Bouton } from "@/components/ui";
import exemples from "@/data/reves-exemples.json";
import textes from "@/data/livre-or.json";
import registre from "@/data/registre.json";
import { useMusee } from "@/store";
import { caracteres, MIN_MOT, paginer } from "../lib/ecriture";
import { useSignature } from "../lib/useHydrate";
import type { MotLivre, NouveauMot } from "@/lib/livreStockage";
import { effacerErreurMascotte, signalerMascotte } from "@/features/mascotte";
import { contientGrossierete, MESSAGE_BIENVEILLANCE } from "@/lib/bienveillance";
import { autresObjectifsFaits } from "@/lib/mission";
import { rangPour } from "@/lib/rang";
import { POINTS } from "@/store/sliceJeu";
import { Feuille } from "./Feuille";
import { IconeLanterne } from "./IconesRegistre";
import { ContenuLecture, type MessageLivre } from "./PageLecture";
import { ID_BOUTON_LIRE, ID_MOT, PageEcriture } from "./PageEcriture";

const EXEMPLES = exemples as string[];
const ID_TITRE_LECTURE = "livre-titre-lecture";
/**
 * Messages par page, adaptés à la place : 4 en double page (3 si l'écran fait moins de 800 px de haut),
 * 2 en page seule. Les pages grandissent avec leur contenu : jamais de texte coupé ni de défilement interne.
 */
const PAR_PAGE_DOUBLE = 4;
const PAR_PAGE_DOUBLE_BAS = 3;
const PAR_PAGE_SEULE = 2;
const ECRAN_BAS = "(max-height: 799.98px)";

/** Écran de moins de 800 px de haut (false dans le HTML pré-rendu) */
function useEcranBas(): boolean {
  return useSyncExternalStore(
    (prevenir) => {
      const requete = window.matchMedia(ECRAN_BAS);
      requete.addEventListener("change", prevenir);
      return () => requete.removeEventListener("change", prevenir);
    },
    () => window.matchMedia(ECRAN_BAS).matches,
    () => false,
  );
}
/** Durées de la signature (ms) : tampon, puis feuille qui tourne vers le mot. Plus courtes en mouvement réduit. */
const DUREE_TAMPON = 750;
const DUREE_FEUILLE = 800;
const DUREE_REDUITE = 400;

type Tour = { ancienne: number; nouvelle: number };

/** Défi Data Detective : le focus revient ici quand le registre se ferme */
export const ID_VERIFIER = "verifier-chiffre";

/** « Vérifier ce chiffre » : lien en ligne, zone cliquable étendue à 44 px de haut sans décaler le texte */
const CLASSES_VERIFIER =
  "text-encre relative inline-flex h-5 items-center gap-1 align-bottom font-semibold whitespace-nowrap underline underline-offset-4 after:absolute after:-inset-x-1 after:-inset-y-3 after:content-['']";

type Props = {
  /** Musée vivant : mots de tous les visiteurs (les plus récents d'abord), sans doublon */
  mots: MotLivre[];
  /** Nombre de voyageurs qui ont signé (null : pas encore connu) */
  total: number | null;
  /** Partage en ligne du mot déjà gardé localement (`date` : date de la copie locale) */
  onPartager: (mot: NouveauMot, date: string | undefined) => void;
  /** Le mot vient d'être gardé (annonce role="status") */
  onSigne: () => void;
  /** Le mot quitte la page : il s'envole vers son étoile depuis ce rectangle */
  onEnvol: (texte: string, depuis: DOMRect) => void;
  /** Défi Data Detective : ouvre le registre du gardien (« Vérifier ce chiffre ») */
  onVerifier?: () => void;
};

const signatureVisiteur = (prenom?: string | null) => (prenom ?? "").trim() || textes.visiteur.sansPrenom;

const FORMAT_DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** « Billet n° 2046-1234 · 3 déc. 2026 » (ou « de passage en 2046 » pour un ancien mot) */
function lieuDuMot(m: MotLivre): string {
  const billet = m.billet ? `Billet n° ${m.billet}` : null;
  const date = m.date ? FORMAT_DATE.format(new Date(m.date)) : null;
  const lieu = [billet, date].filter(Boolean).join(" · ");
  return lieu || textes.visiteur.lieu;
}

/**
 * Livre d'or de 2046 : livre en CSS 3D (aucun WebGL).
 * Fermé au chargement, il s'ouvre (~1 s). Page de gauche : les mots déjà écrits (exemples + visiteur),
 * à feuilleter (boutons ou ← →). Page de droite : la page à écrire.
 * Moins de 600 px de large : une seule page à la fois (d'abord la page à écrire, « Lire le livre »).
 */
export function LivreOr({ mots, total, onPartager, onSigne, onEnvol, onVerifier }: Props) {
  const reduit = useReducedMotion() ?? false;
  const ecranBas = useEcranBas();
  const signature = useSignature();
  const ajouterReve = useMusee((s) => s.ajouterReve);
  const signer = useMusee((s) => s.signer);

  const scene = useRef<HTMLDivElement>(null);
  const pageDroite = useRef<HTMLDivElement>(null);
  const minuteries = useRef<ReturnType<typeof setTimeout>[]>([]);
  /** Double envoi impossible, même si deux clics arrivent avant le nouveau rendu */
  const envoiEnCours = useRef(false);

  /** non → oui (la couverture s'ouvre) → fini (couverture retirée, livre plat : clics fiables) */
  const [ouverture, setOuverture] = useState<"non" | "oui" | "fini">("non");
  const [double, setDouble] = useState(false);
  const [vue, setVue] = useState<"ecrire" | "lire">("ecrire");
  /** Le livre s'ouvre sur la page 1 (index 0) */
  const [pageChoisie, setPageChoisie] = useState(0);
  const [tour, setTour] = useState<Tour | null>(null);

  const [texte, setTexte] = useState("");
  /** null = pas encore modifié : on reprend le prénom déjà signé */
  const [prenomSaisi, setPrenomSaisi] = useState<string | null>(null);
  const prenomBillet = useMusee((s) => s.billet?.prenom ?? "");
  const prenom = prenomSaisi ?? (signature || prenomBillet);
  const [erreur, setErreur] = useState<string | null>(null);
  /** Après « Signer le livre » : formulaire verrouillé jusqu'à « Écrire un autre mot » */
  const [signe, setSigne] = useState(false);
  /** Position (dans tout le livre) du mot que le visiteur vient de signer : mis en avant */
  const [misEnAvant, setMisEnAvant] = useState<number | null>(null);

  // Le livre s'ouvre peu après l'arrivée (fermé dans le HTML pré-rendu)
  useEffect(() => {
    const t1 = setTimeout(() => setOuverture("oui"), 350);
    const t2 = setTimeout(() => setOuverture("fini"), 350 + 1400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  // Double page ou page seule : selon la largeur disponible (même seuil que le CSS : 600 px)
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    const observateur = new ResizeObserver(([entree]) => setDouble(entree.contentRect.width >= 600));
    observateur.observe(el);
    return () => observateur.disconnect();
  }, []);

  // Minuteries de la signature : annulées si on quitte la page
  useEffect(() => {
    const liste = minuteries.current;
    return () => liste.forEach(clearTimeout);
  }, []);
  const plusTard = (ms: number, action: () => void) => {
    minuteries.current.push(setTimeout(action, ms));
  };

  // ─── Lecture ────────────────────────────────────────────────────────
  // Musée vivant : les mots de tous les visiteurs d'abord (les plus récents en premier), puis les exemples
  const motsVisiteurs: MessageLivre[] = mots.map((m) => ({
    texte: m.texte,
    prenom: signatureVisiteur(m.prenom),
    lieu: lieuDuMot(m),
    exemple: false,
    badge: m.missionAccomplie ? `Mission accomplie ✓${m.rang ? ` · ${m.rang}` : ""}` : null,
  }));
  const messages: MessageLivre[] = [
    ...motsVisiteurs,
    ...EXEMPLES.map((texteExemple, i) => {
      const s = textes.signaturesExemples[i];
      return {
        texte: texteExemple,
        prenom: s?.prenom ?? textes.visiteur.sansPrenom,
        lieu: s?.ville ?? textes.visiteur.lieu,
        exemple: true,
      };
    }),
  ];
  const parPage = double ? (ecranBas ? PAR_PAGE_DOUBLE_BAS : PAR_PAGE_DOUBLE) : PAR_PAGE_SEULE;
  const pages = paginer(messages, parPage);
  const derniere = pages.length - 1;
  const page = Math.min(pageChoisie, derniere);

  /**
   * Va à une page. La page LOGIQUE change tout de suite (indicateur, boutons, contenu dessous) ;
   * la feuille qui tourne n'est qu'un décor. Un clic pendant un tour remplace la feuille en cours
   * (nouvelle clé) : pas de file d'attente. Mouvement réduit : aucune feuille, aucune attente.
   */
  const allerA = (cible: number) => {
    const c = Math.max(0, Math.min(derniere, cible));
    if (c === page) return;
    setPageChoisie(c);
    setTour(reduit ? null : { ancienne: page, nouvelle: c });
  };
  const feuilleter = (sens: -1 | 1) => allerA(page + sens);

  // ← → : feuilleter (sauf pendant la saisie, et si la page de lecture n'est pas visible)
  const feuilleterRef = useRef(feuilleter);
  useEffect(() => {
    feuilleterRef.current = feuilleter;
  });
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const cible = e.target as HTMLElement | null;
      if (cible?.closest("input, textarea, select, [contenteditable='true'], [role='dialog']")) return;
      if (!scene.current?.querySelector(`#${ID_TITRE_LECTURE}`)?.checkVisibility?.()) return;
      e.preventDefault();
      feuilleterRef.current(e.key === "ArrowLeft" ? -1 : 1);
    };
    window.addEventListener("keydown", surTouche);
    return () => window.removeEventListener("keydown", surTouche);
  }, []);

  // ─── Signature ──────────────────────────────────────────────────────
  /** Renvoie false si le mot est refusé (le champ reprend alors le focus) */
  const signerLeLivre = (): boolean => {
    if (signe || envoiEnCours.current) return true;
    const mot = texte.trim().replace(/\s+/g, " ");
    // Défi mascotte : à chaque refus, la mascotte explique quoi faire (l'erreur reste aussi sous le champ)
    if (!mot) {
      setErreur(textes.erreurVide);
      signalerMascotte("livreVide");
      return false;
    }
    const longueur = Array.from(mot).length;
    if (longueur < MIN_MOT) {
      setErreur(textes.erreurCourt);
      signalerMascotte("livreCourt", { manque: caracteres(MIN_MOT - longueur) });
      return false;
    }
    if (contientGrossierete(mot) || contientGrossierete(prenom)) {
      setErreur(MESSAGE_BIENVEILLANCE);
      signalerMascotte("livreRefuse");
      return false;
    }
    const position = 0; // le mot sera le premier du livre (les plus récents d'abord)
    // Mission accomplie si les 3 autres objectifs sont faits : cette signature remplit le 4ᵉ
    const etat = useMusee.getState();
    const accomplie = autresObjectifsFaits(etat);
    const dejaCompte = etat.gainsComptes.includes("livre");
    const score = etat.score + (etat.missionCommencee && !dejaCompte ? POINTS.livre : 0);
    const rang = etat.missionCommencee ? rangPour(score) : undefined;
    // L'état « signé » est posé AVANT tout le reste : bouton désactivé tout de suite, quoi qu'il arrive
    envoiEnCours.current = true;
    setSigne(true);
    setErreur(null);
    setTexte(mot);
    setMisEnAvant(position);
    try {
      ajouterReve(mot, prenom ?? "", { missionAccomplie: accomplie, rang });
      signer(prenom ?? "");
      // Copie locale écrite : on la partage en ligne (repli local si le livre en ligne est indisponible)
      const copie = useMusee.getState().reves.at(-1);
      const partage: NouveauMot = {
        texte: mot,
        prenom: (prenom ?? "").trim(),
        billet: etat.billet?.numero ?? null,
        guide: etat.guide && etat.guide !== "libre" ? etat.guide : null,
        missionAccomplie: accomplie,
        score,
        rang: rang ?? null,
      };
      onPartager(partage, copie?.date);
    } catch (erreurStore) {
      console.error("[LivreOr] sauvegarde du mot impossible", erreurStore);
    }
    onSigne();

    // 1. le tampon se pose ; 2. la page de gauche tourne jusqu'au mot ; 3. le mot s'envole
    const pageDuMot = Math.floor(position / parPage);
    plusTard(reduit ? DUREE_REDUITE : DUREE_TAMPON, () => {
      if (!reduit && pageDuMot !== page) setTour({ ancienne: page, nouvelle: pageDuMot });
      setPageChoisie(pageDuMot);
      plusTard(reduit ? DUREE_REDUITE : DUREE_FEUILLE, () => {
        const rect = pageDroite.current?.getBoundingClientRect();
        if (rect) onEnvol(mot, rect);
      });
    });
    return true;
  };

  const ecrireUnAutreMot = () => {
    envoiEnCours.current = false;
    setSigne(false);
    setTexte("");
    setErreur(null);
    requestAnimationFrame(() => document.getElementById(ID_MOT)?.focus());
  };

  // ─── Feuilles qui tournent (page de lecture) ────────────────────────
  // Double page (reliure à droite de la page de gauche) : « suivante » arrive de la droite (180° → 0°),
  // « précédente » repart vers la droite (0° → 180°). Page seule (reliure à gauche) : « suivante »
  // s'en va vers la gauche (0° → -180°), « précédente » revient de la gauche (-180° → 0°).
  const suivante = tour ? tour.nouvelle > tour.ancienne : false;
  const pageDessous = tour ? (double === suivante ? tour.ancienne : tour.nouvelle) : page;
  const pageFeuille = tour ? (double === suivante ? tour.nouvelle : tour.ancienne) : page;
  const angles = double ? (suivante ? [180, 0] : [0, 180]) : suivante ? [0, -180] : [-180, 0];
  /** Index, dans une page donnée, du mot mis en avant (null s'il n'y est pas) */
  const avantDans = (p: number) =>
    misEnAvant !== null && Math.floor(misEnAvant / parPage) === p ? misEnAvant % parPage : null;

  return (
    <div ref={scene} className="livre-scene">
      <div aria-hidden="true" className="livre-tapis" />

      <div className="livre-inclinaison">
        <div className="livre-objet" data-ouvert={ouverture} data-vue={vue}>
          {/* ─── Page de gauche : les mots des voyageurs ─── */}
          <section aria-labelledby={ID_TITRE_LECTURE} className="livre-page livre-gauche">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={ID_TITRE_LECTURE} tabIndex={-1} className="livre-titre-manuscrit">
                {textes.titreLecture}
              </h2>
              <p aria-live="polite" className="font-chiffre text-encre-douce flex-none text-sm">
                {textes.page} {page + 1} / {pages.length}
              </p>
            </div>
            {total !== null && total > 0 ? (
              <p className="text-encre-douce -mt-2 text-sm">
                {total} voyageur{total > 1 ? "s ont" : " a"} signé le livre de 2046
                {/* Défi Data Detective : seul ajout au livre. Cible de 44 px par une marge invisible (::after),
                    sans changer la hauteur de la ligne ; le lien ne se coupe jamais en deux. */}
                {onVerifier ? (
                  <>
                    {" "}
                    <button id={ID_VERIFIER} type="button" onClick={onVerifier} className={CLASSES_VERIFIER}>
                      <IconeLanterne taille={16} />
                      {registre.lien}
                    </button>
                  </>
                ) : null}
              </p>
            ) : null}

            <div className="relative flex-1">
              <m.div key={pageDessous} initial={reduit ? { opacity: 0 } : false} animate={{ opacity: 1 }}>
                <ContenuLecture messages={pages[pageDessous] ?? []} misEnAvant={avantDans(pageDessous)} />
              </m.div>
            </div>

            <nav aria-label="Feuilleter le livre" className="flex flex-wrap gap-2">
              <Bouton
                variante="secondaire"
                className="min-w-0 flex-1"
                onClick={() => feuilleter(-1)}
                disabled={page === 0}
              >
                ‹ {textes.pagePrecedente}
              </Bouton>
              <Bouton
                variante="secondaire"
                className="min-w-0 flex-1"
                onClick={() => feuilleter(1)}
                disabled={page === derniere}
              >
                {textes.pageSuivante} ›
              </Bouton>
            </nav>
            <Bouton
              variante="secondaire"
              className="livre-une-page-seulement w-full"
              onClick={() => {
                setVue("ecrire");
                requestAnimationFrame(() => document.getElementById(ID_BOUTON_LIRE)?.focus());
              }}
            >
              ‹ {textes.boutonRetour}
            </Bouton>

            {tour ? (
              <Feuille
                key={`${tour.ancienne}-${tour.nouvelle}`}
                origine={double ? "droite" : "gauche"}
                de={angles[0]}
                a={angles[1]}
                recto={
                  <ContenuLecture messages={pages[pageFeuille] ?? []} misEnAvant={avantDans(pageFeuille)} />
                }
                onFin={() => setTour(null)}
              />
            ) : null}
          </section>

          {/* ─── Page de droite : la page à écrire ─── */}
          <div ref={pageDroite} className="livre-page livre-droite">
            <PageEcriture
              texte={texte}
              prenom={prenom}
              erreur={erreur}
              signe={signe}
              onTexte={(valeur) => {
                setTexte(valeur);
                // L'erreur s'efface dès que le visiteur corrige : celle du champ ET l'explication de la mascotte
                if (erreur) {
                  setErreur(null);
                  effacerErreurMascotte();
                }
              }}
              onPrenom={setPrenomSaisi}
              onSigner={signerLeLivre}
              onAutreMot={ecrireUnAutreMot}
              onLire={() => {
                setVue("lire");
                requestAnimationFrame(() => document.getElementById(ID_TITRE_LECTURE)?.focus());
              }}
            />
          </div>

          {/* ─── Couverture (décor) : elle s'ouvre au chargement ─── */}
          <div aria-hidden="true" className="livre-couverture">
            <div className="livre-face livre-cuir">
              <span className="livre-titre-couverture">{textes.titreLivre}</span>
              <span className="livre-sous-titre-couverture">{textes.sousTitreLivre}</span>
            </div>
            <div className="livre-face livre-dos livre-revers" />
          </div>
        </div>
      </div>
    </div>
  );
}
