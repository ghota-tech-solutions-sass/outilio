/** Accept whitespace and unpadded Base64URL, but never repair an explicitly malformed suffix. */
export function standardizeBase64(input: string): string | null {
  const clean = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  const body = clean.replace(/=+$/, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || body.length % 4 === 1) return null;
  if (clean !== body && clean.length % 4 !== 0) return null;
  return body + "=".repeat((4 - body.length % 4) % 4);
}
