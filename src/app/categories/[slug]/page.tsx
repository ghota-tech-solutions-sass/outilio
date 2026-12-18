import ToolCard from "@/components/ToolCard";
import { tools } from "@/data/tools";
import { categoryContent } from "@/data/category-content";
import { CATEGORY_REDIRECTS, categoryLabel } from "@/data/categories";
import type { Metadata } from "next";
import Link from "next/link";
import styles from "./category.module.css";

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

function getCategories() {
  const map = new Map<string, { name: string; slug: string; count: number }>();
  for (const t of tools) {
    const slug = slugify(t.category);
    const existing = map.get(slug);
    if (existing) {
      existing.count++;
    } else {
      map.set(slug, { name: categoryLabel(t.category), slug, count: 1 });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}

export function generateStaticParams() {
  return [
    ...getCategories().map((c) => ({ slug: c.slug })),
    ...Object.keys(CATEGORY_REDIRECTS).map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const redirectTo = CATEGORY_REDIRECTS[slug];
  if (redirectTo) {
    return {
      title: "Catégorie déplacée",
      robots: { index: false, follow: true },
      alternates: { canonical: `https://outilis.fr/categories/${redirectTo}` },
    };
  }
  const categories = getCategories();
  const category = categories.find((c) => c.slug === slug);
  const name = category?.name ?? slug;
  const count = category?.count ?? 0;
  const content = categoryContent[slug];

  return {
    title: `Outils ${name} gratuits en ligne (${count} outils) — Guide et conseils`,
    description: content
      ? content.intro
      : `Découvrez nos ${count} outils ${name.toLowerCase()} gratuits : calculateurs, simulateurs et générateurs. 100% en ligne, sans inscription.`,
    keywords: [
      `outils ${name.toLowerCase()}`,
      `${name.toLowerCase()} en ligne`,
      `calculateur ${name.toLowerCase()}`,
      `guide ${name.toLowerCase()}`,
      "outils gratuits",
    ],
    alternates: { canonical: `https://outilis.fr/categories/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const redirectTo = CATEGORY_REDIRECTS[slug];
  if (redirectTo) {
    const target = `/categories/${redirectTo}`;
    return (
      <section className="mx-auto max-w-7xl px-6 py-20 2xl:max-w-[1400px]">
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
        <p style={{ color: "var(--muted)" }}>
          Cette catégorie a été regroupée.{" "}
          <Link href={target} className="font-semibold underline" style={{ color: "var(--primary)" }}>
            Voir les outils {categoryLabel(redirectTo.charAt(0).toUpperCase() + redirectTo.slice(1)).toLowerCase()}
          </Link>
        </p>
      </section>
    );
  }
  const categories = getCategories();
  const category = categories.find((c) => c.slug === slug);
  const categoryTools = tools.filter(
    (t) => slugify(t.category) === slug
  );
  const otherCategories = categories.filter((c) => c.slug !== slug);
  const content = categoryContent[slug];

  return (
    <>
      <nav className={`atelier-wrap ${styles.breadcrumb}`} aria-label="Fil d’Ariane">
        <ol>
          <li><Link href="/">Accueil</Link></li>
          <li><span aria-hidden="true">/</span><Link href="/#outils">Catégories</Link></li>
          <li><span aria-hidden="true">/</span><span aria-current="page">{category?.name ?? slug}</span></li>
        </ol>
      </nav>

      <section className="atelier-category">
        <div className="atelier-wrap category-heading"><div>
          <div className="atelier-eyebrow"><span className="signal" aria-hidden="true"/> Répertoire / Catégorie</div>
          <h1>Outils {category?.name ?? slug}</h1>
          <p className="category-intro">{content?.intro ?? `Des outils gratuits dans votre navigateur, sans inscription.`}</p>
          <p className="category-count">{categoryTools.length} outil{categoryTools.length !== 1 ? "s" : ""} dans cette catégorie</p>
        </div><span className="category-tab" aria-hidden="true">N° {String(categories.findIndex(c=>c.slug===slug)+1).padStart(2,"0")}</span></div>
      </section>

      <nav className={`atelier-wrap ${styles.jump}`} aria-label="Dans cette catégorie">
        <a href="#liste-outils">Outils</a>
        {Boolean(content?.useCases.length) && <a href="#usages">Cas pratiques</a>}
        {content?.guide && <a href="#guide">Guide</a>}
        {Boolean(content?.faqItems.length) && <a href="#questions">FAQ</a>}
      </nav>

      <section className="atelier-wrap category-index">
        <h2 id="liste-outils" tabIndex={-1} className={styles.target}>Tous les outils {(category?.name ?? slug).toLowerCase()}</h2>
        <div className="workshop-list">{categoryTools.map(tool=><ToolCard key={tool.href} {...tool}/>)}</div>
      </section>

      {Boolean(content?.useCases.length) && (
        <section className={styles.band}>
          <div className={`atelier-wrap ${styles.spread}`}>
            <div>
              <p className={styles.kicker}>Cas pratiques</p>
              <h2 id="usages" tabIndex={-1} className={styles.target}>À quoi servent ces outils ?</h2>
            </div>
            <ul className={styles.uses}>
              {content.useCases.map((useCase, i) => (
                <li key={useCase}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{useCase}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {content?.guide && (
        <section className={styles.band}>
          <div className={`atelier-wrap ${styles.spread}`}>
            <div>
              <p className={styles.kicker}>Mode d’emploi</p>
              <h2 id="guide" tabIndex={-1} className={styles.target}>Guide : tout savoir sur les outils {(category?.name ?? slug).toLowerCase()}</h2>
            </div>
            <div className={styles.prose}>
              {content.guide.split("\n\n").map((paragraph, i) => <p key={i}>{paragraph}</p>)}
            </div>
          </div>
        </section>
      )}

      {Boolean(content?.faqItems.length) && (
        <section className={styles.band}>
          <div className={`atelier-wrap ${styles.spread}`}>
            <div>
              <p className={styles.kicker}>En pratique</p>
              <h2 id="questions" tabIndex={-1} className={styles.target}>Questions fréquentes</h2>
            </div>
            <div className={styles.questions}>
              {content.faqItems.map((faq) => (
                <div key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <nav className={styles.band} aria-labelledby="autres-categories">
        <div className={`atelier-wrap ${styles.spread}`}>
          <div>
            <p className={styles.kicker}>Répertoire</p>
            <h2 id="autres-categories">Autres catégories</h2>
          </div>
          <ul className={styles.related}>
            {otherCategories.map((c) => (
              <li key={c.slug}>
                <Link href={`/categories/${c.slug}`}>
                  <span>{c.name}</span>
                  <span className={styles.count}>{c.count}<span className="sr-only"> outils</span></span>
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* JSON-LD with FAQ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `Outils ${category?.name ?? slug} - Outilis.fr`,
            description: content?.intro ?? `${categoryTools.length} outils ${(category?.name ?? slug).toLowerCase()} gratuits en ligne`,
            url: `https://outilis.fr/categories/${slug}`,
            isPartOf: {
              "@type": "WebSite",
              name: "Outilis.fr",
              url: "https://outilis.fr",
            },
            numberOfItems: categoryTools.length,
          }),
        }}
      />
      {content?.faqItems && content.faqItems.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: content.faqItems.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            }),
          }}
        />
      )}
    </>
  );
}
