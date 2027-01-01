"use client";

import Image from "next/image";
import { startTransition, useCallback, useEffect, useState, ViewTransition, type PointerEvent } from "react";
import type { Creation } from "@/content/site";
import { Reveal } from "./Reveal";

/*
 * Galerie des créations graphiques.
 * Un clic ouvre l'image en grand : elle "grandit" depuis sa vignette
 * grâce aux View Transitions (même nom sur la vignette et la grande image).
 */
export function Galerie({ creations }: { creations: Creation[] }) {
  const [actif, setActif] = useState<number | null>(null);

  const ouvrir = (i: number) => startTransition(() => setActif(i));
  const fermer = useCallback(() => startTransition(() => setActif(null)), []);
  const aller = useCallback(
    (sens: 1 | -1) =>
      startTransition(() =>
        setActif((i) => (i === null ? null : (i + sens + creations.length) % creations.length)),
      ),
    [creations.length],
  );

  // Clavier : Échap pour fermer, flèches pour passer d'une image à l'autre
  useEffect(() => {
    if (actif === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") aller(1);
      if (e.key === "ArrowLeft") aller(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", touche);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", touche);
    };
  }, [actif, fermer, aller]);

  const courant = actif !== null ? creations[actif] : null;

  // L'affiche s'incline légèrement vers la souris (jamais au doigt)
  const incliner = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
    e.currentTarget.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`);
  };
  const redresser = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--ry");
    e.currentTarget.style.removeProperty("--rx");
  };

  return (
    <>
      <ul className="columns-1 gap-8 sm:columns-2 lg:columns-3">
        {creations.map((c, i) => (
          <Reveal as="li" key={c.titre} delai={(i % 3) * 90} className="mb-10 break-inside-avoid">
            <button
              type="button"
              onClick={() => ouvrir(i)}
              onPointerMove={incliner}
              onPointerLeave={redresser}
              className="incline group block w-full text-left"
              aria-label={`Agrandir : ${c.titre}`}
            >
              <div
                className={`overflow-hidden rounded-lg shadow-[0_40px_60px_-30px_rgb(0_0_0_/_0.9)] ${
                  c.fond === "clair" ? "bg-white p-6" : c.fond === "sombre" ? "bg-black" : "bg-surface"
                }`}
              >
                {actif !== i ? (
                  <ViewTransition name={`creation-${i}`}>
                    <Image
                      src={c.image.src}
                      alt={`${c.titre} : ${c.type}`}
                      width={c.image.largeur}
                      height={c.image.hauteur}
                      sizes="(min-width: 640px) 620px, 100vw"
                      className="h-auto w-full "
                    />
                  </ViewTransition>
                ) : (
                  <div style={{ aspectRatio: `${c.image.largeur} / ${c.image.hauteur}` }} />
                )}
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-4 px-1">
                <span className="font-medium tracking-[-0.01em]">{c.titre}</span>
                <span className="text-right text-sm text-gris">{c.type}</span>
              </div>
            </button>
          </Reveal>
        ))}
      </ul>

      {courant && actif !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={courant.titre}
          className="fixed inset-0 z-[55] flex flex-col bg-fond"
          onClick={fermer}
        >
          <div className="flex items-center justify-between px-5 py-4 text-sm md:px-8">
            <span>
              <span className="font-medium">{courant.titre}</span>
              <span className="ml-3 text-gris">{courant.type}</span>
            </span>
            <button type="button" onClick={fermer} className="min-h-11 rounded-lg border border-ligne-forte px-4 text-gris transition-colors hover:text-encre" autoFocus>
              Fermer
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center justify-center px-4 pb-4" >
            <ViewTransition name={`creation-${actif}`}>
              <Image
                src={courant.image.src}
                alt={`${courant.titre} : ${courant.type}`}
                width={courant.image.largeur}
                height={courant.image.hauteur}
                sizes="90vw"
                onClick={(e) => e.stopPropagation()}
                className={`max-h-full w-auto max-w-full rounded-xl object-contain ${courant.fond === "clair" ? "bg-white p-6" : ""}`}
                priority
              />
            </ViewTransition>
          </div>
          <div className="flex justify-center gap-3 pb-6" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => aller(-1)} className="min-h-11 rounded-lg border border-ligne-forte bg-surface/40 px-4 text-sm transition-colors hover:bg-surface">
              ← Précédente
            </button>
            <button type="button" onClick={() => aller(1)} className="min-h-11 rounded-lg border border-ligne-forte bg-surface/40 px-4 text-sm transition-colors hover:bg-surface">
              Suivante →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
