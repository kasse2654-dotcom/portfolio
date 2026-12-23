/*
 * ESPACE ADMINISTRATEUR (Keystatic)
 * ---------------------------------
 * Décrit les formulaires de la page /keystatic.
 * - En local (npm run dev) : les modifications sont écrites dans le dossier `contenu/`.
 * - En ligne : connexion avec GitHub, chaque enregistrement crée un commit sur le dépôt,
 *   puis Vercel remet le site en ligne automatiquement.
 */
import { createElement as h } from "react";
import { collection, config, fields, singleton } from "@keystatic/core";

// Logo « MK » affiché en haut de l'espace administrateur
const Logo = () =>
  h(
    "svg",
    { width: 26, height: 26, viewBox: "0 0 26 26", "aria-hidden": true },
    h("rect", { width: 26, height: 26, rx: 6, fill: "#2f5bea" }),
    h("text", { x: 13, y: 17.5, textAnchor: "middle", fontSize: 11, fontWeight: 700, fill: "#fff", fontFamily: "system-ui, sans-serif" }, "MK"),
  );

// Mode GitHub dès que l'application GitHub est configurée sur Vercel ; sinon mode local (développement).
export const modeGithub = Boolean(process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG);

const imageProjet = (label: string) =>
  fields.image({ label, directory: "public/images/projets", publicPath: "/images/projets/", validation: { isRequired: true } });

export default config({
  storage: modeGithub
    ? { kind: "github", repo: "kasse2654-dotcom/portfolio" }
    : { kind: "local" },
  ui: {
    brand: { name: "Moussa Kassé · Admin", mark: Logo },
    navigation: {
      Contenu: ["identite", "projets", "creations", "marketing", "services", "videosSites", "aPropos", "competences", "parcours"],
    },
  },

  singletons: {
    identite: singleton({
      label: "Identité et contact",
      path: "contenu/identite",
      format: { data: "json" },
      schema: {
        nom: fields.text({ label: "Nom", validation: { isRequired: true } }),
        titre: fields.text({ label: "Titre (sous le nom)" }),
        disponibilite: fields.text({ label: "Disponibilité", description: "Ex. : Disponible pour un stage" }),
        formation: fields.text({ label: "Formation (courte)" }),
        photo: fields.image({ label: "Photo", directory: "public/images/identite", publicPath: "/images/identite/" }),
        email: fields.text({ label: "E-mail" }),
        whatsappAffichage: fields.text({ label: "WhatsApp (affiché)", description: "Ex. : +221 76 633 72 26" }),
        whatsappLien: fields.url({ label: "WhatsApp (lien)", description: "Ex. : https://wa.me/221766337226" }),
        linkedin: fields.url({ label: "LinkedIn" }),
        github: fields.url({ label: "GitHub" }),
        comeup: fields.url({ label: "ComeUp (profil de services)" }),
      },
    }),

    aPropos: singleton({
      label: "À propos",
      path: "contenu/a-propos",
      format: { data: "json" },
      schema: {
        phrase: fields.text({ label: "Grande phrase", multiline: true }),
        texte: fields.text({ label: "Texte", multiline: true }),
        langues: fields.array(
          fields.object({
            langue: fields.text({ label: "Langue" }),
            niveau: fields.text({ label: "Niveau" }),
          }),
          { label: "Langues", itemLabel: (p) => p.fields.langue.value || "Langue" },
        ),
      },
    }),

    marketing: singleton({
      label: "Marketing digital",
      path: "contenu/marketing",
      format: { data: "json" },
      schema: {
        elements: fields.array(
          fields.object({
            titre: fields.text({ label: "Titre" }),
            texte: fields.text({ label: "Texte", multiline: true }),
            preuve: fields.text({ label: "Preuve (petite ligne bleue)" }),
          }),
          { label: "Éléments", itemLabel: (p) => p.fields.titre.value || "Élément" },
        ),
      },
    }),

    services: singleton({
      label: "Services",
      path: "contenu/services",
      format: { data: "json" },
      schema: {
        intro: fields.text({ label: "Phrase d'introduction", multiline: true }),
        elements: fields.array(
          fields.object({
            titre: fields.text({ label: "Titre" }),
            texte: fields.text({ label: "Texte", multiline: true }),
            exemple: fields.text({ label: "Texte du lien (facultatif)", description: "Ex. : Exemple : Rabs Création" }),
            lien: fields.text({ label: "Lien (facultatif)", description: "Une adresse https://… ou une ancre comme /#creations" }),
          }),
          { label: "Services", itemLabel: (p) => p.fields.titre.value || "Service" },
        ),
      },
    }),

    videosSites: singleton({
      label: "Vidéos de sites",
      path: "contenu/videos-sites",
      format: { data: "json" },
      schema: {
        elements: fields.array(
          fields.object({
            titre: fields.text({ label: "Titre" }),
            legende: fields.text({ label: "Légende" }),
            statut: fields.text({ label: "Statut", description: "Ex. : Site client en ligne, Démonstration, Maquette pour un prospect (avec son accord)" }),
            video: fields.file({ label: "Vidéo verticale (MP4, 9:16)", directory: "public/videos", publicPath: "/videos/", validation: { isRequired: true } }),
            affiche: fields.image({ label: "Image d'aperçu", directory: "public/videos", publicPath: "/videos/", validation: { isRequired: true } }),
          }),
          { label: "Vidéos", itemLabel: (p) => p.fields.titre.value || "Vidéo" },
        ),
      },
    }),

    competences: singleton({
      label: "Compétences",
      path: "contenu/competences",
      format: { data: "json" },
      schema: {
        domaines: fields.array(
          fields.object({
            domaine: fields.text({ label: "Domaine" }),
            niveau: fields.text({ label: "Niveau" }),
            outils: fields.array(fields.text({ label: "Outil" }), { label: "Outils", itemLabel: (p) => p.value || "Outil" }),
          }),
          { label: "Domaines", itemLabel: (p) => p.fields.domaine.value || "Domaine" },
        ),
      },
    }),

    parcours: singleton({
      label: "Formation et certification",
      path: "contenu/parcours",
      format: { data: "json" },
      schema: {
        etapes: fields.array(
          fields.object({
            periode: fields.text({ label: "Période" }),
            titre: fields.text({ label: "Diplôme ou formation" }),
            lieu: fields.text({ label: "Établissement et détails", multiline: true }),
          }),
          { label: "Parcours", itemLabel: (p) => p.fields.titre.value || "Étape" },
        ),
        certificationTitre: fields.text({ label: "Certification" }),
        certificationOrganisme: fields.text({ label: "Organisme" }),
      },
    }),
  },

  collections: {
    projets: collection({
      label: "Projets",
      slugField: "titre",
      path: "contenu/projets/*",
      format: { data: "json" },
      columns: ["titre", "statut"],
      schema: {
        titre: fields.slug({ name: { label: "Titre" } }),
        ordre: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        statut: fields.text({ label: "Statut", description: "Ex. : Projet client · en ligne — ou : Concept · boutique en ligne" }),
        enCours: fields.checkbox({ label: "En développement", defaultValue: false }),
        contexte: fields.text({ label: "Contexte" }),
        annee: fields.text({ label: "Année" }),
        resume: fields.text({ label: "Résumé", multiline: true }),
        details: fields.array(fields.text({ label: "Réalisation", multiline: true }), {
          label: "Ce que j'ai réalisé",
          itemLabel: (p) => p.value || "Réalisation",
        }),
        techno: fields.array(fields.text({ label: "Technologie" }), { label: "Technologies", itemLabel: (p) => p.value || "Technologie" }),
        lien: fields.url({ label: "Lien du site en ligne" }),
        image: imageProjet("Capture principale (format 16:10)"),
        etude: fields.conditional(fields.checkbox({ label: "Afficher une étude de cas", defaultValue: false }), {
          false: fields.empty(),
          true: fields.object({
            besoin: fields.text({ label: "Le besoin", multiline: true }),
            demarche: fields.array(fields.text({ label: "Étape", multiline: true }), { label: "Ma démarche", itemLabel: (p) => p.value || "Étape" }),
            resultat: fields.text({ label: "Le résultat", multiline: true }),
            captures: fields.array(
              fields.object({
                image: imageProjet("Capture"),
                legende: fields.text({ label: "Légende" }),
                mobile: fields.checkbox({ label: "Capture de téléphone", defaultValue: false }),
              }),
              { label: "Captures", itemLabel: (p) => p.fields.legende.value || "Capture" },
            ),
          }),
        }),
      },
    }),

    creations: collection({
      label: "Créations graphiques",
      slugField: "titre",
      path: "contenu/creations/*",
      format: { data: "json" },
      columns: ["titre", "type"],
      schema: {
        titre: fields.slug({ name: { label: "Titre" } }),
        ordre: fields.integer({ label: "Ordre d'affichage", defaultValue: 10 }),
        type: fields.text({ label: "Type", description: "Ex. : Affiche publicitaire · Restaurant" }),
        image: fields.image({ label: "Image", directory: "public/images/creations", publicPath: "/images/creations/", validation: { isRequired: true } }),
        fond: fields.select({
          label: "Fond derrière l'image",
          options: [
            { label: "Normal", value: "normal" },
            { label: "Blanc (pour un logo)", value: "clair" },
            { label: "Noir (image entière, sans recadrage)", value: "sombre" },
          ],
          defaultValue: "normal",
        }),
      },
    }),
  },
});
