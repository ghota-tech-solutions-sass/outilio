import Link from "next/link";
import type { Metadata } from "next";
import ToolCard from "@/components/ToolCard";
import InfoHeader from "./_info/InfoHeader";
import s from "./_info/info.module.css";
import { tools } from "@/data/tools";

export const metadata: Metadata = {
  title: "Page introuvable - Erreur 404",
  description:
    `La page demandée n'existe pas ou a été déplacée. Découvrez nos ${tools.length} outils gratuits sur Outilis.fr.`,
  robots: { index: false, follow: true },
};

const SUGGESTED_SLUGS = [
  "/outils/calculateur-salaire",
  "/outils/calculateur-pret-immobilier",
  "/outils/simulateur-impot",
  "/outils/generateur-facture",
  "/outils/generateur-qr-code",
  "/outils/generateur-mot-de-passe",
];

const POPULAR_CATEGORIES = [
  { label: "Immobilier", slug: "immobilier" },
  { label: "Argent & impôts", slug: "finance" },
  { label: "Entreprise", slug: "business" },
  { label: "Emploi", slug: "emploi" },
  { label: "Développeur", slug: "dev" },
  { label: "Image & vidéo", slug: "image" },
];

export default function NotFound() {
  const suggested = SUGGESTED_SLUGS.map((href) => tools.find((t) => t.href === href)).filter(
    (t): t is (typeof tools)[number] => Boolean(t)
  );

  return (
    <div className={s.page}>
      <InfoHeader label="Erreur 404" title="Cette page s’est évaporée.">
        <p>L&apos;adresse n&apos;existe pas, a été renommée ou ne fonctionne plus. Pas de panique : {tools.length} outils gratuits vous attendent juste en dessous.</p>
        <div className={s.actions}>
          <Link className={s.button} href="/">Retour à l&apos;accueil</Link>
          <Link className={`${s.button} ${s.subtle}`} href="/#outils">Voir les {tools.length} outils</Link>
        </div>
      </InfoHeader>
      <div className={`${s.wrap} ${s.body}`}>
        <section><p>Les plus utilisés</p><h2>Vous cherchiez peut-être l&apos;un de ceux-ci ?</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">{suggested.map(tool => <ToolCard key={tool.href} {...tool} />)}</div>
        </section>
        <section className={s.block}><p>Explorer par catégorie</p><h2>Choisissez votre univers</h2>
          <ul className={s.links}>{POPULAR_CATEGORIES.map(cat => <li key={cat.slug}><Link href={`/categories/${cat.slug}`}><strong>{cat.label}</strong><small>{tools.filter(t => t.category.toLowerCase() === cat.slug).length} outils</small></Link></li>)}</ul>
        </section>
        <p className={s.block}>Vous pensez qu&apos;une page devrait exister ici ? Écrivez-nous à <a className="underline" href="mailto:contact@outilis.fr">contact@outilis.fr</a> - nous ajoutons régulièrement de nouveaux outils.</p>
      </div>
    </div>
  );
}
