import Link from "next/link";
import s from "../editorial.module.css";

/** Les anciennes URL conservent leur canonical, leur meta refresh et un lien de secours. */
export default function RedirectStub({ target, label }: { target: string; label: string }) {
  return (
    <div className={s.page}>
      <meta httpEquiv="refresh" content={`0; url=${target}`} />
      <section className={`atelier-wrap ${s.notice}`}>
        <p className={s.kicker}>Blog</p>
        <h1 className={s.title}>Cet article a été déplacé</h1>
        <p className={s.lead}>Son contenu a été regroupé et mis à jour. Vous allez être redirigé automatiquement.</p>
        <Link href={target} className={s.button}>{label} <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
