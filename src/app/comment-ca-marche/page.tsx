import InfoHeader from "../_info/InfoHeader";
import s from "../_info/info.module.css";
import Link from "next/link";

const STEPS = [
  {
    num: "01",
    title: "Vous ouvrez un outil",
    description: "Choisissez parmi nos outils gratuits. La page se charge instantanément depuis le CDN mondial de GitHub.",
    detail: "Les pages sont pré-générées en HTML statique. Aucun serveur n'est sollicité pour générer le contenu.",
  },
  {
    num: "02",
    title: "Vous entrez vos données",
    description: "Tapez vos chiffres, collez votre texte, ajustez les paramètres. Tout se passe dans votre navigateur.",
    detail: "JavaScript s'exécute localement sur votre appareil. Les valeurs et fichiers que vous saisissez ne quittent jamais votre navigateur.",
  },
  {
    num: "03",
    title: "Le calcul se fait instantanément",
    description: "Les résultats apparaissent en temps réel pendant que vous tapez. Pas d'attente, pas de chargement.",
    detail: "Tout est calculé par le processeur de votre appareil. Une fois la page chargée, la plupart des outils fonctionnent même sans connexion internet.",
  },
  {
    num: "04",
    title: "Vous repartez. Rien ne part sur un serveur",
    description: "Fermez l'onglet : vos saisies ne sont enregistrées sur aucun serveur, et la plupart disparaissent avec la page.",
    detail: "Pas de compte utilisateur, pas de base de données. Quelques éléments (favoris, outils récents, historique du scanner QR) sont gardés dans le stockage local de votre navigateur, jamais sur un serveur. La mesure d'audience (Google Analytics) et la publicité (Google AdSense) peuvent déposer des cookies, sans jamais recevoir vos saisies dans les outils.",
  },
];

const COMPARISONS = [
  { feature: "Traitement des données", us: "Dans votre navigateur", others: "Sur leurs serveurs" },
  { feature: "Inscription requise", us: "Non", others: "Souvent oui" },
  { feature: "Saisies stockées sur un serveur", us: "Jamais", others: "Oui (cloud)" },
  { feature: "Code source", us: "Open source (MIT)", others: "Fermé" },
  { feature: "Prix", us: "Gratuit pour toujours", others: "Freemium / Ads" },
  { feature: "Vitesse", us: "Instantanée (local)", others: "Dépend du serveur" },
];

export default function CommentCaMarche() {
  return (
    <div className={s.page}>
      <InfoHeader label="Mode d’emploi" title="Comment ça marche ?">
        <p>Outilis.fr est différent. Ce que vous saisissez dans les outils ne quitte <strong>jamais</strong> votre appareil. Voici pourquoi et comment.</p>
        <Link href="/" className="mt-3 inline-block underline">Retour</Link>
      </InfoHeader>
      <div className={`${s.wrap} ${s.narrow} ${s.body}`}>
        <ol className={s.steps}>
          {STEPS.map((step) => <li key={step.num} className={s.step}>
            <span className={s.num} aria-hidden="true">{step.num}</span>
            <div><h2>{step.title}</h2><p>{step.description}</p>
              <p className={s.note}><strong>Techniquement :</strong> {step.detail}</p></div>
          </li>)}
        </ol>
        <section className={s.block}>
          <p>Comparaison</p><h2 id="comparaison">Outilis vs. les autres</h2>
          <table className={s.table} aria-labelledby="comparaison">
            <thead><tr><th scope="col">Critère</th><th scope="col">Outilis.fr</th><th scope="col">Autres sites</th></tr></thead>
            <tbody>{COMPARISONS.map(row => <tr key={row.feature}><th scope="row">{row.feature}</th><td>{row.us}</td><td>{row.others}</td></tr>)}</tbody>
          </table>
        </section>
        <section className={s.block}>
          <h2>100% Open Source</h2>
          <p>Le code source complet d&apos;Outilis.fr est disponible sur GitHub sous licence MIT. Vous pouvez inspecter chaque ligne de code, vérifier que vos saisies ne sont jamais transmises, et même contribuer au projet.</p>
          <a className="underline" href="https://github.com/ghota-tech-solutions-sass/outilio" target="_blank" rel="noopener noreferrer">Voir le code sur GitHub</a>
        </section>
        <section className={s.block}><h2>Convaincu ?</h2>
          <p>Essayez nos outils maintenant. Gratuit, sans inscription, vos données restent chez vous.</p>
          <div className={s.actions}><Link href="/" className={s.button}>Découvrir tous les outils</Link></div>
        </section>
      </div>
    </div>
  );
}
