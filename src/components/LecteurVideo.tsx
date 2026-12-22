"use client";

import { useRef, useState } from "react";

/* Vidéo avec un grand bouton de lecture ; les commandes apparaissent une fois lancée. */
export function LecteurVideo({ src, affiche, titre }: { src: string; affiche: string; titre: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [lancee, setLancee] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-lg bg-surface">
      <video
        ref={ref}
        src={src}
        poster={affiche}
        controls={lancee}
        playsInline
        preload="none"
        className="aspect-video w-full"
        aria-label={titre}
      />
      {!lancee && (
        <button
          type="button"
          onClick={() => {
            setLancee(true);
            ref.current?.play().catch(() => {});
          }}
          className="absolute inset-0 grid place-items-center bg-black/20 transition-colors hover:bg-black/30"
          aria-label={`Lire la vidéo : ${titre}`}
        >
          <span className="grid size-16 place-items-center rounded-full bg-encre text-fond shadow-[0_8px_24px_rgb(0_0_0_/_0.5)] transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105 md:size-20">
            <svg width="18" height="22" viewBox="0 0 22 26" aria-hidden>
              <path d="M0 0 22 13 0 26Z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
