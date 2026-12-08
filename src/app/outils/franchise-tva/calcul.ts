/**
 * Franchise en base de TVA 2026 (art. 293 B du CGI).
 *
 * Sources :
 *  - entreprendre.service-public.gouv.fr/vosdroits/F21746 (vérifié le 1er janvier 2026) :
 *    seuils 2026 inchangés, réforme à 25 000 € abandonnée ; franchise en N si CA N-1 ≤ seuil
 *    de base et CA N ≤ seuil majoré ; TVA due au 1er janvier suivant quand le seuil de base est
 *    dépassé, dès le jour du dépassement quand le seuil majoré est dépassé.
 *  - BOFiP BOI-TVA-DECLA-40-10-10 (version du 1er juillet 2026) : année de création, seuils
 *    ajustés au prorata des jours d'activité (CA réel non proratisé) ; activité mixte, double
 *    condition (CA global ≤ seuil ventes, CA services ≤ seuil services).
 */

export type ActiviteId =
  | "vente"
  | "services"
  | "liberal"
  | "mixte"
  | "avocat-reglemente"
  | "avocat-non-reglemente"
  | "auteur-oeuvres"
  | "auteur-autres";

export type Seuils = { base: number; majore: number };

export const ANNEE = 2026;

export const SEUILS = {
  vente: { base: 85000, majore: 93500 },
  services: { base: 37500, majore: 41250 },
  avocatReglemente: { base: 50000, majore: 55000 },
  avocatNonReglemente: { base: 35000, majore: 38500 },
  auteurOeuvres: { base: 50000, majore: 55000 },
  auteurAutres: { base: 35000, majore: 38500 },
} as const satisfies Record<string, Seuils>;

export const ACTIVITES: { id: ActiviteId; label: string; detail: string }[] = [
  { id: "vente", label: "Vente / hébergement", detail: "Marchandises, restauration sur place, hébergement" },
  { id: "services", label: "Prestations de services", detail: "Artisans, services commerciaux (BIC)" },
  { id: "liberal", label: "Profession libérale", detail: "BNC, hors avocats" },
  { id: "mixte", label: "Activité mixte", detail: "Ventes et services" },
  { id: "avocat-reglemente", label: "Avocat (activité réglementée)", detail: "Activités propres à la profession" },
  { id: "avocat-non-reglemente", label: "Avocat (autres activités)", detail: "Activités non réglementées" },
  { id: "auteur-oeuvres", label: "Auteur, artiste-interprète (œuvres)", detail: "Livraisons d'œuvres, cessions de droits" },
  { id: "auteur-autres", label: "Auteur, artiste-interprète (autres)", detail: "Autres recettes" },
];

/** Seuils applicables. Pour une activité mixte : le seuil "global" vise le CA total, "services" la part de services. */
export function seuilsActivite(id: ActiviteId): { principal: Seuils; services?: Seuils } {
  switch (id) {
    case "vente":
      return { principal: SEUILS.vente };
    case "services":
    case "liberal":
      return { principal: SEUILS.services };
    case "mixte":
      return { principal: SEUILS.vente, services: SEUILS.services };
    case "avocat-reglemente":
      return { principal: SEUILS.avocatReglemente };
    case "avocat-non-reglemente":
      return { principal: SEUILS.avocatNonReglemente };
    case "auteur-oeuvres":
      return { principal: SEUILS.auteurOeuvres };
    case "auteur-autres":
      return { principal: SEUILS.auteurAutres };
  }
}

export type Verdict =
  /** Franchise cette année et l'année suivante (si le CA suivant reste sous le seuil majoré). */
  | "franchise"
  /** Franchise cette année, TVA due au 1er janvier de l'année suivante. */
  | "tva-1er-janvier-suivant"
  /** TVA due à partir du jour où le seuil majoré (ou le seuil ajusté de création) est dépassé. */
  | "tva-des-depassement"
  /** CA de l'année précédente au-dessus du seuil de base : pas de franchise cette année. */
  | "tva-toute-annee";

export type Montants = { total: number; services: number };

export type Resultat = {
  verdict: Verdict;
  /** Seuils effectivement appliqués (proratisés l'année de création). */
  seuilBase: number;
  seuilMajore: number;
  seuilBaseServices?: number;
  seuilMajoreServices?: number;
  /** Marge avant le seuil de base / majoré sur l'année en cours (négative si dépassé). La plus faible des deux contraintes en mixte. */
  margeBase: number;
  margeMajore: number;
  /** Contrainte la plus serrée, utile en activité mixte. */
  contrainte: "global" | "services";
  joursActivite?: number;
};

export function parseNum(s: string): number {
  const n = parseFloat(s.replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Nombre de jours d'activité entre la date de début (incluse) et le 31 décembre. */
export function joursRestants(debut: Date): number {
  const annee = debut.getFullYear();
  const fin = Date.UTC(annee, 11, 31);
  const d = Date.UTC(annee, debut.getMonth(), debut.getDate());
  return Math.round((fin - d) / 86400000) + 1;
}

function joursAnnee(annee: number): number {
  return (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0 ? 366 : 365;
}

type Contrainte = { nom: "global" | "services"; seuils: Seuils; caPrec?: number; caCourant: number };

function contraintes(id: ActiviteId, prec: Montants | null, courant: Montants): Contrainte[] {
  const s = seuilsActivite(id);
  const liste: Contrainte[] = [
    { nom: "global", seuils: s.principal, caPrec: prec?.total, caCourant: courant.total },
  ];
  if (s.services) {
    liste.push({ nom: "services", seuils: s.services, caPrec: prec?.services, caCourant: courant.services });
  }
  return liste;
}

function synthese(liste: Contrainte[], verdict: Verdict, jours?: number): Resultat {
  const marges = liste.map((c) => ({
    nom: c.nom,
    base: c.seuils.base - c.caCourant,
    majore: c.seuils.majore - c.caCourant,
  }));
  const plusSerree = marges.reduce((a, b) => (b.base < a.base ? b : a));
  const global = liste[0];
  const services = liste[1];
  return {
    verdict,
    seuilBase: global.seuils.base,
    seuilMajore: global.seuils.majore,
    seuilBaseServices: services?.seuils.base,
    seuilMajoreServices: services?.seuils.majore,
    margeBase: Math.min(...marges.map((m) => m.base)),
    margeMajore: Math.min(...marges.map((m) => m.majore)),
    contrainte: plusSerree.nom,
    joursActivite: jours,
  };
}

/** Activité déjà exercée l'année précédente sur une année complète. */
export function evaluerActiviteExistante(id: ActiviteId, prec: Montants, courant: Montants): Resultat {
  const liste = contraintes(id, prec, courant);
  let verdict: Verdict = "franchise";
  if (liste.some((c) => (c.caPrec ?? 0) > c.seuils.base)) verdict = "tva-toute-annee";
  else if (liste.some((c) => c.caCourant > c.seuils.majore)) verdict = "tva-des-depassement";
  else if (liste.some((c) => c.caCourant > c.seuils.base)) verdict = "tva-1er-janvier-suivant";
  return synthese(liste, verdict);
}

/**
 * Année de création : le CA réel (non proratisé) est comparé aux seuils ajustés au prorata
 * des jours d'activité. Seuil majoré ajusté dépassé : TVA dès le dépassement. Seuil de base
 * ajusté dépassé : franchise perdue au 1er janvier suivant (BOI-TVA-DECLA-40-10-10).
 */
export function evaluerCreation(id: ActiviteId, debut: Date, courant: Montants): Resultat {
  const jours = joursRestants(debut);
  const ratio = jours / joursAnnee(debut.getFullYear());
  const liste = contraintes(id, null, courant).map((c) => ({
    ...c,
    seuils: { base: Math.round(c.seuils.base * ratio), majore: Math.round(c.seuils.majore * ratio) },
  }));
  let verdict: Verdict = "franchise";
  if (liste.some((c) => c.caCourant > c.seuils.majore)) verdict = "tva-des-depassement";
  else if (liste.some((c) => c.caCourant > c.seuils.base)) verdict = "tva-1er-janvier-suivant";
  return synthese(liste, verdict, jours);
}
