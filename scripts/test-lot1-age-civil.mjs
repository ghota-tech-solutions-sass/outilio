import test from "node:test";
import assert from "node:assert/strict";
import { decomposeAge } from "../src/app/outils/calculateur-age/age-civil.mjs";
const jour = (s) => new Date(s + "T00:00:00");
for (const [debut, fin, duree] of [
  ["2025-01-31", "2025-03-01", [0, 1, 1]],
  ["2024-01-31", "2024-03-01", [0, 1, 1]],
  ["2024-02-29", "2025-02-28", [0, 11, 30]],
  ["2024-02-29", "2025-03-01", [1, 0, 1]],
  ["2000-05-01", "2026-05-01", [26, 0, 0]],
  ["2026-03-28", "2026-03-30", [0, 0, 2]],
  ["2026-12-18", "2026-12-18", [0, 0, 0]]
]) test(`${debut} → ${fin}`, () => {
  const {years, months, days} = decomposeAge(jour(debut), jour(fin));
  assert.deepEqual([years, months, days], duree);
});
