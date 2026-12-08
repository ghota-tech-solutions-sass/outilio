"use client";

import { useState } from "react";
import Link from "next/link";
import AdPlaceholder from "@/components/AdPlaceholder";
import ToolFaqSection from "@/components/ToolFaqSection";
import ToolHowToSection from "@/components/ToolHowToSection";
import { impotRevenu } from "@/lib/impot";

const RATES: Record<string, { label: string; rate: number }> = {
  "non-cadre": { label: "Non-cadre (privé)", rate: 0.22 },
  cadre: { label: "Cadre (privé)", rate: 0.25 },
  // Fonction publique : ~19 % (Insee Première n° 2100, FPE 2024 : 758 € de cotisations salariales
  // y compris CSG/CRDS pour 4 025 € brut). Taux approximatif, variable selon la part de primes.
  public: { label: "Fonction publique", rate: 0.19 },
};

// SMIC 2026 brut mensuel (35h) - en vigueur depuis le 1er décembre 2026 (12,51 EUR/h)
// Décret n° 2026-1082 du 25/11/2026 - https://www.service-public.gouv.fr/particuliers/vosdroits/F2300
const SMIC_BRUT_2026 = 1897.35;
const SMIC_NET_2026 = 1501.94;

// Repères Insee (Insee Première n° 2132, secteur privé 2025, net mensuel en EQTP)
// https://www.insee.fr/fr/statistiques/9087193
const NET_MEDIAN_PRIVE = 2238;
const NET_D9_PRIVE = 4441; // seuil des 10 % les mieux payés

// CSG non déductible (2,4 %) + CRDS (0,5 %) sur 98,25 % du brut : réintégrées au net imposable
// https://www.service-public.gouv.fr/particuliers/vosdroits/F2971
const CSG_CRDS_NON_DEDUCTIBLE = (0.024 + 0.005) * 0.9825;

// Abattement forfaitaire de 10% pour frais professionnels (revenus 2025)
const ABATTEMENT_TAUX = 0.1;
const ABATTEMENT_MIN = 509;
const ABATTEMENT_MAX = 14555;

// Brut « Médian » et « Top 10% » : dérivés des repères Insee nets / 0,78 (ratio non-cadre de l'outil),
// pas des montants bruts publiés par l'Insee.
const PRESETS_BRUT = [
  { label: "SMIC", value: SMIC_BRUT_2026 },
  { label: "Médian", value: 2870 },
  { label: "Cadre", value: 5333 },
  { label: "Top 10%", value: 5695 },
];

const PRESETS_NET = [
  { label: "SMIC", value: SMIC_NET_2026 },
  { label: "Médian", value: NET_MEDIAN_PRIVE },
  { label: "Cadre", value: 4000 },
  { label: "Top 10%", value: NET_D9_PRIVE },
];

export default function CalculateurSalaire() {
  const [amount, setAmount] = useState<string>("3000");
  const [mode, setMode] = useState<"brut-to-net" | "net-to-brut">("brut-to-net");
  const [status, setStatus] = useState<string>("non-cadre");
  const [parts, setParts] = useState<string>("1");
  const [couple, setCouple] = useState(false);
  const [parentIsole, setParentIsole] = useState(false);
  const [period, setPeriod] = useState<"mensuel" | "annuel">("mensuel");

  const rawVal = parseFloat(amount) || 0;
  const val = period === "annuel" ? rawVal / 12 : rawVal;
  const rate = RATES[status]?.rate ?? 0.22;

  let brut: number, net: number;
  if (mode === "brut-to-net") {
    brut = val;
    net = val * (1 - rate);
  } else {
    net = val;
    brut = val / (1 - rate);
  }

  const isHighMonthly = val > 15000;

  const annualNet = net * 12;
  // Net imposable = net + CSG non deductible + CRDS, puis abattement de 10% (plafonne)
  const annualNetImposable = annualNet + brut * 12 * CSG_CRDS_NON_DEDUCTIBLE;
  const abattement = Math.min(Math.max(annualNetImposable * ABATTEMENT_TAUX, ABATTEMENT_MIN), ABATTEMENT_MAX);
  const annualTaxable = Math.max(0, annualNetImposable - Math.min(abattement, annualNetImposable));
  const nbParts = parseFloat(parts) || 1;
  // IR au bareme 2026 (revenus 2025) : quotient familial, plafonnement et decote (src/lib/impot.ts)
  const ir = impotRevenu({ revenuImposable: annualTaxable, parts: nbParts, couple, parentIsole: parentIsole && !couple && nbParts >= 1.5 });
  const annualTax = ir.impotNet;
  const monthlyTax = annualTax / 12;
  const netApresImpot = net - monthlyTax;
  const charges = brut - net;
  const tmi = Math.round(ir.tmi * 100);
  // Repère SMIC : on compare ce que l'utilisateur a saisi au SMIC de même nature (brut avec brut,
  // net avec net). Comparer le net estimé à 22 % au SMIC net officiel afficherait « sous le SMIC »
  // pour un salaire au SMIC (1 897,35 € brut x 0,78 = 1 479,93 € < 1 501,94 €), car le taux réel
  // de cotisations au SMIC est plus faible (~21 %). Tolérance de 1 € pour les arrondis.
  const vsSmic = mode === "brut-to-net"
    ? ((brut / SMIC_BRUT_2026) - 1) * 100
    : ((net / SMIC_NET_2026) - 1) * 100;
  const auSmic = mode === "brut-to-net"
    ? Math.abs(brut - SMIC_BRUT_2026) < 1
    : Math.abs(net - SMIC_NET_2026) < 1;

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <>
      {/* Hero */}
      <section className="relative py-14" style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <p className="animate-fade-up text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
            Finance
          </p>
          <h1
            className="animate-fade-up stagger-1 mt-3 text-4xl tracking-tight md:text-5xl"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Calculateur salaire <span style={{ color: "var(--primary)" }}>net / brut</span>
          </h1>
          <p className="animate-fade-up stagger-2 mt-3 max-w-xl text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            Convertissez instantanément votre salaire brut en net et inversement.
            Estimation de l&apos;impôt sur le revenu incluse.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px] py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Controls */}
            <div className="animate-scale-in rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex gap-1 rounded-xl p-1" style={{ background: "var(--surface-alt)" }}>
                <button
                  onClick={() => setMode("brut-to-net")}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all"
                  style={{
                    background: mode === "brut-to-net" ? "var(--primary)" : "transparent",
                    color: mode === "brut-to-net" ? "white" : "var(--muted)",
                  }}
                >
                  Brut &rarr; Net
                </button>
                <button
                  onClick={() => setMode("net-to-brut")}
                  className="flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all"
                  style={{
                    background: mode === "net-to-brut" ? "var(--primary)" : "transparent",
                    color: mode === "net-to-brut" ? "white" : "var(--muted)",
                  }}
                >
                  Net &rarr; Brut
                </button>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Salaire {mode === "brut-to-net" ? "brut" : "net"} {period}
                  </label>
                  <div className="flex gap-1 rounded-lg p-0.5 text-xs" style={{ background: "var(--surface-alt)" }}>
                    <button
                      onClick={() => {
                        if (period === "annuel") {
                          const v = parseFloat(amount) || 0;
                          setAmount(String(Math.round(v / 12)));
                        }
                        setPeriod("mensuel");
                      }}
                      className="rounded-md px-2.5 py-1 font-semibold transition-all"
                      style={{
                        background: period === "mensuel" ? "var(--primary)" : "transparent",
                        color: period === "mensuel" ? "white" : "var(--muted)",
                      }}
                    >
                      Mois
                    </button>
                    <button
                      onClick={() => {
                        if (period === "mensuel") {
                          const v = parseFloat(amount) || 0;
                          setAmount(String(Math.round(v * 12)));
                        }
                        setPeriod("annuel");
                      }}
                      className="rounded-md px-2.5 py-1 font-semibold transition-all"
                      style={{
                        background: period === "annuel" ? "var(--primary)" : "transparent",
                        color: period === "annuel" ? "white" : "var(--muted)",
                      }}
                    >
                      Annuel
                    </button>
                  </div>
                </div>
                <div className="relative mt-2">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-xl border px-4 py-4 text-2xl font-bold tracking-tight"
                    style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }}
                    placeholder={period === "mensuel" ? "3000" : "36000"}
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg" style={{ color: "var(--muted)" }}>&euro;</span>
                </div>
                {/* Slider */}
                <input
                  type="range"
                  min={period === "mensuel" ? 1000 : 12000}
                  max={period === "mensuel" ? 15000 : 180000}
                  step={period === "mensuel" ? 50 : 500}
                  value={Math.min(parseFloat(amount) || 0, period === "mensuel" ? 15000 : 180000)}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-3 w-full accent-[#0d4f3c]"
                  aria-label="Curseur salaire"
                />
                {/* Presets */}
                <div className="mt-3 flex flex-wrap gap-2">
                  {(mode === "brut-to-net" ? PRESETS_BRUT : PRESETS_NET).map((p) => {
                    const presetVal = period === "annuel" ? Math.round(p.value * 12 * 100) / 100 : p.value;
                    const isActive = parseFloat(amount) === presetVal;
                    return (
                      <button
                        key={p.label}
                        onClick={() => setAmount(String(presetVal))}
                        className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-all hover:opacity-80"
                        style={{
                          borderColor: isActive ? "var(--primary)" : "var(--border)",
                          color: isActive ? "var(--primary)" : "var(--muted)",
                          background: isActive ? "rgba(13,79,60,0.06)" : "transparent",
                        }}
                      >
                        {p.label}{" "}
                        <span style={{ color: isActive ? "var(--primary)" : "var(--accent)", fontFamily: "var(--font-display)" }}>
                          {fmt(presetVal)} €
                        </span>
                      </button>
                    );
                  })}
                </div>
                {isHighMonthly && period === "mensuel" && (
                  <button
                    onClick={() => {
                      setAmount(String(Math.round(rawVal)));
                      setPeriod("annuel");
                    }}
                    className="mt-2 w-full rounded-lg px-3 py-2 text-left text-xs"
                    style={{ background: "#fef3cd", color: "#856404" }}
                  >
                    💡 {fmt(rawVal)} &euro;/mois semble élevé. Vous vouliez dire{" "}
                    <strong>{fmt(rawVal)} &euro;/an</strong> ? Cliquez ici pour corriger.
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Statut</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {Object.entries(RATES).map(([key, { label }]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="salaire-situation" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Situation</label>
                  <select
                    id="salaire-situation"
                    value={couple ? "couple" : "seul"}
                    onChange={(e) => {
                      const estCouple = e.target.value === "couple";
                      setCouple(estCouple);
                      if (estCouple && (parseFloat(parts) || 1) < 2) setParts("2");
                      if (!estCouple && parts === "2") setParts("1");
                    }}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <option value="seul">Personne seule</option>
                    <option value="couple">Couple marié ou pacsé</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Parts fiscales</label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    value={parts}
                    onChange={(e) => setParts(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm"
                    style={{ borderColor: "var(--border)" }}
                  />
                </div>
              </div>
              {!couple && nbParts >= 1.5 && (
                <label className="mt-4 flex items-start gap-2 text-sm" style={{ color: "var(--foreground)" }}>
                  <input
                    type="checkbox"
                    checked={parentIsole}
                    onChange={(e) => setParentIsole(e.target.checked)}
                    className="mt-0.5 h-4 w-4"
                    style={{ accentColor: "var(--primary)" }}
                  />
                  <span>
                    Parent isolé (case T)
                    <span className="block text-xs" style={{ color: "var(--muted)" }}>
                      Vous vivez seul avec vos enfants à charge (2 parts avec 1 enfant en garde exclusive).
                    </span>
                  </span>
                </label>
              )}
              {!couple && nbParts >= 2 && !parentIsole && (
                <p className="mt-3 rounded-lg border-l-4 px-3 py-2 text-xs" style={{ borderColor: "var(--accent)", background: "var(--surface-alt)", color: "var(--foreground)" }}>
                  Marié ou pacsé ? Choisissez « Couple » : une personne seule avec 2 parts ou plus est soumise au
                  plafonnement du quotient familial. Si vous élevez seul vos enfants, cochez « Parent isolé ».
                </p>
              )}
            </div>

            {/* Results */}
            <div className="animate-scale-in stagger-2 rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                Résultats
              </h2>
              {/* Visualisation donut + détail */}
              <div className="mt-5 grid gap-6 sm:grid-cols-[180px_1fr] sm:items-center">
                <div className="flex justify-center">
                  <DonutChart
                    cotisations={charges}
                    impot={monthlyTax}
                    net={netApresImpot}
                    brut={brut}
                  />
                </div>
                <div className="space-y-1">
                  <Row label="Salaire brut mensuel" value={`${fmt(brut)} €`} />
                  <Row label="Cotisations salariales" value={`- ${fmt(charges)} €`} sub dotColor="#dc2626" />
                  <Row label="Salaire net avant impôt" value={`${fmt(net)} €`} highlight />
                  <Row label="Impôt sur le revenu (estimation)" value={`- ${fmt(monthlyTax)} €`} sub dotColor="#e8963e" />
                  <Row label="Salaire net en poche" value={`${fmt(netApresImpot)} €`} highlight primary dotColor="#0d4f3c" />
                </div>
              </div>

              {/* TMI + repere SMIC */}
              {netApresImpot > 0 && (
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Tranche marginale d&apos;imposition
                    </p>
                    <p className="mt-1 text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: tmi >= 30 ? "#dc2626" : "var(--primary)" }}>
                      {tmi}%
                    </p>
                    <p className="mt-1 text-[11px]" style={{ color: "var(--muted)" }}>
                      {tmi === 0 && "Vous n'êtes pas imposable."}
                      {tmi === 11 && "Tranche basse — chaque euro additionnel est taxé à 11%."}
                      {tmi === 30 && "Tranche intermédiaire — optimisez vos déductions (PER, dons)."}
                      {tmi === 41 && "Tranche haute — pensez au PER, FCPI/FIP."}
                      {tmi === 45 && "Tranche maximale — stratégie patrimoniale recommandée."}
                    </p>
                  </div>
                  <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Repère vs SMIC 2026
                    </p>
                    <p className="mt-1 text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: auSmic || vsSmic >= 0 ? "var(--primary)" : "#dc2626" }}>
                      {auSmic ? "≈ SMIC" : `${vsSmic >= 0 ? "+" : ""}${vsSmic.toFixed(0)}%`}
                    </p>
                    <p className="mt-1 text-[11px]" style={{ color: "var(--muted)" }}>
                      {net >= NET_D9_PRIVE && `Parmi les 10 % les mieux payés du privé (plus de ${NET_D9_PRIVE.toLocaleString("fr-FR")} € net, Insee 2025).`}
                      {net >= NET_MEDIAN_PRIVE && net < NET_D9_PRIVE && `Au-dessus du salaire médian du privé (${NET_MEDIAN_PRIVE.toLocaleString("fr-FR")} € net, Insee 2025).`}
                      {net < NET_MEDIAN_PRIVE && auSmic && `Au niveau du SMIC : le net officiel est de ${fmt(SMIC_NET_2026)} € (l'outil applique un taux moyen de ${Math.round(rate * 100)} %).`}
                      {net < NET_MEDIAN_PRIVE && !auSmic && vsSmic >= 0 && `Au-dessus du SMIC (${fmt(SMIC_BRUT_2026)} € brut, ${fmt(SMIC_NET_2026)} € net).`}
                      {net < NET_MEDIAN_PRIVE && !auSmic && vsSmic < 0 && `En dessous du SMIC (${fmt(SMIC_BRUT_2026)} € brut, ${fmt(SMIC_NET_2026)} € net).`}
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                  Récapitulatif annuel
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
                  <span style={{ color: "var(--muted)" }}>Brut annuel</span>
                  <span className="text-right font-semibold">{fmt(brut * 12)} &euro;</span>
                  <span style={{ color: "var(--muted)" }}>Net annuel avant impôt</span>
                  <span className="text-right font-semibold">{fmt(net * 12)} &euro;</span>
                  <span style={{ color: "var(--muted)" }}>Impôt annuel (estimation)</span>
                  <span className="text-right font-semibold">{fmt(annualTax)} &euro;</span>
                  <span style={{ color: "var(--muted)" }}>Net annuel après impôt</span>
                  <span className="text-right text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                    {fmt(netApresImpot * 12)} &euro;
                  </span>
                </div>
              </div>
            </div>

            {/* Cross-link CTAs */}
            <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                Vous pourriez aussi vouloir
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <CrossLinkCard
                  href="/outils/freelance-vs-cdi"
                  emoji="💼"
                  title="Comparer CDI / Freelance"
                  desc="Quel TJM pour égaliser votre net ?"
                />
                <CrossLinkCard
                  href="/outils/simulateur-impot"
                  emoji="📋"
                  title="Simulateur impôt 2026"
                  desc="Barème officiel + TMI détaillé"
                />
                <CrossLinkCard
                  href="/outils/capacite-emprunt"
                  emoji="🏠"
                  title="Capacité d'emprunt"
                  desc="Mensualité max selon HCSF 35%"
                />
              </div>
            </div>

            <ToolHowToSection
              title="Comment calculer votre salaire net en 4 étapes"
              description="Le calculateur applique les taux moyens de cotisations salariales 2026 par statut et intègre une estimation du prélèvement à la source."
              steps={[
                {
                  name: "Choisir votre statut",
                  text:
                    "Non-cadre privé (~22 % de cotisations salariales), cadre privé (~25 %), fonction publique (~19 %). Ce sont des moyennes : l'écart entre cadre et non-cadre vient surtout de la prévoyance et de cotisations propres aux cadres (détail dans la FAQ).",
                },
                {
                  name: "Saisir votre salaire brut",
                  text:
                    "Indiquez le brut mensuel (ce qui figure en haut de votre fiche de paie, avant cotisations). Pour un brut annuel, divisez par 12. Pour 13 mois ou primes, calculez d'abord le brut moyen mensuel.",
                },
                {
                  name: "Renseigner votre situation fiscale",
                  text:
                    "Nombre de parts fiscales (1 pour célibataire, 2 pour couple, +0,5 ou +1 par enfant à charge selon le rang). Indiquez aussi si vous êtes seul ou en couple marié ou pacsé. Le calculateur estime l'impôt annuel en appliquant le barème progressif 2026 sur le revenu net imposable (net + CSG non déductible et CRDS, puis abattement de 10% pour frais professionnels), avec le quotient familial, son plafonnement (y compris la case T des parents isolés) et la décote pour les revenus modestes.",
                },
                {
                  name: "Lire le résultat",
                  text:
                    "Le calculateur affiche le net avant impôt, le prélèvement à la source estimé et le net 'en poche' après impôt. Pour un calcul précis, comparez avec votre dernière fiche de paie ou votre avis d'imposition.",
                },
              ]}
            />

            <section
              className="rounded-xl border p-6 md:p-8 shadow-sm"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}
            >
              <h2
                className="text-2xl md:text-3xl font-extrabold"
                style={{ fontFamily: "var(--font-display)", color: "var(--foreground)" }}
              >
                Comment passer du brut au net en France
              </h2>

              <div className="mt-4 space-y-4 leading-relaxed" style={{ color: "var(--foreground)" }}>
                <p>
                  Pour convertir un salaire brut en net, il faut déduire les cotisations salariales.
                  Le taux varie selon votre statut :
                </p>
                <ul className="ml-6 list-disc space-y-1" style={{ color: "var(--muted)" }}>
                  <li><strong style={{ color: "var(--foreground)" }}>Non-cadre privé</strong> : ~22 % de charges (coefficient 0,78)</li>
                  <li><strong style={{ color: "var(--foreground)" }}>Cadre privé</strong> : ~25 % de charges (coefficient 0,75)</li>
                  <li><strong style={{ color: "var(--foreground)" }}>Fonction publique</strong> : ~19 % de charges (coefficient 0,81, approximatif)</li>
                </ul>
                <p>
                  <strong>Formule simplifiée</strong> : Salaire net = Salaire brut x (1 - taux de cotisations).
                  Exemple : 3 000 € brut non-cadre = 2 340 € net avant impôt. Au SMIC, le taux réel est
                  plus faible (environ 21 %) : 1 897,35 € brut donnent 1 501,94 € net (service-public.gouv.fr).
                </p>
                <p>
                  <strong>Le PAS depuis 2019.</strong> L&apos;impôt sur le revenu est prélevé
                  directement sur le salaire via le prélèvement à la source. Le taux est calculé
                  par la DGFiP en fonction de votre dernière déclaration. Vous pouvez le moduler à
                  tout moment sur impots.gouv.fr en cas de changement de situation (mariage,
                  naissance, perte d&apos;emploi).
                </p>
                <p>
                  <strong>Source.</strong> Taux moyens 2026 issus des barèmes URSSAF, AGIRC-ARRCO,
                  CSG/CRDS et barème progressif IR (DGFiP). Pour un calcul exact, votre bulletin de
                  paie reste la référence.
                </p>
              </div>
            </section>

            <ToolFaqSection
              intro="Les questions les plus fréquentes sur le calcul du salaire net en France."
              items={[
                {
                  question: "Comment calculer son salaire net en 2026 ?",
                  answer:
                    "En 2026, pour obtenir votre salaire net à partir du brut, appliquez le taux de cotisations salariales correspondant à votre statut. Pour un salarié non-cadre du secteur privé, déduisez environ 22 % du salaire brut. Pour un cadre, comptez environ 25 %. Les fonctionnaires ont un taux plus faible, autour de 19 % (approximatif, selon la part de primes). Le prélèvement à la source de l'impôt sur le revenu est ensuite retranché pour obtenir le net 'en poche'.",
                },
                {
                  question: "Quelle différence entre salaire brut et net ?",
                  answer:
                    "Le salaire brut est la rémunération totale avant toute déduction. Le salaire net est ce que vous percevez réellement après déduction des cotisations salariales (retraite de base et complémentaire, CSG, CRDS, et selon l'entreprise mutuelle et prévoyance). En France, la différence représente environ 19 % à 25 % du brut selon votre statut. Depuis 2019, le net 'après impôt' figurant sur votre fiche de paie tient également compte du prélèvement à la source.",
                },
                {
                  question: "Quel est le taux de charges salariales en 2026 ?",
                  answer:
                    "En 2026, les cotisations salariales représentent en moyenne 22 % du salaire brut pour un non-cadre et 25 % pour un cadre dans le secteur privé. Ces charges incluent la CSG (9,2 % dont 6,8 % déductibles), la CRDS (0,5 %), les cotisations retraite de base et complémentaire, ainsi que la mutuelle et la prévoyance d'entreprise. Le salarié ne paie plus de cotisation maladie ni chômage (sauf maladie en Alsace-Moselle). Les taux exacts dépendent de votre convention collective et de votre tranche de salaire.",
                },
                {
                  question: "Comment est calculé le prélèvement à la source ?",
                  answer:
                    "Le prélèvement à la source (PAS) est prélevé chaque mois directement sur votre salaire par votre employeur. Le taux est calculé par l'administration fiscale en fonction de votre dernière déclaration de revenus. Il tient compte de l'ensemble de vos revenus et de votre situation familiale (nombre de parts fiscales). Vous pouvez demander une modulation de votre taux à tout moment sur impots.gouv.fr si votre situation change.",
                },
                {
                  question: "Pourquoi mon salaire net diminue-t-il quand je passe cadre ?",
                  answer:
                    "Le statut cadre s'accompagne de cotisations supplémentaires, notamment la cotisation APEC, la contribution d'équilibre technique (CET) et la prévoyance cadre, ainsi que la tranche 2 de retraite complémentaire au-delà du plafond de la Sécurité sociale (cadres et non-cadres cotisent tous à l'AGIRC-ARRCO). À salaire brut égal, un cadre touche donc légèrement moins en net qu'un non-cadre, mais bénéficie en contrepartie d'une meilleure retraite et de protections sociales étendues.",
                },
                {
                  question: "Comment calculer son salaire annuel net ?",
                  answer:
                    "Multipliez votre net mensuel par 12 (ou 13 si vous avez un 13e mois). Attention : pour un calcul précis, n'oubliez pas les primes (intéressement, participation, ancienneté), qui peuvent être soumises à des règles fiscales différentes (PEE, PER collectif).",
                },
                {
                  question: "Le calculateur garde-t-il mes données ?",
                  answer:
                    "Non. Tous les calculs sont effectués localement dans votre navigateur. Aucune donnée saisie (salaire, statut, situation familiale) n'est envoyée à un serveur ni stockée. L'outil fonctionne sans inscription.",
                },
              ]}
            />
          </div>

          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--accent)" }}>À propos</h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                Ce calculateur utilise les taux moyens de cotisations salariales en France.
                Les résultats sont des estimations. Consultez votre bulletin de paie pour un calcul précis.
              </p>
            </div>
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}

function Row({
  label,
  value,
  highlight,
  primary,
  dotColor,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  primary?: boolean;
  sub?: boolean;
  dotColor?: string;
}) {
  return (
    <div
      className="flex items-center justify-between rounded-lg px-4 py-3"
      style={highlight ? { background: "var(--surface-alt)" } : {}}
    >
      <span className="flex items-center gap-2 text-sm" style={{ color: "var(--muted)" }}>
        {dotColor && (
          <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: dotColor }} />
        )}
        {label}
      </span>
      <span
        className={`font-semibold ${primary ? "text-xl" : ""}`}
        style={{
          color: primary ? "var(--primary)" : "var(--foreground)",
          fontFamily: primary ? "var(--font-display)" : undefined,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function DonutChart({
  cotisations,
  impot,
  net,
  brut,
}: {
  cotisations: number;
  impot: number;
  net: number;
  brut: number;
}) {
  const r = 60;
  const c = 2 * Math.PI * r;
  const stroke = 22;
  const total = brut > 0 ? brut : 1;
  const cotPct = Math.max(0, cotisations) / total;
  const impotPct = Math.max(0, impot) / total;
  const netPct = Math.max(0, net) / total;
  const cotLen = cotPct * c;
  const impotLen = impotPct * c;
  const netLen = netPct * c;
  return (
    <svg width="160" height="160" viewBox="-80 -80 160 160" role="img" aria-label="Répartition du salaire brut">
      <circle cx="0" cy="0" r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
      <g transform="rotate(-90)">
        <circle
          cx="0"
          cy="0"
          r={r}
          fill="none"
          stroke="#dc2626"
          strokeWidth={stroke}
          strokeDasharray={`${cotLen} ${c}`}
          strokeLinecap="butt"
        />
        <circle
          cx="0"
          cy="0"
          r={r}
          fill="none"
          stroke="#e8963e"
          strokeWidth={stroke}
          strokeDasharray={`${impotLen} ${c}`}
          strokeDashoffset={-cotLen}
          strokeLinecap="butt"
        />
        <circle
          cx="0"
          cy="0"
          r={r}
          fill="none"
          stroke="#0d4f3c"
          strokeWidth={stroke}
          strokeDasharray={`${netLen} ${c}`}
          strokeDashoffset={-(cotLen + impotLen)}
          strokeLinecap="butt"
        />
      </g>
      <text
        x="0"
        y="-4"
        textAnchor="middle"
        fontSize="10"
        fill="var(--muted)"
        style={{ fontFamily: "var(--font-body)" }}
      >
        Net en poche
      </text>
      <text
        x="0"
        y="14"
        textAnchor="middle"
        fontSize="16"
        fontWeight="700"
        fill="var(--primary)"
        style={{ fontFamily: "var(--font-display)" }}
      >
        {Math.round(netPct * 100)}%
      </text>
    </svg>
  );
}

function CrossLinkCard({
  href,
  emoji,
  title,
  desc,
}: {
  href: string;
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-3 rounded-xl border p-4 transition-all hover:shadow-sm"
      style={{ borderColor: "var(--border)", background: "var(--surface-alt)" }}
    >
      <span className="text-2xl" aria-hidden>
        {emoji}
      </span>
      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-semibold transition-colors group-hover:text-[#0d4f3c]"
          style={{ color: "var(--foreground)" }}
        >
          {title} <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">&rarr;</span>
        </p>
        <p className="mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
          {desc}
        </p>
      </div>
    </Link>
  );
}
