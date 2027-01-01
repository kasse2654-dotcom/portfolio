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
  const ecrire = (message: string) => `${identite.whatsapp.lien}?text=${encodeURIComponent(message)}`;
  const sites = [
    {
      titre: "Site vitrine",
      texte: "Pour présenter votre activité, vos réalisations et vos contacts, et recevoir des demandes.",
      message: "Bonjour Moussa, je voudrais un site vitrine. Mon activité : ",
      exemple: "atelier de couture à Libreville",
      projet: projets.find((p) => p.slug === "rabs-creation"),
    },
    {
      titre: "Boutique en ligne",
      texte: "Pour montrer vos produits et vos prix. La commande arrive directement sur votre WhatsApp.",
      message: "Bonjour Moussa, je voudrais une boutique en ligne. Je vends : ",
      exemple: "démonstration, marque fictive",
      projet: projets.find((p) => p.slug === "arcade-style"),
    },
  ];
  const deroulement = [
    { titre: "Vous choisissez", texte: "Le service qui vous convient, sur ma page ComeUp. Le prix y est affiché." },
    { titre: "On précise le besoin", texte: "Votre activité, vos photos, vos prix et ce que le site doit vous apporter." },
    { titre: "Vous suivez l'avancée", texte: "Un lien d'aperçu vous permet de voir le site et de demander des corrections." },
    { titre: "Le site est en ligne", texte: "Je vous montre comment l'utiliser et le partager avec vos clients." },
  ];

  // Premier arrêt de la scène 3D : une campagne déclinée en trois formats, puis un écran par projet
  const campagne = [
    { src: "/videos/film-premium-16x9.webp", ratio: 16 / 9, l: 7.6, x: -2.3, y: 1.45, z: -0.8 },
    { src: "/videos/film-premium-1x1.webp", ratio: 1, l: 3.5, x: -3, y: -1.9, z: 0.3 },
    { src: "/videos/film-premium-9x16.webp", ratio: 9 / 16, l: 4.1, x: 3.5, y: 0, z: 0.9, video: "/videos/rabs-reseaux-9x16.mp4" },
  ];
  const ecrans = [campagne, ...projets.map((p) => [{ src: p.image.src, ratio: p.image.largeur / p.image.hauteur }])];
  const image = (titre: string) => creations.find((c) => c.titre === titre)?.image;
  const etapesClient = [
    {
      titre: "Attirer",
      texte: "Une affiche, un visuel ou une vidéo courte qui arrête le regard et dit en deux secondes ce que vend le commerce.",
      visuels: [image("Le Festin"), { src: "/videos/film-premium-9x16.webp", largeur: 1080, hauteur: 1920 }],
      legende: "Affiche Le Festin et vidéo verticale Rabs Création",
    },
    {
      titre: "Convaincre",
      texte: "Une page claire, de belles photos, des prix visibles et un bouton pour commander ou prendre rendez-vous.",
      visuels: [projets.find((p) => p.slug === "rabs-creation")?.etude?.captures.find((c) => !c.mobile)],
      legende: "Boutique en ligne de Rabs Création",
    },
    {
      titre: "Fidéliser",
      texte: "Des publications régulières et des contenus utiles, pour que le client garde la marque en tête et revienne.",
      visuels: [image("Rita's Pastries"), image("Royal Men")],
      legende: "Menu Rita's Pastries et flyer Royal Men",
    },
  ];

  return (
    <div id="haut">
      {/* ================= ACCUEIL ET PROJETS (scène 3D au défilement) ================= */}
      <Horizon ecrans={ecrans}>
        <section data-etape className="h-svh">
          <div className={`${conteneur} accueil-texte flex h-full flex-col justify-end pb-8 md:pb-12`}>
            <div className="grid items-end gap-6 lg:grid-cols-[1fr_minmax(0,390px)] lg:gap-16">
              <h1 className="titre text-[clamp(42px,6.4vw,108px)] leading-[0.9]">
                <span className="ligne"><span style={delai(100)}>Moussa</span></span>
                <span className="ligne"><span style={delai(200)}>Kassé</span></span>
              </h1>
              <div className="entree lg:pb-3" style={delai(420)}>
                <p className="text-[17px] leading-snug text-texte md:text-lg">
                  <span className="font-semibold text-encre">{identite.titre}</span> à Dakar. J'aide les commerces à se faire connaître et à vendre en ligne : contenus, vidéos et sites. {identite.disponibilite}.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/#campagne" className={boutonPrincipal}>
                    Voir mon travail <Fleche sens="droite" />
                  </Link>
                  <a href={identite.cv} download className={boutonSecondaire}>
                    Télécharger le CV
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Temps de traversée entre les mots */}
        <div className="h-[45svh]" aria-hidden />

        {/* Campagne : le film de lancement dans ses trois formats */}
        <div className="relative">
          <span id="campagne" className="absolute top-[24svh]" aria-hidden />
          <article data-etape className="h-[150svh]">
            <div className={`${conteneur} sticky top-0 flex h-svh flex-col justify-between gap-6 pb-8 pt-[16svh] lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-16 lg:pt-20`}>
              <Link href="/#video" aria-label="Voir le film de lancement de Rabs Création" className="horizon-image relative block lg:order-2 lg:col-span-7">
                <Image
                  src="/videos/film-premium-16x9.webp"
                  alt="Film de lancement de Rabs Création"
                  width={1920}
                  height={1080}
                  sizes="(min-width: 1024px) 56vw, 100vw"
                  className="h-auto w-full rounded-lg"
                />
              </Link>
              <div className="lg:col-span-5">
                <p className="text-sm text-accent-clair md:text-base">Lancement de Rabs Création</p>
                <h2 className="titre mt-2 text-[clamp(34px,4.6vw,76px)] leading-[0.95]">Un message, tous les écrans</h2>
                <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-texte md:text-[17px]">
                  Un film pour présenter la marque, décliné en trois formats : paysage pour le site et YouTube, vertical pour Reels, TikTok et Stories, carré pour le fil Instagram et Facebook.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/#video" className={boutonPrincipal}>Voir le film</Link>
                  <Link href="/#marketing" className={boutonSecondaire}>Ma méthode</Link>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div className="relative">
          <span id="projets" className="absolute top-[24svh]" aria-hidden />
          <h2 className="sr-only">Projets</h2>
          {projets.map((p, i) => (
            <article data-etape key={p.slug} className="h-[150svh]">
              <div className={`${conteneur} sticky top-0 flex h-svh flex-col justify-between gap-6 pb-8 pt-[16svh] lg:grid lg:pt-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-16`}>
                <Link
                  href={`/projets/${p.slug}`}
                  aria-label={`Voir le projet ${p.titre}`}
                  className={`horizon-image relative block lg:col-span-7 ${i % 2 === 1 ? "lg:order-2" : ""}`}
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
                <div className={`lg:col-span-5 ${i % 2 === 1 ? "" : "lg:col-start-8 lg:pl-8"}`}>
                  <p className="text-sm text-accent-clair md:text-base">{p.statut}</p>
                  <h3 className="titre mt-2 text-[clamp(34px,4.6vw,76px)] leading-[0.95]">{p.titre}</h3>
                  <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-texte md:text-[17px]">{p.resume}</p>
                  <p className="techno mt-3 text-sm text-gris">{p.contexte}</p>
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

      {/* ================= MARKETING DIGITAL : le chemin du client ================= */}
      <section id="marketing" className="py-24 md:py-40">
        <div className={conteneur}>
          <Reveal className="mb-20 md:mb-32">
            <h2 className={`${titreSection} max-w-[16ch]`}>Du premier regard à la commande</h2>
            <p className="mt-6 max-w-[54ch] text-lg text-gris">
              C'est le chemin que je prépare pour chaque commerce, selon la méthode inbound marketing : attirer, convaincre, fidéliser.
            </p>
          </Reveal>

          <ol className="space-y-28 md:space-y-44">
            {etapesClient.map((e, i) => {
              const visuels = e.visuels.filter((v) => v !== undefined);
              return (
                <li key={e.titre} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                  <Reveal className={`lg:col-span-5 ${i % 2 === 1 ? "lg:order-2" : ""}`}>
                    <h3 className="titre text-[clamp(44px,5vw,84px)] leading-[0.92]">{e.titre}</h3>
                    <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-texte">{e.texte}</p>
                  </Reveal>
                  <figure className={`lg:col-span-7 ${i % 2 === 1 ? "pivot-gauche" : "pivot-droite"}`}>
                    <div className="flex items-center gap-4 md:gap-6">
                      {visuels.map((v) => (
                        <div key={v.src} style={{ flex: v.largeur / v.hauteur }} className="overflow-hidden rounded-lg shadow-[0_60px_80px_-40px_rgb(0_0_0_/_0.95)]">
                          <Image src={v.src} alt="" width={v.largeur} height={v.hauteur} sizes="(min-width: 1024px) 50vw, 100vw" className="h-auto w-full" />
                        </div>
                      ))}
                    </div>
                    <figcaption className="mt-4 text-sm text-gris">{e.legende}</figcaption>
                  </figure>
                </li>
              );
            })}
          </ol>

          {/* Ce que je sais faire, avec la preuve */}
          <ul className="mt-28 border-t border-ligne-forte md:mt-44">
            {marketing.map((m) => (
              <Reveal as="li" key={m.titre} className="grid gap-2 border-b border-ligne-forte py-7 md:grid-cols-12 md:items-baseline md:gap-8">
                <h3 className="text-2xl font-semibold tracking-[-0.02em] md:col-span-4">{m.titre}</h3>
                <p className="max-w-[52ch] text-gris md:col-span-5">{m.texte}</p>
                <p className="font-medium text-accent-clair md:col-span-3 md:text-right">{m.preuve}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= VOUS VOULEZ UN SITE ? ================= */}
      <section id="site" className="bg-fond-2 py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Vous voulez un site ?" note="Dites-moi ce que vous vendez, je crée le site qui va avec. Il s'ouvre vite, même sur un petit téléphone." />

          <ul className="grid gap-16 md:grid-cols-2 md:gap-10 lg:gap-16">
            {sites.map((x) => (
              <li key={x.titre}>
                {x.projet ? (
                  <Link href={`/projets/${x.projet.slug}`} className="leve block overflow-hidden rounded-lg shadow-[0_60px_80px_-40px_rgb(0_0_0_/_0.95)]">
                    <Image
                      src={x.projet.image.src}
                      alt={`Exemple : ${x.projet.titre}`}
                      width={x.projet.image.largeur}
                      height={x.projet.image.hauteur}
                      sizes="(min-width: 768px) 48vw, 100vw"
                      className="aspect-[1.73] w-full object-cover object-top"
                    />
                  </Link>
                ) : null}
                <Reveal className="mt-8">
                  <h3 className="titre text-[clamp(30px,3.4vw,54px)] leading-none">{x.titre}</h3>
                  <p className="mt-4 max-w-[44ch] text-lg text-texte">{x.texte}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={identite.comeup || ecrire(x.message)} target="_blank" rel="noopener noreferrer" className={boutonPrincipal}>
                      Commander sur ComeUp <Fleche />
                    </a>
                    <a href={ecrire(x.message)} target="_blank" rel="noopener noreferrer" className={boutonSecondaire}>
                      En parler sur WhatsApp
                    </a>
                  </div>
                  {x.projet ? <p className="mt-4 text-sm text-gris">Exemple : {x.projet.titre}, {x.exemple}</p> : null}
                </Reveal>
              </li>
            ))}
          </ul>

          <ol className="mt-24 grid gap-x-10 gap-y-10 border-t border-ligne-forte pt-10 sm:grid-cols-2 lg:grid-cols-4 md:mt-32">
            {deroulement.map((d) => (
              <Reveal as="li" key={d.titre}>
                <h3 className="text-xl font-semibold tracking-[-0.02em]">{d.titre}</h3>
                <p className="mt-2 text-gris">{d.texte}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal className="mt-14">
            <a
              href={ecrire("Bonjour Moussa, j'ai déjà un site et je voudrais l'améliorer. Voici le lien : ")}
              target="_blank"
              rel="noopener noreferrer"
              className={boutonSecondaire}
            >
              J'ai déjà un site à améliorer <Fleche />
            </a>
          </Reveal>
        </div>
      </section>

      {/* ================= CRÉATIONS ================= */}
      <section id="creations" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Affiches et visuels" note="Des supports de communication pour des commerces et des événements." />
          <Galerie creations={creations} />
        </div>
      </section>

      {/* ================= VIDÉO / MOTION DESIGN ================= */}
      <section id="video" className="py-24 md:py-40">
        <div className={conteneur}>
          <EnTete titre="Vidéo publicitaire" note="Le film de lancement de Rabs Création, décliné pour chaque écran." />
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
            <EnTete titre="Le parcours client, en vidéo" note="Ce que voit un client sur son téléphone, de l'accueil au produit." />
            <Reveal>
              <CarrouselVideos videos={videosSites.elements} />
            </Reveal>
          </div>
        </section>
      ) : null}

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
