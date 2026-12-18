import { test } from "node:test";
import assert from "node:assert/strict";
import { formatExtractedPages } from "../src/app/outils/pdf-vers-texte/format-pages.mjs";

test("no text layer is not mistaken for extracted text, even with multiple pages", () => {
  for (const pages of [[], [""], [" ", "\n\t"]]) {
    assert.match(formatExtractedPages(pages), /Aucun texte extractible.*OCR/);
  }
});

test("mixed documents retain the original page numbers and line breaks", () => {
  const result = formatExtractedPages(["", "Un\nDeux", "", "Fin"]);
  assert.match(result, /--- Page 2 ---\n\nUn\nDeux/);
  assert.match(result, /--- Page 4 ---\n\nFin$/);
});

test("a one-page document returns its text and page number", () => {
  assert.equal(formatExtractedPages(["Bonjour"]), "--- Page 1 ---\n\nBonjour");
});
