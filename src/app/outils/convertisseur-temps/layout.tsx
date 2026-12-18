import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Convertir des secondes en jours, heures, minutes et secondes",
  description:
    "Un jour de 24 h compte 86 400 secondes. Convertissez votre durée ou essayez un million de secondes : le calculateur indique les jours entiers et le reste en heures, minutes et secondes.",
  keywords: [
    "convertisseur temps",
    "combien de secondes dans une journée",
    "secondes en jours",
    "1 milliard de secondes en jours",
    "1 million de secondes en jours",
    "conversion heures minutes",
    "secondes en heures",
    "convertir durée",
  ],
  alternates: { canonical: "https://outilis.fr/outils/convertisseur-temps" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
