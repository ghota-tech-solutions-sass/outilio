import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Images vers PDF : assembler des JPG et PNG en un document A4",
  description: "Transformez vos photos JPEG et PNG en un seul PDF A4 dans votre navigateur. Une image par page, ordre modifiable, sans envoi de fichier.",
  alternates: { canonical: "https://outilis.fr/outils/images-vers-pdf" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
