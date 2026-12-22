import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { lireProjets } from "@/content/site";
import { Fleche } from "@/components/Fleche";

const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as CSSProperties;

// Génère une page par projet au moment du build
export async function generateStaticParams() {
  const projets = await lireProjets();
  return projets.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const projets = await lireProjets();
  const p = projets.find((x) => x.slug === slug);
  return p ? { title: p.titre, description: p.resume } : {};
}

export default async function PageProjet({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const projets = await lireProjets();
  const index = projets.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const p = projets[index];
  const suivant = projets[(index + 1) % projets.length];

  return (
    <article className="mx-auto max-w-[1280px] px-5 pb-24 pt-28 md:px-8 md:pt-36">
      <Link href="/#projets" className="entree group inline-flex items-center gap-2 text-gris hover:text-encre" style={delai(50)}>
        <Fleche sens="gauche" className="transition-transform duration-300 group-hover:-translate-x-1" />
        <span className="text-sm">Tous les projets</span>
      </Link>

      <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="entree inline-flex items-center gap-2 rounded-full border border-ligne-forte bg-surface/60 px-3 py-1 text-xs font-medium text-gris" style={delai(100)}><span className={`size-1.5 rounded-full ${p.enCours ? "bg-amber-400" : "bg-succes"}`} />{p.statut}</p>
          <h1 className="mt-4 text-[clamp(40px,6.4vw,80px)] font-semibold leading-[1.02] tracking-[-0.04em]">
            <span className="ligne"><span style={delai(150)}>{p.titre}</span></span>
          </h1>
        </div>
        {p.lien && (
          <div className="entree lg:col-span-4 lg:justify-self-end" style={delai(350)}>
            <a href={p.lien} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-accent-fonce">
              Voir le site en ligne <Fleche />
            </a>
          </div>
        )}
      </header>

      <ViewTransition name={`projet-${p.slug}`}>
        <div className="cadre mt-12 overflow-hidden">
          <Image
            src={p.image.src}
            alt={`Page d'accueil du site ${p.titre}`}
            width={p.image.largeur}
            height={p.image.hauteur}
            sizes="(min-width: 1240px) 1180px, 100vw"
            className="h-auto w-full"
            priority
          />
        </div>
      </ViewTransition>

      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <Reveal as="div" className="lg:col-span-4">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-1">
            <div><dt className="text-sm text-gris">Contexte</dt><dd className="mt-1">{p.contexte}</dd></div>
            <div><dt className="text-sm text-gris">Année</dt><dd className="mt-1">{p.annee}</dd></div>
            <div className="col-span-2 lg:col-span-1"><dt className="text-sm text-gris">Technologies</dt><dd className="mt-1">{p.techno.join(" · ")}</dd></div>
          </dl>
        </Reveal>
        <Reveal as="div" delai={120} className="lg:col-span-8">
          <p className="text-[clamp(20px,2.2vw,26px)] leading-snug tracking-[-0.02em]">{p.resume}</p>
          <h2 className="mt-12 text-sm font-medium text-gris">Ce que j'ai réalisé</h2>
          <ul className="mt-4">
            {p.details.map((d) => (
              <li key={d} className="border-t border-ligne py-4 leading-relaxed text-texte">{d}</li>
            ))}
          </ul>
        </Reveal>
      </div>

      {p.etude && (
        <section className="mt-28">
          <div className="grid gap-12 border-t border-ligne pt-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className="text-sm font-medium text-gris">Le besoin</h2>
            </Reveal>
            <Reveal delai={100} className="lg:col-span-8">
              <p className="text-[clamp(22px,2.4vw,30px)] leading-snug tracking-[-0.022em]">{p.etude.besoin}</p>
            </Reveal>
          </div>

          <div className="mt-20 grid gap-12 border-t border-ligne pt-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className="text-sm font-medium text-gris">Ma démarche</h2>
            </Reveal>
            <ol className="lg:col-span-8">
              {p.etude.demarche.map((d, i) => (
                <Reveal as="li" key={d} delai={i * 70} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-ligne py-4 leading-relaxed text-texte">
                  <span className="text-sm font-medium tabular-nums text-accent-clair">{i + 1}.</span>
                  <span>{d}</span>
                </Reveal>
              ))}
            </ol>
          </div>

          {/* Captures : ordinateur en large, téléphone dans un cadre */}
          <div className="mt-20 grid items-start gap-8 md:grid-cols-3">
            {p.etude.captures.map((c, i) => (
              <Reveal
                as="figure"
                key={c.src}
                delai={i * 100}
                className={c.mobile ? "md:col-span-1" : "md:col-span-2"}
              >
                <div
                  className={
                    c.mobile
                      ? "mx-auto max-w-[300px] overflow-hidden rounded-[28px] border-[6px] border-surface bg-black ring-1 ring-ligne-forte"
                      : "cadre overflow-hidden"
                  }
                >
                  <Image src={c.src} alt={`${p.titre} : ${c.legende}`} width={c.largeur} height={c.hauteur} sizes={c.mobile ? "300px" : "(min-width: 768px) 820px, 100vw"} className="h-auto w-full" />
                </div>
                <figcaption className={`mt-3 text-sm text-gris ${c.mobile ? "text-center" : ""}`}>{c.legende}</figcaption>
              </Reveal>
            ))}
          </div>

          <div className="mt-20 grid gap-12 border-t border-ligne pt-16 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <h2 className="text-sm font-medium text-gris">Le résultat</h2>
            </Reveal>
            <Reveal delai={100} className="lg:col-span-8">
              <p className="text-[clamp(22px,2.4vw,30px)] leading-snug tracking-[-0.022em]">{p.etude.resultat}</p>
            </Reveal>
          </div>
        </section>
      )}

      {suivant.slug !== p.slug && (
        <Link href={`/projets/${suivant.slug}`} className="cadre group mt-24 block p-6 md:p-8">
          <span className="text-sm text-gris">Projet suivant</span>
          <span className="mt-2 flex items-center justify-between text-[clamp(32px,4.8vw,56px)] font-semibold leading-none tracking-[-0.035em]">
            {suivant.titre}
            <Fleche sens="droite" className="text-gris transition-transform duration-300 group-hover:translate-x-2 group-hover:text-encre" />
          </span>
        </Link>
      )}
    </article>
  );
}
