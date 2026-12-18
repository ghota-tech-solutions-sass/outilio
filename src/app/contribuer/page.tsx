"use client";

import { useState } from "react";
import InfoHeader from "../_info/InfoHeader";
import s from "../_info/info.module.css";
import Link from "next/link";

const REPO_URL = "https://github.com/ghota-tech-solutions-sass/outilio";

const CATEGORIES = [
  "Immobilier & travaux",
  "Argent & impôts",
  "Emploi & salaire",
  "Entreprise & freelance",
  "Développeur & web",
  "Image, vidéo & PDF",
  "Santé",
  "Sécurité",
  "Conversions & calculs",
  "Texte",
  "Quotidien",
  "Autre",
];

const STEPS = [
  {
    num: "1",
    title: "Forkez le repository",
    description: (
      <>
        Rendez-vous sur{" "}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold underline underline-offset-2"
          style={{ color: "var(--copper)" }}
        >
          GitHub
        </a>{" "}
        et cliquez sur &quot;Fork&quot;.
      </>
    ),
  },
  {
    num: "2",
    title: "Créez votre outil",
    description: (
      <>
        Ajoutez un dossier dans{" "}
        <code
          className="rounded px-1.5 py-0.5 text-xs"
          style={{ background: "var(--paper)" }}
        >
          src/app/outils/mon-outil/
        </code>{" "}
        avec un <code className="rounded px-1.5 py-0.5 text-xs" style={{ background: "var(--paper)" }}>layout.tsx</code> (metadata SEO) et un{" "}
        <code className="rounded px-1.5 py-0.5 text-xs" style={{ background: "var(--paper)" }}>page.tsx</code> (&quot;use client&quot;).
      </>
    ),
  },
  {
    num: "3",
    title: "Suivez la structure existante",
    description:
      "Prenez un outil existant comme modèle. Utilisez les variables CSS du projet et importez AdPlaceholder pour la barre latérale.",
  },
  {
    num: "4",
    title: "Ouvrez une Pull Request",
    description:
      "Poussez votre branche et ouvrez une PR. Décrivez l'outil, son utilité et ajoutez une capture d'écran si possible.",
  },
];

export default function ContribuerPage() {
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState("");
  const [description, setDescription] = useState("");
  const [casUsage, setCasUsage] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const title = `[Suggestion] ${nom}`;
    const body = [
      `## Nom de l'outil\n${nom}`,
      `## Catégorie\n${categorie}`,
      `## Description\n${description}`,
      casUsage ? `## Cas d'usage\n${casUsage}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const url = `${REPO_URL}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=suggestion`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const isValid = nom.trim() && categorie && description.trim();

  return (
    <div className={s.page}>
      <InfoHeader label="Communauté" title="Contribuer à Outilis">
        <p>Suggérez un outil qui vous manque ou contribuez directement au code. Le projet est open source et ouvert à tous.</p>
      </InfoHeader>
      <div className={`${s.wrap} ${s.body}`}>
        <div className={s.split}>
          <section className={s.panel}>
            <p className={s.num}>01 / Suggestion</p><h2>Suggérer un outil</h2>
            <p>Remplissez le formulaire ci-dessous. Votre suggestion sera envoyée comme issue GitHub pour que la communauté puisse en discuter.</p>
            <form onSubmit={handleSubmit} className={s.form}>
              <div><label htmlFor="idee-nom">Nom de l&apos;outil *</label>
                <input id="idee-nom" type="text" value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. : Calculateur de TVA inversée" maxLength={100} required />
              </div>
              <div><label htmlFor="idee-categorie">Catégorie *</label>
                <select id="idee-categorie" value={categorie} onChange={(e) => setCategorie(e.target.value)} required>
                  <option value="" disabled>Choisir une catégorie...</option>
                  {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div><label htmlFor="idee-description">Description *</label>
                <textarea id="idee-description" aria-describedby="longueur-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez l'outil : que ferait-il, comment fonctionnerait-il ?" maxLength={500} required rows={4} />
                <small id="longueur-description">{description.length}/500</small>
              </div>
              <div><label htmlFor="idee-usage">Cas d&apos;usage (optionnel)</label>
                <textarea id="idee-usage" value={casUsage} onChange={(e) => setCasUsage(e.target.value)} placeholder="Dans quelles situations utiliseriez-vous cet outil ?" maxLength={300} rows={3} />
              </div>
              <p className={s.note}>Un compte GitHub est nécessaire pour soumettre une suggestion. Le formulaire ouvrira une issue pré-remplie sur notre repository.</p>
              <button type="submit" className={s.button} disabled={!isValid}>Envoyer la suggestion sur GitHub</button>
            </form>
          </section>
          <section>
            <p className={s.num}>02 / Code source</p><h2>Contribuer au code</h2>
            <p>Le projet est open source. Vous pouvez ajouter un outil, corriger un bug ou améliorer le site directement.</p>
            <ol className="mt-4">{STEPS.map((step) => <li key={step.num} className={s.step}>
              <span className={s.num} aria-hidden="true">{step.num.padStart(2, "0")}</span>
              <div><h3 className="font-bold">{step.title}</h3><p>{step.description}</p></div>
            </li>)}</ol>
            <h3 className="mt-6 font-bold">Structure d&apos;un outil</h3>
            <pre className={s.code}>{`src/app/outils/mon-outil/
├── layout.tsx    # Metadata SEO
└── page.tsx      # UI ("use client")`}</pre>
            <h3 className="mt-4 font-bold">Interface Tool</h3>
            <pre className={s.code}>{`interface Tool {
  title: string;
  description: string;
  href: string;
  icon: string;
  badge?: string;
  category: string;
}`}</pre>
            <div className={s.actions}><a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={`${s.button} ${s.subtle}`}>Voir le repository sur GitHub</a></div>
          </section>
        </div>
        <section className={s.block}>
          <h2>Chaque contribution compte</h2>
          <p>Qu&apos;il s&apos;agisse d&apos;une idée d&apos;outil, d&apos;un bug signalé ou d&apos;une ligne de code, vous aidez des milliers de Français au quotidien.</p>
          <div className={s.actions}><Link href="/" className={`${s.button} ${s.subtle}`}>Retour à l&apos;accueil</Link>
            <a href={`${REPO_URL}/issues`} target="_blank" rel="noopener noreferrer" className={s.button}>Voir les suggestions existantes</a>
          </div>
        </section>
      </div>
    </div>
  );
}
