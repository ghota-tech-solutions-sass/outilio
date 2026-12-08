import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Franchise en base de TVA 2026 : seuils et calculateur - Gratuit",
  description:
    "Micro-entrepreneur : devez-vous facturer la TVA en 2026 ? Seuils de 37 500 € (services) et 85 000 € (ventes), seuils majorés, année de création au prorata, activité mixte et date de passage à la TVA. Gratuit, sans inscription.",
  keywords: [
    "franchise en base de TVA",
    "seuil TVA auto-entrepreneur 2026",
    "seuil franchise TVA 2026",
    "TVA micro-entrepreneur",
    "article 293 B du CGI",
    "TVA non applicable article 293 B",
    "dépassement seuil TVA",
    "seuil majoré TVA",
    "37 500 € TVA",
    "85 000 € TVA",
  ],
  alternates: { canonical: "https://outilis.fr/outils/franchise-tva" },
  openGraph: {
    title: "Franchise en base de TVA 2026 : seuils et calculateur",
    description:
      "Devez-vous facturer la TVA ? Seuils 2026, seuils majorés, année de création et date de passage à la TVA.",
    url: "https://outilis.fr/outils/franchise-tva",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
