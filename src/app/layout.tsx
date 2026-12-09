import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { CartProvider } from "@/context/CartContext";
import { SITE } from "@/data/site";
import { getProduits } from "@/data/produits";
import "./globals.css";

import PwaRegister from "@/components/PwaRegister";
import WaloVoiceAssistant from "@/components/voice/WaloVoiceAssistant";
import OfflineIndicator from "@/components/OfflineIndicator";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import ChaineSync from "@/components/chaine/ChaineSync";
import Toaster from "@/components/Toaster";
import BarreRetour from "@/components/BarreRetour";
import TirerPourActualiser from "@/components/TirerPourActualiser";
import BadgeApp from "@/components/BadgeApp";

export const revalidate = 300;

// Polices de la marque, auto-hébergées par Next (aucune requête vers Google côté visiteur)
const titre = Bricolage_Grotesque({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-titre", display: "swap" });
const texte = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-texte", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `E-Ndougou · Poisson frais et produits du terroir`,
    template: `%s · E-Ndougou`,
  },
  description: "Le marché du fleuve et de la mer : poisson frais de Guet Ndar et produits du terroir, en direct du pêcheur et du producteur.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    startupImage: [
      { url: "/splash/1290x2796.png", media: "(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/1179x2556.png", media: "(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/1170x2532.png", media: "(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/1125x2436.png", media: "(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" },
      { url: "/splash/828x1792.png", media: "(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/750x1334.png", media: "(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/1668x2388.png", media: "(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
      { url: "/splash/2048x2732.png", media: "(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" },
    ],
    title: "E-Ndougou",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  keywords: [
    "E-Ndougou",
    "poisson frais",
    "Guet Ndar",
    "thiof",
    "yaboy",
    "Marché de la Vallée",
    "Saint-Louis",
    "Ross Béthio",
    "Diama",
    "Dagana",
    "Podor",
    "Marché Sor",
    "riz de la vallée",
    "oignon Galmi",
    "tomates fraîches",
    "Sénégal",
    "vente directe paysan",
  ],
  openGraph: {
    type: "website",
    locale: "fr_SN",
    url: SITE.url,
    siteName: "E-Ndougou",
    title: "E-Ndougou · Poisson frais et produits du terroir",
    description: "Poisson frais et produits du terroir, en direct du pêcheur et du producteur.",
  },
  twitter: {
    card: "summary_large_image",
    title: "E-Ndougou · Poisson frais et produits du terroir",
    description: "Poisson frais et produits du terroir, en direct.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f9fa",
  interactiveWidget: "resizes-content",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: SITE.name,
  description: SITE.description,
  url: SITE.url,
  image: `${SITE.url}/logo.png`,
  telephone: SITE.phoneDisplay,
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: SITE.location,
    addressCountry: "SN",
  },
  founder: {
    "@type": "Person",
    name: SITE.founder,
  },
  areaServed: "SN",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const produits = await getProduits();

  return (
    <html lang="fr" className={`h-full ${titre.variable} ${texte.variable}`}>
      <body className="min-h-full flex flex-col">
        <a href="#contenu" className="skip-link">
          Aller au contenu principal
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <CartProvider produits={produits}>
          <OfflineIndicator />
          <Header />
          <BarreRetour />
          <main id="contenu" className="flex-1 pb-[calc(var(--dock-h)+env(safe-area-inset-bottom))] lg:pb-0">{children}</main>
          <Footer />
          <BottomNav />
          <WaloVoiceAssistant />
          <OnboardingFlow />
          <ChaineSync />
          <Toaster />
          <TirerPourActualiser />
          <BadgeApp />
          <PwaRegister />
        </CartProvider>
      </body>
    </html>
  );
}
