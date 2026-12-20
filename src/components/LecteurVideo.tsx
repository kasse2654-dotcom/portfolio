"use client";

import { useRef, useState } from "react";

/* Vidéo avec un grand bouton de lecture ; les commandes apparaissent une fois lancée. */
export function LecteurVideo({ src, affiche, titre }: { src: string; affiche: string; titre: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [lancee, setLancee] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-[4px] bg-fond-2" data-curseur={lancee ? undefined : "Lire"}>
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
          <span className="grid size-20 place-items-center rounded-full bg-encre text-fond transition-transform duration-500 group-hover:scale-110 md:size-24">
            <svg width="22" height="26" viewBox="0 0 22 26" aria-hidden>
              <path d="M0 0 22 13 0 26Z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
