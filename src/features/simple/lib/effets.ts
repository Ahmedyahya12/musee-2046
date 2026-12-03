import { useEffect, useLayoutEffect, type RefObject } from "react";

/**
 * Cartes qui apparaissent en cascade au défilement (une seule fois), en CSS (simple.css).
 * Amélioration progressive : c'est ce hook qui pose data-anime="oui" sur la liste ; sans JavaScript,
 * ou si IntersectionObserver manque, rien n'est masqué. Rien en mouvement réduit.
 * `cle` : à changer quand la liste change (filtre, « toute la liste ») pour observer les nouvelles cartes.
 */
export function useApparition(liste: RefObject<HTMLElement | null>, cle: string) {
  useEffect(() => {
    const el = liste.current;
    if (!el || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cartes = Array.from(el.querySelectorAll<HTMLElement>(".simple-apparait:not([data-visible])"));
    cartes.forEach((carte, i) => carte.style.setProperty("--rang", String(i % 4)));
    el.setAttribute("data-anime", "oui");

    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          entree.target.setAttribute("data-visible", "oui");
          observateur.unobserve(entree.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 },
    );
    cartes.forEach((carte) => observateur.observe(carte));
    return () => observateur.disconnect();
  }, [liste, cle]);
}

/**
 * Filtres : place l'indicateur (fond sombre) sous le bouton actif ; il glisse en CSS d'un bouton à l'autre.
 * Position écrite dans des variables CSS du groupe (--x, --y, --l, --h), sans re-rendu React.
 */
export function useIndicateur(groupe: RefObject<HTMLElement | null>, cle: string) {
  useLayoutEffect(() => {
    const el = groupe.current;
    if (!el) return;
    const placer = () => {
      const actif = el.querySelector<HTMLElement>("[aria-pressed='true']");
      if (!actif) return;
      el.style.setProperty("--x", `${actif.offsetLeft}px`);
      el.style.setProperty("--y", `${actif.offsetTop}px`);
      el.style.setProperty("--l", `${actif.offsetWidth}px`);
      el.style.setProperty("--h", `${actif.offsetHeight}px`);
      el.setAttribute("data-pret", "oui");
    };
    placer();
    const observateur = new ResizeObserver(placer);
    observateur.observe(el);
    return () => observateur.disconnect();
  }, [groupe, cle]);
}
