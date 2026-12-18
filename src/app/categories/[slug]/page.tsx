import ToolCard from "@/components/ToolCard";
import { tools } from "@/data/tools";
import { categoryContent } from "@/data/category-content";
import { CATEGORY_REDIRECTS, categoryLabel } from "@/data/categories";
import type { Metadata } from "next";
import Link from "next/link";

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
      {/* Breadcrumb */}
      <nav className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px] pt-6">
        <ol className="flex items-center gap-1.5 text-xs" style={{ color: "var(--muted)" }}>
          <li>
            <Link href="/" className="transition-colors hover:text-[var(--primary)]">Accueil</Link>
          </li>
          <li>/</li>
          <li>
            <Link href="/#outils" className="transition-colors hover:text-[var(--primary)]">Catégories</Link>
          </li>
          <li>/</li>
          <li style={{ color: "var(--foreground)" }} className="font-medium">
            {category?.name ?? slug}
          </li>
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

      <section className="atelier-wrap category-index">
        <h2>Tous les outils {(category?.name ?? slug).toLowerCase()}</h2>
        <div className="workshop-list">{categoryTools.map(tool=><ToolCard key={tool.href} {...tool}/>)}</div>
      </section>

      {/* Use cases */}
      {content?.useCases && (
        <section className="py-10" style={{ background: "var(--surface-alt)", borderBottom: "1px solid var(--border)" }}>
          <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
            <h2 className="text-xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              À quoi servent ces outils ?
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {content.useCases.map((uc, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl border p-4"
                  style={{ background: "var(--surface)", borderColor: "var(--border)" }}
                >
                  <svg className="mt-0.5 shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                  <span className="text-sm leading-relaxed">{uc}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Editorial guide */}
      {content?.guide && (
        <section className="py-12" style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}>
          <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Guide : tout savoir sur les outils{" "}
                <span style={{ color: "var(--primary)" }}>{(category?.name ?? slug).toLowerCase()}</span>
              </h2>
              <div
                className="mt-6 space-y-4 text-[15px] leading-[1.8]"
                style={{ color: "var(--foreground)" }}
              >
                {content.guide.split("\n\n").map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {content?.faqItems && content.faqItems.length > 0 && (
        <section className="py-12" style={{ borderTop: "1px solid var(--border)" }}>
          <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
            <div className="mx-auto max-w-3xl">
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Questions fréquentes
              </h2>
              <div className="mt-6 space-y-6">
                {content.faqItems.map((faq, i) => (
                  <div key={i} className="rounded-xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <h3 className="text-base font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                      {faq.question}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Other categories */}
      <section
        className="border-t py-12"
        style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
      >
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <h2
            className="text-2xl tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Autres catégories
          </h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {otherCategories.map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="rounded-full border px-4 py-2 text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-md"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              >
                {c.name}
                <span
                  className="ml-1.5 text-xs"
                  style={{ color: "var(--muted)" }}
                >
                  {c.count}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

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
