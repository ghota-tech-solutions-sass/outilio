"use client";

import { useState, useMemo } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";

// Reforme 2023 - age legal selon annee de naissance, avec la suspension prevue par la
// LFSS 2026 (loi n2025-1403 du 30 decembre 2025) pour les pensions prenant effet a compter
// du 1er septembre 2026 (generations 1964 a 1968).
// Source : service-public.gouv.fr F35063. Les generations 1961 et 1965 sont scindees
// selon le mois de naissance (minMonth / maxMonth, 1 = janvier).
type AgeLegal = { minYear: number; maxYear: number; minMonth?: number; maxMonth?: number; label?: string; ageLegal: number; ageAns: number; ageMois: number; trimestres: number };
const AGES_LEGAUX: AgeLegal[] = [
  { minYear: 1955, maxYear: 1957, ageLegal: 62, ageAns: 62, ageMois: 0, trimestres: 166 },
  { minYear: 1958, maxYear: 1960, ageLegal: 62, ageAns: 62, ageMois: 0, trimestres: 167 },
  { minYear: 1961, maxYear: 1961, minMonth: 1, maxMonth: 8, label: "1961 (janv.-août)", ageLegal: 62, ageAns: 62, ageMois: 0, trimestres: 168 },
  { minYear: 1961, maxYear: 1961, minMonth: 9, maxMonth: 12, label: "1961 (sept.-déc.)", ageLegal: 62.25, ageAns: 62, ageMois: 3, trimestres: 169 },
  { minYear: 1962, maxYear: 1962, ageLegal: 62.5, ageAns: 62, ageMois: 6, trimestres: 169 },
  { minYear: 1963, maxYear: 1963, ageLegal: 62.75, ageAns: 62, ageMois: 9, trimestres: 170 },
  { minYear: 1964, maxYear: 1964, ageLegal: 62.75, ageAns: 62, ageMois: 9, trimestres: 170 },
  { minYear: 1965, maxYear: 1965, minMonth: 1, maxMonth: 3, label: "1965 (janv.-mars)", ageLegal: 62.75, ageAns: 62, ageMois: 9, trimestres: 170 },
  { minYear: 1965, maxYear: 1965, minMonth: 4, maxMonth: 12, label: "1965 (avr.-déc.)", ageLegal: 63, ageAns: 63, ageMois: 0, trimestres: 171 },
  { minYear: 1966, maxYear: 1966, ageLegal: 63.25, ageAns: 63, ageMois: 3, trimestres: 172 },
  { minYear: 1967, maxYear: 1967, ageLegal: 63.5, ageAns: 63, ageMois: 6, trimestres: 172 },
  { minYear: 1968, maxYear: 1968, ageLegal: 63.75, ageAns: 63, ageMois: 9, trimestres: 172 },
  { minYear: 1969, maxYear: 2010, ageLegal: 64, ageAns: 64, ageMois: 0, trimestres: 172 },
];

const MIN_ANNEE = AGES_LEGAUX[0].minYear;
const MAX_ANNEE = AGES_LEGAUX[AGES_LEGAUX.length - 1].maxYear;
const MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

function matchGeneration(a: AgeLegal, annee: number, mois: number): boolean {
  return annee >= a.minYear && annee <= a.maxYear && mois >= (a.minMonth ?? 1) && mois <= (a.maxMonth ?? 12);
}

export default function CalculateurRetraite() {
  const [anneeNaissance, setAnneeNaissance] = useState("1985");
  const [moisNaissance, setMoisNaissance] = useState("1");
  const [ageDebut, setAgeDebut] = useState("22");
  const [trimestresCotises, setTrimestresCotises] = useState("");

  const annee = parseInt(anneeNaissance);
  const mois = parseInt(moisNaissance) || 1;
  const anneeValide = Number.isFinite(annee) && annee >= MIN_ANNEE && annee <= MAX_ANNEE;

  const result = useMemo(() => {
    if (!anneeValide) return null;
    const debut = parseInt(ageDebut) || 22;
    const info = AGES_LEGAUX.find((a) => matchGeneration(a, annee, mois));
    if (!info) return null;

    const now = new Date();
    const anneeCourante = now.getFullYear();
    // Age compte en mois (anniversaire suppose le 1er du mois de naissance)
    const moisVecus = (anneeCourante - annee) * 12 + (now.getMonth() + 1 - mois);
    const ageActuel = Math.floor(moisVecus / 12);
    const moisAgeLegal = info.ageAns * 12 + info.ageMois;
    // "0" saisi doit etre respecte : seul un champ vide declenche l'estimation automatique
    const saisie = trimestresCotises.trim();
    const saisieNum = parseInt(saisie);
    const saisieOk = saisie !== "" && Number.isFinite(saisieNum);
    const trimEstimes = saisieOk ? Math.max(0, saisieNum) : Math.floor(Math.max(0, moisVecus - debut * 12) / 3);
    // Projection a l'age legal en cotisant sans interruption (1 trimestre par tranche de 3 mois)
    const trimRestantsAvantDepart = Math.max(0, Math.floor((moisAgeLegal - Math.max(moisVecus, debut * 12)) / 3));
    // Mode automatique : calcul direct depuis le debut de carriere (evite un double arrondi)
    const trimProjetes = saisieOk
      ? trimEstimes + trimRestantsAvantDepart
      : Math.floor(Math.max(0, Math.max(moisAgeLegal, moisVecus) - debut * 12) / 3);
    const trimManquants = Math.max(0, info.trimestres - trimProjetes);
    const anneeDepart = annee + info.ageAns + Math.floor((mois - 1 + info.ageMois) / 12);
    const anneesRestantes = Math.max(0, anneeDepart - anneeCourante);

    return {
      ageLegal: info.ageAns,
      ageMois: info.ageMois,
      trimestresRequis: info.trimestres,
      trimEstimes,
      trimProjetes,
      trimManquants,
      ageActuel,
      anneeDepart,
      anneesRestantes,
      tauxPlein: trimProjetes >= info.trimestres,
      ageRetraiteAuto: 67, // Retraite automatique a taux plein
    };
  }, [anneeValide, annee, mois, ageDebut, trimestresCotises]);

  return (
    <>
      <section className="atelier-time">
        <div className="atelier-wrap">
          <p className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Retraite</p>
          <h1>Âge de départ à la <span style={{ color: "var(--primary)" }}>retraite</span></h1>
          <p className="tool-intro">Estimez votre âge de départ selon la réforme 2023, suspendue par la LFSS 2026. Trimestres requis et restants.</p>
        </div>
      </section>

      <div className="atelier-wrap atelier-workbench py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">
            <div className="atelier-workbench-panel rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <label htmlFor="calculateur-retraite-annee-naissance" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Année de naissance</label>
                  <input id="calculateur-retraite-annee-naissance" type="number" min={MIN_ANNEE} max={MAX_ANNEE} value={anneeNaissance} onChange={(e) => setAnneeNaissance(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-4 text-2xl font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
                <div>
                  <label htmlFor="calculateur-retraite-mois-naissance" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Mois de naissance</label>
                  <select id="calculateur-retraite-mois-naissance" value={moisNaissance} onChange={(e) => setMoisNaissance(e.target.value)}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--border)" }}>
                    {MOIS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="calculateur-retraite-age-debut" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Âge début de carrière</label>
                  <input id="calculateur-retraite-age-debut" type="number" value={ageDebut} onChange={(e) => setAgeDebut(e.target.value)}
                    placeholder="22" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--border)" }} />
                  <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>22 ans si vide</p>
                </div>
                <div>
                  <label htmlFor="calculateur-retraite-trimestres-cotises" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Trimestres cotisés (optionnel)</label>
                  <input id="calculateur-retraite-trimestres-cotises" type="number" value={trimestresCotises} onChange={(e) => setTrimestresCotises(e.target.value)}
                    placeholder="Auto" className="mt-2 w-full rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--border)" }} />
                </div>
              </div>
              {!anneeValide && (
                <p className="mt-4 text-sm" style={{ color: "#dc2626" }}>
                  Saisissez une année de naissance comprise entre {MIN_ANNEE} et {MAX_ANNEE} : le simulateur couvre ces générations uniquement.
                </p>
              )}
            </div>

            {result && (
              <>
                {/* Big result */}
                <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-8 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>Votre âge légal de départ</p>
                  <p className="mt-3 text-6xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                    {result.ageLegal} ans{result.ageMois > 0 && <span className="text-3xl"> et {result.ageMois} mois</span>}
                  </p>
                  <p className="mt-2 text-lg" style={{ color: "var(--muted)" }}>
                    Départ en <strong style={{ color: "var(--foreground)" }}>{result.anneeDepart}</strong>
                    {result.anneesRestantes > 0 && <> (dans {result.anneesRestantes} an{result.anneesRestantes > 1 ? "s" : ""})</>}
                  </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <SmallStat label="Âge actuel" value={`${result.ageActuel} ans`} />
                  <SmallStat label="Trimestres requis" value={`${result.trimestresRequis}`} />
                  <SmallStat label="Trimestres à ce jour" value={`${result.trimEstimes}`} />
                  <SmallStat label="Manquants à l'âge légal" value={`${result.trimManquants}`} color={result.trimManquants === 0 ? "var(--primary)" : "#dc2626"} />
                </div>

                {/* Progress bar */}
                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Progression trimestres</h2>
                  <div className="mt-4">
                    <div className="flex justify-between text-sm" style={{ color: "var(--muted)" }}>
                      <span>{result.trimProjetes} projetés à l&apos;âge légal ({result.trimEstimes} à ce jour)</span>
                      <span>{result.trimestresRequis} requis</span>
                    </div>
                    <div className="mt-2 h-4 overflow-hidden rounded-full" style={{ background: "var(--surface-alt)" }}>
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${Math.min(100, (result.trimProjetes / result.trimestresRequis) * 100)}%`,
                          background: result.tauxPlein ? "var(--primary)" : "var(--accent)",
                        }}
                      />
                    </div>
                    <p className="mt-2 text-sm" style={{ color: result.tauxPlein ? "var(--primary)" : "var(--accent)" }}>
                      {result.tauxPlein
                        ? "En travaillant sans interruption jusqu'à l'âge légal, vous aurez tous vos trimestres : retraite à taux plein."
                        : `Même en travaillant sans interruption jusqu'à l'âge légal, il vous manquerait ${result.trimManquants} trimestre${result.trimManquants > 1 ? "s" : ""}. Si vous partez à cet âge, votre pension sera réduite (décote). Pour l'éviter : travailler ${result.trimManquants} trimestre${result.trimManquants > 1 ? "s" : ""} de plus, ou attendre 67 ans.`}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      Estimation simplifiée : 4 trimestres par année travaillée. Votre relevé de carrière sur info-retraite.fr fait foi.
                    </p>
                  </div>
                </div>

                {/* Taux plein vs decote */}
                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Taux plein vs décote</h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    <p>
                      <strong style={{ color: "var(--foreground)" }}>Taux plein (50%)</strong> : vous percevez votre pension de base sans pénalité.
                      Pour l&apos;obtenir, vous devez avoir cotisé le nombre de trimestres requis selon votre année de naissance,
                      ou atteindre l&apos;âge de <strong style={{ color: "var(--foreground)" }}>67 ans</strong> (taux plein automatique, quelle que soit la durée de cotisation).
                    </p>
                    <p>
                      <strong style={{ color: "#dc2626" }}>Décote (pénalité)</strong> : si vous partez à la retraite sans avoir tous vos trimestres
                      et avant 67 ans, votre pension est réduite de <strong style={{ color: "#dc2626" }}>1,25% par trimestre manquant</strong> (soit 5% par an).
                      La décote maximale est de 20 trimestres, soit une réduction pouvant atteindre 25% de votre pension.
                    </p>
                    <p>
                      <strong style={{ color: "var(--primary)" }}>Surcote</strong> : si vous continuez à travailler après le taux plein,
                      votre pension est majorée de <strong style={{ color: "var(--primary)" }}>1,25% par trimestre supplémentaire</strong>.
                    </p>
                  </div>
                </div>

                {/* Agirc-Arrco */}
                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Retraite complémentaire Agirc-Arrco</h2>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    <p>
                      En plus de la retraite de base (régime général), les salariés du secteur privé cotisent obligatoirement
                      à l&apos;<strong style={{ color: "var(--foreground)" }}>Agirc-Arrco</strong>, la caisse de retraite complémentaire.
                      Selon l&apos;Agirc-Arrco, elle représente environ <strong style={{ color: "var(--foreground)" }}>30 à 35%</strong> de la retraite totale d&apos;un salarié non-cadre et <strong style={{ color: "var(--foreground)" }}>50 à 55%</strong> de celle d&apos;un cadre.
                    </p>
                    <p>
                      Le <strong style={{ color: "var(--foreground)" }}>coefficient de solidarité (malus temporaire)</strong> de 10% instauré en 2019
                      a été supprimé fin 2023 pour les nouvelles retraites, puis en 2024 pour les retraites déjà en cours.
                    </p>
                    <p>
                      Le montant de votre complémentaire dépend du <strong style={{ color: "var(--foreground)" }}>nombre de points accumulés</strong> tout au long de votre carrière,
                      multiplié par la valeur du point (1,4587 &euro; depuis le 1er novembre 2026). Consultez votre relevé de carrière sur{" "}
                      <span style={{ color: "var(--primary)", fontWeight: 600 }}>info-retraite.fr</span> pour une estimation personnalisée.
                    </p>
                  </div>
                </div>

                {/* Table reforme */}
                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Réforme retraite 2023 (suspendue en 2026)</h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr style={{ color: "var(--muted)" }}>
                          <th className="pb-2 text-left font-medium">Naissance</th>
                          <th className="pb-2 text-right font-medium">Âge légal</th>
                          <th className="pb-2 text-right font-medium">Trimestres</th>
                        </tr>
                      </thead>
                      <tbody>
                        {AGES_LEGAUX.map((a, i) => {
                          const isActive = anneeValide && matchGeneration(a, annee, mois);
                          return (
                            <tr key={i} className="border-t" style={{
                              borderColor: "var(--surface-alt)",
                              background: isActive ? "var(--surface-alt)" : "transparent",
                            }}>
                              <td className="py-2" style={isActive ? { fontWeight: 700, color: "var(--primary)" } : {}}>
                                {a.label ?? (a.minYear === a.maxYear ? a.minYear : `${a.minYear}-${a.maxYear}`)}
                              </td>
                              <td className="py-2 text-right">{a.ageAns} ans{a.ageMois > 0 && ` ${a.ageMois} mois`}</td>
                              <td className="py-2 text-right">{a.trimestres}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* SEO Content */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Comment utiliser le calculateur de retraite
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>Ce simulateur vous permet d&apos;estimer votre âge de départ à la retraite selon la réforme 2023 (et sa suspension par la LFSS 2026), en tenant compte de votre année de naissance et de votre parcours professionnel. Retrouvez vos trimestres requis et vérifiez si vous pouvez bénéficier du taux plein.</p>
                <ul className="ml-4 list-disc space-y-1">
                  <li><strong className="text-[var(--foreground)]">Indiquez votre année et votre mois de naissance</strong> : l&apos;âge légal de départ et le nombre de trimestres requis dépendent directement de votre génération, suite à la réforme des retraites 2023.</li>
                  <li><strong className="text-[var(--foreground)]">Précisez votre âge de début de carrière</strong> : cela permet d&apos;estimer automatiquement le nombre de trimestres déjà cotisés si vous ne le connaissez pas.</li>
                  <li><strong className="text-[var(--foreground)]">Renseignez vos trimestres (optionnel)</strong> : si vous connaissez votre nombre exact de trimestres cotisés (via votre relevé de carrière sur info-retraite.fr), saisissez-le pour un résultat plus précis.</li>
                  <li><strong className="text-[var(--foreground)]">Consultez le résultat</strong> : âge légal, année de départ, trimestres projetés à l&apos;âge légal (en cotisant sans interruption) et progression vers le taux plein.</li>
                </ul>
              </div>
            </div>

            {/* FAQ */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Questions fréquentes</h2>
              <div className="mt-6 space-y-5">
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Quel est l&apos;âge légal de départ à la retraite après la réforme 2023 ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Depuis la réforme de 2023, l&apos;âge légal de départ à la retraite passe progressivement de 62 à 64 ans. La LFSS 2026 a suspendu ce relèvement jusqu&apos;en 2028 : pour les pensions prenant effet à compter du 1er septembre 2026, l&apos;âge légal est de 62 ans et 9 mois pour les personnes nées en 1964 (et de janvier à mars 1965), 63 ans pour celles nées d&apos;avril à décembre 1965, puis 63 ans et 3 mois (1966), 63 ans et 6 mois (1967) et 63 ans et 9 mois (1968). Les personnes nées à partir de 1969 devront attendre 64 ans.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Combien de trimestres faut-il pour le taux plein ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Le nombre de trimestres requis pour le taux plein varie de 166 à 172 selon votre année de naissance. Depuis la suspension de la réforme (pensions à compter du 1er septembre 2026), il faut 170 trimestres pour les personnes nées en 1964, 171 pour celles nées d&apos;avril à décembre 1965, et 172 trimestres (soit 43 années de cotisation) à partir de la génération 1966. Alternativement, vous obtenez automatiquement le taux plein à 67 ans, quel que soit votre nombre de trimestres.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Que se passe-t-il si je pars à la retraite sans tous mes trimestres ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Si vous partez avant d&apos;avoir tous vos trimestres et avant 67 ans, une décote de 1,25% par trimestre manquant est appliquée sur votre pension de base. La décote maximale est de 20 trimestres, soit une réduction pouvant atteindre 25% de votre pension. Il peut être plus avantageux de travailler quelques trimestres de plus pour éviter cette pénalité.</p>
                </div>
              </div>
            </div>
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

function SmallStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="atelier-workbench-result rounded-2xl border p-4 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>{label}</p>
      <p className="mt-1 text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: color || "var(--foreground)" }}>{value}</p>
    </div>
  );
}
