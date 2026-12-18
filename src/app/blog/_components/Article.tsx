import Link from "next/link";
import type { ReactNode } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";
import { BLOG_AUTHOR, formatDateFr, getArticle } from "../_data/articles";

import s from "../editorial.module.css";

const BASE_URL = "https://outilis.fr";

export type Source = { label: string; url: string };

type ShellProps = {
  slug: string;
  /** Libellé court du fil d'Ariane (par défaut : titre de l'article). */
  breadcrumb?: string;
  /** Chapô affiché sous le titre. */
  lead?: ReactNode;
  sources: Source[];
  cta?: { text: string; label: string; href: string };
  children: ReactNode;
};

/** Gabarit commun des articles : en-tête, byline, corps, sources, articles liés, JSON-LD. */
export function ArticleShell({ slug, breadcrumb, lead, sources, cta, children }: ShellProps) {
  const article = getArticle(slug);
  const url = `${BASE_URL}/blog/${slug}`;
  const related = article.related
    .map((s) => {
      try {
        return getArticle(s);
      } catch {
        return null;
      }
    })
    .filter((a): a is NonNullable<typeof a> => a !== null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.description,
        inLanguage: "fr-FR",
        datePublished: article.datePublished,
        dateModified: article.dateModified,
        mainEntityOfPage: url,
        url,
        image: `${BASE_URL}/og-image.png`,
        author: { "@type": "Person", name: BLOG_AUTHOR.name, url: BLOG_AUTHOR.url },
        publisher: { "@id": `${BASE_URL}/#organization` },
        keywords: article.keywords.join(", "),
        articleSection: article.category,
        citation: sources.map((s) => s.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: BASE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${BASE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className={s.mast}>
        <div className="atelier-wrap">
          <nav className={s.crumb} aria-label="Fil d’Ariane">
            <Link href="/blog">Blog</Link><span aria-hidden="true">›</span><span>{breadcrumb ?? article.title}</span>
          </nav>
          <p className={s.kicker}>{article.category}</p>
          <h1 className={s.title}>{article.title}</h1>
          {lead && <p className={s.lead}>{lead}</p>}
          <div className={s.byline}>
            <span>Par <strong>{BLOG_AUTHOR.name}</strong></span>
            <span>Publié le <time dateTime={article.datePublished}>{formatDateFr(article.datePublished)}</time></span>
            {article.dateModified !== article.datePublished && (
              <span>Mis à jour le <time dateTime={article.dateModified}>{formatDateFr(article.dateModified)}</time></span>
            )}
            <span>{article.readTime} de lecture</span>
          </div>
        </div>
      </header>

      <div className={`atelier-wrap ${s.columns}`}>
        <article className={s.prose}>
          {children}
          {cta && (
            <section className={s.cta}>
              <p>{cta.text}</p>
              <Link href={cta.href} className={s.button}>{cta.label} <span aria-hidden="true">→</span></Link>
            </section>
          )}
          <section className={s.sources}>
            <h2>Sources</h2>
            <p>
              Chiffres vérifiés le {formatDateFr(article.dateModified)} sur les sites officiels. Ils peuvent évoluer :
              en cas de doute, la source officielle fait foi. Cet article est informatif et ne remplace pas un
              conseil personnalisé (expert-comptable, notaire, conseiller en gestion de patrimoine).
            </p>
            <ul className={s.list}>
              {sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
                </li>
              ))}
            </ul>
          </section>
          {related.length > 0 && (
            <section className={s.related}>
              <h2>À lire aussi</h2>
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`}>
                  <span className={s.label}>{r.category}</span>
                  <strong>{r.title}</strong>
                </Link>
              ))}
            </section>
          )}
          <Link className={s.back} href="/blog">← Retour au blog</Link>
        </article>
        <aside className={s.sidebar}>
          <div>
            <AdPlaceholder className="min-h-[250px]" />
            <AdPlaceholder className="min-h-[250px]" />
          </div>
        </aside>
      </div>
    </div>
  );
}

export function H2({ id, children }: { id?: string; children: ReactNode }) {
  return <h2 id={id} className={s.sectionTitle}>{children}</h2>;
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className={s.subheading}>{children}</h3>;
}

export function UL({ children }: { children: ReactNode }) {
  return <ul className={s.list}>{children}</ul>;
}

export function OL({ children }: { children: ReactNode }) {
  return <ol className={s.list}>{children}</ol>;
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className={s.textLink}>{children}</Link>;
}

export function Box({ title, tone = "neutral", children }: {
  title?: string; tone?: "neutral" | "warning" | "tip"; children: ReactNode;
}) {
  return (
    <div className={s.box} data-tone={tone}>
      {title && <p className={s.boxTitle}>{title}</p>}
      <div>{children}</div>
    </div>
  );
}

export function Table({ head, rows, caption, numericFrom = 1, highlightLast = false }: {
  head: string[]; rows: ReactNode[][]; caption?: string; numericFrom?: number; highlightLast?: boolean;
}) {
  return (
    <figure className={s.figure}>
      <div className={s.scroll} role="region" aria-label={caption || head.join(", ")} tabIndex={0}>
        <table>
          <thead>
            <tr>{head.map((h, i) => <th key={i} scope="col" className={i >= numericFrom ? s.numeric : undefined}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className={highlightLast && r === rows.length - 1 ? s.total : undefined}>
                {row.map((cell, c) => <td key={c} className={c >= numericFrom ? s.numeric : undefined}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Toc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className={s.toc} aria-label="Sommaire">
      <p className={s.label}>Sommaire</p>
      <ol>
        {items.map((it) => <li key={it.id}><a href={`#${it.id}`}>{it.label}</a></li>)}
      </ol>
    </nav>
  );
}
