import { strict as assert } from "node:assert";
import { test } from "node:test";

import { repereTVA, type Activite } from "./calcul";

// Règles des années civiles complètes, cas général, hors option TVA.
// https://entreprendre.service-public.gouv.fr/vosdroits/F21746
// Exécuter : npx tsx --test src/app/outils/choisir-statut-juridique/repere-tva.test.ts
for (const [activite, base, majore] of [
  ["services_bic", 37_500, 41_250],
  ["liberal_bnc", 37_500, 41_250],
  ["vente", 85_000, 93_500],
] as const satisfies readonly (readonly [Activite, number, number])[]) {
  test(`${activite} : un CA projeté inférieur ou égal au seuil de base ne prouve pas la franchise`, () => {
    for (const ca of [0, base - 1, base]) {
      const repere = repereTVA(activite, ca);
      assert.equal(repere.titre, "Seuil de base non dépassé");
      assert.match(repere.detail, /l’année précédente/);
    }
  });
  test(`${activite} : sortie l’année suivante, y compris exactement au seuil majoré`, () => {
    for (const ca of [base + 0.01, base + 1000, majore]) {
      const repere = repereTVA(activite, ca);
      assert.equal(repere.titre, "Pas de sortie immédiate");
      assert.match(repere.detail, /Si vous étiez en franchise/);
      assert.match(repere.detail, /1er janvier suivant/);
    }
  });
  test(`${activite} : date du dépassement réel et non date de la simulation`, () => {
    for (const ca of [majore + 0.01, majore + 1]) {
      const repere = repereTVA(activite, ca);
      assert.equal(repere.titre, "Le seuil majoré serait dépassé");
      assert.match(repere.detail, /dès le jour où votre CA réel dépasse/);
    }
  });
}
