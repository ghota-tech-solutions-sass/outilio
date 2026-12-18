// Run from the repository root after npm run build.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const xml = readFileSync("out/sitemap.xml", "utf8");
const urls = new Map(
  [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => [
    new URL(block.match(/<loc>(.*?)<\/loc>/)[1]).pathname,
    block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
  ])
);

test("pages without an editorial modification date do not get a shared lastmod", () => {
  for (const path of ["/", "/blog", "/categories/business", "/outils/generateur-facture"]) {
    assert.ok(urls.has(path), `Missing sitemap entry: ${path}`);
    assert.equal(urls.get(path), undefined, path);
  }
});

test("article lastmod matches the date published by the article itself", () => {
  const articles = [...urls].filter(([path]) => path.startsWith("/blog/"));
  assert.ok(articles.length > 0);
  for (const [path, lastmod] of articles) {
    const html = readFileSync(`out${path}.html`, "utf8");
    const updated = html.match(/<meta property="article:modified_time" content="([^"]+)"/)?.[1];
    assert.ok(updated && lastmod, `Missing article date: ${path}`);
    assert.ok(Number.isFinite(Date.parse(updated)), `Invalid article date: ${path}`);
    assert.equal(Date.parse(lastmod), Date.parse(updated), path);
  }
});
