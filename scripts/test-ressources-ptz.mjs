import test from 'node:test';
import assert from 'node:assert/strict';
import { ressourcesPTZ } from '../src/app/outils/simulateur-ptz-2026/ressources.mjs';

test('PTZ : conserve le montant le plus élevé, même si le RFR déclaré est nul', () => {
  assert.equal(ressourcesPTZ('0', '180000'), 20000);
  assert.equal(ressourcesPTZ('18000', '180000'), 20000);
  assert.equal(ressourcesPTZ('20000', '180000'), 20000);
  assert.equal(ressourcesPTZ('25000', '180000'), 25000);
});
test('PTZ : distingue un RFR nul des données absentes ou invalides', () => {
  for (const [rfr, cout] of [['', '180000'], [' ', '180000'], ['-1', '180000'], ['NaN', '180000'], ['20000', ''], ['0', '0'], ['0', '-1'], ['4', 'Infinity']]) {
    assert.equal(ressourcesPTZ(rfr, cout), null);
  }
});
