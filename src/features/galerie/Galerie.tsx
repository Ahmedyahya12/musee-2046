"use client";

import { useCallback, useEffect, useLayoutEffect, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import { ANNEE_DEBUT, ROUTES } from "@/lib/constantes";
import { trouverOeuvre } from "@/lib/oeuvres";
import { useMusee } from "@/store";
import { Annee } from "./components/Annee";
import { Annonce } from "./components/Annonce";
import { BarreTemps } from "./components/BarreTemps";
import { Cartel } from "./components/Cartel";
import { CartelOuvert } from "./components/CartelOuvert";
import { Didacticiel } from "./components/Didacticiel";
import { Indice } from "./components/Indice";
import { Logo } from "./components/Logo";
import { MessagePorte } from "./components/MessagePorte";
import { ToastSouvenir } from "./components/ToastSouvenir";
import { Menu } from "./components/Menu";
import { fermerCartelEtRendreFocus, ID_BOUTON_MENU, suivreOuvreur } from "./lib/focus";
import { estEnMission } from "./lib/mission";
import { useClavier } from "./lib/useClavier";
import { useDidacticielVu } from "./lib/useSouvenirsSauves";

/**
 * Sprint 10 (lot 2) : morceaux d'interface du mini-jeu (features/jeu), assemblés par la page.
 * Chacun est facultatif : sans eux, la galerie reste celle du mode « défilement ».
 */
export type MorceauxJeu = {
  /** Mode jeu : barre du bas simplifiée, lien « Mode simple » sous le logo */
  actif?: boolean;
  /** Pastille score · temps · objectifs, sous l'année */
  pastille?: ReactNode;
  /** Guide en coin, avatar et commandes, juste au-dessus de la barre */
  piste?: ReactNode;
  /** Contenu ajouté en tête du Menu (légende, objectifs, chrono) */
  menu?: ReactNode;
  /** Objectifs + score, à la place de l'indice quand rien d'autre n'occupe la place (4 vitres) */
  hud?: ReactNode;
  /** Écran de mission, carte des pavillons, gains de points (fenêtres et annonces) */
  couche?: ReactNode;
};

type Props = {
  scene: ReactNode;
  /** Visite de Mariem (features/guide), assemblée par la page */
  guide?: ReactNode;
  jeu?: MorceauxJeu;
  /** V2 (phase 3) : bouton de l'audioguide (features/audioguide) : sous « Mode simple » sur mobile, à droite ailleurs */
  audioguide?: ReactNode;
};

/**
 * Écrans 2 à 5 du design : l'interface posée sur la scène (US-2.4, 2.5, 2.6, 3.1, 3.3, 3.4).
 * Rendue dans le HTML initial. La scène et le guide sont reçus de la page :
 * galerie, scène et guide ne communiquent que par le store.
 *
 * Vitres visibles au maximum : logo, année, cartel OU Mariem, barre du temps (4).
 */
export function Galerie({ scene, guide, jeu, audioguide }: Props) {
  // US-4.3 : on ne s'abonne qu'à « est-on en 2006 ? » (pas de re-rendu à chaque année)
  const auDebut = useMusee((s) => s.annee === ANNEE_DEBUT);
  const oeuvreOuverte = useMusee((s) => s.oeuvreOuverte);
  const enVisite = useMusee((s) => s.etapeGuide !== null);
  const missionDepliee = useMusee((s) => s.missionDepliee);
  const ouvrir = useMusee((s) => s.ouvrir);
  const viser = useMusee((s) => s.viser);
  const setAnnee = useMusee((s) => s.setAnnee);
  const [histoireOuverte, setHistoireOuverte] = useState(false);
  // U4 : didacticiel au premier passage (hors visite guidée), ou rouvert par « ? Aide »
  const didacticielVu = useDidacticielVu();
  const [aide, setAide] = useState(false);
  // Jamais pendant la visite de Mariem (sa vitre occupe la place : 4 vitres maximum)
  const didacticiel = !enVisite && (aide || !didacticielVu);
  const fermerDidacticiel = useCallback(() => {
    useMusee.getState().marquerDidacticielVu();
    // Rouvert depuis le menu : le focus revient au bouton « Menu »
    if (aide) requestAnimationFrame(() => document.getElementById(ID_BOUTON_MENU)?.focus());
    setAide(false);
  }, [aide]);
  // A9 (Sprint 7) : menu de pause
  const [menuOuvert, setMenuOuvert] = useState(false);
  // V2 (phase 1) : un seul panneau à la fois. Le Menu replie la Mission et ferme le cartel.
  const ouvrirMenu = useCallback(() => {
    const etat = useMusee.getState();
    etat.deplierMission(false);
    if (etat.oeuvreOuverte) {
      setHistoireOuverte(false);
      etat.ouvrir(null);
    }
    setMenuOuvert(true);
  }, []);
  // Sprint 10 (L4) : en mission, le logo demande « Quitter la mission ? » au lieu de partir
  const [menuQuitter, setMenuQuitter] = useState(false);
  const changerMenu = (o: boolean) => {
    if (!o) setMenuQuitter(false);
    setMenuOuvert(o);
  };
  // V2 (phase 1) : le Menu se ferme quand une pastille de salle vise un stand (la caméra part) et
  // quand « Revoir la mission » ouvre l'écran de départ (jamais deux fenêtres l'une sur l'autre ;
  // à la fermeture de cet écran, le focus revient au bouton « Menu », voir features/jeu/EcranMission).
  useEffect(() => {
    if (!menuOuvert) return;
    return useMusee.subscribe((etat, avant) => {
      const stand = etat.cible !== avant.cible && Boolean(etat.cible?.id);
      const ecranMission = etat.ecranMission && !avant.ecranMission;
      if (stand || ecranMission) {
        setMenuQuitter(false);
        setMenuOuvert(false);
      }
    });
  }, [menuOuvert]);
  const surLogo = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!estEnMission(useMusee.getState())) return;
    e.preventDefault();
    setMenuQuitter(true);
    ouvrirMenu();
  };

  // Chaque visite repart de 2006 sans œuvre ouverte ni visée.
  // useLayoutEffect : passe avant les useEffect des enfants (guide, message de la Porte),
  // qui ne voient donc jamais cette remise à zéro.
  // A9 (Sprint 7) : au retour de « Changer de guide », la caméra retourne à l'année quittée.
  useLayoutEffect(() => {
    const { anneeRetour, garderAnneeRetour, viserAnnee } = useMusee.getState();
    ouvrir(null);
    viser(null);
    setAnnee(ANNEE_DEBUT);
    if (anneeRetour !== null) {
      viserAnnee(anneeRetour);
      garderAnneeRetour(null);
    }
  }, [ouvrir, viser, setAnnee]);

  // C-1 : retient l'élément qui ouvre le cartel, pour lui rendre le focus à la fermeture
  useEffect(() => suivreOuvreur(), []);

  // Clavier de la galerie coupé pendant les fenêtres (histoire, menu). Échap sans rien d'ouvert → menu.
  useClavier(!histoireOuverte && !menuOuvert, ouvrirMenu);

  const oeuvre = trouverOeuvre(oeuvreOuverte);
  // V2 (phase 1, mode jeu) : sur mobile, la Mission dépliée ou le cartel s'ouvre en feuille
  // à la place de la frise (masquée tant que la feuille est ouverte ; ← → restent actifs).
  const feuilleMobile =
    Boolean(jeu?.actif) && !enVisite && !didacticiel && (oeuvre !== null || missionDepliee);
  const fermerCartel = () => {
    setHistoireOuverte(false);
    fermerCartelEtRendreFocus();
  };

  return (
    <main id="contenu" className="bg-sable relative h-svh w-full overflow-hidden">
      <h1 className="sr-only">La galerie de Khaïma 2046, de 2006 à 2046</h1>
      <p className="sr-only">
        Faites défiler ou utilisez le curseur « Année » pour avancer dans le temps. Flèches gauche et droite :
        œuvre précédente ou suivante. Entrée : ouvrir le cartel de l&apos;œuvre. Échap : fermer, ou ouvrir le
        menu.
      </p>

      {scene}
      <Annonce />

      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between gap-4 p-3 sm:p-8">
        <header className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col items-start gap-1">
            <Logo onClick={surLogo} />
            {/* Mode jeu : le mode simple reste visible (accessibilité), pas seulement dans le Menu */}
            {jeu?.actif ? (
              <Link
                href={ROUTES.simple}
                className="bg-sable-clair/90 rounded-bouton pointer-events-auto inline-flex min-h-11 items-center px-3 text-sm underline underline-offset-4"
              >
                Mode simple
              </Link>
            ) : null}
            {/* V2 (phase 3) : audioguide sous « Mode simple » sur mobile… */}
            {audioguide ? <div className="sm:hidden">{audioguide}</div> : null}
          </div>
          <div className="flex flex-col items-end gap-2">
            <Annee />
            {jeu?.pastille}
            {/* …et à droite sous la ligne points · temps à partir de 640 px (le panneau Mission et le
                cartel occupent alors le haut gauche). Un seul des deux est affiché (display: none). */}
            {audioguide ? <div className="max-sm:hidden">{audioguide}</div> : null}
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center gap-2">
          <MessagePorte />
          <ToastSouvenir />
        </div>

        <div className="flex flex-col gap-2 sm:gap-4">
          {guide}
          {didacticiel ? (
            <Didacticiel onFermer={fermerDidacticiel} depuisAide={aide} />
          ) : oeuvre && !enVisite ? (
            <Cartel
              oeuvre={oeuvre}
              masque={histoireOuverte}
              onLire={() => {
                setHistoireOuverte(true);
                // Sprint 10 (lot 2) : histoire lue (+25 la première fois)
                useMusee.getState().lireHistoire(oeuvre.id);
              }}
              onFermer={fermerCartel}
              feuille={jeu?.actif}
            />
          ) : jeu?.hud && !enVisite ? (
            jeu.hud
          ) : auDebut && !enVisite ? (
            <Indice />
          ) : null}
          {/* R2 (Sprint 7) : la barre reste visible pendant la visite, aussi sur mobile
              (logo, année, bulle du guide, barre = 4 vitres) */}
          {jeu?.piste}
          <div className={feuilleMobile ? "max-sm:hidden" : undefined}>
            <BarreTemps onMenu={ouvrirMenu} simple={jeu?.actif} />
          </div>
        </div>
      </div>

      <Menu
        ouvert={menuOuvert}
        onChange={changerMenu}
        onAide={() => setAide(true)}
        quitter={menuQuitter}
        jeu={jeu?.menu}
      />
      {jeu?.couche}

      {oeuvre && !enVisite ? (
        <CartelOuvert oeuvre={oeuvre} ouvert={histoireOuverte} onChange={setHistoireOuverte} />
      ) : null}
    </main>
  );
}
