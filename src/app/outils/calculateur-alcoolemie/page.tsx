"use client";

import { useState } from "react";
import AdPlaceholder from "@/components/AdPlaceholder";
import ToolFaqSection from "@/components/ToolFaqSection";
import ToolHowToSection from "@/components/ToolHowToSection";

const BOISSONS = [
  { id: "biere", label: "Bière (25cl, 5%)", icon: "\u{1F37A}", alcoolGrammes: 10 },
  { id: "vin", label: "Vin (12cl, 12%)", icon: "\u{1F377}", alcoolGrammes: 11.5 },
  { id: "champagne", label: "Champagne (12cl, 12%)", icon: "\u{1F942}", alcoolGrammes: 11.5 },
  { id: "cocktail", label: "Cocktail (20cl, 15%)", icon: "\u{1F378}", alcoolGrammes: 24 },
  { id: "spiritueux", label: "Spiritueux (4cl, 40%)", icon: "\u{1F943}", alcoolGrammes: 12.8 },
  { id: "shot", label: "Shot (3cl, 40%)", icon: "\u{1FAD7}", alcoolGrammes: 9.6 },
];

export default function CalculateurAlcoolemie() {
  const [verres, setVerres] = useState<Record<string, number>>({});
  const [poids, setPoids] = useState("75");
  const [sexe, setSexe] = useState<"homme" | "femme">("homme");
  const [heures, setHeures] = useState("1");
  const [aJeun, setAJeun] = useState(true);

  const p = parseFloat(poids);
  const poidsValide = Number.isFinite(p) && p >= 30 && p <= 300;
  // Heures negatives refusees : ramenees a 0.
  const h = Math.max(0, parseFloat(heures) || 0);

  const totalAlcool = BOISSONS.reduce((sum, b) => sum + (verres[b.id] || 0) * b.alcoolGrammes, 0);

  // Formule de Widmark. Elimination : on retient 0,10 g/L/h, bas de la fourchette
  // usuelle 0,10-0,15 g/L/h (hypothese prudente : ne sous-estime pas le temps d'attente).
  const ELIMINATION = 0.1;
  const coefficient = sexe === "homme" ? 0.68 : 0.55;
  // Non a jeun : le repas etale l'absorption et abaisse le pic ; facteur indicatif, a jeun par defaut.
  const coeffJeun = aJeun ? 1.0 : 0.85;
  const alcoolemie = poidsValide ? Math.max(0, (totalAlcool * coeffJeun) / (p * coefficient) - h * ELIMINATION) : 0;

  const fmtDuree = (seuil: number) => {
    const minutes = alcoolemie > seuil ? Math.ceil(((alcoolemie - seuil) / ELIMINATION) * 60) : 0;
    return `${Math.floor(minutes / 60)}h${(minutes % 60).toString().padStart(2, "0")}`;
  };

  const totalVerres = Object.values(verres).reduce((s, v) => s + v, 0);

  // Jamais de statut rassurant (vert) des qu'un verre a ete saisi.
  const couleur = !poidsValide ? "var(--muted)" : totalVerres === 0 ? "var(--primary)" : alcoolemie < 0.5 ? "#f59e0b" : "#dc2626";
  const statut = totalVerres === 0 ? "Aucun verre saisi" : alcoolemie === 0 ? "Estimation revenue à 0 (non garanti)" : alcoolemie < 0.2 ? "Alcool présent" : alcoolemie < 0.5 ? "Conduite déconseillée (interdite en permis probatoire)" : alcoolemie < 0.8 ? "Au-dessus de la limite (contravention)" : "Délit (0,8 g/L ou plus)";
  const fmtTaux = (n: number) => n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const setVerre = (id: string, delta: number) => {
    setVerres((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] || 0) + delta) }));
  };

  return (
    <>
      <section className="atelier-time">
        <div className="atelier-wrap">
          <p className="time-kicker"><span className="signal" aria-hidden="true" /> Fiche outil / Santé</p>
          <h1>
            Calculateur <span>Alcoolémie</span>
          </h1>
          <p className="tool-intro">
            Estimez votre taux d&apos;alcoolémie et le temps nécessaire pour revenir à zéro. Outil à visée éducative uniquement.
          </p>
        </div>
      </section>

      <div className="atelier-wrap atelier-workbench py-5 md:py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="min-w-0 lg:col-span-2 space-y-6">
            {/* Drinks */}
            <div className="atelier-workbench-panel rounded-lg border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--paper-line)", borderTopColor: "var(--ink-alt)" }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Consommation</h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {BOISSONS.map((b) => (
                  <div key={b.id} className="flex items-center justify-between rounded-xl border px-4 py-3" style={{ borderColor: "var(--border)" }}>
                    <span className="text-sm font-medium">{b.icon} {b.label}</span>
                    <div className="flex items-center gap-2">
                      <button aria-label={`Retirer un verre : ${b.label}`} onClick={() => setVerre(b.id, -1)}
                        className="h-8 w-8 rounded-full border text-lg font-bold" style={{ borderColor: "var(--border)" }}>-</button>
                      <span className="w-6 text-center text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>{verres[b.id] || 0}</span>
                      <button aria-label={`Ajouter un verre : ${b.label}`} onClick={() => setVerre(b.id, 1)}
                        className="h-8 w-8 rounded-full text-lg font-bold text-white" style={{ background: "var(--primary)" }}>+</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Parameters */}
            <div className="atelier-workbench-panel rounded-2xl border p-4 sm:p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <h2 className="font-[family-name:var(--font-display)] text-xl leading-tight font-normal sm:text-2xl" style={{ color: "var(--accent)" }}>Paramètres</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:grid-cols-4">
                <div>
                  <label htmlFor="calculateur-alcoolemie-poids" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Poids (kg)</label>
                  <input id="calculateur-alcoolemie-poids" type="number" min="30" max="300" value={poids} onChange={(e) => setPoids(e.target.value)}
                    className="mt-1 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Sexe</label>
                  <div className="mt-1 flex gap-2">
                    <button onClick={() => setSexe("homme")} className="flex-1 rounded-xl border px-3 py-3 text-sm font-medium"
                      style={{ borderColor: sexe === "homme" ? "var(--primary)" : "var(--border)", background: sexe === "homme" ? "rgba(13,79,60,0.05)" : "transparent", color: sexe === "homme" ? "var(--primary)" : "var(--muted)" }}>
                      Homme
                    </button>
                    <button onClick={() => setSexe("femme")} className="flex-1 rounded-xl border px-3 py-3 text-sm font-medium"
                      style={{ borderColor: sexe === "femme" ? "var(--primary)" : "var(--border)", background: sexe === "femme" ? "rgba(13,79,60,0.05)" : "transparent", color: sexe === "femme" ? "var(--primary)" : "var(--muted)" }}>
                      Femme
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="calculateur-alcoolemie-heures" className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Heures écoulées</label>
                  <input id="calculateur-alcoolemie-heures" type="number" min="0" step="0.5" value={heures} onChange={(e) => setHeures(e.target.value)}
                    className="mt-1 w-full rounded-xl border px-4 py-3 text-lg font-bold" style={{ borderColor: "var(--border)", fontFamily: "var(--font-display)" }} />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>À jeun ?</label>
                  <button onClick={() => setAJeun(!aJeun)} className="mt-1 w-full rounded-xl border px-3 py-3 text-sm font-medium"
                    style={{ borderColor: aJeun ? "var(--primary)" : "var(--border)", background: aJeun ? "rgba(13,79,60,0.05)" : "transparent", color: aJeun ? "var(--primary)" : "var(--muted)" }}>
                    {aJeun ? "Oui" : "Non"}
                  </button>
                </div>
              </div>
            </div>

            {/* Result */}
            <div className="atelier-workbench-result rounded-2xl border p-4 sm:p-8 text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>Alcoolémie estimée</p>
              <p className="mt-3 text-6xl font-bold" style={{ fontFamily: "var(--font-display)", color: couleur }}>
                {poidsValide ? fmtTaux(alcoolemie) : "\u2014"}
              </p>
              <p className="mt-1 text-lg font-semibold" style={{ color: couleur }}>{poidsValide ? statut : "Saisissez un poids entre 30 et 300 kg"}</p>
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                g/L de sang{poidsValide && <> (soit environ {fmtTaux(alcoolemie / 2)} mg/L d&apos;air expiré)</>}
              </p>

              {poidsValide && totalVerres > 0 && (
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>{totalVerres}</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>verres</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--primary)" }}>{totalAlcool.toFixed(0)}g</p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>alcool pur</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold" style={{ fontFamily: "var(--font-display)", color: "#f59e0b" }}>
                      {fmtDuree(0)}
                    </p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>pour revenir à 0</p>
                  </div>
                </div>
              )}
              {poidsValide && totalVerres > 0 && (
                <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                  {alcoolemie > 0.2 && (
                    <>
                      Selon cette estimation (élimination prudente de 0,10 g/L/h ; fourchette usuelle 0,10 à 0,15 g/L/h) :
                      {alcoolemie > 0.5 && <> au moins {fmtDuree(0.5)} pour passer sous 0,5 g/L,</>} au moins {fmtDuree(0.2)} pour
                      passer sous 0,2 g/L.{" "}
                    </>
                  )}
                  Ce n&apos;est pas une autorisation de conduire : seul un éthylotest mesure votre taux réel.
                </p>
              )}
            </div>

            {/* Disclaimer */}
            <div className="rounded-2xl border-2 p-6" style={{ borderColor: "#f59e0b", background: "rgba(245,158,11,0.05)" }}>
              <p className="text-sm font-bold" style={{ color: "#f59e0b" }}>Avertissement</p>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                Ce calculateur est un outil <strong className="text-[var(--foreground)]">purement éducatif</strong>. Les résultats sont des estimations basées sur la formule de Widmark et peuvent varier significativement selon le métabolisme, les médicaments, l&apos;alimentation et d&apos;autres facteurs. <strong className="text-[var(--foreground)]">Ne conduisez jamais</strong> en vous basant sur ces résultats. La limite légale en France est de 0,5 g/L (0,2 g/L pour les permis probatoires, les conducteurs en apprentissage, les conducteurs de transport en commun et ceux soumis à un éthylotest anti-démarrage).
              </p>
            </div>

            <ToolHowToSection
              title="Comment estimer votre alcoolémie en 4 étapes"
              description="L'estimation utilise la formule de Widmark, méthode standard utilisée en toxicologie pour évaluer le taux d'alcoolémie. Outil éducatif uniquement."
              steps={[
                {
                  name: "Indiquer les verres consommés",
                  text:
                    "Cliquez sur + pour ajouter une bière, un verre de vin, un cocktail, etc. Chaque type est calibré selon les volumes et degrés standards de la consommation française. Un 'verre standard' contient environ 10 grammes d'alcool pur.",
                },
                {
                  name: "Renseigner votre poids et votre sexe",
                  text:
                    "Le poids influe sur la dilution de l'alcool dans le sang. Le coefficient de Widmark est 0,68 pour les hommes et 0,55 pour les femmes (la répartition de l'eau corporelle diffère). Ces moyennes statistiques peuvent varier selon votre morphologie réelle.",
                },
                {
                  name: "Indiquer le temps écoulé",
                  text:
                    "Saisissez le nombre d'heures depuis votre premier verre. L'organisme élimine généralement entre 0,10 et 0,15 g/L par heure selon les individus. Le calculateur retient 0,10 g/L/h, hypothèse prudente qui évite de sous-estimer le temps d'attente. Selon votre vitesse d'élimination réelle, vous pouvez être encore au-dessus de la limite alors que le calcul vous place en dessous.",
                },
                {
                  name: "Lire le résultat avec prudence",
                  text:
                    "Le calculateur affiche une estimation et un statut indicatif. Les écarts réels peuvent être importants : médicaments, fatigue, état de santé, prise alimentaire pendant la consommation, tous ces facteurs modifient l'alcoolémie réelle. Un éthylotest reste la seule mesure fiable.",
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
                Limites légales et règles en France
              </h2>

              <div className="mt-4 space-y-4 leading-relaxed" style={{ color: "var(--foreground)" }}>
                <p>
                  <strong>0,5 g/L de sang (0,25 mg/L d&apos;air expiré).</strong> Limite légale pour la
                  conduite hors période probatoire. Entre 0,5 et 0,8 g/L, c&apos;est une contravention :
                  amende forfaitaire 135 €, 6 points retirés, immobilisation du véhicule et
                  suspension du permis jusqu&apos;à 3 ans possibles. À partir de
                  0,8 g/L (0,4 mg/L d&apos;air expiré), c&apos;est un délit : jusqu&apos;à 9 000 €
                  d&apos;amende et 3 ans de prison, 6 points retirés, suspension ou annulation du permis
                  jusqu&apos;à 5 ans.
                </p>
                <p>
                  <strong>0,2 g/L (0,1 mg/L d&apos;air expiré) pour les jeunes conducteurs.</strong> Permis
                  probatoire (3 ans, ou 2 ans après un apprentissage anticipé de la conduite), conducteurs
                  en période d&apos;apprentissage (conduite accompagnée, encadrée ou supervisée). Une seule bière
                  peut faire dépasser ce seuil chez certains profils. Entre 0,2 et 0,8 g/L, c&apos;est une
                  contravention de 4e classe (amende forfaitaire 135 €, 6 points retirés, soit la totalité des 6 points de départ
                  d&apos;un permis probatoire) ; à partir de
                  0,8 g/L, c&apos;est le même délit que pour les autres conducteurs.
                </p>
                <p>
                  <strong>0,2 g/L aussi pour certains conducteurs.</strong> Le seuil abaissé s&apos;applique
                  aux conducteurs de bus et d&apos;autocars (y compris transport scolaire) et aux
                  conducteurs soumis à un éthylotest anti-démarrage. Pensez aussi que certains
                  médicaments (sirops contre la toux, par exemple) peuvent contenir de l&apos;alcool
                  détecté par éthylotest.
                </p>
                <p>
                  <strong>Sources de référence.</strong> Sécurité Routière, Code de la route (articles
                  L234-1 à L234-18 et R234-1 à R234-7), Santé publique France. Le repère de consommation à moindre risque
                  recommandé par Santé publique France est de 10 verres par semaine maximum, sans dépasser 2 verres par jour, avec
                  des jours sans consommation.
                </p>
              </div>
            </section>

            <ToolFaqSection
              intro="Les questions les plus posées sur l'estimation de l'alcoolémie."
              items={[
                {
                  question: "Le calcul est-il fiable ?",
                  answer:
                    "Non, c'est une estimation. La formule de Widmark donne un ordre de grandeur, mais la réalité varie selon le métabolisme, l'état de santé, les médicaments, l'alimentation, la prise simultanée d'eau, le rythme de consommation, etc. Seul un éthylotest ou un test sanguin donne une valeur réelle.",
                },
                {
                  question: "Combien de temps pour éliminer 1 verre d'alcool ?",
                  answer:
                    "L'organisme élimine environ 0,10 à 0,15 g/L par heure. Un verre standard (10 g d'alcool) fait monter l'alcoolémie d'environ 0,2 g/L chez un homme de 70 kg (davantage chez une femme ou une personne plus légère) : comptez donc au moins 2 heures par verre pour cet homme, et environ 3 heures ou plus pour une femme de 60 kg. Le foie ne peut pas accélérer cette élimination : ni café, ni douche froide, ni sport ne réduisent l'alcoolémie - seul le temps fonctionne.",
                },
                {
                  question: "Pourquoi le calcul est-il différent homme/femme ?",
                  answer:
                    "La répartition de l'eau corporelle est différente : environ 65 % chez l'homme contre 55 % chez la femme. L'alcool se diluant dans l'eau du corps, à quantité et poids égal, l'alcoolémie est plus élevée chez la femme. Le coefficient de Widmark traduit cet écart (0,68 H, 0,55 F).",
                },
                {
                  question: "Manger en buvant fait-il vraiment baisser l'alcoolémie ?",
                  answer:
                    "Pas exactement : la quantité finale absorbée reste la même. En revanche, manger ralentit l'absorption intestinale, ce qui étale et abaisse le pic d'alcoolémie. Par prudence, le calculateur considère par défaut que vous êtes à jeun (facteur 1,0) ; si vous indiquez avoir mangé, il applique un facteur indicatif de 0,85 sur le pic.",
                },
                {
                  question: "Puis-je conduire si le résultat est en dessous de 0,5 g/L ?",
                  answer:
                    "L'outil étant indicatif et l'écart avec votre alcoolémie réelle pouvant être important (métabolisme, alimentation, médicaments), NE CONDUISEZ PAS en vous basant uniquement sur ce calcul. Si vous êtes proche de la limite, attendez ou prenez un taxi ou un VTC. La règle d'or : 'Si tu doutes, tu ne conduis pas.'",
                },
                {
                  question: "Que vaut un 'verre standard' ?",
                  answer:
                    "En France, un verre standard contient environ 10 grammes d'alcool pur, équivalent à : 25 cl de bière à 5 %, 12 cl de vin à 12 %, 4 cl d'alcool fort à 40 %. Mais en bar, les serveurs versent souvent 1,5 à 2 verres standards (notamment pour les cocktails ou les rallonges).",
                },
                {
                  question: "Combien de temps avant de conduire le lendemain ?",
                  answer:
                    "Après une soirée avec 6 verres, l'alcoolémie peut dépasser 1,2 g/L chez un homme de 70 kg et 1,8 g/L chez une femme de 60 kg : il faut alors compter environ 13 à 19 heures pour revenir à zéro, selon le profil. Le sommeil n'accélère pas l'élimination. Beaucoup de contrôles routiers ont lieu le matin et révèlent des alcoolémies positives chez ceux qui pensaient avoir dessoûlé. Dans le doute, utilisez un éthylotest ou attendez davantage.",
                },
                {
                  question: "Mes données sont-elles confidentielles ?",
                  answer:
                    "Oui. Tous les calculs sont réalisés localement dans votre navigateur. Aucune donnée de consommation n'est envoyée à un serveur ni stockée. L'outil fonctionne sans inscription et sans tracker tiers.",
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
