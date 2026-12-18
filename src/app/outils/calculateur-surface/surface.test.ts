import { strict as assert } from "node:assert";
import { test } from "node:test";
import { areaInSquareMetres } from "./surface";

test("les quatre surfaces utilisent les dimensions de la forme choisie", () => {
  assert.equal(areaInSquareMetres("rectangle", ["8", "5"]), 40);
  assert.equal(areaInSquareMetres("circle", ["2"]), 4 * Math.PI);
  assert.equal(areaInSquareMetres("triangle", ["6", "4"]), 12);
  assert.equal(areaInSquareMetres("trapezoid", ["8", "5", "4"]), 26);
});

test("une dimension invalide ne doit jamais produire une surface positive", () => {
  for (const radius of ["", " ", "0", "-2", "Infinity", "1e308"]) {
    assert.equal(areaInSquareMetres("circle", [radius]), null);
  }
  assert.equal(areaInSquareMetres("rectangle", ["-2", "-3"]), null);
  assert.equal(areaInSquareMetres("trapezoid", ["-2", "7", "4"]), null);
  assert.equal(areaInSquareMetres("triangle", ["4"]), null);
});
