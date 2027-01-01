import Link from "next/link";
import { lireIdentite } from "@/content/site";

export async function Footer() {
  const identite = await lireIdentite();
  return (
    <footer className="border-t border-ligne">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-gris md:px-10">
        <p>© {new Date().getFullYear()} {identite.nom} · Dakar, Sénégal</p>
        <div className="flex gap-6">
          <a href={identite.github} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">GitHub</a>
          {identite.comeup ? <a href={identite.comeup} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">ComeUp</a> : null}
          <a href={identite.linkedin} target="_blank" rel="noopener noreferrer" className="lien-trait hover:text-encre">LinkedIn</a>
          <Link href="/#haut" className="lien-trait hover:text-encre">Haut de page</Link>
        </div>
      </div>
    </footer>
  );
}
