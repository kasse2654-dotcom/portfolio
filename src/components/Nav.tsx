"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const liens = [
  { href: "/#marketing", label: "Marketing" },
  { href: "/#projets", label: "Projets" },
  { href: "/#site", label: "Votre site" },
  { href: "/#creations", label: "Visuels" },
  { href: "/#video", label: "Vidéo" },
  { href: "/#a-propos", label: "À propos" },
  { href: "/#services", label: "Services" },
];

export function Nav() {
  const [compact, setCompact] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const chemin = usePathname();

  // La barre se resserre quand on fait défiler la page
  useEffect(() => {
    const surDefilement = () => setCompact(window.scrollY > 24);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Ferme le menu mobile quand on change de page
  useEffect(() => setOuvert(false), [chemin]);

  // Bloque le défilement derrière le menu mobile ouvert
  useEffect(() => {
    document.body.style.overflow = ouvert ? "hidden" : "";
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [ouvert]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
        compact || ouvert ? "border-white/[0.08] bg-fond/95" : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 md:px-10">
        <Link href="/" className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
          <span className="grid size-6 place-items-center rounded-md bg-accent text-[11px] font-bold text-[#190b02]">MK</span>
          Moussa Kassé
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {liens.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-sm text-texte transition-colors duration-150 hover:text-encre">
              {l.label}
            </Link>
          ))}
          <Link
            href="/#contact"
            className="ml-3 rounded-lg bg-encre px-4 py-2 text-sm font-medium text-fond transition-colors duration-150 hover:bg-white/90"
          >
            Me contacter
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOuvert((v) => !v)}
          aria-expanded={ouvert}
          aria-controls="menu-mobile"
          aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
          className="relative grid size-11 place-items-center lg:hidden"
        >
          <span className={`absolute h-px w-6 bg-encre transition-transform duration-500 ${ouvert ? "rotate-45" : "-translate-y-1"}`} />
          <span className={`absolute h-px w-6 bg-encre transition-transform duration-500 ${ouvert ? "-rotate-45" : "translate-y-1"}`} />
        </button>
      </div>

      {/* Menu plein écran sur téléphone */}
      <div
        id="menu-mobile"
        className={`fixed inset-x-0 bottom-0 top-16 bg-fond px-5 transition-[opacity,visibility] duration-500 lg:hidden ${
          ouvert ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Navigation mobile" className="flex flex-col pt-8">
          {[...liens, { href: "/#contact", label: "Contact" }].map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOuvert(false)}
              className="border-b border-ligne py-4 text-2xl font-semibold tracking-[-0.02em] transition-[opacity,transform] duration-500"
              style={{
                transitionDelay: ouvert ? `${120 + i * 60}ms` : "0ms",
                opacity: ouvert ? 1 : 0,
                transform: ouvert ? "none" : "translateY(16px)",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
