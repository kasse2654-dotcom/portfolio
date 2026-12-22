import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1240px] flex-col justify-center px-5 pt-32 md:px-8">
      <p className="text-sm text-gris">Erreur 404</p>
      <h1 className="mt-3 text-[clamp(40px,6vw,72px)] font-semibold leading-[1.05] tracking-[-0.04em]">Page introuvable.</h1>
      <Link href="/" className="mt-10 w-fit rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-fonce">
        Retour à l'accueil
      </Link>
    </section>
  );
}
