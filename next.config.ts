import type { NextConfig } from "next";

// APERCU=1 : version statique (sans serveur), utilisée seulement pour un aperçu.
// Sans cette variable : site normal, tel qu'il sera mis en ligne sur Vercel.
const apercu = process.env.APERCU === "1";

// En-têtes de sécurité envoyés avec chaque page
async function headers() {
  return [
    {
      source: "/(.*)",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ];
}

const nextConfig: NextConfig = apercu
  ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
  : {
      headers,
      // Raccourci : /admin ouvre l'espace administrateur
      async redirects() {
        return [
          { source: "/admin", destination: "/keystatic", permanent: false },
          // Démos de boutiques (sites statiques dans public/demos)
          { source: "/demos/:site(arcade-style|dakar-style)", destination: "/demos/:site/index.html", permanent: false },
        ];
      },
    };

export default nextConfig;
