"use client";

import { useState, useCallback } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";

interface ColorStop {
  id: number;
  color: string;
  position: number;
}

const PRESETS = [
  { name: "Coucher de soleil", stops: [{ color: "#ff6b6b", position: 0 }, { color: "#feca57", position: 100 }], angle: 135 },
  { name: "Océan", stops: [{ color: "#667eea", position: 0 }, { color: "#764ba2", position: 100 }], angle: 135 },
  { name: "Forêt", stops: [{ color: "#0d4f3c", position: 0 }, { color: "#16785c", position: 50 }, { color: "#a8e063", position: 100 }], angle: 135 },
  { name: "Aurore", stops: [{ color: "#a18cd1", position: 0 }, { color: "#fbc2eb", position: 100 }], angle: 120 },
  { name: "Nuit", stops: [{ color: "#0f0c29", position: 0 }, { color: "#302b63", position: 50 }, { color: "#24243e", position: 100 }], angle: 180 },
  { name: "Pêche", stops: [{ color: "#ffecd2", position: 0 }, { color: "#fcb69f", position: 100 }], angle: 135 },
  { name: "Menthe", stops: [{ color: "#00b09b", position: 0 }, { color: "#96c93d", position: 100 }], angle: 90 },
  { name: "Flamme", stops: [{ color: "#f83600", position: 0 }, { color: "#f9d423", position: 100 }], angle: 45 },
];

let nextId = 3;

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// <input type="color"> only accepts #rrggbb: expand #rgb, fall back to black while typing
function toColorInputValue(color: string): string {
  if (!HEX_COLOR.test(color)) return "#000000";
  if (color.length === 4) return "#" + color.slice(1).split("").map((c) => c + c).join("");
  return color.toLowerCase();
}

export default function GenerateurGradient() {
  const [type, setType] = useState<"linear" | "radial">("linear");
  const [angle, setAngle] = useState(135);
  const [radialShape, setRadialShape] = useState<"circle" | "ellipse">("circle");
  const [stops, setStops] = useState<ColorStop[]>([
    { id: 1, color: "#0d4f3c", position: 0 },
    { id: 2, color: "#e8963e", position: 100 },
  ]);
  const [copied, setCopied] = useState(false);

  const generateCSS = useCallback(() => {
    const sortedStops = [...stops].sort((a, b) => a.position - b.position);
    const stopsStr = sortedStops.map((s) => `${s.color} ${s.position}%`).join(", ");
    if (type === "linear") {
      return `linear-gradient(${angle}deg, ${stopsStr})`;
    }
    return `radial-gradient(${radialShape}, ${stopsStr})`;
  }, [type, angle, radialShape, stops]);

  const cssValue = generateCSS();
  const fullCSS = `background: ${cssValue};`;

  const addStop = () => {
    const positions = stops.map((s) => s.position).sort((a, b) => a - b);
    let newPos = 50;
    if (positions.length >= 2) {
      let maxGap = 0;
      let gapStart = 0;
      for (let i = 1; i < positions.length; i++) {
        const gap = positions[i] - positions[i - 1];
        if (gap > maxGap) {
          maxGap = gap;
          gapStart = positions[i - 1];
        }
      }
      newPos = Math.round(gapStart + maxGap / 2);
    }
    setStops([...stops, { id: nextId++, color: "#888888", position: newPos }]);
  };

  const removeStop = (id: number) => {
    if (stops.length <= 2) return;
    setStops(stops.filter((s) => s.id !== id));
  };

  const updateStop = (id: number, field: "color" | "position", value: string | number) => {
    setStops(stops.map((s) => s.id === id ? { ...s, [field]: value } : s));
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setStops(preset.stops.map((s, i) => ({ id: nextId++, color: s.color, position: s.position || (i * 100 / (preset.stops.length - 1)) })));
    setAngle(preset.angle);
    setType("linear");
  };

  const copyCSS = async () => {
    await navigator.clipboard.writeText(fullCSS);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const randomGradient = () => {
    const randomColor = () => "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0");
    const numStops = 2 + Math.floor(Math.random() * 2);
    const newStops: ColorStop[] = [];
    for (let i = 0; i < numStops; i++) {
      newStops.push({ id: nextId++, color: randomColor(), position: Math.round((i / (numStops - 1)) * 100) });
    }
    setStops(newStops);
    setAngle(Math.round(Math.random() * 360));
  };

  return (
    <>
      <section className="atelier-time">
        <div className="atelier-wrap">
          <div className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Design</div>
          <h1>
            Générateur de gradient
          </h1>
          <p className="tool-intro">
            Créez des dégradés CSS personnalisés. Choisissez les couleurs, l&apos;angle, le type. Aperçu en direct et code prêt à copier.
          </p>
        </div>
      </section>

      <div className="atelier-workbench atelier-wrap py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* Preview */}
            <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
              <div
                className="w-full"
                style={{
                  background: cssValue,
                  height: "280px",
                  borderRadius: "16px 16px 0 0",
                }}
              />
              <div className="p-5" style={{ background: "var(--surface)" }}>
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--copper)" }}>Aperçu</h2>
                  <button
                    onClick={copyCSS}
                    className="rounded-lg px-4 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90"
                    style={{ background: copied ? "var(--accent)" : "var(--primary)" }}
                  >
                    {copied ? "Copié !" : "Copier le CSS"}
                  </button>
                </div>
              </div>
            </div>

            {/* Type selector */}
            <div className="atelier-workbench-panel rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--copper)" }}>Type de dégradé</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  aria-pressed={type === "linear"} onClick={() => setType("linear")}
                  className="rounded-xl border px-4 py-3 text-sm font-semibold transition-all"
                  style={{
                    borderColor: type === "linear" ? "var(--primary)" : "var(--border)",
                    background: type === "linear" ? "var(--primary)" : "transparent",
                    color: type === "linear" ? "#fff" : "inherit",
                  }}
                >
                  Linéaire
                </button>
                <button
                  aria-pressed={type === "radial"} onClick={() => setType("radial")}
                  className="rounded-xl border px-4 py-3 text-sm font-semibold transition-all"
                  style={{
                    borderColor: type === "radial" ? "var(--primary)" : "var(--border)",
                    background: type === "radial" ? "var(--primary)" : "transparent",
                    color: type === "radial" ? "#fff" : "inherit",
                  }}
                >
                  Radial
                </button>
              </div>

              {type === "linear" && (
                <div className="mt-5">
                  <label htmlFor="gradient-angle" className="text-sm font-medium">Angle : {angle}&deg;</label>
                  <div className="mt-2 flex items-center gap-4">
                    <input
                      id="gradient-angle" type="range"
                      min="0"
                      max="360"
                      value={angle}
                      onChange={(e) => setAngle(Number(e.target.value))}
                      className="min-w-0 flex-1"
                      style={{ accentColor: "var(--primary)" }}
                    />
                    <input
                      aria-label="Angle en degrés" type="number"
                      min="0"
                      max="360"
                      value={angle}
                      onChange={(e) => setAngle(Math.min(360, Math.max(0, Number(e.target.value) || 0)))}
                      className="w-16 rounded-lg border px-3 py-2 text-center text-sm"
                      style={{ borderColor: "var(--border)" }}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                      <button
                        key={a}
                        onClick={() => setAngle(a)}
                        className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all"
                        style={{
                          borderColor: angle === a ? "var(--primary)" : "var(--border)",
                          background: angle === a ? "var(--primary)" : "transparent",
                          color: angle === a ? "#fff" : "inherit",
                        }}
                      >
                        {a}&deg;
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {type === "radial" && (
                <div className="mt-5">
                  <label className="text-sm font-medium">Forme :</label>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setRadialShape("circle")}
                      className="rounded-xl border px-4 py-2 text-sm font-semibold transition-all"
                      style={{
                        borderColor: radialShape === "circle" ? "var(--primary)" : "var(--border)",
                        background: radialShape === "circle" ? "var(--primary)" : "transparent",
                        color: radialShape === "circle" ? "#fff" : "inherit",
                      }}
                    >
                      Cercle
                    </button>
                    <button
                      onClick={() => setRadialShape("ellipse")}
                      className="rounded-xl border px-4 py-2 text-sm font-semibold transition-all"
                      style={{
                        borderColor: radialShape === "ellipse" ? "var(--primary)" : "var(--border)",
                        background: radialShape === "ellipse" ? "var(--primary)" : "transparent",
                        color: radialShape === "ellipse" ? "#fff" : "inherit",
                      }}
                    >
                      Ellipse
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Color stops */}
            <div className="atelier-workbench-panel rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--copper)" }}>Couleurs ({stops.length} stops)</h2>
                <button
                  onClick={addStop}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-all hover:opacity-90"
                  style={{ background: "var(--primary)" }}
                >
                  + Ajouter
                </button>
              </div>

              <div className="mt-4 space-y-4">
                {stops.map((stop, index) => (
                  <div key={stop.id} className="flex flex-wrap items-center gap-3 rounded-xl border p-3" style={{ borderColor: "var(--border)" }}>
                    <input
                      aria-label={`Couleur ${index + 1}`} type="color"
                      value={toColorInputValue(stop.color)}
                      onChange={(e) => updateStop(stop.id, "color", e.target.value)}
                      className="h-10 w-10 cursor-pointer rounded-lg border-0"
                      style={{ padding: 0 }}
                    />
                    <input
                      aria-label={`Code hexadécimal ${index + 1}`} type="text"
                      value={stop.color}
                      onChange={(e) => updateStop(stop.id, "color", e.target.value)}
                      className="w-24 rounded-lg border px-3 py-2 text-xs font-mono"
                      style={{ borderColor: HEX_COLOR.test(stop.color) ? "var(--border)" : "#dc2626" }}
                      aria-invalid={!HEX_COLOR.test(stop.color)}
                    />
                    <div className="basis-full min-w-0 sm:basis-auto flex-1 flex items-center gap-2">
                      <input
                        aria-label={`Position en pourcentage ${index + 1}`} type="range"
                        min="0"
                        max="100"
                        value={stop.position}
                        onChange={(e) => updateStop(stop.id, "position", Number(e.target.value))}
                        className="min-w-0 flex-1"
                        style={{ accentColor: toColorInputValue(stop.color) }}
                      />
                      <span className="text-xs font-semibold w-10 text-right" style={{ color: "var(--muted)" }}>{stop.position}%</span>
                    </div>
                    {stops.length > 2 && (
                      <button
                        aria-label={`Supprimer la couleur ${index + 1}`} onClick={() => removeStop(stop.id)}
                        className="rounded-lg p-1.5 text-xs transition-all hover:bg-red-50"
                        style={{ color: "#dc2626" }}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={randomGradient}
                className="rounded-xl border px-5 py-3 text-sm font-semibold transition-all hover:bg-[var(--surface-alt)]"
                style={{ borderColor: "var(--border)" }}
              >
                Aléatoire
              </button>
              <button
                onClick={copyCSS}
                className="flex-1 rounded-xl py-3 text-sm font-semibold text-white transition-all hover:opacity-90"
                style={{ background: "var(--primary)" }}
              >
                {copied ? "Copié !" : "Copier le CSS"}
              </button>
            </div>

            {/* CSS Output */}
            <div className="atelier-workbench-panel rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--copper)" }}>Code CSS</h2>
              <div className="mt-4 rounded-xl p-4" style={{ background: "#1a1a1a" }}>
                <pre className="text-sm whitespace-pre-wrap break-all" style={{ fontFamily: "monospace", color: "#e8e8e8" }}>
                  <span style={{ color: "#9333ea" }}>background</span>
                  <span style={{ color: "#e8e8e8" }}>: </span>
                  <span style={{ color: "#feca57" }}>{cssValue}</span>
                  <span style={{ color: "#e8e8e8" }}>;</span>
                </pre>
              </div>
            </div>

            {/* Presets */}
            <div className="atelier-workbench-panel rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--copper)" }}>Presets</h2>
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                {PRESETS.map((preset) => {
                  const previewStops = preset.stops.map((s) => `${s.color} ${s.position}%`).join(", ");
                  const previewCSS = `linear-gradient(${preset.angle}deg, ${previewStops})`;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="rounded-xl overflow-hidden border transition-all hover:scale-[1.03]"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="h-16" style={{ background: previewCSS }} />
                      <p className="py-2 text-xs font-semibold text-center">{preset.name}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SEO Content */}
            <div className="atelier-workbench-panel rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                Comment créer un dégradé CSS personnalisé
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                <p>
                  Notre générateur de gradient CSS vous permet de créer des dégradés linéaires et radiaux visuellement,
                  puis de copier le code CSS prêt à intégrer dans vos projets web.
                </p>
                <ul className="ml-4 list-disc space-y-1">
                  <li><strong className="text-[var(--foreground)]">Choisissez le type</strong> : dégradé linéaire (avec angle) ou radial (cercle ou ellipse)</li>
                  <li><strong className="text-[var(--foreground)]">Ajoutez des color stops</strong> : autant de couleurs que nécessaire, chacune avec une position précise en pourcentage</li>
                  <li><strong className="text-[var(--foreground)]">Utilisez les presets</strong> : 8 dégradés prédéfinis (Coucher de soleil, Océan, Forêt...)</li>
                  <li><strong className="text-[var(--foreground)]">Copiez le code CSS</strong> : un clic pour copier la propriété <code style={{ color: "var(--primary)" }}>background</code> complète</li>
                </ul>
              </div>
            </div>

            {/* FAQ */}
            <div className="atelier-workbench-panel rounded-2xl border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>Questions fréquentes</h2>
              <div className="mt-6 space-y-5">
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Quelle est la différence entre un dégradé linéaire et radial ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Un dégradé linéaire suit une direction droite (définie par un angle), tandis qu&apos;un dégradé radial part du centre vers l&apos;extérieur en forme de cercle ou d&apos;ellipse. Les dégradés linéaires sont plus courants pour les fonds de section, les radiaux pour les boutons et badges.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Le CSS généré est-il compatible avec tous les navigateurs ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Oui, la syntaxe <code style={{ color: "var(--primary)" }}>linear-gradient()</code> et <code style={{ color: "var(--primary)" }}>radial-gradient()</code> est supportée par tous les navigateurs modernes (Chrome, Firefox, Safari, Edge). Les préfixes vendeurs ne sont plus nécessaires.</p>
                </div>
                <div className="rounded-xl p-5" style={{ background: "var(--surface-alt)" }}>
                  <h3 className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>Combien de color stops puis-je utiliser ?</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>Il n&apos;y a pas de limite technique. Le CSS supporte autant de color stops que nécessaire. En pratique, 2 à 4 couleurs suffisent pour la plupart des designs. Au-delà, le dégradé risque de paraître chargé.</p>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <AdPlaceholder className="h-[250px]" />
            <div className="atelier-workbench-panel rounded-2xl border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h3 className="text-sm font-semibold" style={{ fontFamily: "var(--font-display)" }}>Astuces</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                <li><strong className="text-[var(--foreground)]">Angle 0&deg;</strong> : de bas en haut</li>
                <li><strong className="text-[var(--foreground)]">Angle 90&deg;</strong> : de gauche à droite</li>
                <li><strong className="text-[var(--foreground)]">Angle 135&deg;</strong> : diagonal (le plus populaire)</li>
                <li><strong className="text-[var(--foreground)]">3+ stops</strong> : pour des dégradés complexes</li>
                <li><strong className="text-[var(--foreground)]">Radial</strong> : idéal pour les boutons et badges</li>
              </ul>
            </div>
            <AdPlaceholder className="h-[600px]" />
          </aside>
        </div>
      </div>
    </>
  );
}
