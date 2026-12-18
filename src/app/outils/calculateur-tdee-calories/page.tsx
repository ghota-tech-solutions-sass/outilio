"use client";

import { useState, useMemo } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";
import ToolFaqSection from "@/components/ToolFaqSection";
import ToolHowToSection from "@/components/ToolHowToSection";

const ACTIVITY_LEVELS = [
  { label: "Sédentaire (bureau, peu d\u2019exercice)", factor: 1.2 },
  { label: "Léger (exercice 1-3 jours/sem.)", factor: 1.375 },
  { label: "Modéré (exercice 3-5 jours/sem.)", factor: 1.55 },
  { label: "Actif (exercice 6-7 jours/sem.)", factor: 1.725 },
  { label: "Très actif (sport intense quotidien)", factor: 1.9 },
];

export default function CalculateurTDEE() {
  const [age, setAge] = useState("30");
  const [sexe, setSexe] = useState<"homme" | "femme">("homme");
  const [poids, setPoids] = useState("75");
  const [taille, setTaille] = useState("175");
  const [activite, setActivite] = useState(2);

  const results = useMemo(() => {
    const a = parseFloat(age) || 0;
    const p = parseFloat(poids) || 0;
    const t = parseFloat(taille) || 0;

    if (a <= 0 || p <= 0 || t <= 0) return null;
    // Mifflin-St Jeor a ete etablie sur des adultes de 19 a 78 ans.
    if (a < 18 || a > 80) return { horsAge: true as const, horsBornes: false as const };
    // Taille saisie en metres (1,75) ou valeurs aberrantes : pas de calcul.
    if (t < 100 || t > 250 || p < 30 || p > 300) return { horsAge: false as const, horsBornes: true as const };

    const bmr =
      sexe === "homme"
        ? 10 * p + 6.25 * t - 5 * a + 5
        : 10 * p + 6.25 * t - 5 * a - 161;
    if (bmr <= 0) return { horsAge: false as const, horsBornes: true as const };

    const tdee = bmr * ACTIVITY_LEVELS[activite].factor;
    const imc = p / Math.pow(t / 100, 2);
    // Pas d'objectif de perte si l'IMC est deja sous 18,5 (insuffisance ponderale, OMS / ameli).
    const imcBas = imc < 18.5;
    // Jamais d'objectif de perte sous le metabolisme de base.
    const perte = Math.max(bmr, tdee - 500);
    const deficit = tdee - perte;
    // Marge trop faible : aucun chiffre de perte n'est propose.
    const margeFaible = !imcBas && deficit < 200;
    const plancher = !imcBas && !margeFaible && deficit < 500;
    const perteAffichee = !imcBas && !margeFaible;
    const prise = tdee + 500;

    // Exemple 20/45/35 (dans les reperes ANSES en % de l'apport). Les proteines sont
    // plafonnees a 2,2 g/kg/jour pour les profils legers tres actifs ; le reste va aux glucides.
    const proteines = Math.min((tdee * 0.2) / 4, 2.2 * p);
    const lipides = (tdee * 0.35) / 9;
    const glucides = (tdee - proteines * 4 - lipides * 9) / 4;
    const proteinesParKg = proteines / p;

    return {
      horsAge: false as const, horsBornes: false as const, bmr, tdee, imc, imcBas, perte, deficit,
      margeFaible, plancher, perteAffichee, prise, proteines, glucides, lipides, proteinesParKg,
    };
  }, [age, sexe, poids, taille, activite]);

  const fmt = (n: number) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  const fmt1 = (n: number) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pct = (kcal: number, total: number) => Math.round((kcal / total) * 100);

  return (
    <>
      <section className="atelier-time">
        <div className="atelier-wrap">
          <p className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Santé</p>
          <h1>Calculateur <span style={{ color: "var(--primary)" }}>TDEE / Calories</span></h1>
          <p className="tool-intro">Estimez votre dépense énergétique totale et vos besoins caloriques journaliers avec la formule Mifflin-St Jeor.</p>
        </div>
      </section>

      <div className="atelier-wrap atelier-workbench py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">
            {/* Inputs */}
            <div className="atelier-workbench-panel rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="calculateur-tdee-calories-age" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Âge (ans)</label>
                  <input id="calculateur-tdee-calories-age" type="number" value={age} onChange={(e) => setAge(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-4 text-2xl font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Sexe</label>
                  <div className="mt-2 flex gap-2">
                    <button aria-pressed={sexe === "homme"} onClick={() => setSexe("homme")}
                      className="flex-1 rounded-xl border px-4 py-4 text-sm font-bold transition-colors"
                      style={{
                        borderColor: sexe === "homme" ? "var(--primary)" : "var(--border)",
                        background: sexe === "homme" ? "var(--primary)" : "transparent",
                        color: sexe === "homme" ? "#fff" : "var(--foreground)",
                      }}>
                      Homme
                    </button>
                    <button aria-pressed={sexe === "femme"} onClick={() => setSexe("femme")}
                      className="flex-1 rounded-xl border px-4 py-4 text-sm font-bold transition-colors"
                      style={{
                        borderColor: sexe === "femme" ? "var(--primary)" : "var(--border)",
                        background: sexe === "femme" ? "var(--primary)" : "transparent",
                        color: sexe === "femme" ? "#fff" : "var(--foreground)",
                      }}>
                      Femme
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="calculateur-tdee-calories-poids" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Poids (kg)</label>
                  <input id="calculateur-tdee-calories-poids" type="number" value={poids} onChange={(e) => setPoids(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-4 text-2xl font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
                <div>
                  <label htmlFor="calculateur-tdee-calories-taille" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Taille (cm)</label>
                  <input id="calculateur-tdee-calories-taille" type="number" value={taille} onChange={(e) => setTaille(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-4 text-2xl font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="calculateur-tdee-calories-activite" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Niveau d&apos;activité</label>
                <select id="calculateur-tdee-calories-activite" value={activite} onChange={(e) => setActivite(Number(e.target.value))}
                  className="mt-2 w-full rounded-xl border px-4 py-4 text-sm font-medium" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                  {ACTIVITY_LEVELS.map((level, i) => (
                    <option key={i} value={i}>{level.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {results?.horsAge && (
              <div className="rounded-2xl border p-6 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                <p className="text-sm font-medium" style={{ color: "#dc2626" }}>
                  Ce calculateur est prévu pour les adultes de 18 à 80 ans. En dehors de cette
                  tranche, demandez conseil à un professionnel de santé.
                </p>
              </div>
            )}

            {results?.horsBornes && (
              <div className="rounded-2xl border p-6 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                <p className="text-sm font-medium" style={{ color: "#dc2626" }}>
                  Vérifiez vos saisies : taille en centimètres (100 à 250), poids en kilos (30 à 300).
                </p>
              </div>
            )}

            {/* Results */}
            {results && !results.horsAge && !results.horsBornes && (
              <>
                <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-8 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>Votre TDEE</p>
                  <p className="mt-3 text-6xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                    {fmt(results.tdee)}
                  </p>
                  <p className="mt-1 text-sm font-medium" style={{ color: "var(--muted)" }}>calories / jour</p>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="atelier-workbench-result rounded-2xl border p-5 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Métabolisme de base</p>
                    <p className="mt-2 text-2xl font-bold" style={{ fontFamily: "var(--font-display)" }}>{fmt(results.bmr)}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>kcal</p>
                  </div>
                  <div className="atelier-workbench-result rounded-2xl border p-5 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Maintien</p>
                    <p className="mt-2 text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#16a34a" }}>{fmt(results.tdee)}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>kcal</p>
                  </div>
                  <div className="atelier-workbench-result rounded-2xl border p-5 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Perte de poids</p>
                    <p className="mt-2 text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#f59e0b" }}>{results.perteAffichee ? fmt(results.perte) : "\u2014"}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{results.perteAffichee ? <>kcal (-{fmt(results.deficit)})</> : "non proposé"}</p>
                  </div>
                  <div className="atelier-workbench-result rounded-2xl border p-5 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Prise de masse</p>
                    <p className="mt-2 text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#3b82f6" }}>{fmt(results.prise)}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>kcal (+500)</p>
                  </div>
                </div>

                {(results.imcBas || results.margeFaible || results.plancher) && (
                  <p className="rounded-2xl border p-4 text-sm leading-relaxed" style={{ borderColor: "#f59e0b", background: "rgba(245,158,11,0.05)", color: "var(--foreground)" }}>
                    {results.imcBas ? (
                      <>
                        Votre IMC ({fmt1(results.imc)}) est déjà bas : cet outil ne propose pas
                        d&apos;objectif de perte de poids. Parlez-en à votre médecin.
                      </>
                    ) : results.margeFaible ? (
                      <>
                        Votre apport de maintien est proche de votre métabolisme de base : cet outil ne
                        propose pas d&apos;objectif de perte chiffré, car il ne descend jamais sous ce
                        métabolisme. Bouger davantage augmente cette marge. Pour un objectif adapté,
                        demandez conseil à un médecin ou à un diététicien-nutritionniste.
                      </>
                    ) : (
                      <>
                        Pour ne pas descendre sous votre métabolisme de base, le déficit est limité à
                        {" "}{fmt(results.deficit)} kcal/jour (soit environ {fmt1((results.deficit * 7) / 7700)} kg
                        par semaine). Bouger davantage augmente cette marge. Pour un objectif plus rapide,
                        faites-vous accompagner par un médecin ou un diététicien-nutritionniste.
                      </>
                    )}
                  </p>
                )}

                {/* Macros */}
                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Exemple de répartition dans les repères ANSES (maintien)</h2>
                  <div className="mt-4 grid grid-cols-3 gap-4">
                    <div className="rounded-xl p-4 text-center" style={{ background: "var(--surface-alt)" }}>
                      <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Protéines ({pct(results.proteines * 4, results.tdee)} %)</p>
                      <p className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#ef4444" }}>{fmt(results.proteines)}g</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{fmt(results.proteines * 4)} kcal</p>
                    </div>
                    <div className="rounded-xl p-4 text-center" style={{ background: "var(--surface-alt)" }}>
                      <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Glucides ({pct(results.glucides * 4, results.tdee)} %)</p>
                      <p className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#f59e0b" }}>{fmt(results.glucides)}g</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{fmt(results.glucides * 4)} kcal</p>
                    </div>
                    <div className="rounded-xl p-4 text-center" style={{ background: "var(--surface-alt)" }}>
                      <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Lipides ({pct(results.lipides * 9, results.tdee)} %)</p>
                      <p className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#16a34a" }}>{fmt(results.lipides)}g</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{fmt(results.lipides * 9)} kcal</p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                    Simple exemple. Les repères de l&apos;ANSES pour la population générale sont :
                    protéines 10 à 20 %, lipides 35 à 40 %, glucides 40 à 55 % de l&apos;apport
                    énergétique. Ici, les protéines représentent environ {fmt1(results.proteinesParKg)} g
                    par kg de poids (référence nutritionnelle ANSES pour l&apos;adulte en bonne
                    santé : 0,83 g/kg/jour).
                  </p>
                </div>
              </>
            )}

            {/* SEO Content */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Qu&apos;est-ce que le TDEE ?</h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>Le TDEE (Total Daily Energy Expenditure) représente la dépense énergétique totale quotidienne, c&apos;est-à-dire le nombre de calories que votre corps brûle en 24 heures. Il comprend le métabolisme de base (BMR), la thermogenèse alimentaire et l&apos;activité physique.</p>
                <p><strong className="text-[var(--foreground)]">Formule Mifflin-St Jeor</strong> : l&apos;une des équations les plus utilisées pour estimer le métabolisme de base (forme arrondie des coefficients ci-dessous).</p>
                <ul className="ml-4 list-disc space-y-1">
                  <li><strong className="text-[var(--foreground)]">Homme</strong> : BMR = 10 x poids (kg) + 6,25 x taille (cm) - 5 x âge + 5</li>
                  <li><strong className="text-[var(--foreground)]">Femme</strong> : BMR = 10 x poids (kg) + 6,25 x taille (cm) - 5 x âge - 161</li>
                </ul>
                <p>Le BMR est ensuite multiplié par un facteur d&apos;activité (de 1,2 pour sédentaire à 1,9 pour très actif) pour obtenir le TDEE. Pour perdre du poids, l&apos;outil propose un déficit de 500 kcal/jour (environ 0,5 kg/semaine), ou moins si cela ferait passer sous le métabolisme de base. Pour prendre de la masse, un surplus de 500 kcal/jour.</p>
              </div>
            </div>

            <div className="rounded-2xl border-l-4 p-5" style={{ background: "var(--surface-alt)", borderColor: "var(--accent)" }}>
              <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)" }}>
                <strong>Avertissement médical.</strong> Cet outil fournit une estimation à titre
                informatif. Pour un suivi nutritionnel personnalisé, consultez un professionnel de
                santé (médecin, diététicien-nutritionniste). Les besoins réels peuvent varier selon
                le métabolisme individuel, la composition corporelle, l&apos;état de santé ou
                d&apos;éventuelles pathologies.
              </p>
            </div>

            <ToolHowToSection
              title="Comment utiliser ce calculateur TDEE"
              description="Estimez vos besoins caloriques journaliers en trois étapes, avec la formule Mifflin-St Jeor, l'une des équations de référence pour le métabolisme de base."
              steps={[
                {
                  name: "Renseignez vos données morphologiques",
                  text:
                    "Saisissez votre âge, sexe, poids (kg) et taille (cm). Ces paramètres permettent de calculer votre métabolisme de base (BMR) avec la formule Mifflin-St Jeor : 10 x poids + 6,25 x taille - 5 x âge, +5 pour les hommes et -161 pour les femmes. Le BMR représente l'énergie dépensée au repos complet.",
                },
                {
                  name: "Sélectionnez votre niveau d'activité",
                  text:
                    "Choisissez parmi 5 niveaux : sédentaire (1,2), léger (1,375), modéré (1,55), actif (1,725), très actif (1,9). Soyez honnête : surestimer son activité est l'erreur la plus fréquente et fausse tout le calcul. Le TDEE = BMR x facteur d'activité.",
                },
                {
                  name: "Lisez vos objectifs (maintien, perte, prise)",
                  text:
                    "L'outil affiche le TDEE de maintien, un objectif de perte de poids : TDEE - 500 kcal (environ 0,5 kg/semaine), ou moins si cela ferait passer sous le métabolisme de base (aucun objectif de perte n'est proposé si l'IMC est inférieur à 18,5), et le TDEE + 500 kcal pour une prise de masse. L'exemple de répartition (environ 20 % de protéines, 45 % de glucides, 35 % de lipides) reste dans les repères ANSES pour la population générale : 10-20 % de protéines, 35-40 % de lipides et 40-55 % de glucides.",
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
                Cas d&apos;usage du calculateur TDEE
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border p-4" style={{ borderColor: "var(--border)" }}>
                  <h3 className="font-semibold" style={{ color: "var(--foreground)" }}>
                    Perte de poids progressive
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    Femme 35 ans, 70 kg, 165 cm, activité modérée : TDEE environ 2 160 kcal. Avec un
                    déficit de 500 kcal/jour (objectif 1 660 kcal), perte attendue d&apos;environ 0,5
                    kg/semaine, soit 2 kg/mois. Refaire le calcul tous les 3 à 5 kg perdus et faire un
                    point avec un professionnel de santé si la perte se prolonge.
                  </p>
                </div>
                <div className="rounded-lg border p-4" style={{ borderColor: "var(--border)" }}>
                  <h3 className="font-semibold" style={{ color: "var(--foreground)" }}>
                    Prise de masse en musculation
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    Homme 25 ans, 75 kg, 180 cm, modéré (4 entraînements/sem) : TDEE environ 2 700
                    kcal. Pour prendre de la masse musculaire, surplus de 300-500 kcal/jour avec un
                    apport protéique de 1,6 à 2 g/kg de poids (soit 120-150 g/jour ici). Une prise
                    saine vise 0,2 à 0,4 kg/semaine.
                  </p>
                </div>
                <div className="rounded-lg border p-4" style={{ borderColor: "var(--border)" }}>
                  <h3 className="font-semibold" style={{ color: "var(--foreground)" }}>
                    Suivi diététique au quotidien
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    Connaître son TDEE de maintien permet de calibrer ses applications de suivi
                    (Yazio, MyFitnessPal, Lifesum). Cela donne un plafond calorique à ne pas
                    dépasser, et permet d&apos;ajuster en cas de plateau (recalculer si poids change
                    de plus de 3-5 kg).
                  </p>
                </div>
                <div className="rounded-lg border p-4" style={{ borderColor: "var(--border)" }}>
                  <h3 className="font-semibold" style={{ color: "var(--foreground)" }}>
                    Reprise sportive ou changement d&apos;activité
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    Si vous passez d&apos;un mode de vie sédentaire (1,2) à actif (1,725), votre
                    TDEE peut augmenter de 600 à 1 000 kcal/jour. Un recalcul est utile pour ajuster
                    son alimentation et éviter une fonte musculaire involontaire ou une fatigue
                    chronique liées à un apport insuffisant.
                  </p>
                </div>
              </div>
            </section>

            <section
              className="rounded-xl border p-6 md:p-8 shadow-sm"
              style={{ background: "var(--surface-alt)", borderColor: "var(--border)" }}
            >
              <h2
                className="text-2xl md:text-3xl font-extrabold"
                style={{ fontFamily: "var(--font-display)", color: "var(--foreground)" }}
              >
                À savoir sur le TDEE et les calories
              </h2>

              <div className="mt-4 space-y-4 leading-relaxed" style={{ color: "var(--foreground)" }}>
                <p>
                  <strong>La formule Mifflin-St Jeor (1990) est souvent recommandée</strong> pour les
                  adultes. Établie sur 498 personnes de 19 à 78 ans, elle est jugée plus fiable que
                  l&apos;ancienne Harris-Benedict (1919), qui surestimait le métabolisme d&apos;environ
                  5 % dans cette étude, et que la formule Katch-McArdle (nécessite la masse maigre,
                  rarement disponible). Elle reste une estimation : l&apos;écart individuel peut être
                  notable.
                </p>
                <p>
                  <strong>TDEE = BMR x Facteur d&apos;activité (FA).</strong> FA = 1,2 (sédentaire,
                  bureau, peu d&apos;exercice), 1,375 (léger, 1-3 entraînements/sem), 1,55 (modéré,
                  3-5 entraînements/sem), 1,725 (actif, 6-7 entraînements/sem), 1,9 (très actif,
                  sport intense quotidien ou métier physique). Surestimer son FA est l&apos;erreur
                  numéro 1 qui empêche la perte de poids.
                </p>
                <p>
                  <strong>Un déficit de 500 kcal/jour est un repère courant</strong>, soit environ
                  0,5 kg/semaine de perte (1 kg de graisse = 7 700 kcal). Le calculateur ne propose
                  jamais un objectif sous votre métabolisme de base. Au-delà de 1 000 kcal/jour de
                  déficit, le corps active des mécanismes de protection : perte de masse musculaire,
                  ralentissement du métabolisme (effet yoyo), troubles hormonaux. Pour les personnes
                  en situation d&apos;obésité, la HAS retient des objectifs réalistes, avec en moyenne
                  une perte de 1 à 2 kg par mois, fixés avec le médecin.
                </p>
                <p>
                  <strong>Le TDEE n&apos;inclut pas tous les facteurs individuels.</strong>
                  Génétique, microbiote, qualité du sommeil, stress, conditions médicales (thyroïde,
                  diabète, syndrome ovarien polykystique), grossesse ou allaitement modifient
                  significativement les besoins réels. Cet outil donne un point de départ, pas une
                  prescription. Un diététicien-nutritionniste est indispensable en cas de
                  pathologie ou d&apos;objectif précis.
                </p>
              </div>
            </section>

            <ToolFaqSection
              intro="Les questions fréquentes sur le TDEE, le BMR et les besoins caloriques journaliers."
              items={[
                {
                  question: "Quelle est la différence entre BMR et TDEE ?",
                  answer:
                    "Le BMR (Basal Metabolic Rate) est l'énergie dépensée au repos complet pour maintenir les fonctions vitales (respiration, circulation, régulation thermique). Le TDEE inclut le BMR plus l'énergie dépensée par l'activité physique et la digestion (thermogenèse). Le TDEE est toujours supérieur au BMR.",
                },
                {
                  question: "Combien de calories pour perdre 1 kg par semaine ?",
                  answer:
                    "Un déficit de 7 700 kcal est nécessaire pour perdre environ 1 kg de graisse. Cela correspond à un déficit quotidien d'environ 1 100 kcal, ce qui est très agressif et peu soutenable. Un déficit de 500 kcal/jour (environ 0,5 kg/semaine) est plus sain, mieux soutenable, et préserve la masse musculaire.",
                },
                {
                  question: "Pourquoi cette répartition des macros ?",
                  answer:
                    "L'exemple affiché (environ 20 % de protéines, 45 % de glucides, 35 % de lipides) est une répartition parmi d'autres qui reste dans les repères officiels, pas une prescription. Pour la population générale, l'ANSES recommande 10 à 20 % de protéines, 35 à 40 % de lipides et 40 à 55 % de glucides. Les protéines soutiennent la masse musculaire, les glucides fournissent l'énergie pour l'effort, et les lipides sont essentiels aux hormones et à l'absorption des vitamines liposolubles. Cette répartition peut être ajustée avec un diététicien selon les objectifs (perte, prise, sport).",
                },
                {
                  question: "La formule Mifflin-St Jeor est-elle précise ?",
                  answer:
                    "La formule Mifflin-St Jeor (1990) est l'une des équations prédictives du BMR les plus utilisées chez l'adulte (établie sur des personnes de 19 à 78 ans). Dans l'étude d'origine, l'ancienne formule de Harris-Benedict surestimait le métabolisme d'environ 5 %. Elle reste une estimation : génétique, composition corporelle et conditions médicales peuvent influencer le métabolisme réel.",
                },
                {
                  question: "Comment choisir son niveau d'activité physique ?",
                  answer:
                    "Sédentaire (1,2) : travail de bureau, peu ou pas d'exercice. Léger (1,375) : 1 à 3 sessions/semaine de sport modéré. Modéré (1,55) : 3 à 5 sessions/semaine. Actif (1,725) : 6 à 7 sessions/semaine ou métier physique. Très actif (1,9) : sport intense quotidien ou athlète. La majorité des gens surestiment ce facteur — en cas de doute, prenez un cran en dessous.",
                },
                {
                  question: "Faut-il manger ses macros exactes chaque jour ?",
                  answer:
                    "Non. Visez une moyenne hebdomadaire plutôt qu'une exactitude quotidienne. Les variations de plus ou moins 10-15 % sur une journée sont normales et n'ont aucun impact. L'important est la cohérence sur 1-2 semaines. Pour la perte de poids, l'apport calorique total compte plus que la répartition exacte des macros.",
                },
                {
                  question: "Mes données saisies sont-elles privées ?",
                  answer:
                    "Oui. Tous les calculs sont effectués localement dans votre navigateur. Aucune donnée saisie (âge, poids, taille, sexe) n'est envoyée à un serveur ni stockée. L'outil fonctionne sans inscription et sans tracker de profilage.",
                },
              ]}
            />
          </div>
          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}
