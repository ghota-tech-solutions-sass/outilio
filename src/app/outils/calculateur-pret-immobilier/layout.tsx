import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Simulateur Prêt Immobilier 2026 - Mensualité + Amortissement",
  description:
    "Simulez votre prêt immobilier 2026 : mensualité, assurance emprunteur, coût total des intérêts et tableau d'amortissement annuel. Règles HCSF 35 %, loi Lemoine et taux moyens de novembre 2026 (Observatoire Crédit Logement/CSA : 3,44 % sur 15 ans, 3,69 % sur 20 ans, 3,72 % sur 25 ans). Gratuit, instantané, sans inscription.",
  keywords: [
    "simulateur pret immobilier",
    "simulation pret immobilier",
    "calcul pret immobilier",
    "calcul mensualite",
    "calculette pret immobilier",
    "simulateur pret immobilier gratuit",
    "calcul emprunt immobilier",
    "calculatrice emprunt immobilier",
    "tableau amortissement",
    "taux pret immobilier 2026",
    "assurance emprunteur",
  ],
  alternates: {
    canonical: "https://outilis.fr/outils/calculateur-pret-immobilier",
  },
  openGraph: {
    title: "Simulateur Prêt Immobilier 2026 - Mensualité + Amortissement",
    description:
      "Mensualité, assurance, coût total des intérêts et tableau d'amortissement. Repères HCSF et taux moyens de novembre 2026 (Crédit Logement/CSA).",
    url: "https://outilis.fr/outils/calculateur-pret-immobilier",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
