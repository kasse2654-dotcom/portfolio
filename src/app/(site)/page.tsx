import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import { Galerie } from "@/components/Galerie";
import { Reveal } from "@/components/Reveal";
import { LecteurVideo } from "@/components/LecteurVideo";
import { lireAPropos, lireCompetences, lireCreations, lireIdentite, lireMarketing, lireParcours, lireProjets, videos } from "@/content/site";

const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as CSSProperties;
const conteneur = "mx-auto max-w-[1320px] px-5 md:px-10";
const etiquette = "text-xs uppercase tracking-[0.18em] text-gris";

export default async function Accueil() {
  const [identite, aPropos, competences, creations, marketing, { etapes: parcours, certification }, projets] = await Promise.all([
    lireIdentite(),
    lireAPropos(),
    lireCompetences(),
    lireCreations(),
    lireMarketing(),
    lireParcours(),
    lireProjets(),
  ]);
  const bandeau = ["Next.js", "Supabase", "TypeScript", "Tailwind CSS", "Photoshop", "Illustrator", "Figma", "Marketing digital", "Montage vidéo"];

  return (
    <div id="haut">
      {/* ================= ACCUEIL ================= */}
      <section className={`${conteneur} grid min-h-[100svh] items-end gap-10 pb-14 pt-28 lg:grid-cols-12 lg:pb-20`}>
        <div className="order-2 lg:order-1 lg:col-span-7">
          <p className="entree mb-6 flex items-center gap-3 text-sm text-gris" style={delai(100)}>
            <span className="size-2 rounded-full bg-emerald-400" />
            {identite.disponibilite} · Dakar
          </p>
          <h1 className="font-titre text-[clamp(64px,11.5vw,176px)] font-semibold leading-[0.86] tracking-[-0.045em]">
            <span className="ligne"><span style={delai(150)}>Moussa</span></span>
            <span className="ligne"><span style={delai(260)}>Kassé</span></span>
          </h1>
          <p className="entree mt-8 font-titre text-[clamp(20px,2.2vw,28px)] tracking-tight" style={delai(520)}>
            Développeur web <span className="text-gris">&amp;</span> designer graphique
          </p>
          <div className="entree mt-10 flex flex-wrap gap-3" style={delai(650)}>
            <Link href="/#projets" className="rounded-full bg-accent px-7 py-4 font-medium text-white transition-colors hover:bg-accent-fonce">
              Voir les projets
            </Link>
            <a href={identite.cv} download className="rounded-full border border-ligne px-7 py-4 font-medium transition-colors hover:border-encre">
              Télécharger le CV
            </a>
          </div>
        </div>

        <figure className="entree order-1 lg:order-2 lg:col-span-5" style={delai(250)}>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[4px] sm:max-w-[420px] lg:max-w-none">
            <Image
              src={identite.photo}
              alt="Portrait de Moussa Kassé"
              fill
              priority
              sizes="(min-width: 1024px) 520px, 420px"
              className="portrait object-cover"
            />
          </div>
        </figure>
      </section>

      {/* Bandeau qui défile */}
      <div className="overflow-hidden border-y border-ligne py-6" aria-hidden>
        <div className="bandeau flex w-max gap-12 whitespace-nowrap font-titre text-[clamp(28px,4vw,56px)] font-medium tracking-tight">
          {[...bandeau, ...bandeau].map((mot, i) => (
            <span key={i} className={i % 2 ? "text-gris/40" : ""}>
              {mot} <span className="ml-12 text-accent">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* ================= PROJETS ================= */}
      <section id="projets" className={`${conteneur} py-28 md:py-40`}>
        <Reveal className="mb-14 flex items-end justify-between">
          <h2 className="font-titre text-[clamp(44px,7vw,96px)] font-semibold leading-none tracking-[-0.04em]">Projets</h2>
          <span className={etiquette}>Sites en ligne · Concepts</span>
        </Reveal>

        <div className="grid gap-20 md:gap-28">
          {projets.filter((p) => !p.statut.startsWith("Concept")).map((p) => (
            <article key={p.slug}>
              <Reveal variante="devoile">
                <Link
                  href={`/projets/${p.slug}`}
                  data-curseur="Voir"
                  className="group block overflow-hidden rounded-[4px] bg-fond-2"
                  aria-label={`Voir le projet ${p.titre}`}
                >
                  <ViewTransition name={`projet-${p.slug}`}>
                    <Image
                      src={p.image.src}
                      alt={`Page d'accueil du site ${p.titre}`}
                      width={p.image.largeur}
                      height={p.image.hauteur}
                      sizes="(min-width: 1320px) 1240px, 100vw"
                      className="h-auto w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                    />
                  </ViewTransition>
                </Link>
              </Reveal>
              <Reveal delai={100} className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ligne pb-6">
                <Link href={`/projets/${p.slug}`} className="font-titre text-[clamp(32px,4.5vw,60px)] font-semibold leading-none tracking-[-0.035em] transition-colors hover:text-accent-clair">
                  {p.titre}
                </Link>
                <div className="flex items-center gap-6 text-sm">
                  <span className={p.enCours ? "text-amber-300" : "text-accent-clair"}>{p.enCours ? "En développement" : p.statut.split(" · ")[0]}</span>
                  <span className="text-gris">{p.techno.slice(0, 2).join(" · ")}</span>
                  {p.lien && (
                    <a href={p.lien} target="_blank" rel="noopener noreferrer" className="lien-trait">
                      Site ↗
                    </a>
                  )}
                </div>
              </Reveal>
            </article>
          ))}
        </div>
        {/* Concepts : boutiques conçues et développées de A à Z */}
        <div className="mt-24 grid gap-10 md:grid-cols-2">
          {projets.filter((p) => p.statut.startsWith("Concept")).map((p, i) => (
            <Reveal key={p.slug} delai={i * 100}>
              <Link href={`/projets/${p.slug}`} data-curseur="Voir" className="group block overflow-hidden rounded-[4px] bg-fond-2" aria-label={`Voir le projet ${p.titre}`}>
                <ViewTransition name={`projet-${p.slug}`}>
                  <Image
                    src={p.image.src}
                    alt={`Page d'accueil du site ${p.titre}`}
                    width={p.image.largeur}
                    height={p.image.hauteur}
                    sizes="(min-width: 768px) 620px, 100vw"
                    className="h-auto w-full transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]"
                  />
                </ViewTransition>
              </Link>
              <div className="mt-5 flex items-end justify-between gap-4 border-b border-ligne pb-5">
                <Link href={`/projets/${p.slug}`} className="font-titre text-[clamp(26px,3vw,40px)] font-semibold leading-none tracking-[-0.03em] transition-colors hover:text-accent-clair">
                  {p.titre}
                </Link>
                <span className="text-sm text-gris">{p.statut}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= CRÉATIONS ================= */}
      <section id="creations" className="bg-fond-2 py-28 md:py-40">
        <div className={conteneur}>
          <Reveal className="mb-14 flex items-end justify-between">
            <h2 className="font-titre text-[clamp(44px,7vw,96px)] font-semibold leading-none tracking-[-0.04em]">Créations</h2>
            <span className={etiquette}>Affiches · Logos · Flyers</span>
          </Reveal>
          <Galerie creations={creations} />
        </div>
      </section>

      {/* ================= VIDÉO ================= */}
      <section id="video" className={`${conteneur} py-28 md:py-40`}>
        <Reveal className="mb-14 flex items-end justify-between">
          <h2 className="font-titre text-[clamp(44px,7vw,96px)] font-semibold leading-none tracking-[-0.04em]">Vidéo</h2>
          <span className={etiquette}>Montage</span>
        </Reveal>
        {videos.map((v) => (
          <Reveal key={v.src} variante="devoile">
            <LecteurVideo src={v.src} affiche={v.affiche} titre={v.titre} />
            <p className="mt-4 flex justify-between text-sm text-gris">
              <span className="text-encre">{v.titre}</span>
              <span>{v.type}</span>
            </p>
          </Reveal>
        ))}
      </section>

      {/* ================= MARKETING DIGITAL ================= */}
      <section id="marketing" className="border-t border-ligne bg-fond-2">
        <div className={`${conteneur} py-28 md:py-40`}>
          <Reveal className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-titre text-[clamp(44px,7vw,96px)] font-semibold leading-none tracking-[-0.04em]">
              Marketing
              <br />
              digital
            </h2>
            <span className={etiquette}>Contenus · Réseaux · Vidéo</span>
          </Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Vidéo verticale réalisée pour les réseaux sociaux */}
            <Reveal variante="devoile" className="lg:col-span-5">
              <figure className="mx-auto w-full max-w-[340px]">
                <div className="overflow-hidden rounded-[28px] border-[6px] border-[#1c1c21] bg-black shadow-[0_40px_120px_-40px_rgba(47,91,234,.45)]">
                  <video
                    src="/videos/rabs-reseaux-9x16.mp4"
                    poster="/videos/rabs-reseaux-9x16.webp"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    aria-label="Vidéo verticale de lancement Rabs Création pour les réseaux sociaux"
                    className="aspect-[9/16] w-full object-cover"
                  />
                </div>
                <figcaption className="mt-4 text-center text-sm text-gris">Lancement Rabs Création · format 9:16</figcaption>
              </figure>
            </Reveal>

            <ul className="lg:col-span-7">
              {marketing.map((m, i) => (
                <Reveal as="li" key={m.titre} delai={i * 80} className="grid gap-2 border-t border-ligne py-7 last:border-b sm:grid-cols-[1fr_auto] sm:gap-8">
                  <div>
                    <p className="font-titre text-[clamp(24px,2.6vw,34px)] font-medium leading-tight tracking-[-0.03em]">{m.titre}</p>
                    <p className="mt-2 max-w-[44ch] text-gris">{m.texte}</p>
                  </div>
                  <p className="text-sm text-accent-clair sm:pt-2 sm:text-right">{m.preuve}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= À PROPOS ================= */}
      <section id="a-propos" className="border-t border-ligne">
        <div className={`${conteneur} py-28 md:py-40`}>
          <p className={`${etiquette} mb-10`}>À propos</p>
          <Reveal>
            <p className="max-w-[18ch] font-titre text-[clamp(34px,5.2vw,72px)] font-medium leading-[1.02] tracking-[-0.035em]">
              {aPropos.phrase}
            </p>
          </Reveal>

          <div className="mt-20 grid gap-14 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="text-lg leading-relaxed text-gris">{aPropos.texte}</p>
            </Reveal>
            <Reveal delai={100} className="grid gap-10 sm:grid-cols-2 md:col-span-6 md:col-start-7">
              <div>
                <p className={`${etiquette} mb-4`}>Formation</p>
                {parcours.map((p) => (
                  <p key={p.titre} className="mb-3 leading-snug">
                    {p.titre}
                    <span className="block text-sm text-gris">{p.periode}</span>
                  </p>
                ))}
                <p className="leading-snug">
                  {certification.titre}
                  <span className="block text-sm text-gris">{certification.organisme}</span>
                </p>
              </div>
              <div>
                <p className={`${etiquette} mb-4`}>Langues</p>
                {aPropos.langues.map((l) => (
                  <p key={l.langue} className="mb-3 flex justify-between border-b border-ligne pb-3">
                    {l.langue} <span className="text-gris">{l.niveau}</span>
                  </p>
                ))}
              </div>
            </Reveal>
          </div>

          {/* Compétences, sans phrases : juste les outils */}
          <div id="competences" className="mt-28 grid gap-px overflow-hidden rounded-[4px] bg-ligne sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {competences.map((c, i) => (
              <Reveal key={c.domaine} delai={i * 60} className="bg-fond p-6">
                <p className="font-titre text-lg font-medium tracking-tight">{c.domaine}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-gris">
                  {c.outils.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="contact" className="bg-accent text-white">
        <div className={`${conteneur} py-28 md:py-40`}>
          <Reveal>
            <h2 className="font-titre text-[clamp(56px,10vw,150px)] font-semibold leading-[0.88] tracking-[-0.045em]">
              Travaillons
              <br />
              ensemble.
            </h2>
          </Reveal>
          <Reveal delai={120} className="mt-14">
            <a href={`mailto:${identite.email}`} className="group inline-flex items-center gap-4 font-titre text-[clamp(22px,3.4vw,44px)] tracking-tight">
              <span className="lien-trait">{identite.email}</span>
              <span className="transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
            </a>
          </Reveal>
          <Reveal delai={200} className="mt-16 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/25 pt-8 text-lg">
            <a href={identite.whatsapp.lien} target="_blank" rel="noopener noreferrer" className="lien-trait">WhatsApp · {identite.whatsapp.affichage}</a>
            <a href={identite.linkedin} target="_blank" rel="noopener noreferrer" className="lien-trait">LinkedIn</a>
            <a href={identite.github} target="_blank" rel="noopener noreferrer" className="lien-trait">GitHub</a>
            <a href={identite.cv} download className="lien-trait">CV (PDF)</a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
