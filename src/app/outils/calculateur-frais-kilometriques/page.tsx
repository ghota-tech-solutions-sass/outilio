"use client";

import { useState, useMemo } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";

/* ─────────────────── Types ─────────────────── */

type VehiculeType = "voiture" | "moto" | "cyclomoteur";

type BaremeEntry = {
  /** coefficient multiplicateur de d */
  coef: number;
  /** constante ajoutee (0 pour les tranches simples) */
  constante: number;
};

type BaremePuissance = {
  label: string;
  /** [tranche1, tranche2, tranche3] */
  tranches: [BaremeEntry, BaremeEntry, BaremeEntry];
  /** bareme officiel des vehicules 100 % electriques (majoration de 20 % arrondie) */
  tranchesElec: [BaremeEntry, BaremeEntry, BaremeEntry];
};

type BaremeVehicule = {
  type: VehiculeType;
  label: string;
  /** seuils des tranches : [limite1, limite2] */
  seuils: [number, number];
  puissances: BaremePuissance[];
};

type BaremeAnnee = {
  annee: number;
  label: string;
  estime: boolean;
  vehicules: BaremeVehicule[];
};

/* ─────────── Bareme officiel ─────────── */
// Source primaire : notice 2042 (revenus 2025, declaration 2026), tableaux
// "BAREME 2025 : VEHICULES 100 % ELECTRIQUES" et "AUTRES VEHICULES THERMIQUES,
// A HYDROGENE ET HYBRIDES" (impots.gouv.fr, formulaire 2042_5477).
// Bareme fixe par l'arrete du 27 mars 2023, non revalorise depuis : identique
// pour les revenus 2023, 2024 et 2025 (service-public.gouv.fr F1989, A14686).
// Le bareme des revenus 2026 n'est pas publie : on reprend celui de 2025 a titre
// indicatif, sans extrapolation.

type BaremeSet = { voitures: BaremeVehicule; motos: BaremeVehicule; cyclomoteurs: BaremeVehicule };

const BAREME_GELE_2023: BaremeSet = {
  voitures: {
    type: "voiture",
    label: "Voiture",
    seuils: [5000, 20000],
    puissances: [
        { label: "3 CV et moins", tranches: [{ coef: 0.529, constante: 0 }, { coef: 0.316, constante: 1065 }, { coef: 0.370, constante: 0 }], tranchesElec: [{ coef: 0.635, constante: 0 }, { coef: 0.379, constante: 1278 }, { coef: 0.444, constante: 0 }] },
        { label: "4 CV", tranches: [{ coef: 0.606, constante: 0 }, { coef: 0.340, constante: 1330 }, { coef: 0.407, constante: 0 }], tranchesElec: [{ coef: 0.727, constante: 0 }, { coef: 0.408, constante: 1596 }, { coef: 0.488, constante: 0 }] },
        { label: "5 CV", tranches: [{ coef: 0.636, constante: 0 }, { coef: 0.357, constante: 1395 }, { coef: 0.427, constante: 0 }], tranchesElec: [{ coef: 0.763, constante: 0 }, { coef: 0.428, constante: 1674 }, { coef: 0.512, constante: 0 }] },
        { label: "6 CV", tranches: [{ coef: 0.665, constante: 0 }, { coef: 0.374, constante: 1457 }, { coef: 0.447, constante: 0 }], tranchesElec: [{ coef: 0.798, constante: 0 }, { coef: 0.449, constante: 1748 }, { coef: 0.536, constante: 0 }] },
        { label: "7 CV et plus", tranches: [{ coef: 0.697, constante: 0 }, { coef: 0.394, constante: 1515 }, { coef: 0.470, constante: 0 }], tranchesElec: [{ coef: 0.836, constante: 0 }, { coef: 0.473, constante: 1818 }, { coef: 0.564, constante: 0 }] },
    ],
  },
  motos: {
    type: "moto",
    label: "Moto (> 50 cm\u00B3)",
    seuils: [3000, 6000],
    puissances: [
        { label: "1-2 CV", tranches: [{ coef: 0.395, constante: 0 }, { coef: 0.099, constante: 891 }, { coef: 0.248, constante: 0 }], tranchesElec: [{ coef: 0.474, constante: 0 }, { coef: 0.119, constante: 1069 }, { coef: 0.298, constante: 0 }] },
        { label: "3-5 CV", tranches: [{ coef: 0.468, constante: 0 }, { coef: 0.082, constante: 1158 }, { coef: 0.275, constante: 0 }], tranchesElec: [{ coef: 0.562, constante: 0 }, { coef: 0.098, constante: 1390 }, { coef: 0.330, constante: 0 }] },
        { label: "Plus de 5 CV", tranches: [{ coef: 0.606, constante: 0 }, { coef: 0.079, constante: 1583 }, { coef: 0.343, constante: 0 }], tranchesElec: [{ coef: 0.727, constante: 0 }, { coef: 0.095, constante: 1900 }, { coef: 0.412, constante: 0 }] },
    ],
  },
  cyclomoteurs: {
    type: "cyclomoteur",
    label: "Scooter / Cyclomoteur (\u2264 50 cm\u00B3)",
    seuils: [3000, 6000],
    puissances: [
        { label: "Tous", tranches: [{ coef: 0.315, constante: 0 }, { coef: 0.079, constante: 711 }, { coef: 0.198, constante: 0 }], tranchesElec: [{ coef: 0.378, constante: 0 }, { coef: 0.095, constante: 853 }, { coef: 0.238, constante: 0 }] },
    ],
  },
};

const toAnnee = (annee: number, estime: boolean, b: BaremeSet): BaremeAnnee => ({
  annee,
  label: estime
    ? `Revenus ${annee} (déclaration ${annee + 1}) – provisoire`
    : `Revenus ${annee} (déclaration ${annee + 1})`,
  estime,
  vehicules: [b.voitures, b.motos, b.cyclomoteurs],
});

// Liste figee (pas de new Date() : evite un ecart entre export statique et navigateur)
const BAREMES: BaremeAnnee[] = [
  toAnnee(2026, true, BAREME_GELE_2023),
  toAnnee(2025, false, BAREME_GELE_2023),
  toAnnee(2024, false, BAREME_GELE_2023),
];

/* ─────────── Calcul ─────────── */

function calculerFrais(
  distance: number,
  vehicule: BaremeVehicule,
  puissanceIndex: number,
  electrique: boolean,
): { montant: number; formule: string; trancheLabel: string; coef: number; constante: number; majorationElec: number } | null {
  if (distance <= 0) return null;
  const puissance = vehicule.puissances[puissanceIndex];
  if (!puissance) return null;

  const [seuil1, seuil2] = vehicule.seuils;
  let trancheIndex: number;
  let trancheLabel: string;

  if (distance <= seuil1) {
    trancheIndex = 0;
    trancheLabel = `Jusqu'à ${seuil1.toLocaleString("fr-FR")} km`;
  } else if (distance <= seuil2) {
    trancheIndex = 1;
    trancheLabel = `De ${(seuil1 + 1).toLocaleString("fr-FR")} à ${seuil2.toLocaleString("fr-FR")} km`;
  } else {
    trancheIndex = 2;
    trancheLabel = `Plus de ${seuil2.toLocaleString("fr-FR")} km`;
  }

  const appliquer = (e: BaremeEntry) => distance * e.coef + e.constante;
  const montantBase = appliquer(puissance.tranches[trancheIndex]);
  // Electrique : table officielle (coefficients majores de 20 % et arrondis par l'administration)
  const { coef, constante } = electrique ? puissance.tranchesElec[trancheIndex] : puissance.tranches[trancheIndex];
  const montant = distance * coef + constante;
  const majorationElec = montant - montantBase;
  const formule = constante > 0
    ? `(${distance.toLocaleString("fr-FR")} x ${coef.toLocaleString("fr-FR", { minimumFractionDigits: 3 })}) + ${constante.toLocaleString("fr-FR")}`
    : `${distance.toLocaleString("fr-FR")} x ${coef.toLocaleString("fr-FR", { minimumFractionDigits: 3 })}`;

  return { montant, formule, trancheLabel, coef, constante, majorationElec };
}

/* ─────────── Composant ─────────── */

function getDefaultAnnee(): number {
  // Dernier bareme officiellement publie (jamais une annee extrapolee)
  return BAREMES.find((b) => !b.estime)?.annee ?? BAREMES[0].annee;
}

export default function CalculateurFraisKilometriques() {
  const [annee, setAnnee] = useState(() => getDefaultAnnee());
  const [vehiculeType, setVehiculeType] = useState<VehiculeType>("voiture");
  const [puissanceIndex, setPuissanceIndex] = useState(2); // 5CV par defaut
  const [distance, setDistance] = useState("12000");
  const [electrique, setElectrique] = useState(false);

  const bareme = BAREMES.find((b) => b.annee === annee) ?? BAREMES[0];
  const vehicule = bareme.vehicules.find((v) => v.type === vehiculeType) ?? bareme.vehicules[0];

  // Reset puissance index si on change de type vehicule et que l'index depasse
  const safePuissanceIndex = Math.min(puissanceIndex, vehicule.puissances.length - 1);

  const distanceNum = parseFloat(distance) || 0;
  const result = useMemo(
    () => calculerFrais(distanceNum, vehicule, safePuissanceIndex, electrique),
    [distanceNum, vehicule, safePuissanceIndex, electrique],
  );

  const fmt = (n: number, d = 2) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

  const handleVehiculeChange = (type: VehiculeType) => {
    setVehiculeType(type);
    // Reset a l'index 0 quand on change de type pour eviter un index invalide
    if (type === "cyclomoteur") {
      setPuissanceIndex(0);
    } else if (type === "moto") {
      setPuissanceIndex(Math.min(puissanceIndex, 2));
    } else {
      setPuissanceIndex(Math.min(puissanceIndex, 4));
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="atelier-time">
        <div className="atelier-wrap">
          <p className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Fiscalité
          </p>
          <h1>
            Calculateur <span>frais kilométriques</span>
          </h1>
          <p className="tool-intro">
            Calculez le montant déductible de vos frais kilométriques avec le barème fiscal
            {bareme.estime ? ` des revenus ${annee - 1} (barème des revenus ${annee} non publié)` : ` officiel des revenus ${annee} (déclaration ${annee + 1})`}.
            Voiture, moto, scooter et barème véhicule électrique (+20%).
          </p>
        </div>
      </section>

      {/* Main */}
      <div className="atelier-wrap atelier-workbench py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">

            {/* Annee + Type vehicule */}
            <div className="atelier-workbench-panel rounded-lg border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--paper-line)", borderTopColor: "var(--ink-alt)" }}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="calculateur-frais-kilometriques-annee" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Année des revenus
                  </label>
                  <select id="calculateur-frais-kilometriques-annee"
                    value={annee}
                    onChange={(e) => setAnnee(Number(e.target.value))}
                    className="mt-2 w-full rounded-xl border px-4 py-3 text-sm font-semibold"
                    style={{ borderColor: "var(--border)" }}
                  >
                    {BAREMES.map((b) => (
                      <option key={b.annee} value={b.annee}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Type de véhicule
                  </label>
                  <div className="mt-2 flex gap-2">
                    {(["voiture", "moto", "cyclomoteur"] as VehiculeType[]).map((type) => {
                      const labels: Record<VehiculeType, string> = { voiture: "Voiture", moto: "Moto", cyclomoteur: "Scooter" };
                      const icons: Record<VehiculeType, string> = { voiture: "\uD83D\uDE97", moto: "\uD83C\uDFCD\uFE0F", cyclomoteur: "\uD83D\uDEF5" };
                      return (
                        <button
                          key={type}
                          onClick={() => handleVehiculeChange(type)}
                          className="flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all"
                          style={{
                            background: vehiculeType === type ? "var(--primary)" : "var(--surface-alt)",
                            color: vehiculeType === type ? "white" : "var(--muted)",
                          }}
                        >
                          <span className="mr-1">{icons[type]}</span> {labels[type]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Parametres */}
            <div className="atelier-workbench-panel rounded-2xl border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>
                Paramètres
              </h2>
              <div className="mt-4 space-y-4">
                {/* Puissance fiscale */}
                {vehiculeType !== "cyclomoteur" && (
                  <div>
                    <label htmlFor="calculateur-frais-kilometriques-safePuissanceIndex" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                      Puissance fiscale (CV)
                    </label>
                    <select id="calculateur-frais-kilometriques-safePuissanceIndex"
                      value={safePuissanceIndex}
                      onChange={(e) => setPuissanceIndex(Number(e.target.value))}
                      className="mt-2 w-full rounded-xl border px-4 py-3 text-sm font-semibold"
                      style={{ borderColor: "var(--border)" }}
                    >
                      {vehicule.puissances.map((p, i) => (
                        <option key={i} value={i}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Distance */}
                <div>
                  <label htmlFor="calculateur-frais-kilometriques-distance" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    Distance annuelle parcourue
                  </label>
                  <div className="relative mt-2">
                    <input id="calculateur-frais-kilometriques-distance"
                      type="number"
                      min="0"
                      value={distance}
                      onChange={(e) => setDistance(e.target.value)}
                      className="w-full rounded-xl border px-4 py-4 text-2xl font-bold tracking-tight"
                      style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg" style={{ color: "var(--muted)" }}>km</span>
                  </div>
                </div>

                {/* Toggle electrique */}
                <div
                  className="flex items-center justify-between rounded-xl px-4 py-3"
                  style={{ background: electrique ? "rgba(13,79,60,0.08)" : "var(--surface-alt)" }}
                >
                  <div>
                    <p className="text-sm font-semibold">Véhicule 100% électrique</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>Barème officiel majoré de 20 %</p>
                  </div>
                  <button
                    onClick={() => setElectrique(!electrique)}
                    className="relative h-7 w-12 rounded-full transition-all"
                    style={{ background: electrique ? "var(--primary)" : "var(--border)" }}
                    aria-label="Activer la majoration véhicule électrique"
                    role="switch"
                    aria-checked={electrique}
                  >
                    <span
                      className="absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white transition-transform shadow-sm"
                      style={{ transform: electrique ? "translateX(20px)" : "translateX(0)" }}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Resultats */}
            {result && (
              <>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <StatBox label="Montant déductible" value={`${fmt(result.montant)} \u20AC`} primary />
                  <StatBox label="Par mois" value={`${fmt(result.montant / 12)} \u20AC`} />
                  <StatBox label="Par km" value={`${fmt(result.montant / distanceNum, 3)} \u20AC`} accent />
                </div>

                {/* Detail du calcul */}
                <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>
                    Détail du calcul
                  </h2>
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "var(--surface-alt)" }}>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Véhicule</span>
                      <span className="text-sm font-bold">{vehicule.label} &mdash; {vehicule.puissances[safePuissanceIndex].label}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "var(--surface-alt)" }}>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Tranche appliquée</span>
                      <span className="text-sm font-bold">{result.trancheLabel}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "var(--surface-alt)" }}>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Formule</span>
                      <span className="text-sm font-bold" style={{ fontFamily: "var(--font-display)" }}>{result.formule}</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "var(--surface-alt)" }}>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted)" }}>{electrique ? "Montant barème thermique" : "Montant de base"}</span>
                      <span className="text-sm font-bold">{fmt(result.montant - result.majorationElec)} &euro;</span>
                    </div>
                    {electrique && (
                      <div className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "rgba(13,79,60,0.08)" }}>
                        <span className="text-xs font-semibold" style={{ color: "var(--primary)" }}>Majoration véhicule électrique (+20 %)</span>
                        <span className="text-sm font-bold" style={{ color: "var(--primary)" }}>+ {fmt(result.majorationElec)} &euro;</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between rounded-xl border-2 px-4 py-3" style={{ borderColor: "var(--primary)", background: "rgba(13,79,60,0.04)" }}>
                      <span className="text-sm font-bold" style={{ color: "var(--primary)" }}>Total déductible</span>
                      <span className="text-xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                        {fmt(result.montant)} &euro;
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Tableau du bareme complet */}
            <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>
                Barème {vehicule.label.toLowerCase()}{electrique ? " 100% électrique" : ""} : revenus {bareme.estime ? `${annee - 1} (repris pour ${annee})` : annee}
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ color: "var(--muted)" }}>
                      <th className="pb-3 text-left font-medium">Puissance</th>
                      <th className="pb-3 text-right font-medium">&le; {vehicule.seuils[0].toLocaleString("fr-FR")} km</th>
                      <th className="pb-3 text-right font-medium">{(vehicule.seuils[0] + 1).toLocaleString("fr-FR")}-{vehicule.seuils[1].toLocaleString("fr-FR")} km</th>
                      <th className="pb-3 text-right font-medium">&gt; {vehicule.seuils[1].toLocaleString("fr-FR")} km</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicule.puissances.map((p, i) => {
                      const tranches = electrique ? p.tranchesElec : p.tranches;
                      const isSelected = i === safePuissanceIndex;
                      return (
                        <tr
                          key={i}
                          className="border-t"
                          style={{
                            borderColor: "var(--surface-alt)",
                            background: isSelected ? "rgba(13,79,60,0.06)" : undefined,
                          }}
                        >
                          <td className="py-3 font-semibold" style={{ color: isSelected ? "var(--primary)" : undefined }}>
                            {p.label}
                          </td>
                          {tranches.map((t, j) => (
                            <td key={j} className="py-3 text-right text-xs">
                              {t.constante > 0
                                ? <span>d &times; {t.coef.toLocaleString("fr-FR", { minimumFractionDigits: 3 })} + {t.constante.toLocaleString("fr-FR")}</span>
                                : <span>d &times; {t.coef.toLocaleString("fr-FR", { minimumFractionDigits: 3 })}</span>
                              }
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {bareme.estime && (
                <p className="mt-3 text-xs" style={{ color: "var(--accent)" }}>
                  Le barème des revenus {annee} n&apos;est pas encore publié. Ce sont les valeurs {annee - 1} (inchangées depuis 2023), données à titre indicatif.
                </p>
              )}
            </div>

            {/* Explications */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Comment fonctionnent les frais kilométriques ?
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>
                  <strong className="text-[var(--foreground)]">Principe.</strong> Les frais kilométriques permettent de déduire de votre revenu imposable les frais engagés pour vos déplacements professionnels. Le barème est fixé par arrêté et repris dans la notice de la déclaration de revenus ; il n&apos;a pas été revalorisé depuis 2023.
                </p>
                <p>
                  <strong className="text-[var(--foreground)]">Frais réels vs abattement de 10%.</strong> Vous pouvez opter pour la déduction des frais réels si vos dépenses (trajet domicile-travail, repas, etc.) dépassent l&apos;abattement forfaitaire de 10% appliqué automatiquement.
                </p>
                <p>
                  <strong className="text-[var(--foreground)]">Ce que couvre le barème.</strong> Le barème prend en compte la dépréciation du véhicule, l&apos;assurance, les frais de réparation et d&apos;entretien, les pneumatiques et le carburant. Les frais de péage et de stationnement peuvent être ajoutés en plus.
                </p>
                <p>
                  <strong className="text-[var(--foreground)]">Véhicules électriques.</strong> Depuis l&apos;imposition des revenus 2020 (arrêté du 15 février 2021), les montants calculés avec le barème sont majorés de 20% pour les véhicules 100% électriques (voitures, motos et scooters). L&apos;administration publie un barème électrique dédié, aux coefficients arrondis, que ce calculateur applique.
                </p>
                <p>
                  <strong className="text-[var(--foreground)]">Puissance fiscale.</strong> La puissance fiscale (en CV) figure sur votre carte grise à la rubrique P.6. Ne la confondez pas avec la puissance moteur en kW ou ch.
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--accent)" }}>
                Rappels utiles
              </h3>
              <ul className="mt-3 space-y-2 text-sm" style={{ color: "var(--muted)" }}>
                <li>Puissance fiscale : rubrique <strong className="text-[var(--foreground)]">P.6</strong> de la carte grise</li>
                <li>Trajet domicile-travail : <strong className="text-[var(--foreground)]">40 km maximum</strong> par trajet (80 km aller-retour par jour), sauf situation particulière à justifier</li>
                <li>Péages et parking : <strong className="text-[var(--foreground)]">en plus</strong> du barème</li>
                <li>Électrique : barème majoré de <strong className="text-[var(--foreground)]">+20%</strong> (coefficients officiels arrondis)</li>
              </ul>
            </div>
            <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--accent)" }}>
                Exemple rapide
              </h3>
              <div className="mt-3 space-y-1 text-sm" style={{ color: "var(--muted)" }}>
                <p>Voiture 5 CV, 12 000 km/an :</p>
                <p className="text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>
                  {fmt((12000 * 0.357) + 1395)} &euro;
                </p>
                <p className="text-xs">(12 000 &times; 0,357) + 1 395</p>
              </div>
            </div>
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}

function StatBox({ label, value, primary, accent }: { label: string; value: string; primary?: boolean; accent?: boolean }) {
  return (
    <div className="atelier-workbench-result rounded-2xl border p-4 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <p className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>{label}</p>
      <p className="mt-1 text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: primary ? "var(--primary)" : accent ? "var(--accent)" : "var(--foreground)" }}>
        {value}
      </p>
    </div>
  );
}
