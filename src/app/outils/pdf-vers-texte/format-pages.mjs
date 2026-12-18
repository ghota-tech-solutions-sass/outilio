/** Keep the source page numbers, but don't report a page heading as extracted text.
 * @param {string[]} pages Text of each page, in document order.
 */
export function formatExtractedPages(pages) {
  if (!pages.some((text) => text.trim() !== "")) {
    return "(Aucun texte extractible. Le PDF contient probablement uniquement des images scannées — un OCR serait nécessaire.)";
  }
  return pages.map((text, index) => `--- Page ${index + 1} ---\n\n${text}`).join("\n\n").trim();
}
