"use client";

import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useState, type PointerEvent } from "react";
import { SALLES } from "@/lib/salles";
import type { Salle } from "@/lib/types";
import { IconeSalle } from "./icones";
import "./billet.css";

type Props = {
  numero: string;
  /** Prénom déjà prêt à afficher (« voyageur » sans prénom) */
  prenom: string;
  /** Impression : le billet sort de la fente (≈ 0,8 s) puis le tampon se pose (≤ 1,5 s en tout) */
  impression?: boolean;
  retourne?: boolean;
  /** La souche se déchire le long des pointillés (« Entrer ») */
  dechire?: boolean;
  /** Clic sur le billet (le retourner) */
  onClic?: () => void;
};

const INCLINAISON = 8;
/** Impression ≈ 0,8 s, puis le tampon (rebond) : tout est fini avant 1,5 s */
const IMPRESSION = { duration: 0.8, ease: [0.2, 0.8, 0.3, 1] as const };
const TAMPON = { delay: 0.85, type: "spring" as const, stiffness: 420, damping: 13 };
const IMMEDIAT = { duration: 0 };
/** « Entrer » : la souche se déchire le long des pointillés et tombe */
const SOUCHE_TOMBEE = { rotate: 16, y: 160, opacity: 0 };
const SOUCHE_EN_PLACE = { rotate: 0, y: 0, opacity: 1 };
const RESSORT = { stiffness: 180, damping: 18 };
const SALLES_PLAN = Object.keys(SALLES) as Salle[];
/** Classes écrites en entier : Tailwind ne voit pas les classes construites */
const REMPLISSAGE: Record<Salle, string> = {
  numerique: "fill-salle-numerique",
  sante: "fill-salle-sante",
  environnement: "fill-salle-environnement",
  espace: "fill-salle-espace",
  education: "fill-salle-education",
  aventures: "fill-salle-aventures",
};
/** Plan du verso : pastilles de salles réparties de x = 40 à x = 260, quel que soit leur nombre */
const PAS_PLAN = SALLES_PLAN.length > 1 ? 220 / (SALLES_PLAN.length - 1) : 0;

/** Motif khaïma et dunes (décor du recto, SVG léger) */
function Motif() {
  return (
    <svg
      viewBox="0 0 200 80"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute right-0 bottom-0 h-16 w-40 opacity-30"
    >
      <path d="M0 70 C40 55 80 68 120 58 C150 50 180 60 200 55 V80 H0 Z" className="fill-dune" />
      <path d="M95 62 L120 30 Q140 18 160 30 L185 62 Z" className="fill-cuir" />
      <path d="M134 62 L137 42 L143 42 L146 62 Z" className="fill-lumiere" />
    </svg>
  );
}

/** Verso : plan simple du musée (le chemin du temps, les salles, la Porte de 2026) */
function Plan() {
  return (
    <div className="flex h-full flex-col gap-2 p-4">
      <p className="font-titre text-lg font-semibold">Plan du musée</p>
      <svg viewBox="0 0 300 40" aria-hidden="true" focusable="false" className="h-10 w-full">
        <path d="M10 20 H290" className="stroke-or" strokeWidth="4" strokeLinecap="round" />
        <path d="M150 6 V34" className="stroke-porte" strokeWidth="5" strokeLinecap="round" />
        {SALLES_PLAN.map((salle, i) => (
          <circle key={salle} cx={40 + i * PAS_PLAN} cy="20" r="7" className={REMPLISSAGE[salle]} />
        ))}
      </svg>
      <p className="font-chiffre text-encre-douce flex justify-between text-xs font-bold">
        <span>2006</span>
        <span>Porte 2026</span>
        <span>2046</span>
      </p>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-0.5 p-0 text-xs">
        {SALLES_PLAN.map((salle) => (
          <li key={salle} className="flex items-center gap-1">
            <IconeSalle salle={salle} taille={14} />
            {SALLES[salle].nom}
          </li>
        ))}
      </ul>
      <p className="font-titre mt-auto text-lg font-semibold">Bonne visite !</p>
    </div>
  );
}

/**
 * Sprint 11 : le billet d'entrée, objet en CSS 3D (aucune image, aucun three.js).
 * - Impression : il sort de la fente en se redressant (translateY + rotateX), puis le tampon se pose.
 *   Un clic pendant l'impression la termine aussitôt.
 * - Vivant : il s'incline (±8°, ressort) sous la souris, ou sous le doigt PENDANT le toucher ;
 *   un reflet doré glisse dessus. Mises à jour par valeurs de motion : aucun re-rendu par image.
 * - Mouvement réduit : billet fixe, simple fondu, recto / verso en fondu, pas de déchirure.
 * Le texte est du vrai texte (lu par les lecteurs d'écran) ; le décor est aria-hidden.
 * À importer directement (« @/components/ui/Billet ») : il utilise motion (jamais sur /simple).
 */
export function Billet({
  numero,
  prenom,
  impression = false,
  retourne = false,
  dechire = false,
  onClic,
}: Props) {
  const reduit = useReducedMotion() ?? false;
  const [imprime, setImprime] = useState(!impression);
  const rapide = imprime || reduit;

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, RESSORT);
  const sy = useSpring(py, RESSORT);
  const tour = useSpring(retourne ? 180 : 0, { stiffness: 120, damping: 16 });
  useEffect(() => {
    tour.set(retourne ? 180 : 0);
  }, [retourne, tour]);
  const rotateX = useTransform(sy, (v) => -v * INCLINAISON);
  const rotateY = useTransform([sx, tour], ([x, t]) => (t as number) + (x as number) * INCLINAISON);
  const reflet = useTransform(sx, (v) => `${v * 20}%`);

  const incliner = (e: PointerEvent<HTMLDivElement>) => {
    if (reduit) return;
    // Au doigt : seulement pendant le toucher
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const redresser = () => {
    px.set(0);
    py.set(0);
  };

  const transitionImpression = rapide ? IMMEDIAT : IMPRESSION;

  return (
    <div
      className="billet-scene"
      onPointerMove={incliner}
      onPointerLeave={redresser}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") redresser();
      }}
      onPointerCancel={redresser}
    >
      <m.div
        initial={impression && !reduit ? { y: "-70%", rotateX: 75, opacity: 0 } : { opacity: 0 }}
        animate={{ y: 0, rotateX: 0, opacity: 1 }}
        transition={transitionImpression}
        onAnimationComplete={() => setImprime(true)}
        style={{ transformPerspective: 1200 }}
      >
        <m.div
          role="group"
          aria-label="Votre billet d'entrée"
          data-retourne={retourne ? "oui" : "non"}
          className={`billet ${reduit ? "billet--plat" : ""}`}
          style={reduit ? undefined : { rotateX, rotateY }}
          onClick={() => {
            // Un clic pendant l'impression la termine ; ensuite, il retourne le billet
            if (!imprime) setImprime(true);
            else onClic?.();
          }}
        >
          {/* ─── Recto ─── */}
          <div className="billet-face billet-recto" aria-hidden={retourne}>
            <div className="relative flex min-w-0 flex-col">
              <p className="billet-bandeau font-chiffre px-4 py-1.5 text-[11px] font-bold tracking-[0.12em] uppercase">
                Khaïma 2046 · billet d&apos;entrée
              </p>
              <div className="relative flex flex-1 flex-col gap-1 px-4 pt-2 pb-4">
                <p className="font-chiffre text-sm font-bold">Billet n° {numero}</p>
                <p className="font-titre text-2xl leading-tight font-semibold break-words sm:text-3xl">
                  <bdi>{prenom}</bdi>
                </p>
                <p className="text-encre-douce text-sm">Valable de 2006 à 2046</p>
                <Motif />
              </div>
              <div className="billet-reflet" aria-hidden="true">
                <m.div className="billet-reflet-bande" style={{ x: reflet }} />
              </div>
              <m.div
                aria-hidden="true"
                className="billet-tampon"
                initial={impression && !reduit ? { opacity: 0, scale: 1.8, rotate: -24 } : false}
                animate={{ opacity: 1, scale: 1, rotate: -12 }}
                transition={rapide ? IMMEDIAT : TAMPON}
              >
                Khaïma
                <br />
                2046
              </m.div>
            </div>
            <m.div
              className="billet-souche flex items-center justify-center p-2"
              animate={dechire && !reduit ? SOUCHE_TOMBEE : SOUCHE_EN_PLACE}
              transition={{ duration: 0.55, ease: "easeIn" }}
            >
              <p className="billet-souche-texte font-chiffre text-xs font-bold tracking-[0.15em] uppercase">
                Admis · {numero}
              </p>
            </m.div>
          </div>

          {/* ─── Verso ─── */}
          <div className="billet-face billet-verso" aria-hidden={!retourne}>
            <Plan />
            <div className="billet-reflet" aria-hidden="true">
              <m.div className="billet-reflet-bande" style={{ x: reflet }} />
            </div>
          </div>
        </m.div>
        <div className="billet-ombre" aria-hidden="true" />
      </m.div>
    </div>
  );
}
