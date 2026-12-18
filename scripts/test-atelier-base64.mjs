import test from "node:test";
import assert from "node:assert/strict";
import { standardizeBase64 } from "../src/app/outils/encodeur-base64/base64.ts";

test("round-trip UTF-8, padded/unpadded and URL-safe alphabets", () => {
  for (const text of ["f", "fo", "foo", "🥐 café", "école"]) {
    for (const encoding of ["base64", "base64url"]) {
      const encoded = Buffer.from(text).toString(encoding);
      const normalized = standardizeBase64(encoded);
      assert.equal(Buffer.from(normalized, "base64").toString("utf8"), text);
    }
  }
  assert.equal(standardizeBase64(" Zg\n== "), "Zg==");
  assert.equal(standardizeBase64("-_8"), "+/8=");
});

test("reject malformed padding instead of silently repairing the input", () => {
  for (const invalid of ["=", "====", "Z", "Zg=", "Zg===", "Zm9v==", "Z=g=", "a!bc"]) {
    assert.equal(standardizeBase64(invalid), null, invalid);
  }
});
