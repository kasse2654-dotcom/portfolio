"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
 * Fait apparaître son contenu quand il entre à l'écran.
 * - variante "reveal" : fondu + montée
 * - variante "devoile" : l'image se dévoile de bas en haut
 */
export function Reveal({
  children,
  delai = 0,
  variante = "reveal",
  className = "",
  as: Balise = "div",
}: {
  children: ReactNode;
  delai?: number;
  variante?: "reveal" | "devoile";
  className?: string;
  as?: "div" | "li" | "section" | "figure" | "article";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          el.dataset.visible = "true";
          observateur.disconnect();
        }
      },
      // La zone d'observation s'étend très haut au-dessus de l'écran : un bloc
      // dépassé lors d'un défilement rapide (ou d'un clic sur le menu) s'affiche quand même.
      { threshold: 0, rootMargin: "100000px 0px -40px 0px" },
    );
    observateur.observe(el);
    return () => observateur.disconnect();
  }, []);

  return (
    <Balise
      // @ts-expect-error : la référence s'adapte à la balise choisie
      ref={ref}
      className={`${variante} ${className}`}
      style={{ "--delai": `${delai}ms` } as CSSProperties}
    >
      {children}
    </Balise>
  );
}
