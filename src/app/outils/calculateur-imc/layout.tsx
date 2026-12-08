import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Calculateur IMC 2026 - Indice Masse Corporelle Gratuit",
  description:
    "Calculez votre IMC selon les normes OMS : 6 catégories (insuffisance pondérale à obésité morbide), poids correspondant à un IMC normal, limites de l'indicateur expliquées. Outil de dépistage pour adultes, indicatif. Sans inscription.",
  keywords: [
    "calcul imc",
    "calculateur imc",
    "imc calcul",
    "calculer imc",
    "imc gratuit",
    "indice masse corporelle",
    "calcul imc en ligne",
    "imc OMS",
    "poids ideal",
    "calculer imc gratuit",
  ],
  alternates: {
    canonical: "https://outilis.fr/outils/calculateur-imc",
  },
  openGraph: {
    title: "Calculateur IMC 2026 - Indice Masse Corporelle Gratuit",
    description:
      "IMC selon normes OMS, 6 catégories, poids correspondant à un IMC normal pour votre taille. Outil indicatif gratuit.",
    url: "https://outilis.fr/outils/calculateur-imc",
    type: "website",
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
