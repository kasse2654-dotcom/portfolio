import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties, type ReactNode } from "react";
import { Horizon } from "@/components/Horizon";
import { Galerie } from "@/components/Galerie";
import { Reveal } from "@/components/Reveal";
import { VitrineVideo } from "@/components/VitrineVideo";
import { CarrouselVideos } from "@/components/CarrouselVideos";
import { Fleche } from "@/components/Fleche";
import { lireAPropos, lireCompetences, lireCreations, lireIdentite, lireMarketing, lireParcours, lireProjets, lireServices, lireVideosSites, filmPremium } from "@/content/site";

const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as CSSProperties;
const conteneur = "mx-auto max-w-[1360px] px-5 md:px-10";
const titreSection = "titre text-[clamp(38px,6.2vw,92px)] leading-[0.98] text-balance";
const boutonPrincipal = "bouton bouton-plein";
const boutonSecondaire = "bouton bouton-trait";

/* En-tête de section : un grand titre, une précision dessous */
function EnTete({ titre, note }: { titre: ReactNode; note: string }) {
  return (
    <Reveal className="mb-14 md:mb-20">
      <h2 className={titreSection}>{titre}</h2>
      <p className="mt-5 max-w-[46ch] text-lg text-gris">{note}</p>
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
  const ecrans = projets.map((p) => ({ src: p.image.src, ratio: p.image.largeur / p.image.hauteur }));

  return (
    <div id="haut">
      {/* ================= ACCUEIL ET PROJETS (scène 3D au défilement) ================= */}
      <Horizon ecrans={ecrans}>
        <section data-etape className="h-svh">
          <div className={`${conteneur} accueil-texte flex h-full flex-col justify-end pb-8 md:pb-12`}>
            <div className="grid items-end gap-6 lg:grid-cols-[1fr_minmax(0,390px)] lg:gap-16">
              <h1 className="titre text-[clamp(46px,8.3vw,136px)] leading-[0.9]">
                <span className="ligne"><span style={delai(100)}>Moussa</span></span>
                <span className="ligne"><span style={delai(200)}>Kassé</span></span>
              </h1>
              <div className="entree lg:pb-3" style={delai(420)}>
                <p className="text-[17px] leading-snug text-texte md:text-lg">
                  <span className="font-semibold text-encre">{identite.titre}</span> à Dakar. Étudiant en e-Marketing et Communication digitale à l'UCAD. {identite.disponibilite}.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/#projets" className={boutonPrincipal}>
                    Voir les projets <Fleche sens="droite" />
                  </Link>
                  <a href={identite.cv} download className={boutonSecondaire}>
                    Télécharger le CV
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Temps de traversée entre les deux lettres */}
        <div className="h-[45svh]" aria-hidden />

        <div className="relative">
          <span id="projets" className="absolute top-[24svh]" aria-hidden />
          <h2 className="sr-only">Projets</h2>
          {projets.map((p, i) => (
            <article data-etape key={p.slug} className="h-[150svh]">
              <div className={`${conteneur} sticky top-0 flex h-svh flex-col justify-between gap-6 pb-8 pt-[16svh] lg:grid lg:pt-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-16`}>
                <Link
                  href={`/projets/${p.slug}`}
                  aria-label={`Voir le projet ${p.titre}`}
                  className={`horizon-image relative block lg:col-span-7 ${i % 2 === 0 ? "lg:order-2" : ""}`}
                >
                  <ViewTransition name={`projet-${p.slug}`}>
                    <Image
                      src={p.image.src}
                      alt={`Page d'accueil du site ${p.titre}`}
                      width={p.image.largeur}
                      height={p.image.hauteur}
                      sizes="(min-width: 1024px) 56vw, 100vw"
                      className="h-auto w-full rounded-lg"
                    />
                  </ViewTransition>
                </Link>
                <div className={`lg:col-span-5 ${i % 2 === 0 ? "" : "lg:col-start-8 lg:pl-8"}`}>
                  <p className="text-sm text-accent-clair md:text-base">{p.statut}</p>
                  <h3 className="titre mt-2 text-[clamp(34px,4.6vw,76px)] leading-[0.95]">{p.titre}</h3>
                  <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-texte md:text-[17px]">{p.resume}</p>
                  <p className="techno mt-3 text-sm text-gris">{p.techno.join(", ")}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={`/projets/${p.slug}`} className={boutonPrincipal}>
                      Découvrir le projet
                    </Link>
                    {p.lien && (
                      <a href={p.lien} target="_blank" rel="noopener noreferrer" className={boutonSecondaire}>
                        Ouvrir le site <Fleche />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="horizon-sortie h-[40svh]" aria-hidden />
      </Horizon>

      {/* ================= CRÉATIONS ================= */}
      <section id="creations" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Créations" note="Affiches, logos et flyers pour des commerces et des événements." />
          <Galerie creations={creations} />
        </div>
      </section>

      {/* ================= VIDÉO / MOTION DESIGN ================= */}
      <section id="video" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Motion design" note="Le film de lancement de Rabs Création, décliné pour chaque écran." />
          <Reveal className="leve">
            <VitrineVideo formats={filmPremium.formats} titre={filmPremium.titre} />
          </Reveal>
          <Reveal delai={80} className="mt-6 grid gap-6 md:grid-cols-12 md:items-start">
            <p className="max-w-[56ch] text-[17px] leading-relaxed text-gris md:col-span-7">
              <span className="text-encre">{filmPremium.titre}.</span> {filmPremium.description}
            </p>
            <dl className="flex flex-wrap gap-x-12 gap-y-4 md:col-span-5 md:justify-end">
              <div><dt className="text-sm text-gris">Durée</dt><dd className="mt-1 text-lg font-medium">30 s</dd></div>
              <div><dt className="text-sm text-gris">Formats</dt><dd className="mt-1 text-lg font-medium">16:9, 9:16 et 1:1</dd></div>
              <div><dt className="text-sm text-gris">Client</dt><dd className="mt-1 text-lg font-medium"><Link href="/projets/rabs-creation" className="lien-trait">Rabs Création</Link></dd></div>
            </dl>
          </Reveal>
        </div>
      </section>

      {/* ================= SITES EN VIDÉO ================= */}
      {videosSites.elements.length > 0 ? (
        <section id="videos-sites" className="py-24 md:py-40">
          <div className={conteneur}>
            <EnTete titre="Sites en vidéo" note="Le parcours de chaque site, filmé sur téléphone." />
            <Reveal>
              <CarrouselVideos videos={videosSites.elements} />
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* ================= MARKETING DIGITAL ================= */}
      <section id="marketing" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Marketing digital" note="Des contenus pensés pour les réseaux, du visuel à la vidéo." />
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Vidéo verticale réalisée pour les réseaux sociaux */}
            <Reveal className="lg:col-span-5">
              <figure className="telephone mx-auto w-full max-w-[320px]">
                <div className="overflow-hidden rounded-[28px] border-[6px] border-surface bg-black shadow-[0_60px_90px_-40px_rgb(0_0_0_/_0.9)] ring-1 ring-ligne-forte">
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

            <ul className="divide-y divide-ligne-forte border-y border-ligne-forte lg:col-span-7">
              {marketing.map((m, i) => (
                <Reveal as="li" key={m.titre} delai={i * 60} className="grid gap-3 py-7 sm:grid-cols-[1fr_auto] sm:gap-8">
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.02em]">{m.titre}</h3>
                    <p className="mt-2 max-w-[52ch] text-gris">{m.texte}</p>
                  </div>
                  <p className="self-start text-sm font-medium text-accent-clair sm:pt-2 sm:text-right">{m.preuve}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ================= À PROPOS ================= */}
      <section id="a-propos" className="py-24 md:py-40">
        <div className={`${conteneur} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
          <Reveal as="figure" variante="devoile" className="lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-lg lg:sticky lg:top-24">
              <Image src={identite.photo} alt="Portrait de Moussa Kassé" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </Reveal>

          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="titre text-[clamp(30px,4.1vw,62px)] leading-[1.04] text-balance">{aPropos.phrase}</h2>
              <p className="mt-8 max-w-[60ch] text-lg leading-relaxed text-gris">{aPropos.texte}</p>
            </Reveal>

            <Reveal className="mt-16">
              <h3 className="text-xl font-semibold">Formation</h3>
              <ul className="mt-4 divide-y divide-ligne-forte border-y border-ligne-forte">
                {parcours.map((p) => (
                  <li key={p.titre} className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-8">
                    <span className="text-[17px] leading-snug">{p.titre}</span>
                    <span className="text-gris">{p.periode}</span>
                  </li>
                ))}
                <li className="grid gap-1 py-5 sm:grid-cols-[1fr_auto] sm:gap-8">
                  <span className="text-[17px] leading-snug">{certification.titre}</span>
                  <span className="text-gris">{certification.organisme}</span>
                </li>
              </ul>
            </Reveal>

            <div id="competences" className="mt-16">
              <h3 className="text-xl font-semibold">Compétences</h3>
              <dl className="mt-4 divide-y divide-ligne-forte border-y border-ligne-forte">
                {competences.map((c) => (
                  <div key={c.domaine} className="grid gap-1 py-5 sm:grid-cols-[200px_1fr] sm:gap-8">
                    <dt className="text-[17px]">{c.domaine}</dt>
                    <dd className="text-gris">{c.outils.join(", ")}</dd>
                  </div>
                ))}
                <div className="grid gap-1 py-5 sm:grid-cols-[200px_1fr] sm:gap-8">
                  <dt className="text-[17px]">Langues</dt>
                  <dd className="text-gris">{aPropos.langues.map((l) => `${l.langue} (${l.niveau.toLowerCase()})`).join(", ")}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SERVICES ================= */}
      <section id="services" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Services" note={services.intro} />
          <ul className="border-t border-ligne-forte">
            {services.elements.map((s) => {
              const externe = s.lien.startsWith("http");
              return (
                <Reveal as="li" key={s.titre} className="service grid gap-3 border-b border-ligne-forte py-8 md:grid-cols-12 md:items-baseline md:gap-8 md:py-10">
                  <h3 className="titre text-[clamp(26px,3vw,44px)] leading-[1.05] md:col-span-5">{s.titre}</h3>
                  <p className="max-w-[52ch] text-gris md:col-span-4">{s.texte}</p>
                  {s.lien && s.exemple ? (
                    <a
                      href={s.lien}
                      {...(externe ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="inline-flex min-h-11 items-center gap-1.5 self-start font-medium text-accent-clair transition-colors hover:text-encre md:col-span-3 md:justify-self-end"
                    >
                      {s.exemple} <Fleche />
                    </a>
                  ) : null}
                </Reveal>
              );
            })}
          </ul>
          <Reveal className="mt-10 flex flex-wrap items-center gap-3">
            <a href={devis} target="_blank" rel="noopener noreferrer" className={boutonPrincipal}>
              Demander un devis sur WhatsApp <Fleche />
            </a>
            {identite.comeup ? (
              <a href={identite.comeup} target="_blank" rel="noopener noreferrer" className={boutonSecondaire}>
                Commander sur ComeUp <Fleche />
              </a>
            ) : null}
          </Reveal>
        </div>
      </section>

      {/* ================= CONTACT : le jour se lève ================= */}
      <section id="contact" className="aube relative overflow-hidden">
        <div className={`${conteneur} flex min-h-svh flex-col justify-center py-32`}>
          <Reveal>
            <h2 className="titre text-[clamp(44px,9.6vw,158px)] leading-[0.9]">Travaillons ensemble.</h2>
            <p className="mt-8 max-w-[40ch] text-xl text-texte">Stage, mission ou projet : écrivez-moi.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={`mailto:${identite.email}`} className={boutonPrincipal}>
                {identite.email} <Fleche />
              </a>
              <a href={identite.whatsapp.lien} target="_blank" rel="noopener noreferrer" className={boutonSecondaire}>
                WhatsApp {identite.whatsapp.affichage}
              </a>
              <a href={identite.cv} download className={boutonSecondaire}>
                Télécharger le CV
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
