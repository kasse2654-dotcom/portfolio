import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { Galerie } from "@/components/Galerie";
import { Reveal } from "@/components/Reveal";
import { VitrineVideo } from "@/components/VitrineVideo";
import { CarrouselVideos } from "@/components/CarrouselVideos";
import { Fleche } from "@/components/Fleche";
import { lireAPropos, lireCompetences, lireCreations, lireIdentite, lireMarketing, lireParcours, lireProjets, lireServices, lireVideosSites, filmPremium } from "@/content/site";

const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as CSSProperties;
const conteneur = "mx-auto max-w-[1280px] px-5 md:px-8";
const titreSection = "text-[clamp(32px,4.4vw,48px)] font-semibold leading-[1.08] tracking-[-0.032em] text-balance";
const puce = "inline-flex items-center gap-2 rounded-full border border-ligne-forte bg-surface/60 px-3 py-1 text-xs font-medium text-gris";
const boutonPrincipal = "inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-fonce";
const boutonSecondaire = "inline-flex items-center gap-2 rounded-lg border border-ligne-forte bg-surface/40 px-4 py-2.5 text-sm font-medium text-encre transition-colors duration-150 hover:border-gris-3 hover:bg-surface";

/* En-tête de section : titre à gauche, précision discrète à droite */
function EnTete({ titre, note }: { titre: ReactNode; note: string }) {
  return (
    <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4 md:mb-16">
      <h2 className={titreSection}>{titre}</h2>
      <p className="text-sm text-gris">{note}</p>
    </Reveal>
  );
}

export default async function Accueil() {
  const [identite, aPropos, competences, creations, marketing, { etapes: parcours, certification }, projets, services, videosSites] = await Promise.all([
    lireIdentite(),
    lireAPropos(),
    lireCompetences(),
    lireCreations(),
    lireMarketing(),
    lireParcours(),
    lireProjets(),
    lireServices(),
    lireVideosSites(),
  ]);
  const devis = `${identite.whatsapp.lien}?text=${encodeURIComponent("Bonjour Moussa, j'aimerais un devis pour ")}`;
  const outils = ["Next.js", "Supabase", "TypeScript", "Tailwind CSS", "Photoshop", "Illustrator", "Figma", "Marketing digital", "Montage vidéo"];
  const enLigne = projets.filter((p) => !p.statut.startsWith("Concept"));
  const concepts = projets.filter((p) => p.statut.startsWith("Concept"));

  return (
    <div id="haut">
      {/* ================= ACCUEIL ================= */}
      <section className="halo relative">
        <div className={`${conteneur} grid items-center gap-12 pb-20 pt-32 md:pt-40 lg:grid-cols-12 lg:gap-16 lg:pb-28`}>
          <div className="lg:col-span-7">
            <p className={`entree ${puce}`} style={delai(80)}>
              <span className="size-2 rounded-full bg-succes" />
              {identite.disponibilite} · Dakar
            </p>
            <h1 className="mt-6 text-[clamp(48px,7.2vw,88px)] font-semibold leading-[1.02] tracking-[-0.04em]">
              <span className="ligne"><span style={delai(140)}>Moussa Kassé</span></span>
            </h1>
            <p className="entree mt-6 max-w-[34ch] text-[clamp(18px,1.8vw,21px)] leading-snug tracking-[-0.012em] text-gris" style={delai(380)}>
              <span className="text-encre">{identite.titre}.</span> Étudiant en Internet et Management, spécialité e-Marketing et Communication digitale <span className="whitespace-nowrap">({identite.formation}).</span>
            </p>
            <div className="entree mt-10 flex flex-wrap gap-3" style={delai(500)}>
              <Link href="/#projets" className={boutonPrincipal}>
                Voir les projets <Fleche sens="droite" />
              </Link>
              <a href={identite.cv} download className={boutonSecondaire}>
                Télécharger le CV
              </a>
            </div>
          </div>

          <figure className="entree lg:col-span-5" style={delai(240)}>
            <div className="cadre mx-auto max-w-[360px] overflow-hidden p-2 sm:max-w-[420px] lg:max-w-none">
              <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
                <Image src={identite.photo} alt="Portrait de Moussa Kassé" fill priority sizes="(min-width: 1024px) 480px, 420px" className="portrait object-cover" />
              </div>
              <figcaption className="flex items-center justify-between px-2 pb-1 pt-3 text-xs text-gris">
                <span className="text-texte">{identite.nom}</span>
                <span>Dakar, Sénégal</span>
              </figcaption>
            </div>
          </figure>
        </div>

        {/* Outils : bandeau discret qui défile, fondu sur les bords */}
        <div className="overflow-hidden border-y border-ligne py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]" aria-hidden>
          <div className="bandeau flex w-max gap-12 whitespace-nowrap text-[15px] font-medium tracking-[-0.01em] text-gris-3">
            {[...outils, ...outils].map((mot, i) => (
              <span key={i}>{mot}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= PROJETS ================= */}
      <section id="projets" className={`${conteneur} py-24 md:py-32`}>
        <EnTete titre="Projets" note="Sites en ligne et concepts" />

        <div className="grid gap-8">
          {enLigne.map((p) => (
            <Reveal as="article" key={p.slug} className="cadre group overflow-hidden">
              <Link href={`/projets/${p.slug}`} className="block overflow-hidden border-b border-ligne" aria-label={`Voir le projet ${p.titre}`}>
                <ViewTransition name={`projet-${p.slug}`}>
                  <Image
                    src={p.image.src}
                    alt={`Page d'accueil du site ${p.titre}`}
                    width={p.image.largeur}
                    height={p.image.hauteur}
                    sizes="(min-width: 1280px) 1216px, 100vw"
                    className="h-auto w-full transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.015]"
                  />
                </ViewTransition>
              </Link>
              <div className="flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
                <div>
                  <Link href={`/projets/${p.slug}`} className="text-xl font-semibold tracking-[-0.02em] transition-colors hover:text-accent-clair md:text-2xl">
                    {p.titre}
                  </Link>
                  <p className="mt-1 max-w-[60ch] text-sm text-gris">{p.resume}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={puce}>
                    <span className={`size-1.5 rounded-full ${p.enCours ? "bg-amber-400" : "bg-succes"}`} />
                    {p.enCours ? "En développement" : p.statut.split(" · ")[0]}
                  </span>
                  {p.techno.slice(0, 2).map((t) => (
                    <span key={t} className={puce}>{t}</span>
                  ))}
                  {p.lien && (
                    <a href={p.lien} target="_blank" rel="noopener noreferrer" className={`${boutonSecondaire} ml-1 py-1.5`}>
                      Site <Fleche />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Concepts : boutiques conçues et développées de A à Z */}
        <div className="mt-8 grid gap-8 md:grid-cols-2">
          {concepts.map((p, i) => (
            <Reveal as="article" key={p.slug} delai={i * 80} className="cadre group overflow-hidden">
              <Link href={`/projets/${p.slug}`} className="block overflow-hidden border-b border-ligne" aria-label={`Voir le projet ${p.titre}`}>
                <ViewTransition name={`projet-${p.slug}`}>
                  <Image
                    src={p.image.src}
                    alt={`Page d'accueil du site ${p.titre}`}
                    width={p.image.largeur}
                    height={p.image.hauteur}
                    sizes="(min-width: 768px) 600px, 100vw"
                    className="h-auto w-full transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.02]"
                  />
                </ViewTransition>
              </Link>
              <div className="flex items-center justify-between gap-4 p-5">
                <Link href={`/projets/${p.slug}`} className="text-lg font-semibold tracking-[-0.02em] transition-colors hover:text-accent-clair">
                  {p.titre}
                </Link>
                <div className="flex items-center gap-2">
                  <span className={puce}>{p.statut}</span>
                  {p.lien && (
                    <a href={p.lien} target="_blank" rel="noopener noreferrer" className={`${boutonSecondaire} py-1.5`}>
                      Site <Fleche />
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= CRÉATIONS ================= */}
      <section id="creations" className="border-t border-ligne py-24 md:py-32">
        <div className={conteneur}>
          <EnTete titre="Créations" note="Affiches, logos, flyers" />
          <Galerie creations={creations} />
        </div>
      </section>

      {/* ================= VIDÉO / MOTION DESIGN ================= */}
      <section id="video" className="border-t border-ligne py-24 md:py-32">
        <div className={conteneur}>
          <EnTete titre="Motion design" note="Film de lancement · Rabs Création" />
          <Reveal>
            <VitrineVideo formats={filmPremium.formats} titre={filmPremium.titre} />
          </Reveal>
          <Reveal delai={80} className="mt-6 grid gap-6 md:grid-cols-12 md:items-start">
            <p className="max-w-[56ch] text-[17px] leading-relaxed text-gris md:col-span-7">
              <span className="text-encre">{filmPremium.titre}.</span> {filmPremium.description}
            </p>
            <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-ligne-forte bg-ligne text-sm md:col-span-5">
              <div className="bg-fond-2 p-4"><dt className="text-xs text-gris">Durée</dt><dd className="mt-1 font-medium tabular-nums">30 s</dd></div>
              <div className="bg-fond-2 p-4"><dt className="text-xs text-gris">Formats</dt><dd className="mt-1 font-medium tabular-nums">16:9 · 9:16 · 1:1</dd></div>
              <div className="bg-fond-2 p-4"><dt className="text-xs text-gris">Client</dt><dd className="mt-1 font-medium"><Link href="/projets/rabs-creation" className="transition-colors hover:text-accent-clair">Rabs Création</Link></dd></div>
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ================= SITES EN VIDÉO ================= */}
      {videosSites.elements.length > 0 ? (
        <section id="videos-sites" className="border-t border-ligne py-24 md:py-32">
          <div className={conteneur}>
            <EnTete titre="Sites en vidéo" note="Faites défiler →" />
            <Reveal>
              <CarrouselVideos videos={videosSites.elements} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ================= MARKETING DIGITAL ================= */}
      <section id="marketing" className="border-t border-ligne py-24 md:py-32">
        <div className={conteneur}>
          <EnTete titre="Marketing digital" note="Contenus, réseaux, vidéo" />
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Vidéo verticale réalisée pour les réseaux sociaux */}
            <Reveal className="lg:col-span-5">
              <figure className="mx-auto w-full max-w-[320px]">
                <div className="overflow-hidden rounded-[28px] border-[6px] border-surface bg-black shadow-[0_32px_64px_-24px_rgb(47_91_234_/_0.35)] ring-1 ring-ligne-forte">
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

            <ul className="cadre divide-y divide-ligne overflow-hidden lg:col-span-7">
              {marketing.map((m, i) => (
                <Reveal as="li" key={m.titre} delai={i * 60} className="grid gap-3 p-5 sm:grid-cols-[1fr_auto] sm:gap-8 md:p-6">
                  <div>
                    <p className="text-lg font-semibold tracking-[-0.02em]">{m.titre}</p>
                    <p className="mt-1 max-w-[52ch] text-sm text-gris">{m.texte}</p>
                  </div>
                  <p className="self-start text-sm font-medium text-accent-clair sm:text-right">{m.preuve}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= À PROPOS ================= */}
      <section id="a-propos" className="border-t border-ligne py-24 md:py-32">
        <div className={conteneur}>
          <Reveal>
            <h2 className="max-w-[22ch] text-[clamp(28px,4vw,44px)] font-semibold leading-[1.15] tracking-[-0.03em] text-balance">
              <span className="text-gris">À propos.</span> {aPropos.phrase}
            </h2>
          </Reveal>

          <div className="mt-16 grid gap-6 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="max-w-[60ch] text-[17px] leading-relaxed text-gris">{aPropos.texte}</p>
            </Reveal>
            <Reveal delai={80} className="cadre p-5 md:col-span-4 md:p-6">
              <h3 className="text-sm font-medium text-gris">Formation</h3>
              <ul className="mt-4 space-y-4">
                {parcours.map((p) => (
                  <li key={p.titre} className="leading-snug">
                    {p.titre}
                    <span className="mt-1 block text-sm text-gris">{p.periode}</span>
                  </li>
                ))}
                <li className="leading-snug">
                  {certification.titre}
                  <span className="mt-1 block text-sm text-gris">{certification.organisme}</span>
                </li>
              </ul>
            </Reveal>
            <Reveal delai={140} className="cadre p-5 md:col-span-3 md:p-6">
              <h3 className="text-sm font-medium text-gris">Langues</h3>
              <ul className="mt-4 divide-y divide-ligne">
                {aPropos.langues.map((l) => (
                  <li key={l.langue} className="flex justify-between py-3 first:pt-0">
                    {l.langue} <span className="text-gris">{l.niveau}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Compétences : grille à filets fins, sans phrases */}
          <div id="competences" className="mt-6 grid gap-px overflow-hidden rounded-xl border border-ligne-forte bg-ligne sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {competences.map((c, i) => (
              <Reveal key={c.domaine} delai={i * 50} className="bg-fond-2 p-5">
                <p className="font-semibold tracking-[-0.015em]">{c.domaine}</p>
                <ul className="mt-3 space-y-1 text-sm text-gris">
                  {c.outils.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section id="services" className="border-t border-ligne py-24 md:py-32">
        <div className={conteneur}>
          <EnTete titre="Services" note="Sur devis" />
          <Reveal>
            <p className="-mt-6 mb-10 max-w-[60ch] text-[17px] text-gris md:-mt-10">{services.intro}</p>
          </Reveal>
          <ul className="grid gap-px overflow-hidden rounded-xl border border-ligne-forte bg-ligne sm:grid-cols-2 lg:grid-cols-3">
            {services.elements.map((s, i) => {
              const externe = s.lien.startsWith("http");
              return (
                <Reveal as="li" key={s.titre} delai={i * 50} className="flex flex-col bg-fond-2 p-5 md:p-6">
                  <p className="text-lg font-semibold tracking-[-0.02em]">{s.titre}</p>
                  <p className="mt-2 flex-1 text-sm text-gris">{s.texte}</p>
                  {s.lien && s.exemple ? (
                    <a
                      href={s.lien}
                      {...(externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-medium text-accent-clair hover:text-encre"
                    >
                      {s.exemple} <Fleche />
                    </a>
                  ) : null}
                </Reveal>
              );
            })}
            <Reveal as="li" delai={services.elements.length * 50} className="flex flex-col justify-between gap-5 bg-surface p-5 md:p-6">
              <p className="text-lg font-semibold tracking-[-0.02em]">Un projet en tête ?</p>
              <a href={devis} target="_blank" rel="noopener noreferrer" className={`${boutonPrincipal} self-start`}>
                Demander un devis sur WhatsApp <Fleche />
              </a>
              {identite.comeup ? (
                <a href={identite.comeup} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-accent-clair hover:text-encre">
                  Ou commander sur ComeUp <Fleche />
                </a>
              ) : null}
            </Reveal>
          </ul>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="contact" className={`${conteneur} pb-24 md:pb-32`}>
        <Reveal className="cadre halo relative overflow-hidden px-6 py-16 text-center md:px-12 md:py-24">
          <h2 className="mx-auto text-[clamp(40px,6.4vw,72px)] font-semibold leading-[1.02] tracking-[-0.04em]">
            Travaillons ensemble.
          </h2>
          <p className="mx-auto mt-4 max-w-[40ch] text-[17px] text-gris">Stage, mission ou projet : écrivez-moi.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${identite.email}`} className={boutonPrincipal}>
              {identite.email} <Fleche />
            </a>
            <a href={identite.whatsapp.lien} target="_blank" rel="noopener noreferrer" className={boutonSecondaire}>
              WhatsApp · {identite.whatsapp.affichage}
            </a>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gris">
            <a href={identite.linkedin} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">LinkedIn</a>
            <a href={identite.github} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">GitHub</a>
            {identite.comeup ? <a href={identite.comeup} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">ComeUp</a> : null}
            <a href={identite.cv} download className="lien-trait hover:text-encre">CV (PDF)</a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
