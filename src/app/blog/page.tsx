import Link from "next/link";
import { formatDateFr, sortedArticles } from "./_data/articles";
import s from "./editorial.module.css";

const ARTICLES = sortedArticles();

export default function BlogIndex() {
  return (
    <div className={s.page}>
      <header className={s.mast}>
        <div className="atelier-wrap">
          <p className={s.kicker}>Blog</p>
          <h1 className={s.title}>Guides et <em>astuces</em></h1>
          <p className={s.lead}>
            Des guides chiffrés et sourcés sur l’immobilier, la fiscalité, l’épargne et
            la création d’entreprise, mis à jour avec les règles 2026, pour prendre vos
            décisions avec les bons calculs.
          </p>
        </div>
      </header>
      <section className={`atelier-wrap ${s.directory}`} aria-labelledby="sommaire-guides">
        <h2 className={s.label} id="sommaire-guides">Sommaire · {ARTICLES.length} guides</h2>
        <ol className={s.rows} role="list">
          {ARTICLES.map((article, i) => (
            <li key={article.slug}>
              <Link href={`/blog/${article.slug}`} className={s.entry}>
                <span className={s.index} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className={s.label}>{article.category} <span>· {article.readTime} de lecture</span></p>
                  <h3>{article.title}</h3>
                  <p className={s.summary}>{article.description}</p>
                </div>
                <div className={s.end}>
                  <time dateTime={article.dateModified}>
                    {article.dateModified !== article.datePublished
                      ? `Mis à jour le ${formatDateFr(article.dateModified)}`
                      : formatDateFr(article.datePublished)}
                  </time>
                  <span>Lire l’article <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
