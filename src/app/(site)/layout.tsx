import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { DefilementFluide } from "@/components/DefilementFluide";
import "./globals.css";

// Polices hébergées avec le site (licence OFL, fichiers dans src/fonts)
const inter = localFont({
  src: "../../fonts/inter-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const archivo = localFont({
  src: "../../fonts/archivo-variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://moussa-kasse.vercel.app"),
  title: {
    default: "Moussa Kassé · Marketing digital & création web",
    template: "%s · Moussa Kassé",
  },
  description:
    "Moussa Kassé, étudiant en e-Marketing à Dakar : contenus pour les réseaux, vidéos publicitaires, affiches et sites pour les commerces. Disponible pour un stage.",
  openGraph: {
    title: "Moussa Kassé · Marketing digital & création web",
    description: "Contenus, vidéos publicitaires, affiches et sites pour aider les commerces à se faire connaître et à vendre.",
    locale: "fr_SN",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#060607",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${archivo.variable}`}>
      <body>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-encre focus:px-4 focus:py-2 focus:text-fond"
        >
          Aller au contenu
        </a>
        <DefilementFluide />
        <Nav />
        <main id="contenu">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
