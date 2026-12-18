"use client";
import Link from "next/link";
import { useState } from "react";

const nav = [
  ["Le catalogue", "/#outils"],
  ["Salaire", "/outils/calculateur-salaire"],
  ["Prêt immo", "/outils/calculateur-pret-immobilier"],
  ["Factures", "/outils/generateur-facture"],
  ["Impôts", "/outils/simulateur-impot"],
  ["Entreprise", "/categories/business"],
  ["Blog", "/blog"],
];
export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="atelier-header">
      <div className="atelier-wrap header-inner">
        <Link
          href="/"
          className="atelier-brand"
          aria-label="Outilis.fr, accueil"
          onClick={() => setOpen(false)}
        >
          <svg width="29" height="29" viewBox="0 0 30 30" aria-hidden="true">
            <rect width="30" height="30" rx="7" fill="#204554" />
            <circle cx="15" cy="15" r="9" stroke="#f8ce90" fill="none" strokeWidth="2" />
            <path d="m18.5 9.5-2 7-5 4 2-7z" fill="#f8ce90" />
          </svg>
          <span>
            Outilis<span className="brand-fr">.fr</span>
          </span>
        </Link>
        <nav className="atelier-nav" aria-label="Navigation principale">
          {nav.map(([title, href]) => (
            <Link key={href} href={href}>
              {title}
            </Link>
          ))}
        </nav>
        <div className="header-controls">
          <button
            type="button"
            className="nav-search"
            aria-label="Rechercher un outil"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new CustomEvent("open-command-palette"));
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path d="m16 16 5 5" />
            </svg>
            <span>Recherche</span>
            <kbd>Ctrl K</kbd>
          </button>
          <button
            type="button"
            className="nav-menu"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-controls="atelier-menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d={open ? "m5 5 14 14m0-14L5 19" : "M3 6h18M3 12h18M3 18h18"} />
            </svg>
          </button>
        </div>
      </div>
      <nav id="atelier-menu" hidden={!open} className="atelier-mobile-nav" aria-label="Navigation mobile">
        {nav.map(([title, href]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {title}
          </Link>
        ))}
      </nav>
    </header>
  );
}
