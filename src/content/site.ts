/*
 * LECTURE DU CONTENU
 * ------------------
 * Le contenu ne s'écrit plus ici : il se modifie dans l'espace administrateur
 * (/keystatic), qui enregistre des fichiers JSON dans le dossier `contenu/`.
 * Ce fichier les lit au moment de la construction du site.
 */
import "server-only";
import path from "node:path";
import { cache } from "react";
import sharp from "sharp";
import { createReader } from "@keystatic/core/reader";
import keystaticConfig from "../../keystatic.config";

const lecteur = createReader(process.cwd(), keystaticConfig);

export type ImageInfo = { src: string; largeur: number; hauteur: number };

export type Projet = {
  slug: string;
  titre: string;
  statut: string;
  enCours: boolean;
  contexte: string;
  annee: string;
  resume: string;
  details: string[];
  techno: string[];
  lien?: string;
  image: ImageInfo;
  etude?: {
    besoin: string;
    demarche: string[];
    resultat: string;
    captures: (ImageInfo & { legende: string; mobile: boolean })[];
  };
};

export type Creation = {
  titre: string;
  type: string;
  image: ImageInfo;
  fond?: "clair" | "sombre";
};

// Lit la taille réelle d'une image du dossier public (nécessaire à next/image)
async function infoImage(src: string): Promise<ImageInfo> {
  const fichier = path.join(process.cwd(), "public", src);
  const { width = 1200, height = 800 } = await sharp(fichier).metadata();
  return { src, largeur: width, hauteur: height };
}

export const lireIdentite = cache(async () => {
  const i = await lecteur.singletons.identite.readOrThrow();
  return {
    nom: i.nom,
    titre: i.titre,
    disponibilite: i.disponibilite,
    formation: i.formation,
    photo: i.photo ?? "/images/identite/portrait.webp",
    email: i.email,
    whatsapp: { affichage: i.whatsappAffichage, lien: i.whatsappLien ?? "" },
    linkedin: i.linkedin ?? "",
    github: i.github ?? "",
    comeup: i.comeup ?? "",
    cv: "/cv-moussa-kasse.pdf",
  };
});

export const lireAPropos = cache(async () => lecteur.singletons.aPropos.readOrThrow());

export const lireMarketing = cache(async () => (await lecteur.singletons.marketing.readOrThrow()).elements);

export const lireVideosSites = cache(async () => lecteur.singletons.videosSites.readOrThrow());

export const lireServices = cache(async () => lecteur.singletons.services.readOrThrow());

export const lireCompetences = cache(async () => (await lecteur.singletons.competences.readOrThrow()).domaines);

export const lireParcours = cache(async () => {
  const p = await lecteur.singletons.parcours.readOrThrow();
  return {
    etapes: p.etapes,
    certification: { titre: p.certificationTitre, organisme: p.certificationOrganisme },
  };
});

export const lireProjets = cache(async (): Promise<Projet[]> => {
  const entrees = await lecteur.collections.projets.all();
  const projets = await Promise.all(
    entrees.map(async ({ slug, entry: p }) => {
      const projet: Projet = {
        slug,
        titre: p.titre,
        statut: p.statut,
        enCours: p.enCours,
        contexte: p.contexte,
        annee: p.annee,
        resume: p.resume,
        details: [...p.details],
        techno: [...p.techno],
        lien: p.lien ?? undefined,
        image: await infoImage(p.image),
        etude: p.etude.discriminant
          ? {
              besoin: p.etude.value.besoin,
              demarche: [...p.etude.value.demarche],
              resultat: p.etude.value.resultat,
              captures: await Promise.all(
                p.etude.value.captures.map(async (c) => ({
                  ...(await infoImage(c.image)),
                  legende: c.legende,
                  mobile: c.mobile,
                })),
              ),
            }
          : undefined,
      };
      return { ordre: p.ordre ?? 10, projet };
    }),
  );
  return projets.sort((a, b) => a.ordre - b.ordre).map((x) => x.projet);
});

export const lireCreations = cache(async (): Promise<Creation[]> => {
  const entrees = await lecteur.collections.creations.all();
  const creations = await Promise.all(
    entrees.map(async ({ entry: c }) => {
      const creation: Creation = {
        titre: c.titre,
        type: c.type,
        image: await infoImage(c.image),
        fond: c.fond === "normal" ? undefined : c.fond,
      };
      return { ordre: c.ordre ?? 10, creation };
    }),
  );
  return creations.sort((a, b) => a.ordre - b.ordre).map((x) => x.creation);
});

// Vidéos : rarement modifiées, elles restent ici
export const filmPremium = {
  titre: "Film de lancement · Rabs Création",
  description: "Motion design pour le lancement du site : collection, sur-mesure et parcours du site, déclinés pour chaque écran.",
  formats: [
    { id: "16x9", label: "16:9", usage: "Site web, YouTube", src: "/videos/film-premium-16x9.mp4", affiche: "/videos/film-premium-16x9.webp", ratio: "16 / 9" },
    { id: "9x16", label: "9:16", usage: "Reels, TikTok, Stories", src: "/videos/film-premium-9x16.mp4", affiche: "/videos/film-premium-9x16.webp", ratio: "9 / 16" },
    { id: "1x1", label: "1:1", usage: "Fil Instagram, Facebook", src: "/videos/film-premium-1x1.mp4", affiche: "/videos/film-premium-1x1.webp", ratio: "1 / 1" },
  ],
};
