import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition, type CSSProperties } from "react";
import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { projets } from "@/content/site";

const delai = (ms: number) => ({ "--delai": `${ms}ms` }) as CSSProperties;

// Génère une page par projet au moment du build
export function generateStaticParams() {
  return projets.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projets.find((x) => x.slug === slug);
  return p ? { title: p.titre, description: p.resume } : {};
}

export default async function PageProjet({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const index = projets.findIndex((x) => x.slug === slug);
  if (index === -1) notFound();
  const p = projets[index];
  const suivant = projets[(index + 1) % projets.length];

  return (
    <article className="mx-auto max-w-[1320px] px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <Link href="/#projets" className="entree group inline-flex items-center gap-2 text-gris hover:text-encre" style={delai(50)}>
        <span className="transition-transform duration-500 group-hover:-translate-x-1">←</span>
        <span className="lien-trait">Tous les projets</span>
      </Link>

      <header className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className={`entree text-sm ${p.enCours ? "text-amber-300" : "text-accent-clair"}`} style={delai(100)}>{p.statut}</p>
          <h1 className="mt-4 font-titre text-[clamp(48px,9vw,112px)] font-semibold leading-[0.92] tracking-[-0.035em] [font-stretch:110%]">
            <span className="ligne"><span style={delai(150)}>{p.titre}</span></span>
          </h1>
        </div>
        {p.lien && (
          <div className="entree lg:col-span-4 lg:justify-self-end" style={delai(350)}>
            <a href={p.lien} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full bg-accent px-7 py-3.5 font-medium text-white transition-colors hover:bg-accent-fonce">
              Voir le site en ligne ↗
            </a>
          </div>
        )}
      </header>

      <ViewTransition name={`projet-${p.slug}`}>
        <div className="mt-12 overflow-hidden rounded-[4px] border border-ligne">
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
          <p className="font-titre text-[clamp(22px,2.6vw,30px)] leading-snug tracking-tight">{p.resume}</p>
          <h2 className="mt-12 text-sm text-gris">Ce que j'ai réalisé</h2>
          <ul className="mt-4">
            {p.details.map((d) => (
              <li key={d} className="border-t border-ligne py-4 text-[17px] leading-relaxed">{d}</li>
            ))}
          </ul>
        </Reveal>
      </div>

      {suivant.slug !== p.slug && (
        <Link href={`/projets/${suivant.slug}`} className="group mt-24 block border-t border-ligne pt-10">
          <span className="text-sm text-gris">Projet suivant</span>
          <span className="mt-2 flex items-center justify-between font-titre text-[clamp(36px,6vw,72px)] font-semibold leading-none tracking-[-0.03em]">
            {suivant.titre}
            <span className="transition-transform duration-500 group-hover:translate-x-2">→</span>
          </span>
        </Link>
      )}
    </article>
  );
}
