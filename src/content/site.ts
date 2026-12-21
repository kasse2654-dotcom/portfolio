/*
 * CONTENU DU PORTFOLIO
 * --------------------
 * Tout le texte du site est ici. Pour changer un projet, une création ou
 * une compétence, modifie seulement ce fichier.
 * (En Mission 2, ce contenu viendra de l'espace administrateur.)
 */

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
  image: { src: string; largeur: number; hauteur: number };
};

export type Creation = {
  titre: string;
  type: string;
  image: { src: string; largeur: number; hauteur: number };
  fond?: "clair" | "sombre";
};

export const identite = {
  nom: "Moussa Kassé",
  titre: "Développeur web junior",
  sousTitre: "et designer graphique, à Dakar",
  intro:
    "Je conçois et je développe des sites pour des entrepreneurs et des petites entreprises : de l'identité visuelle jusqu'à l'application en ligne.",
  disponibilite: "Disponible pour un stage",
  formation: "UCAD · CURI",
  email: "kasse2654@gmail.com",
  whatsapp: { affichage: "+221 76 633 72 26", lien: "https://wa.me/221766337226" },
  linkedin: "https://www.linkedin.com/in/moussa-kasse-3a4249367",
  github: "https://github.com/kasse2654-dotcom",
  cv: "/cv-moussa-kasse.pdf",
};

// Section « À propos » : texte court, à valider par Moussa
export const aPropos = {
  phrase: "Je conçois des sites qui servent une vraie activité, du logo jusqu'à la mise en ligne.",
  texte:
    "Étudiant en Internet Management et Multimédia à l'UCAD, je développe en Next.js et Supabase et je crée les visuels qui vont avec. Je cherche un stage pour progresser au sein d'une équipe.",
  langues: [
    { langue: "Français", niveau: "Courant" },
    { langue: "Wolof", niveau: "Courant" },
    { langue: "Anglais", niveau: "Notions" },
  ],
};

export const videos = [
  {
    titre: "Film de lancement · Rabs Création",
    type: "Vidéo promotionnelle 16:9",
    src: "/videos/film-rabs-creation.mp4",
    affiche: "/videos/film-rabs-creation.webp",
  },
];

export const projets: Projet[] = [
  {
    slug: "rabs-creation",
    titre: "Rabs Création",
    statut: "Projet client · en ligne",
    enCours: false,
    contexte: "Atelier de couture, Libreville (Gabon)",
    annee: "2026",
    resume:
      "Site premium, boutique en ligne, couture sur mesure avec devis et rendez-vous, et outil de gestion pour l'équipe de l'atelier.",
    details: [
      "Du cahier des charges à la livraison, avec procès-verbal et guide d'administration remis à la cliente.",
      "Boutique, sur-mesure, prise de rendez-vous et galerie des réalisations.",
      "Espace administrateur : commandes, stocks, tableau de bord, rôles de l'équipe.",
      "Sécurité : règles d'accès à la base testées, double authentification pour l'équipe.",
      "Tests automatisés et version mobile travaillée écran par écran.",
    ],
    techno: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Netlify"],
    lien: "https://rabs-creation.netlify.app",
    image: { src: "/images/projet-rabs-creation.webp", largeur: 960, hauteur: 600 },
  },
  {
    slug: "playmarket",
    titre: "PlayMarket",
    statut: "Projet personnel · en ligne, en développement",
    enCours: true,
    contexte: "Marketplace de services gaming",
    annee: "2026",
    resume:
      "Plateforme qui met en relation joueurs et vendeurs de services gaming (coaching, design, montage, tournois, accessoires), avec vendeurs vérifiés et paiement mobile.",
    details: [
      "Business plan et dossier d'architecture avant la première ligne de code.",
      "Comptes, profils vendeurs publics et vérification d'identité des vendeurs.",
      "Messagerie intégrée et avis liés à de vraies commandes.",
      "Modération automatique : offres douteuses mises en attente, offre signalée par 3 membres masquée.",
      "Paiement Wave et Orange Money préparé (confirmation par webhook signé), activé après validation du prestataire.",
    ],
    techno: ["Next.js", "Vercel", "GitHub"],
    lien: "https://playmarket-three.vercel.app",
    image: { src: "/images/projet-playmarket.webp", largeur: 960, hauteur: 600 },
  },
  {
    slug: "arcade-style",
    titre: "ARCADE STYLE",
    statut: "Concept · boutique en ligne",
    enCours: false,
    contexte: "Boutique streetwear, Sénégal",
    annee: "2026",
    resume:
      "Boutique en ligne complète pour une marque de streetwear : catalogue, recherche et filtres, favoris, panier et commande par WhatsApp.",
    details: [
      "Neuf pages : accueil, boutique, nouveautés, promotions, fiche produit, favoris, panier, contact.",
      "Recherche et filtres par catégorie, prix, taille et couleur.",
      "Panier avec choix de la livraison et envoi de la commande par WhatsApp.",
      "Interface de gestion du catalogue : ajout, modification, stock et photos.",
      "Emplacements prévus pour le paiement Wave et Orange Money.",
    ],
    techno: ["HTML", "CSS", "JavaScript"],
    image: { src: "/images/projet-arcade-style.webp", largeur: 960, hauteur: 600 },
  },
  {
    slug: "dakar-style",
    titre: "DAKAR STYLE",
    statut: "Concept · boutique mobile",
    enCours: false,
    contexte: "Mode urbaine, Dakar",
    annee: "2026",
    resume:
      "Boutique de vêtements pensée d'abord pour le téléphone, avec une identité visuelle noir, blanc cassé et turquoise.",
    details: [
      "Identité visuelle et illustrations des produits dessinées en SVG.",
      "Catalogue, nouveautés, panier et formulaire de contact.",
      "Mise en page conçue pour le téléphone, puis adaptée à l'ordinateur.",
    ],
    techno: ["HTML", "CSS", "JavaScript", "SVG"],
    image: { src: "/images/projet-dakar-style.webp", largeur: 960, hauteur: 600 },
  },
];

export const creations: Creation[] = [
  { titre: "Le Festin", type: "Affiche d'ouverture · Restaurant", image: { src: "/images/affiche-le-festin.webp", largeur: 900, hauteur: 1097 } },
  { titre: "Jamm ci Gox Yi", type: "Logo · Identité visuelle", image: { src: "/images/logo-jamm-ci-gox-yi.webp", largeur: 595, hauteur: 842 }, fond: "clair" },
  { titre: "Rita's Pastries", type: "Affiche menu · Pâtisserie", image: { src: "/images/affiche-ritas-pastries.webp", largeur: 605, hauteur: 908 } },
  { titre: "Babel Plombier", type: "Affiche publicitaire · Artisan", image: { src: "/images/affiche-babel-plombier.webp", largeur: 595, hauteur: 842 } },
  { titre: "Royal Men", type: "Flyer · Boutique de mode homme", image: { src: "/images/affiche-royal-men.webp", largeur: 900, hauteur: 600 }, fond: "sombre" },
  { titre: "KING barber", type: "Flyer · Salon de coiffure", image: { src: "/images/affiche-king-barber.webp", largeur: 900, hauteur: 598 }, fond: "sombre" },
];

export const competences = [
  { domaine: "Développement web", niveau: "Projets livrés", outils: ["Next.js", "React", "TypeScript", "Tailwind CSS", "HTML", "CSS", "JavaScript"] },
  { domaine: "Base de données", niveau: "Authentification et accès sécurisés", outils: ["Supabase", "PostgreSQL", "RLS"] },
  { domaine: "Design graphique", niveau: "Intermédiaire", outils: ["Photoshop", "Illustrator", "Canva", "Figma"] },
  { domaine: "Marketing digital", niveau: "Contenus et réseaux", outils: ["Inbound marketing", "HubSpot", "Contenus", "Facebook", "Instagram", "TikTok"] },
  { domaine: "Vidéo", niveau: "Montage", outils: ["CapCut", "Montage", "Formats réseaux"] },
  { domaine: "Outils", niveau: "Au quotidien", outils: ["Git", "GitHub", "Vercel", "Netlify", "VS Code"] },
];

export const parcours = [
  { periode: "2025 — aujourd'hui", titre: "DES Internet Management et Technologies Web & Multimédia", lieu: "Université Cheikh Anta Diop de Dakar, CURI. Passage en deuxième année validé." },
  { periode: "2025", titre: "Baccalauréat série L", lieu: "Sénégal" },
];

// Section « Marketing digital » : uniquement ce que Moussa a réellement fait
export const marketing = [
  { titre: "Inbound marketing", texte: "Attirer et convertir des clients avec du contenu utile.", preuve: "Certifié HubSpot Academy" },
  { titre: "Création de contenus", texte: "Affiches, visuels et vidéos courtes pour les réseaux sociaux.", preuve: "Facebook · Instagram · TikTok" },
  { titre: "Vidéo publicitaire", texte: "Film de lancement d'un site client, décliné pour chaque réseau.", preuve: "Formats 16:9 · 1:1 · 9:16" },
  { titre: "Gestion de pages", texte: "Animation de mes propres pages et du compte TikTok VisioBoost.", preuve: "Publication · suivi" },
];

export const certification = { titre: "Inbound Marketing", organisme: "HubSpot Academy" };
