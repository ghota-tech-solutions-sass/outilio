/** Never report a successful conversion if a record would silently lose a column. */
export function csvRecords(rows: string[][]): Record<string, string>[] {
  const headers = rows[0].map((name, i) => name || `colonne_${i + 1}`);
  const used = new Set<string>();
  for (const header of headers) {
    if (used.has(header)) throw new Error(`L’en-tête « ${header} » est répété. Donnez un nom distinct à chaque colonne.`);
    used.add(header);
  }
  return rows.slice(1).map((values, i) => {
    if (values.length > headers.length) {
      throw new Error(`L’enregistrement ${i + 2} contient ${values.length} colonnes pour ${headers.length} en-têtes. Vérifiez le séparateur ou ajoutez les en-têtes manquants.`);
    }
    return Object.fromEntries(headers.map((header, j) => [header, values[j] ?? ""]));
  });
}
