"use client";

import { useEffect, useRef, useState } from "react";

type Format = { id: string; label: string; usage: string; src: string; affiche: string; ratio: string };

/*
 * Vitrine du film motion design.
 * - Sélecteur de format (16:9, 9:16, 1:1) : le cadre change de forme en douceur.
 * - Aperçu muet en boucle quand la vidéo est à l'écran ; « Activer le son » relance depuis le début.
 * - Si l'utilisateur réduit les animations : rien ne démarre seul.
 */
export function VitrineVideo({ formats, titre }: { formats: Format[]; titre: string }) {
  const [actif, setActif] = useState(0);
  const [son, setSon] = useState(false);
  const [enPause, setEnPause] = useState(false);
  const [calme, setCalme] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const f = formats[actif];

  useEffect(() => {
    setCalme(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Lecture muette seulement quand la vitrine est visible (économise la batterie et les données)
  useEffect(() => {
    const el = cadre.current;
    const v = video.current;
    if (!el || !v || calme) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !enPause) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [actif, calme, enPause]);

  const changer = (i: number) => {
    if (i === actif) return;
    setActif(i);
    setEnPause(false);
  };

  const basculerSon = () => {
    const v = video.current;
    if (!v) return;
    const nouveau = !son;
    v.muted = !nouveau;
    if (nouveau) v.currentTime = 0;
    v.play().catch(() => {});
    setSon(nouveau);
    setEnPause(false);
  };

  const basculerLecture = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setEnPause(false);
    } else {
      v.pause();
      setEnPause(true);
    }
  };

  const vertical = f.id === "9x16";
  const carre = f.id === "1x1";

  return (
    <div className="cadre overflow-hidden">
      {/* Barre d'outils façon application */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ligne px-4 py-3">
        <div role="tablist" aria-label="Format de la vidéo" className="flex rounded-lg border border-ligne-forte bg-fond p-1">
          {formats.map((x, i) => (
            <button
              key={x.id}
              role="tab"
              type="button"
              aria-selected={i === actif}
              onClick={() => changer(i)}
              className={`rounded-md px-3 py-1 text-xs font-medium tabular-nums transition-colors duration-150 ${
                i === actif ? "bg-surface text-encre shadow-[0_1px_0_rgb(255_255_255_/_0.06)_inset]" : "text-gris hover:text-encre"
              }`}
            >
              {x.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gris">{f.usage}</p>
      </div>

      {/* Scène : fond sombre, la vidéo garde son vrai format */}
      <div ref={cadre} className="grid place-items-center bg-fond p-4 md:h-[600px] md:p-8">
        <div
          className={`relative w-full overflow-hidden bg-surface ring-1 ring-ligne-forte md:h-full md:w-auto md:max-w-full ${
            vertical ? "max-w-[280px] rounded-[20px] md:max-w-full" : carre ? "max-w-[420px] rounded-lg md:max-w-full" : "rounded-lg"
          }`}
          style={{ aspectRatio: f.ratio }}
        >
          <video
            key={f.id}
            ref={video}
            src={f.src}
            poster={f.affiche}
            muted={!son}
            loop={!son}
            playsInline
            preload="metadata"
            autoPlay={!calme}
            onEnded={() => setSon(false)}
            aria-label={`${titre}, format ${f.label}`}
            className="vitrine-entree absolute inset-0 size-full object-cover"
          />

          {/* Commandes */}
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 pt-10">
            <button
              type="button"
              onClick={basculerLecture}
              aria-label={enPause || calme ? "Lire" : "Mettre en pause"}
              className="grid size-9 place-items-center rounded-lg border border-white/15 bg-black/50 text-white transition-colors hover:bg-black/70"
            >
              {enPause || calme ? (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><path d="M0 0 12 7 0 14Z" fill="currentColor" /></svg>
              ) : (
                <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden><path d="M1 0h3v14H1zM8 0h3v14H8z" fill="currentColor" /></svg>
              )}
            </button>
            <button
              type="button"
              onClick={basculerSon}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/15 bg-black/50 px-3 text-xs font-medium text-white transition-colors hover:bg-black/70"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor" />
                {son ? (
                  <path d="M11.5 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6 6 0 0 1 0 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                ) : (
                  <path d="m11 6 4 4m0-4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                )}
              </svg>
              {son ? "Couper le son" : "Activer le son"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
