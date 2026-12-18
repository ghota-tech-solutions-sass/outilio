// Service Public, fiche F10871 : maximum entre le total des RFR N−2
// des futurs occupants et le coût total TTC de l’opération divisé par 9.
// https://www.service-public.gouv.fr/particuliers/vosdroits/F10871
/** @param {string} rfr @param {string} cout @returns {number | null} */
export function ressourcesPTZ(rfr, cout) {
  if (!rfr.trim() || !cout.trim()) return null;
  const revenus = Number(rfr);
  const prix = Number(cout);
  if (!Number.isFinite(revenus) || revenus < 0 || !Number.isFinite(prix) || prix <= 0) return null;
  return Math.max(revenus, prix / 9);
}
