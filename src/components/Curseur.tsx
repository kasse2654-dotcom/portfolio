"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Pastille "Voir" qui suit la souris au-dessus des éléments marqués
 * data-curseur="Voir" (projets, créations). Uniquement sur ordinateur.
 */
export function Curseur() {
  const ref = useRef<HTMLDivElement>(null);
  const [texte, setTexte] = useState("");

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let x = 0, y = 0, cx = 0, cy = 0, id = 0;
    const bouger = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const cible = (e.target as HTMLElement).closest<HTMLElement>("[data-curseur]");
      setTexte(cible?.dataset.curseur ?? "");
    };
    const boucle = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ref.current) ref.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      id = requestAnimationFrame(boucle);
    };
    window.addEventListener("pointermove", bouger, { passive: true });
    id = requestAnimationFrame(boucle);
    return () => {
      window.removeEventListener("pointermove", bouger);
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[58] hidden md:block">
      <div
        className={`-translate-x-1/2 -translate-y-1/2 grid size-24 place-items-center rounded-full bg-encre text-sm font-medium text-fond transition-[scale,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)] ${
          texte ? "scale-100 opacity-100" : "scale-0 opacity-0"
        }`}
      >
        {texte}
      </div>
    </div>
  );
}
