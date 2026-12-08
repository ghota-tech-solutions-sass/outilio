"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import AdPlaceholder from "@/components/AdPlaceholder";
import ToolFaqSection from "@/components/ToolFaqSection";
import ToolHowToSection from "@/components/ToolHowToSection";
import {
  ACTIVITES,
  ANNEE,
  SEUILS,
  evaluerActiviteExistante,
  evaluerCreation,
  parseNum,
  seuilsActivite,
  type ActiviteId,
  type Resultat,
} from "./calcul";

// Sources des règles et des chiffres : voir l'en-tête de ./calcul.ts
// (art. 293 B du CGI ; service-public F21746 ; BOFiP BOI-TVA-DECLA-40-10-10).

type Situation = "existante" | "creation";

const fmt = (n: number) => Math.round(n).toLocaleString("fr-FR");
const SUIVANTE = ANNEE + 1;
const PRECEDENTE = ANNEE - 1;

const VERDICTS: Record<Resultat["verdict"], { titre: string; couleur: string; fond: string }> = {
  franchise: { titre: "Vous restez en franchise : pas de TVA à facturer", couleur: "#15803d", fond: "rgba(22,163,74,0.08)" },
  "tva-1er-janvier-suivant": {
    titre: `Franchise jusqu’au 31 décembre ${ANNEE}, TVA due au 1er janvier ${SUIVANTE}`,
    couleur: "#b45309",
    fond: "rgba(232,150,62,0.12)",
  },
  "tva-des-depassement": {
    titre: "TVA due dès le jour du dépassement",
    couleur: "#dc2626",
    fond: "rgba(220,38,38,0.08)",
  },
  "tva-toute-annee": {
    titre: `Pas de franchise en ${ANNEE} : TVA due depuis le 1er janvier`,
    couleur: "#dc2626",
    fond: "rgba(220,38,38,0.08)",
  },
};

export default function FranchiseTva() {
  const [activite, setActivite] = useState<ActiviteId>("services");
  const [situation, setSituation] = useState<Situation>("existante");
  const [caPrec, setCaPrec] = useState("32000");
  const [caPrecServices, setCaPrecServices] = useState("");
  const [caCourant, setCaCourant] = useState("39000");
  const [caCourantServices, setCaCourantServices] = useState("");
  const [debut, setDebut] = useState(`${ANNEE}-06-12`);

  const mixte = activite === "mixte";

  const debutDate = useMemo(() => {
    const [a, m, j] = debut.split("-").map(Number);
    if (!a || !m || !j || a !== ANNEE) return null;
    return new Date(a, m - 1, j);
  }, [debut]);

  const result = useMemo(() => {
    const courant = { total: parseNum(caCourant), services: mixte ? parseNum(caCourantServices) : 0 };
    if (situation === "creation") {
      return debutDate ? evaluerCreation(activite, debutDate, courant) : null;
    }
    const prec = { total: parseNum(caPrec), services: mixte ? parseNum(caPrecServices) : 0 };
    return evaluerActiviteExistante(activite, prec, courant);
  }, [activite, situation, caPrec, caPrecServices, caCourant, caCourantServices, debutDate, mixte]);

  const seuils = seuilsActivite(activite);
  const v = result ? VERDICTS[result.verdict] : null;

  return (
    <>
      <section className="py-12" style={{ background: "linear-gradient(to bottom, rgba(13,79,60,0.04), var(--surface))" }}>
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
            Entreprise &amp; freelance
          </p>
          <h1
            className="animate-fade-up stagger-1 mt-2 text-3xl font-extrabold md:text-4xl"
            style={{ fontFamily: "var(--font-display)", color: "var(--foreground)" }}
          >
            Franchise en base de TVA <span style={{ color: "var(--primary)" }}>{ANNEE}</span>
          </h1>
          <p className="animate-fade-up stagger-2 mt-2 max-w-3xl" style={{ color: "var(--muted)" }}>
            Micro-entrepreneur ou petite entreprise : vérifiez si vous devez facturer la TVA, à partir de quelle date, et
            combien il vous reste avant les seuils de 37 500 € (services) et 85 000 € (ventes).
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px] py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div
              className="animate-fade-up stagger-2 rounded-2xl border p-6 shadow-sm"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--accent)" }}>
                Votre activité
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ACTIVITES.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setActivite(a.id)}
                    aria-pressed={activite === a.id}
                    className="rounded-xl border px-4 py-3 text-left transition-all hover:opacity-90"
                    style={{
                      borderColor: activite === a.id ? "var(--primary)" : "var(--border)",
                      background: activite === a.id ? "rgba(13,79,60,0.06)" : "transparent",
                    }}
                  >
                    <span className="block text-sm font-semibold" style={{ color: activite === a.id ? "var(--primary)" : "var(--foreground)" }}>
                      {a.label}
                    </span>
                    <span className="block text-xs" style={{ color: "var(--muted)" }}>
                      {a.detail}
                    </span>
                  </button>
                ))}
              </div>

              <h2 className="mt-6 text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--accent)" }}>
                Votre situation
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill active={situation === "existante"} onClick={() => setSituation("existante")}>
                  Activité exercée en {PRECEDENTE}
                </Pill>
                <Pill active={situation === "creation"} onClick={() => setSituation("creation")}>
                  Création en {ANNEE}
                </Pill>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {situation === "existante" ? (
                  <>
                    <Field
                      label={`CA ${PRECEDENTE} ${mixte ? "total " : ""}(€)`}
                      hint="Chiffre d’affaires encaissé hors taxes, sur l’année complète"
                      value={caPrec}
                      onChange={setCaPrec}
                    />
                    {mixte && (
                      <Field label={`Dont services ${PRECEDENTE} (€)`} hint="Hors restauration sur place et hébergement" value={caPrecServices} onChange={setCaPrecServices} />
                    )}
                  </>
                ) : (
                  <div>
                    <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
                      Date de début d’activité
                      <input
                        type="date"
                        min={`${ANNEE}-01-01`}
                        max={`${ANNEE}-12-31`}
                        value={debut}
                        onChange={(e) => setDebut(e.target.value)}
                        className="mt-1 w-full rounded-lg border px-4 py-3 text-base font-normal focus:outline-none focus:ring-2"
                        style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--foreground)" }}
                      />
                    </label>
                    <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      Les seuils sont réduits au prorata des jours d’activité en {ANNEE}
                    </p>
                  </div>
                )}
                <Field
                  label={`CA ${ANNEE} ${mixte ? "total " : ""}(€)`}
                  hint="Réalisé à ce jour ou prévu sur l’année"
                  value={caCourant}
                  onChange={setCaCourant}
                />
                {mixte && (
                  <Field label={`Dont services ${ANNEE} (€)`} hint="Hors restauration sur place et hébergement" value={caCourantServices} onChange={setCaCourantServices} />
                )}
              </div>
            </div>

            {result && v ? (
              <div className="animate-fade-up rounded-2xl border p-6 shadow-sm" style={{ background: v.fond, borderColor: v.couleur }}>
                <p className="text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: v.couleur }}>
                  {v.titre}
                </p>
                <p className="mt-2 text-sm" style={{ color: "var(--foreground)" }}>
                  {explication(result, situation, mixte)}
                </p>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <StatCard
                    label={`Seuil de base${result.joursActivite ? " ajusté" : ""}`}
                    value={`${fmt(result.seuilBase)} €`}
                    sub={mixte ? `Services : ${fmt(result.seuilBaseServices ?? 0)} €` : undefined}
                  />
                  <StatCard
                    label={`Seuil majoré${result.joursActivite ? " ajusté" : ""}`}
                    value={`${fmt(result.seuilMajore)} €`}
                    sub={mixte ? `Services : ${fmt(result.seuilMajoreServices ?? 0)} €` : undefined}
                  />
                  <StatCard
                    label={`Marge restante en ${ANNEE}`}
                    value={result.margeMajore > 0 ? `${fmt(result.margeMajore)} €` : "Dépassé"}
                    sub={
                      result.margeBase > 0
                        ? `${fmt(result.margeBase)} € avant le seuil de base`
                        : "Seuil de base dépassé"
                    }
                    primary
                  />
                </div>
                {result.joursActivite && (
                  <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>
                    {result.joursActivite} jours d’activité en {ANNEE} : seuils légaux × {result.joursActivite} / 365.
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border p-6 text-sm" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                Indiquez une date de début d’activité en {ANNEE}.
              </div>
            )}

            <div className="rounded-2xl border p-6 shadow-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                Seuils de franchise en base de TVA {ANNEE}
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: "var(--muted)" }}>
                      <th className="py-2 pr-4 text-left font-medium">Activité</th>
                      <th className="py-2 pr-4 text-right font-medium">Seuil de base</th>
                      <th className="py-2 text-right font-medium">Seuil majoré</th>
                    </tr>
                  </thead>
                  <tbody style={{ color: "var(--foreground)" }}>
                    {[
                      ["Ventes, restauration sur place, hébergement", SEUILS.vente],
                      ["Prestations de services, professions libérales", SEUILS.services],
                      ["Avocats : activité réglementée", SEUILS.avocatReglemente],
                      ["Avocats : autres activités", SEUILS.avocatNonReglemente],
                      ["Auteurs, artistes-interprètes : œuvres et droits", SEUILS.auteurOeuvres],
                      ["Auteurs, artistes-interprètes : autres recettes", SEUILS.auteurAutres],
                    ].map(([label, s]) => {
                      const seuil = s as { base: number; majore: number };
                      const actif =
                        seuil === seuils.principal || seuil === seuils.services;
                      return (
                        <tr key={label as string} className="border-t" style={{ borderColor: "var(--border)", fontWeight: actif ? 600 : 400 }}>
                          <td className="py-2 pr-4">{label as string}</td>
                          <td className="py-2 pr-4 text-right">{fmt(seuil.base)} €</td>
                          <td className="py-2 text-right">{fmt(seuil.majore)} €</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>
                Le seuil de base s’applique au chiffre d’affaires de l’année précédente, le seuil majoré à celui de l’année en
                cours. La réforme qui prévoyait un seuil unique de 25 000 € a été abandonnée : les seuils restent inchangés en{" "}
                {ANNEE}.
              </p>
            </div>

            <ToolHowToSection
              title="Comment savoir si vous devez facturer la TVA en 3 étapes"
              description="Le calcul applique l’article 293 B du CGI et les règles du BOFiP. Tout est calculé dans votre navigateur."
              steps={[
                {
                  name: "Choisissez votre activité",
                  text: "Vente, prestations de services, profession libérale ou activité mixte : chaque catégorie a ses propres seuils. En activité mixte, le chiffre d’affaires total et la part de services sont contrôlés séparément.",
                },
                {
                  name: "Indiquez votre chiffre d’affaires",
                  text: `Saisissez le CA hors taxes de ${PRECEDENTE} et celui de ${ANNEE} (réalisé ou prévu). Si vous avez créé votre activité en ${ANNEE}, indiquez plutôt la date de début : les seuils sont alors réduits au prorata.`,
                },
                {
                  name: "Lisez la date de passage à la TVA",
                  text: "L’outil indique si vous restez en franchise, si la TVA devient due au 1er janvier suivant ou dès le jour du dépassement, et la marge qu’il vous reste avant chaque seuil.",
                },
              ]}
            />

            <ToolFaqSection
              items={[
                {
                  question: `Quels sont les seuils de franchise en base de TVA en ${ANNEE} ?`,
                  answer: `85 000 € pour les ventes, la restauration sur place et l’hébergement (seuil majoré 93 500 €), 37 500 € pour les prestations de services et les professions libérales (seuil majoré 41 250 €). Les avocats et les auteurs ou artistes-interprètes ont des seuils spécifiques : 50 000 € (majoré 55 000 €) pour l’activité réglementée ou les œuvres, 35 000 € (majoré 38 500 €) pour les autres recettes.`,
                },
                {
                  question: "Que se passe-t-il si je dépasse le seuil de base sans dépasser le seuil majoré ?",
                  answer: `Vous gardez la franchise jusqu’au 31 décembre de l’année en cours, puis la TVA devient due au 1er janvier suivant. Exemple : 82 000 € de ventes en ${PRECEDENTE} puis 90 500 € en ${ANNEE} : franchise maintenue en ${ANNEE} car 90 500 € reste sous 93 500 €, TVA à facturer à partir du 1er janvier ${SUIVANTE}.`,
                },
                {
                  question: "Et si je dépasse le seuil majoré en cours d’année ?",
                  answer: "La TVA est due dès le jour du dépassement, et non plus au premier jour du mois. La facture qui fait franchir le seuil, et toutes les suivantes, doivent porter la TVA. Il faut aussi demander un numéro de TVA intracommunautaire et déposer des déclarations de TVA.",
                },
                {
                  question: "Comment sont calculés les seuils l’année de création ?",
                  answer: `Les seuils sont réduits au prorata des jours d’activité. Exemple du BOFiP : une activité de services démarrée le 12 juin compte 203 jours, soit un seuil majoré de 41 250 € × 203 / 365 = 22 942 €. Le chiffre d’affaires réel n’est pas proratisé : il est comparé directement à ces seuils ajustés.`,
                },
                {
                  question: "Comment faire avec une activité mixte (ventes et services) ?",
                  answer: "Deux conditions doivent être respectées en même temps : le chiffre d’affaires total ne doit pas dépasser 85 000 € (93 500 € en seuil majoré) et la part des prestations de services, hors restauration sur place et hébergement, ne doit pas dépasser 37 500 € (41 250 €). Le premier seuil franchi déclenche la TVA.",
                },
                {
                  question: "Quelle mention mettre sur mes factures en franchise ?",
                  answer: "« TVA non applicable, article 293 B du CGI ». Elle doit figurer sur chaque facture ou note d’honoraires, et les montants sont indiqués hors taxes. Sans cette mention, l’administration peut réclamer la TVA sur les sommes facturées.",
                },
                {
                  question: "Peut-on renoncer à la franchise et facturer la TVA volontairement ?",
                  answer: "Oui, par l’option pour le paiement de la TVA. Elle permet de récupérer la TVA sur vos achats et investissements, ce qui est intéressant si vos clients sont des professionnels qui la déduisent. L’option prend effet le premier jour du mois où elle est demandée et vous engage pour au moins deux ans.",
                },
              ]}
            />

            <div className="rounded-2xl border p-6 shadow-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                Outils liés
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <CrossLinkCard href="/outils/calculateur-tva" emoji="💱" title="Calculateur de TVA" desc="Passer du HT au TTC et inversement" />
                <CrossLinkCard href="/outils/simulateur-auto-entrepreneur" emoji="🧾" title="Simulateur auto-entrepreneur" desc="Cotisations et revenu net 2026" />
                <CrossLinkCard href="/outils/generateur-facture" emoji="📄" title="Générateur de facture" desc="Avec la mention article 293 B" />
                <CrossLinkCard href="/outils/choisir-statut-juridique" emoji="🏛️" title="Quel statut juridique choisir ?" desc="Micro, EI, EURL ou SASU" />
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <div className="rounded-2xl border p-6 shadow-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="font-semibold" style={{ color: "var(--foreground)" }}>Franchise de TVA en bref</h3>
              <ul className="mt-2 space-y-2 text-sm" style={{ color: "var(--muted)" }}>
                <li>Pas de TVA facturée, pas de TVA récupérée sur les achats</li>
                <li>Condition : CA {PRECEDENTE} sous le seuil de base et CA {ANNEE} sous le seuil majoré</li>
                <li>Seuil de base dépassé : TVA au 1er janvier suivant</li>
                <li>Seuil majoré dépassé : TVA dès le jour du dépassement</li>
                <li>Mention « TVA non applicable, article 293 B du CGI » sur chaque facture</li>
              </ul>
              <p className="mt-3 text-xs" style={{ color: "var(--muted)" }}>
                Sources : article 293 B du CGI, service-public.gouv.fr (fiche F21746), BOFiP BOI-TVA-DECLA-40-10-10.
              </p>
            </div>
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}

function explication(r: Resultat, situation: Situation, mixte: boolean): string {
  const quoi = mixte && r.contrainte === "services" ? "Votre part de services" : "Votre chiffre d’affaires";
  switch (r.verdict) {
    case "franchise":
      return situation === "creation"
        ? `${quoi} reste sous les seuils ajustés à votre date de création : franchise en ${ANNEE}, et en ${SUIVANTE} tant que le CA ${SUIVANTE} reste sous le seuil majoré. Mention « TVA non applicable, article 293 B du CGI » sur vos factures.`
        : `${quoi} reste sous le seuil de base : franchise en ${ANNEE}, et en ${SUIVANTE} tant que le CA ${SUIVANTE} reste sous le seuil majoré. Mention « TVA non applicable, article 293 B du CGI » sur vos factures.`;
    case "tva-1er-janvier-suivant":
      return `${quoi} ${ANNEE} dépasse le seuil de base sans dépasser le seuil majoré. Vous continuez à facturer sans TVA jusqu’au 31 décembre ${ANNEE}, puis vous devrez facturer la TVA à partir du 1er janvier ${SUIVANTE}.`;
    case "tva-des-depassement":
      return `${quoi} ${ANNEE} dépasse le seuil majoré${situation === "creation" ? " ajusté" : ""}. La TVA s’applique à la facture qui fait franchir le seuil et à toutes les suivantes. Si ce montant n’est qu’une prévision, surveillez votre CA cumulé : la marge ci-dessous indique où se situe la limite.`;
    case "tva-toute-annee":
      return `${quoi} ${PRECEDENTE} dépasse le seuil de base : la franchise a pris fin au 1er janvier ${ANNEE} et vous devez facturer la TVA sur toute l’année ${ANNEE}.`;
  }
}

function Field({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
        {label}
        <input
          type="text"
          inputMode="decimal"
          value={value}
          placeholder="0"
          onChange={(e) => onChange(e.target.value)}
          className="mt-1 w-full rounded-lg border px-4 py-3 text-base font-normal focus:outline-none focus:ring-2"
          style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--foreground)" }}
        />
      </label>
      {hint && (
        <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-80 sm:text-sm"
      style={{
        borderColor: active ? "var(--primary)" : "var(--border)",
        color: active ? "var(--primary)" : "var(--muted)",
        background: active ? "rgba(13,79,60,0.06)" : "transparent",
      }}
    >
      {children}
    </button>
  );
}

function StatCard({ label, value, sub, primary }: { label: string; value: string; sub?: string; primary?: boolean }) {
  return (
    <div className="rounded-2xl border p-5 text-center shadow-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <p className="text-sm" style={{ color: "var(--muted)" }}>{label}</p>
      <p className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: primary ? "var(--primary)" : "var(--foreground)" }}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>{sub}</p>}
    </div>
  );
}

function CrossLinkCard({ href, emoji, title, desc }: { href: string; emoji: string; title: string; desc: string }) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border p-4 transition-all hover:shadow-sm"
      style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
    >
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>
          {title} <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
        </p>
        <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
          {desc}
        </p>
      </div>
    </Link>
  );
}
