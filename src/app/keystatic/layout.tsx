import type { Metadata } from "next";

// Espace administrateur : non indexé par les moteurs de recherche
export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
