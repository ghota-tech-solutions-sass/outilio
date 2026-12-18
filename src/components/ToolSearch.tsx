"use client";

import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import ToolCard from "./ToolCard";
import type { Tool } from "@/data/tools";
import { categoryLabel } from "@/data/categories";

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
const shortcuts = [
  ["Salaire net", "/outils/calculateur-salaire"],
  ["QR Code", "/outils/generateur-qr-code"],
  ["Facture", "/outils/generateur-facture"],
];
export default function ToolSearchFilter({
  tools,
  plate,
  recent,
}: {
  tools: Tool[];
  plate: ReactNode;
  recent: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tools) counts.set(t.category, (counts.get(t.category) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]);
  }, [tools]);
  const filtered = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    return tools.filter(
      (t) =>
        (!category || t.category === category) &&
        words.every((w) =>
          fold([t.title, t.description, categoryLabel(t.category), t.category].join(" ")).includes(w),
        ),
    );
  }, [tools, category, query]);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (filtered.length === 1) {
      results.current?.querySelector<HTMLAnchorElement>("a")?.click();
      return;
    }
    results.current?.focus();
    results.current?.scrollIntoView({ block: "start" });
  }
  return (
    <>
      <section className="atelier-hero">
        <div className="atelier-wrap hero-grid">
          <div>
            <div className="atelier-eyebrow">
              <span className="signal" aria-hidden="true" /> L’atelier numérique
            </div>
            <h1>
              Les outils en ligne
              <br />
              <em>du quotidien.</em>
            </h1>
            <p className="hero-copy">
              Calculez, convertissez, créez. Des outils gratuits, sans inscription, directement dans votre
              navigateur.
            </p>
            <form
              className="atelier-search"
              role="search"
              aria-label="Catalogue des outils"
              onSubmit={submit}
            >
              <label htmlFor="atelier-query" className="sr-only">
                Rechercher un outil dans le catalogue
              </label>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 5 5" />
              </svg>
              <input
                ref={field}
                id="atelier-query"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Un outil, un calcul, un mot-clé…"
                autoComplete="off"
              />
              <button type="submit" aria-label="Afficher les résultats">
                <span aria-hidden="true">→</span>
              </button>
            </form>
            <div className="atelier-shortcuts">
              <span>Accès direct</span>
              {shortcuts.map(([label, href]) => (
                <Link key={href} href={href}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
          {plate}
        </div>
      </section>
      {recent}
      <section id="outils" className="atelier-catalogue">
        <div className="atelier-wrap">
          <div className="catalogue-title">
            <div>
              <div className="atelier-eyebrow">01 / Répertoire</div>
              <h2>
                Le catalogue<span>.</span>
              </h2>
            </div>
            <p>
              {tools.length} outils <span aria-hidden="true">/</span> {groups.length} catégories
            </p>
          </div>
          <div className="catalogue-layout">
            <aside className="catalogue-filter" aria-label="Filtrer par catégorie">
              <span className="filter-legend" aria-hidden="true">
                Catégories
              </span>
              <label className="mobile-select">
                <span className="sr-only">Filtrer les outils par catégorie</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Toutes les catégories ({tools.length})</option>
                  {groups.map(([id, n]) => (
                    <option key={id} value={id}>
                      {categoryLabel(id)} ({n})
                    </option>
                  ))}
                </select>
              </label>
              <div className="desktop-filters">
                <button type="button" aria-pressed={!category} onClick={() => setCategory("")}>
                  Tous les outils <small>{tools.length}</small>
                </button>
                {groups.map(([id, n]) => (
                  <button
                    type="button"
                    key={id}
                    aria-pressed={category === id}
                    onClick={() => setCategory(id)}
                  >
                    {categoryLabel(id)} <small>{n}</small>
                  </button>
                ))}
              </div>
            </aside>
            <div
              ref={results}
              tabIndex={-1}
              aria-label="Résultats du catalogue"
              className="catalogue-results"
            >
              <div className="results-heading">
                <h3 aria-live="polite">
                  {query.trim()
                    ? `Résultats pour « ${query.trim()} »`
                    : category
                      ? categoryLabel(category)
                      : "Tous les outils"}
                  {(query || category) && (
                    <span>
                      {" "}
                      · {filtered.length} outil{filtered.length > 1 ? "s" : ""}
                    </span>
                  )}
                </h3>
                {query || category ? (
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("");
                      setQuery("");
                      field.current?.focus();
                    }}
                  >
                    Réinitialiser
                  </button>
                ) : null}
              </div>
              {filtered.length > 0 ? (
                <div className="workshop-list">
                  {filtered.map((t) => (
                    <ToolCard key={t.href} {...t} />
                  ))}
                </div>
              ) : (
                <p className="empty-results">
                  Aucun outil trouvé. Essayez un autre mot ou une autre catégorie.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
