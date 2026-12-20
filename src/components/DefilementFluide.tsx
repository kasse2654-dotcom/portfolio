"use client";

import Lenis from "lenis";
import { useEffect } from "react";

/*
 * Défilement fluide (bibliothèque Lenis).
 * Désactivé si la personne a demandé moins d'animations dans son système.
 */
export function DefilementFluide() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, anchors: { offset: -80 } });
    let id = 0;
    const boucle = (t: number) => {
      lenis.raf(t);
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}
