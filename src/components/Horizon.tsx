"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Ecran } from "@/scene/horizon";

/*
 * Relie la scène 3D au défilement de la page.
 * - La page reste complète sans la 3D : chaque projet garde sa vraie image et ses liens.
 * - La 3D n'est chargée qu'après l'affichage du texte, et seulement si l'appareil la supporte.
 * - Si la personne demande moins d'animations, ou économise ses données : image fixe.
 */
export function Horizon({ ecrans, children }: { ecrans: Ecran[][]; children: ReactNode }) {
  const racine = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = racine.current;
    const c = canvas.current;
    if (!el || !c) return;
    const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (economie || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let fini = false;
    let nettoyer = () => {};

    const demarrer = async () => {
      try {
        const { creerHorizon } = await import("@/scene/horizon");
        if (fini) return;
        const scene = creerHorizon(c, ecrans);

        const mesurer = () => {
          scene.taille(c.clientWidth, c.clientHeight, window.devicePixelRatio);
          const origine = el.getBoundingClientRect().top;
          scene.etapes(
            [...el.querySelectorAll<HTMLElement>("[data-etape]")].map((s) => {
              const r = s.getBoundingClientRect();
              return { debut: r.top - origine, fin: r.bottom - origine - window.innerHeight };
            }),
          );
        };
        const defiler = () => scene.defiler(-el.getBoundingClientRect().top);
        const pointer = (e: PointerEvent) => {
          if (e.pointerType === "mouse") scene.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        };

        mesurer();
        defiler();
        const taille = new ResizeObserver(mesurer);
        taille.observe(c);
        const vue = new IntersectionObserver(([e]) => scene.afficher(e.isIntersecting));
        vue.observe(el);
        window.addEventListener("scroll", defiler, { passive: true });
        window.addEventListener("pointermove", pointer, { passive: true });
        // Carte graphique indisponible en cours de route : retour aux images fixes
        const perdu = () => delete el.dataset.scene;
        c.addEventListener("webglcontextlost", perdu);
        scene.lancer();
        requestAnimationFrame(() => requestAnimationFrame(() => (el.dataset.scene = "prete")));

        nettoyer = () => {
          taille.disconnect();
          vue.disconnect();
          window.removeEventListener("scroll", defiler);
          window.removeEventListener("pointermove", pointer);
          c.removeEventListener("webglcontextlost", perdu);
          delete el.dataset.scene;
          scene.detruire();
        };
      } catch {
        // Pas de WebGL : la page garde ses images fixes
      }
    };

    const attente = window.setTimeout(demarrer, 120);
    return () => {
      fini = true;
      window.clearTimeout(attente);
      nettoyer();
    };
  }, [ecrans]);

  return (
    <div ref={racine} className="horizon relative">
      <div className="horizon-fond sticky top-0 h-svh overflow-hidden" aria-hidden>
        <canvas ref={canvas} className="horizon-canvas absolute inset-0 size-full" />
      </div>
      <div className="relative -mt-[100svh]">{children}</div>
    </div>
  );
}
