"use client";

import { useState, useMemo } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";

import { areaInSquareMetres, type Shape } from "./surface";

export default function CalculateurSurface() {
  const [shape, setShape] = useState<Shape>("rectangle");
  const [largeur, setLargeur] = useState("5");
  const [longueur, setLongueur] = useState("8");
  const [rayon, setRayon] = useState("3");
  const [base, setBase] = useState("6");
  const [hauteur, setHauteur] = useState("4");
  const [grandeBase, setGrandeBase] = useState("8");
  const [petiteBase, setPetiteBase] = useState("5");
  const [hauteurTrap, setHauteurTrap] = useState("4");

  const result = useMemo(() => {
    const areaM2 = areaInSquareMetres(shape, shape === "rectangle" ? [largeur, longueur]
      : shape === "circle" ? [rayon] : shape === "triangle" ? [base, hauteur] : [grandeBase, petiteBase, hauteurTrap]);
    if (areaM2 === null) return null;

    return {
      m2: areaM2,
      cm2: areaM2 * 10000,
      km2: areaM2 / 1000000,
      hectares: areaM2 / 10000,
      ares: areaM2 / 100,
      sqft: areaM2 * 10.7639,
    };
  }, [shape, largeur, longueur, rayon, base, hauteur, grandeBase, petiteBase, hauteurTrap]);

  const fmt = (n: number, dec = 2) =>
    n.toLocaleString("fr-FR", { minimumFractionDigits: dec, maximumFractionDigits: dec });

  const shapes: { key: Shape; label: string; icon: string }[] = [
    { key: "rectangle", label: "Rectangle", icon: "\u25AD" },
    { key: "circle", label: "Cercle", icon: "\u25CB" },
    { key: "triangle", label: "Triangle", icon: "\u25B3" },
    { key: "trapezoid", label: "Trapèze", icon: "\u2B22" },
  ];

  return (
    <>
      <section className="atelier-time">
        <div className="atelier-wrap">
          <p className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Maths</p>
          <h1>Calculateur de <span style={{ color: "var(--primary)" }}>surface</span></h1>
          <p className="tool-intro">Calculez la surface de rectangles, cercles, triangles et trapèzes. Résultat en m&sup2; et conversion en autres unités.</p>
        </div>
      </section>

      <div className="atelier-wrap atelier-workbench py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">
            {/* Shape selector */}
            <div className="atelier-workbench-panel rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Forme</h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {shapes.map((s) => (
                  <button key={s.key} aria-pressed={shape === s.key} onClick={() => setShape(s.key)}
                    className="rounded-xl border px-4 py-4 text-center transition-all"
                    style={{
                      borderColor: shape === s.key ? "var(--primary)" : "var(--border)",
                      background: shape === s.key ? "var(--primary)" : "transparent",
                      color: shape === s.key ? "#fff" : "inherit",
                    }}>
                    <span className="block text-2xl">{s.icon}</span>
                    <span className="mt-1 block text-xs font-semibold">{s.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div className="atelier-workbench-panel rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Dimensions (en mètres)</h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {shape === "rectangle" && (
                  <>
                    <div>
                      <label htmlFor="calculateur-surface-longueur" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Longueur (m)</label>
                      <input id="calculateur-surface-longueur" type="number" min="0" step="0.01" value={longueur} onChange={(e) => setLongueur(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                    <div>
                      <label htmlFor="calculateur-surface-largeur" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Largeur (m)</label>
                      <input id="calculateur-surface-largeur" type="number" min="0" step="0.01" value={largeur} onChange={(e) => setLargeur(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                  </>
                )}
                {shape === "circle" && (
                  <div className="col-span-2">
                    <label htmlFor="calculateur-surface-rayon" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Rayon (m)</label>
                    <input id="calculateur-surface-rayon" type="number" min="0" step="0.01" value={rayon} onChange={(e) => setRayon(e.target.value)}
                      className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                  </div>
                )}
                {shape === "triangle" && (
                  <>
                    <div>
                      <label htmlFor="calculateur-surface-base" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Base (m)</label>
                      <input id="calculateur-surface-base" type="number" min="0" step="0.01" value={base} onChange={(e) => setBase(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                    <div>
                      <label htmlFor="calculateur-surface-hauteur" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Hauteur (m)</label>
                      <input id="calculateur-surface-hauteur" type="number" min="0" step="0.01" value={hauteur} onChange={(e) => setHauteur(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                  </>
                )}
                {shape === "trapezoid" && (
                  <>
                    <div>
                      <label htmlFor="calculateur-surface-grande-base" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Grande base (m)</label>
                      <input id="calculateur-surface-grande-base" type="number" min="0" step="0.01" value={grandeBase} onChange={(e) => setGrandeBase(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                    <div>
                      <label htmlFor="calculateur-surface-petite-base" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Petite base (m)</label>
                      <input id="calculateur-surface-petite-base" type="number" min="0" step="0.01" value={petiteBase} onChange={(e) => setPetiteBase(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                    <div className="col-span-2">
                      <label htmlFor="calculateur-surface-hauteur-trap" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Hauteur (m)</label>
                      <input id="calculateur-surface-hauteur-trap" type="number" min="0" step="0.01" value={hauteurTrap} onChange={(e) => setHauteurTrap(e.target.value)}
                        className="mt-2 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                    </div>
                  </>
                )}
              </div>
            </div>

            {!result && <p role="status">Renseignez des dimensions strictement positives pour calculer la surface.</p>}
            {result && (
              <>
                <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-6 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Surface</p>
                  <p className="mt-2 text-4xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>{fmt(result.m2)} m&sup2;</p>
                </div>

                <div className="atelier-workbench-result rounded-[7px] border border-[var(--paper-line)] bg-[#fffef9] p-4 text-[var(--ink)] sm:p-6">
                  <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Conversions</h2>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      { label: "cm\u00B2", value: fmt(result.cm2, 0) },
                      { label: "m\u00B2", value: fmt(result.m2) },
                      { label: "km\u00B2", value: fmt(result.km2, 6) },
                      { label: "Hectares", value: fmt(result.hectares, 4) },
                      { label: "Ares", value: fmt(result.ares, 4) },
                      { label: "sq ft", value: fmt(result.sqft) },
                    ].map((conv) => (
                      <div key={conv.label} className="rounded-xl p-4 text-center" style={{ background: "var(--surface-alt)" }}>
                        <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>{conv.label}</p>
                        <p className="mt-1 text-sm font-bold">{conv.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Formules de calcul</h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p><strong className="text-[var(--foreground)]">Rectangle</strong> : Aire = Longueur x Largeur</p>
                <p><strong className="text-[var(--foreground)]">Cercle</strong> : Aire = &pi; x Rayon&sup2;</p>
                <p><strong className="text-[var(--foreground)]">Triangle</strong> : Aire = (Base x Hauteur) / 2</p>
                <p><strong className="text-[var(--foreground)]">Trapèze</strong> : Aire = ((Grande base + Petite base) x Hauteur) / 2</p>
              </div>
            </div>

            {/* SEO Content */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Comment utiliser le calculateur de surface
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>Ce calculateur de surface vous permet de déterminer l&apos;aire de quatre formes géométriques courantes. Que ce soit pour mesurer une pièce, un terrain ou résoudre un exercice de mathématiques, obtenez le résultat en m&sup2; avec conversions automatiques.</p>
                <ul className="ml-4 list-disc space-y-1">
                  <li><strong className="text-[var(--foreground)]">Sélectionnez la forme</strong> : choisissez parmi rectangle, cercle, triangle ou trapèze selon la surface à calculer.</li>
                  <li><strong className="text-[var(--foreground)]">Entrez les dimensions en mètres</strong> : remplissez les champs correspondants (longueur et largeur pour un rectangle, rayon pour un cercle, etc.).</li>
                  <li><strong className="text-[var(--foreground)]">Obtenez le résultat instantanément</strong> : la surface s&apos;affiche en mètres carrés (m&sup2;) avec conversion automatique en cm&sup2;, km&sup2;, hectares, ares et pieds carrés.</li>
                  <li><strong className="text-[var(--foreground)]">Utilisations courantes</strong> : calcul de la surface habitable (loi Carrez), estimation de la superficie d&apos;un terrain, quantité de peinture ou de carrelage nécessaire.</li>
                </ul>
              </div>
            </div>

            {/* FAQ */}
            <div className="rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Questions fréquentes</h2>
              <div className="mt-6 space-y-5">
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Comment calculer la surface d&apos;une pièce non rectangulaire ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Pour une pièce de forme irrégulière, décomposez-la en formes simples (rectangles, triangles, trapèzes). Calculez la surface de chaque partie séparément, puis additionnez les résultats. Pour les parties arrondies (baie vitrée, alcove), utilisez la formule du demi-cercle.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Quelle est la différence entre surface habitable et surface loi Carrez ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>La surface habitable (loi Boutin) inclut les pièces d&apos;une hauteur sous plafond supérieure à 1,80 m, en excluant les murs, cloisons, caves et garages. La surface loi Carrez, obligatoire pour la vente de lots de copropriété, exclut également les surfaces dont la hauteur est inférieure à 1,80 m mais inclut certains espaces supplémentaires comme les combles aménagés.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Combien de mètres carrés dans un hectare ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Un hectare équivaut à 10 000 m&sup2;, soit un carré de 100 m de côté. Un are correspond à 100 m&sup2;. Ces unités sont principalement utilisées pour mesurer des terrains agricoles ou des parcelles de grande taille en France.</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <div className="rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>Surfaces de référence</h3>
              <div className="mt-3 space-y-2">
                {[
                  { nom: "Studio", surface: "~20 m\u00B2" },
                  { nom: "T2", surface: "~40 m\u00B2" },
                  { nom: "T3", surface: "~65 m\u00B2" },
                  { nom: "Maison moyenne", surface: "~100 m\u00B2" },
                  { nom: "Terrain de tennis", surface: "~260 m\u00B2" },
                  { nom: "Terrain de foot", surface: "~7 000 m\u00B2" },
                ].map((r) => (
                  <div key={r.nom} className="flex items-center justify-between rounded-xl px-3 py-2" style={{ background: "var(--surface-alt)" }}>
                    <span className="text-xs font-semibold">{r.nom}</span>
                    <span className="text-xs font-bold" style={{ color: "var(--primary)" }}>{r.surface}</span>
                  </div>
                ))}
              </div>
            </div>
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}
