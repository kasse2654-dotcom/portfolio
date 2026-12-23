"use client";

import { useEffect, useRef, useState } from "react";

type Video = { titre: string; legende: string; statut: string; video: string; affiche: string };

/*
 * Carrousel de vidéos verticales (sites en vidéo).
 * - Défilement horizontal au doigt (scroll-snap), flèches sur ordinateur.
 * - Chaque vidéo joue en boucle, sans son, seulement quand elle est bien visible.
 * - Si l'utilisateur réduit les animations : rien ne démarre seul, l'image d'aperçu reste.
 */
export function CarrouselVideos({ videos }: { videos: readonly Video[] }) {
  const piste = useRef<HTMLUListElement>(null);
  const [debut, setDebut] = useState(true);
  const [fin, setFin] = useState(false);

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const maj = () => {
      setDebut(el.scrollLeft < 8);
      setFin(el.scrollLeft + el.clientWidth > el.scrollWidth - 8);
    };
    maj();
    el.addEventListener("scroll", maj, { passive: true });
    const io = new IntersectionObserver(
      (entrees) =>
        entrees.forEach((e) => {
          const v = e.target as HTMLVideoElement;
          if (calme) return;
          if (e.intersectionRatio > 0.6) v.play().catch(() => {});
          else v.pause();
        }),
      { threshold: [0, 0.6, 1] },
    );
    el.querySelectorAll("video").forEach((v) => io.observe(v));
    return () => {
      el.removeEventListener("scroll", maj);
      io.disconnect();
    };
  }, []);

  const defiler = (sens: number) => {
    const el = piste.current;
    if (!el) return;
    const carte = el.querySelector("li");
    el.scrollBy({ left: sens * ((carte?.clientWidth ?? 280) + 24), behavior: "smooth" });
  };

  const fleche =
    "grid size-11 place-items-center rounded-full border border-ligne-forte bg-fond-2 text-encre transition-colors hover:border-accent hover:text-accent-clair disabled:opacity-30 disabled:hover:border-ligne-forte disabled:hover:text-encre";

  return (
    <div>
      <ul
        ref={piste}
        className="-mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:-mx-8 md:px-8 [&::-webkit-scrollbar]:hidden"
        aria-label="Vidéos de sites"
      >
        {videos.map((v) => (
          <li key={v.video} className="w-[min(72vw,280px)] shrink-0 snap-start">
            <figure>
              <div className="overflow-hidden rounded-[28px] border-[6px] border-surface bg-black ring-1 ring-ligne-forte">
                <video
                  src={v.video}
                  poster={v.affiche}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label={`Vidéo du site ${v.titre}`}
                  className="aspect-[9/16] w-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-4">
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-accent-clair">{v.statut}</p>
                <p className="mt-1 text-lg font-semibold tracking-[-0.02em]">{v.titre}</p>
                <p className="mt-1 text-sm text-gris">{v.legende}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {videos.length > 1 ? (
        <div className="mt-4 flex gap-3">
          <button type="button" className={fleche} onClick={() => defiler(-1)} disabled={debut} aria-label="Vidéo précédente">←</button>
          <button type="button" className={fleche} onClick={() => defiler(1)} disabled={fin} aria-label="Vidéo suivante">→</button>
        </div>
      ) : null}
    </div>
  );
}
