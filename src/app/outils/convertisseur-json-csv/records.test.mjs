import test from "node:test";
import assert from "node:assert/strict";
import { csvRecords } from "./records.ts";
test("nomme les colonnes anonymes et complète un champ absent", () => {
  assert.deepEqual(csvRecords([["", "prix"], ["café", "02"], ["thé"]]),
    [{colonne_1:"café",prix:"02"}, {colonne_1:"thé",prix:""}]);
});
test("ne perd pas une valeur lorsque le CSV répète un en-tête", () => {
  assert.throws(() => csvRecords([["ville","ville"],["Lyon","Paris"]]), /ville.*répété/);
  assert.throws(() => csvRecords([["","colonne_1"],["a","b"]]), /répété/);
});
test("signale un champ sans colonne au lieu de le perdre", () => {
  assert.throws(() => csvRecords([["ville"],["Lyon"],["Paris","75000"]]), /enregistrement 3.*2 colonnes pour 1/);
});
