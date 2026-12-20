import Link from "next/link";

export default function PageIntrouvable() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1240px] flex-col justify-center px-5 pt-32 md:px-8">
      <p className="text-sm text-gris">Erreur 404</p>
      <h1 className="mt-3 font-titre text-[clamp(44px,8vw,96px)] font-semibold leading-none tracking-[-0.03em]">Page introuvable.</h1>
      <Link href="/" className="mt-10 w-fit rounded-full bg-encre px-7 py-3.5 font-medium text-fond hover:bg-accent hover:text-white">
        Retour à l'accueil
      </Link>
    </section>
  );
}
