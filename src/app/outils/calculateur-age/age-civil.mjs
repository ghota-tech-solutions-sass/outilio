// Les mois entiers suivent les anniversaires mensuels. Pour mesurer le reste,
// une date inexistante dans le mois d'ancrage est ramenée à son dernier jour.
/** @param {Date} naissance @param {Date} fin */
export function decomposeAge(naissance, fin) {
  const moisCivils = (fin.getFullYear() - naissance.getFullYear()) * 12 + fin.getMonth() - naissance.getMonth();
  const moisEntiers = moisCivils - Number(fin.getDate() < naissance.getDate());
  const ancre = new Date(naissance);
  ancre.setDate(1);
  ancre.setMonth(ancre.getMonth() + moisEntiers);
  const dernier = new Date(ancre);
  dernier.setMonth(dernier.getMonth() + 1, 0);
  ancre.setDate(Math.min(naissance.getDate(), dernier.getDate()));
  return {
    years: Math.floor(moisEntiers / 12),
    months: moisEntiers % 12,
    days: Math.round((fin.getTime() - ancre.getTime()) / 86400000),
  };
}
