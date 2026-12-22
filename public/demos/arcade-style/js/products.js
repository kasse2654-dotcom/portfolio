/* ==========================================================================
   ARCADE STYLE — products.js
   Configuration du site + catalogue centralisé.
   >>> C'EST LE FICHIER À MODIFIER pour changer noms, prix, descriptions, images.
   ========================================================================== */

/* ---------- 1. CONFIGURATION (numéros, contacts, livraison, paiement) ---------- */
window.ARCADE_CONFIG = {
  brand: "ARCADE STYLE",
  currency: "FCFA",

  // Numéro WhatsApp de la boutique, au format international SANS "+" ni espaces.
  // Exemple Sénégal : "221771234567". À REMPLACER par le vrai numéro.
  whatsappNumber: "221000000000",

  // Informations de contact affichées dans le footer et sur contact.html (à compléter).
  contact: {
    email: "contact@arcade-style.example",
    phone: "+221 00 000 00 00",
    address: "Dakar, Sénégal (adresse à compléter)",
    hours: "Lun – Sam, 10h – 19h (horaires à confirmer)"
  },

  // Réseaux sociaux : remplacez par les vrais comptes de la boutique.
  social: {
    instagram: "https://www.instagram.com/",
    tiktok: "https://www.tiktok.com/",
    facebook: "https://www.facebook.com/"
  },

  // Modes de livraison. fee = frais en FCFA ; fee: null = « à confirmer avec la boutique ».
  // Valeurs de DÉMONSTRATION : à adapter aux conditions réelles du vendeur.
  deliveryOptions: [
    { id: "retrait", label: "Retrait en boutique", fee: 0 },
    { id: "dakar", label: "Livraison Dakar et banlieue", fee: 2000 },
    { id: "regions", label: "Livraison autres régions du Sénégal", fee: null }
  ],

  // Paiement : seul WhatsApp est branché. Wave / Orange Money sont des emplacements
  // prêts à être connectés (voir js/cart.js, objet PaymentProviders).
  payment: {
    whatsapp: { enabled: true, label: "Commander via WhatsApp (paiement à la livraison ou selon accord)" },
    wave: { enabled: false, label: "Wave", paymentLink: "" },
    orangeMoney: { enabled: false, label: "Orange Money", paymentLink: "" }
  }
};

/* ---------- 2. CATALOGUE DE DÉMONSTRATION ---------- */
/*
  Champs d'un produit :
  id (unique) · ref · name · category (vetements | sneakers | sacs | accessoires)
  price (FCFA) · salePrice (optionnel, prix promo) · description
  sizes [] · colors [] · images [] (chemins relatifs ou URL) · stock (nombre)
  isNew (true/false) · featured (true/false = « pièces du moment ») · createdAt (AAAA-MM-JJ)

  Photos : déposez vos fichiers dans assets/images/products/ avec les noms ci-dessous,
  ou changez simplement les chemins. Une image manquante est remplacée automatiquement
  par un visuel de secours propre. Les prix promo ci-dessous sont des DONNÉES DE DÉMO.
*/
window.ARCADE_DEFAULT_PRODUCTS = [
  {
    id: "p01", ref: "AS-VET-001", name: "Hoodie Midnight Oversize", category: "vetements",
    price: 38000, salePrice: null,
    description: "Hoodie oversize en molleton épais, capuche doublée et poche kangourou. Coupe ample, épaules tombantes, finition brute pour un rendu streetwear net.",
    sizes: ["S", "M", "L", "XL"], colors: ["Noir", "Anthracite"],
    images: ["assets/images/products/hoodie-midnight-1.jpg", "assets/images/products/hoodie-midnight-2.jpg"],
    stock: 14, isNew: true, featured: true, createdAt: "2026-10-01"
  },
  {
    id: "p02", ref: "AS-VET-002", name: "Veste Coach Nocturne", category: "vetements",
    price: 52000, salePrice: 44000,
    description: "Veste coach légère à boutons-pression, doublure maillée et col droit. Idéale pour les soirées fraîches comme pour les journées en ville.",
    sizes: ["M", "L", "XL"], colors: ["Noir", "Vert olive"],
    images: ["assets/images/products/veste-coach-1.jpg", "assets/images/products/veste-coach-2.jpg"],
    stock: 6, isNew: false, featured: true, createdAt: "2026-08-12"
  },
  {
    id: "p03", ref: "AS-VET-003", name: "T-shirt Heavy Blanc Cassé", category: "vetements",
    price: 18000, salePrice: null,
    description: "T-shirt en coton épais 240 g, coupe boxy, col côtelé renforcé. La base parfaite de toute tenue.",
    sizes: ["S", "M", "L", "XL"], colors: ["Blanc cassé", "Noir"],
    images: ["assets/images/products/tshirt-heavy-1.jpg", "assets/images/products/tshirt-heavy-2.jpg"],
    stock: 30, isNew: true, featured: false, createdAt: "2026-09-28"
  },
  {
    id: "p04", ref: "AS-VET-004", name: "Pantalon Cargo Utility", category: "vetements",
    price: 36000, salePrice: null,
    description: "Pantalon cargo coupe droite avec poches latérales à rabat et cordon de serrage aux chevilles. Tissu robuste, confort au quotidien.",
    sizes: ["S", "M", "L", "XL"], colors: ["Anthracite", "Sable"],
    images: ["assets/images/products/cargo-utility-1.jpg", "assets/images/products/cargo-utility-2.jpg"],
    stock: 9, isNew: false, featured: true, createdAt: "2026-07-20"
  },
  {
    id: "p05", ref: "AS-VET-005", name: "Chemise Boxy Lin", category: "vetements",
    price: 28000, salePrice: 23000,
    description: "Chemise coupe boxy en lin mélangé, manches courtes, col cubain. Respirante et élégante pour les journées chaudes.",
    sizes: ["S", "M", "L"], colors: ["Noir", "Blanc cassé"],
    images: ["assets/images/products/chemise-boxy-1.jpg"],
    stock: 4, isNew: false, featured: false, createdAt: "2026-06-30"
  },
  {
    id: "p06", ref: "AS-SNK-001", name: "Sneakers Arcade Runner", category: "sneakers",
    price: 65000, salePrice: null,
    description: "Sneakers basses à semelle épaisse, bande latérale lime et lacets plats. Maintien précis et allure marquée.",
    sizes: ["40", "41", "42", "43", "44", "45"], colors: ["Noir/Lime", "Blanc/Noir"],
    images: ["assets/images/products/runner-1.jpg", "assets/images/products/runner-2.jpg", "assets/images/products/runner-3.jpg"],
    stock: 12, isNew: true, featured: true, createdAt: "2026-10-05"
  },
  {
    id: "p07", ref: "AS-SNK-002", name: "Sneakers Court Classic", category: "sneakers",
    price: 48000, salePrice: 41000,
    description: "Sneakers basses en cuir synthétique, semelle cousue et doublure respirante. Un classique minimaliste qui va avec tout.",
    sizes: ["39", "40", "41", "42", "43", "44"], colors: ["Blanc", "Noir"],
    images: ["assets/images/products/court-classic-1.jpg", "assets/images/products/court-classic-2.jpg"],
    stock: 3, isNew: false, featured: false, createdAt: "2026-05-18"
  },
  {
    id: "p08", ref: "AS-SNK-003", name: "Sneakers Street High", category: "sneakers",
    price: 72000, salePrice: null,
    description: "Haute montante en toile renforcée et daim, semelle crantée. Pensée pour la rue et pour durer.",
    sizes: ["40", "41", "42", "43", "44"], colors: ["Anthracite", "Sable"],
    images: ["assets/images/products/street-high-1.jpg", "assets/images/products/street-high-2.jpg"],
    stock: 0, isNew: false, featured: false, createdAt: "2026-04-02"
  },
  {
    id: "p09", ref: "AS-SAC-001", name: "Sac Bandoulière Nuit", category: "sacs",
    price: 24000, salePrice: null,
    description: "Sac bandoulière compact, deux compartiments zippés, sangle réglable. Assez grand pour téléphone, clés et portefeuille.",
    sizes: [], colors: ["Noir", "Anthracite"],
    images: ["assets/images/products/sac-nuit-1.jpg", "assets/images/products/sac-nuit-2.jpg"],
    stock: 18, isNew: true, featured: true, createdAt: "2026-09-20"
  },
  {
    id: "p10", ref: "AS-SAC-002", name: "Sac à Dos Urban Pack", category: "sacs",
    price: 42000, salePrice: 36000,
    description: "Sac à dos 20 L en nylon déperlant, poche ordinateur 15 pouces matelassée et poches latérales. Pensé pour la ville.",
    sizes: [], colors: ["Noir", "Gris"],
    images: ["assets/images/products/urban-pack-1.jpg", "assets/images/products/urban-pack-2.jpg"],
    stock: 8, isNew: false, featured: false, createdAt: "2026-07-05"
  },
  {
    id: "p11", ref: "AS-ACC-001", name: "Casquette Signature", category: "accessoires",
    price: 15000, salePrice: null,
    description: "Casquette six panneaux en coton, logo brodé ton sur ton, fermeture réglable en métal.",
    sizes: [], colors: ["Noir", "Blanc cassé", "Vert lime"],
    images: ["assets/images/products/casquette-signature-1.jpg"],
    stock: 25, isNew: true, featured: true, createdAt: "2026-10-08"
  },
  {
    id: "p12", ref: "AS-ACC-002", name: "Lunettes Shade 01", category: "accessoires",
    price: 20000, salePrice: null,
    description: "Lunettes de soleil à monture acétate épaisse et verres teintés protection UV400. Allure affirmée.",
    sizes: [], colors: ["Noir"],
    images: ["assets/images/products/lunettes-shade-1.jpg", "assets/images/products/lunettes-shade-2.jpg"],
    stock: 11, isNew: false, featured: false, createdAt: "2026-06-12"
  },
  {
    id: "p13", ref: "AS-ACC-003", name: "Ceinture Tactical", category: "accessoires",
    price: 12000, salePrice: null,
    description: "Ceinture sangle tressée à boucle métallique à ouverture rapide. Réglable, solide, discrète.",
    sizes: ["S/M", "L/XL"], colors: ["Noir", "Sable"],
    images: ["assets/images/products/ceinture-tactical-1.jpg"],
    stock: 5, isNew: false, featured: false, createdAt: "2026-05-30"
  },
  {
    id: "p14", ref: "AS-ACC-004", name: "Bonnet Rib Essential", category: "accessoires",
    price: 9000, salePrice: 7000,
    description: "Bonnet en maille côtelée, doublure douce, étiquette tissée. À porter sur les soirées fraîches de la saison sèche.",
    sizes: [], colors: ["Noir", "Anthracite"],
    images: ["assets/images/products/bonnet-rib-1.jpg"],
    stock: 20, isNew: true, featured: false, createdAt: "2026-09-15"
  }
];

/* ---------- 3. STOCKAGE LOCAL DU CATALOGUE ---------- */
/*
  Les modifications faites dans admin.html sont enregistrées dans le navigateur
  (localStorage, clé « arcade_products »). Elles ne sont visibles QUE sur cet appareil.
  Pour les rendre publiques : exportez le JSON depuis l'admin et collez-le dans
  ARCADE_DEFAULT_PRODUCTS ci-dessus, ou branchez un vrai backend (voir README).
*/
window.ArcadeStore = (function () {
  var KEY = "arcade_products";
  var CATEGORIES = [
    { id: "vetements", label: "Vêtements" },
    { id: "sneakers", label: "Sneakers" },
    { id: "sacs", label: "Sacs" },
    { id: "accessoires", label: "Accessoires" }
  ];

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function all() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var list = JSON.parse(raw);
        if (Array.isArray(list)) return list;
      }
    } catch (e) { /* localStorage indisponible ou corrompu : on retombe sur la démo */ }
    return clone(window.ARCADE_DEFAULT_PRODUCTS);
  }

  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      return false; // quota dépassé (images trop lourdes) ou stockage bloqué
    }
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function byId(id) {
    var list = all();
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function categoryLabel(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].label;
    return id;
  }

  return { all: all, save: save, reset: reset, byId: byId, categories: CATEGORIES, categoryLabel: categoryLabel };
})();
