import WorkshopPlate from "@/components/WorkshopPlate";
import ToolSearchFilter from "@/components/ToolSearch";
import PrivacyBanner from "@/components/PrivacyBanner";
import RecentAndFavorites from "@/components/RecentAndFavorites";
import { tools } from "@/data/tools";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Outilis.fr - Outils en ligne gratuits pour le quotidien",
  description:
    `Calculateur salaire net/brut, simulateur prêt immobilier, générateur de factures, QR codes, mots de passe sécurisés. 100% gratuit, sans inscription. ${tools.length} outils dans votre navigateur.`,
  alternates: {
    canonical: "https://outilis.fr/",
  },
  other: {
    "article:modified_time": "2026-03-30",
  },
};

export default function Home() {
  return (
    <>
      <ToolSearchFilter tools={tools} plate={<WorkshopPlate />} recent={<RecentAndFavorites />} />

      {/* CTA Contribuer */}
      <section className="py-14" style={{ borderTop: "1px solid var(--border)" }}>
        <div
          className="mx-auto flex max-w-7xl flex-col items-center gap-6 rounded-2xl border px-8 py-8 text-center sm:flex-row sm:text-left 2xl:max-w-[1400px]"
          style={{ borderColor: "var(--border)", background: "var(--surface)", boxShadow: "var(--shadow-sm)" }}
        >
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl"
            style={{ background: "rgba(232,150,62,0.1)", border: "1px solid rgba(232,150,62,0.15)" }}
          >
            {"\u{1F4A1}"}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
              Un outil vous manque ?
            </h2>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              Suggérez-le en quelques clics ou contribuez directement au code open source.
            </p>
          </div>
          <a
            href="/contribuer"
            className="arrow-bounce group inline-flex shrink-0 items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition-all hover:scale-[1.02] hover:shadow-lg"
            style={{ background: "linear-gradient(135deg, var(--accent) 0%, #d4822e 100%)" }}
          >
            Contribuer
            <svg className="arrow-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        </div>
      </section>

      {/* Why Outilis — Editorial SEO section */}
      <section className="py-16" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              Pourquoi Outilis.fr
            </p>
            <h2 className="mt-2 text-3xl tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
              Des outils en ligne <span style={{ color: "var(--primary)" }}>vraiment gratuits</span>, sans compromis
            </h2>
            <div className="mt-6 space-y-4 text-[15px] leading-[1.8]" style={{ color: "var(--foreground)" }}>
              <p>
                Outilis.fr rassemble plus de {tools.length} outils en ligne gratuits pour le quotidien des particuliers et des professionnels en France.
                Calculateurs financiers, simulateurs fiscaux, générateurs de documents, outils pour développeurs, convertisseurs et bien plus :
                chaque outil est conçu pour répondre à un besoin précis, avec des données à jour et une interface simple.
              </p>
              <p>
                Contrairement à la plupart des sites d&apos;outils en ligne, les outils d&apos;Outilis.fr fonctionnent à 100 % dans votre navigateur.
                Aucune donnée saisie n&apos;est envoyée à un serveur et aucun compte n&apos;est nécessaire.
                Vos calculs de salaire, vos simulations d&apos;impôt, vos mots de passe générés : tout reste sur votre appareil.
                C&apos;est un choix technique délibéré pour protéger votre vie privée.
              </p>
              <p>
                Nos outils financiers intègrent les barèmes officiels 2026 : impôt sur le revenu, cotisations sociales,
                taux de CSG/CRDS, plafonds de la Sécurité sociale, aides au logement (APL) et dispositifs comme le PTZ.
                Pour les professionnels, nos simulateurs couvrent l&apos;auto-entrepreneur, la comparaison freelance vs CDI, le calcul du TJM
                et la génération de factures conformes. Pour les développeurs, une suite d&apos;outils couvre le JSON, les regex, le Base64,
                les conversions PX/REM et la génération de gradients CSS.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="py-16" style={{ background: "var(--surface-alt)", borderTop: "1px solid var(--border)" }}>
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
              Cas d&apos;usage
            </p>
            <h2 className="mt-2 text-3xl tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
              Qui utilise Outilis.fr ?
            </h2>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Salariés et demandeurs d\u0027emploi",
                desc: "Calculez votre salaire net, simulez votre impôt sur le revenu, estimez vos droits au chômage (ARE) ou à la prime d\u0027activité. Vérifiez que votre bulletin de paie est correct.",
                icon: "\u{1F4BC}",
              },
              {
                title: "Freelances et entrepreneurs",
                desc: "Comparez micro-entreprise vs SASU, calculez votre TJM idéal, générez des factures conformes et estimez vos cotisations sociales. Tout pour piloter votre activité.",
                icon: "\u{1F680}",
              },
              {
                title: "Investisseurs immobiliers",
                desc: "Simulez votre prêt, calculez les frais de notaire, évaluez la rentabilité locative et estimez la plus-value à la revente. Tout un parcours d\u0027investissement en un clic.",
                icon: "\u{1F3E0}",
              },
              {
                title: "Développeurs web",
                desc: "Formatez du JSON, testez vos regex, convertissez PX en REM, générez des gradients CSS et des slugs SEO-friendly. Des outils qui font gagner du temps au quotidien.",
                icon: "\u{1F4BB}",
              },
              {
                title: "Étudiants et particuliers",
                desc: "Calculez votre IMC, estimez vos APL, convertissez des unités, partagez une addition entre amis ou générez un QR code. Des outils simples pour la vie de tous les jours.",
                icon: "\u{1F393}",
              },
              {
                title: "Créateurs de contenu",
                desc: "Compressez vos images, éditez vos photos, fusionnez des PDF, générez des avatars et des signatures email. Des outils créatifs sans logiciel à installer.",
                icon: "\u{1F3A8}",
              },
            ].map((uc, i) => (
              <div
                key={i}
                className="rounded-2xl border p-6"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}
              >
                <span className="text-2xl">{uc.icon}</span>
                <h3 className="mt-3 text-lg tracking-tight" style={{ fontFamily: "var(--font-display)" }}>
                  {uc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                  {uc.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ — Homepage */}
      <section className="py-16" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="mx-auto max-w-7xl px-6 2xl:max-w-[1400px]">
          <div className="mx-auto max-w-3xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: "var(--accent)" }}>
                FAQ
              </p>
              <h2 className="mt-2 text-3xl tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-display)" }}>
                Questions fréquentes
              </h2>
            </div>
            <div className="mt-8 space-y-5">
              {[
                {
                  q: "Outilis.fr est-il vraiment 100% gratuit ?",
                  a: "Oui, tous les outils sont gratuits, sans limite d\u0027utilisation et sans inscription. Le site est financé par une publicité non intrusive. Aucune fonctionnalité n\u0027est cachée derrière un paywall.",
                },
                {
                  q: "Mes données sont-elles en sécurité ?",
                  a: "Oui. Tous les calculs sont effectués localement dans votre navigateur : les montants, textes et fichiers que vous saisissez dans les outils ne sont jamais envoyés à un serveur. Le site utilise Google Analytics et Google AdSense, qui peuvent déposer des cookies, et mesure l\u0027utilisation des outils de façon anonyme, sans jamais transmettre vos saisies.",
                },
                {
                  q: "Les barèmes et taux sont-ils à jour ?",
                  a: "Oui. Nos outils financiers et fiscaux intègrent les barèmes officiels 2026 (impôt sur le revenu, cotisations sociales, PASS, CSG/CRDS, taux de TVA). Chaque outil est mis à jour dès que les nouveaux taux sont publiés par l\u0027administration.",
                },
                {
                  q: "Puis-je utiliser ces outils sur mobile ?",
                  a: "Tous les outils sont responsive et fonctionnent sur smartphone, tablette et ordinateur. L\u0027interface s\u0027adapte automatiquement à la taille de votre écran pour une expérience optimale.",
                },
                {
                  q: "Comment suggérer un nouvel outil ?",
                  a: "Rendez-vous sur la page Contribuer ou ouvrez une issue sur notre dépôt GitHub. Nous ajoutons régulièrement de nouveaux outils en fonction des demandes les plus populaires.",
                },
              ].map((faq, i) => (
                <div
                  key={i}
                  className="rounded-xl border p-6"
                  style={{ background: "var(--surface)", borderColor: "var(--border)" }}
                >
                  <h3 className="text-base font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                    {faq.q}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Banner */}
      <PrivacyBanner />

      {/* CTA */}
      <section className="relative overflow-hidden py-24" style={{ background: "linear-gradient(135deg, #0a3f30 0%, var(--primary) 30%, #1a6b4f 70%, #0d4f3c 100%)" }}>
        <div className="absolute left-[10%] top-[20%] h-[250px] w-[250px] animate-orb-float rounded-full opacity-[0.08] blur-3xl" style={{ background: "#e8963e" }} />
        <div className="absolute right-[15%] bottom-[10%] h-[200px] w-[200px] animate-orb-float rounded-full opacity-[0.05] blur-3xl" style={{ background: "#ffffff", animationDelay: "4s" }} />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative mx-auto max-w-2xl px-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/40">
            Prêt ?
          </p>
          <h2
            className="mt-4 text-3xl tracking-tight text-white md:text-[2.5rem] md:leading-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Commencez à simplifier votre quotidien
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
            {tools.length} outils gratuits, accessibles instantanément.
            Sans inscription, vos données restent chez vous.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/outils/calculateur-salaire"
              className="arrow-bounce group inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-semibold transition-all hover:scale-[1.02] hover:shadow-xl"
              style={{ color: "var(--primary)" }}
            >
              Calculer mon salaire net
              <svg className="arrow-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
            <a
              href="/outils/simulateur-impot"
              className="inline-flex items-center rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:border-white/30 hover:bg-white/10"
            >
              Simuler mes impôts
            </a>
          </div>
          <div className="mx-auto mt-9 flex max-w-sm items-center justify-center gap-6 text-white/40">
            {["Gratuit", "Sans inscription", "Vie privée respectée"].map((t, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "Outilis.fr est-il vraiment 100% gratuit ?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Oui, tous les outils sont gratuits, sans limite d'utilisation et sans inscription. Le site est financé par une publicité non intrusive. Aucune fonctionnalité n'est cachée derrière un paywall.",
                },
              },
              {
                "@type": "Question",
                name: "Mes données sont-elles en sécurité ?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Oui. Tous les calculs sont effectués localement dans votre navigateur : les montants, textes et fichiers que vous saisissez dans les outils ne sont jamais envoyés à un serveur. Le site utilise Google Analytics et Google AdSense, qui peuvent déposer des cookies, et mesure l'utilisation des outils de façon anonyme, sans jamais transmettre vos saisies.",
                },
              },
              {
                "@type": "Question",
                name: "Les barèmes et taux sont-ils à jour ?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Oui. Nos outils financiers et fiscaux intègrent les barèmes officiels 2026 (impôt sur le revenu, cotisations sociales, PASS, CSG/CRDS, taux de TVA). Chaque outil est mis à jour dès que les nouveaux taux sont publiés par l'administration.",
                },
              },
              {
                "@type": "Question",
                name: "Puis-je utiliser ces outils sur mobile ?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Tous les outils sont responsive et fonctionnent sur smartphone, tablette et ordinateur.",
                },
              },
              {
                "@type": "Question",
                name: "Comment suggérer un nouvel outil ?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Rendez-vous sur la page Contribuer ou ouvrez une issue sur notre dépôt GitHub.",
                },
              },
            ],
          }),
        }}
      />
    </>
  );
}
