import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { DefilementFluide } from "@/components/DefilementFluide";
import { Curseur } from "@/components/Curseur";
import "./globals.css";

// Polices hébergées avec le site (licence OFL, fichiers dans src/fonts)
const archivo = localFont({
  src: "../../fonts/archivo-variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
});
const inter = localFont({
  src: "../../fonts/inter-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Moussa Kassé · Développeur web & designer graphique",
    template: "%s · Moussa Kassé",
  },
  description:
    "Portfolio de Moussa Kassé, développeur web junior (Next.js, Supabase) et designer graphique à Dakar. Projets en ligne, créations graphiques, vidéo et contact.",
  openGraph: {
    title: "Moussa Kassé · Développeur web & designer graphique",
    description: "Projets web en ligne, créations graphiques, vidéo et contact.",
    locale: "fr_SN",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded focus:bg-encre focus:px-4 focus:py-2 focus:text-fond"
        >
          Aller au contenu
        </a>
        <DefilementFluide />
        <Curseur />
        <Nav />
        <main id="contenu">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
