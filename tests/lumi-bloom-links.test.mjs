import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { lumiBloomLinks, lumiBloomPages } from "../app/showcase/copy.ts";

test("LUMI BLOOM keeps Korean links and uses a region-neutral App Store link elsewhere", () => {
  assert.deepEqual(lumiBloomLinks("ko"), {
    page: "/lumi-bloom/",
    store: "https://apps.apple.com/kr/app/id6848120388",
  });
  for (const language of ["en", "ja", "zh-CN", "ar", "es", "fr", "de"]) {
    assert.deepEqual(lumiBloomLinks(language), {
      page: "/lumi-bloom/?lang=en",
      store: "https://apps.apple.com/app/id6848120388",
    });
  }
});

test("static export advertises both game versions and distinct home and download titles", () => {
  const read = (name) => readFileSync(new URL("../out/" + name, import.meta.url), "utf8");
  const xml = read("sitemap.xml");
  for (const page of Object.values(lumiBloomPages)) {
    assert.equal(xml.split("<loc>https://aiwork.to" + page + "</loc>").length, 2);
  }
  const title = (path) => read(path).match(/<title>([^<]+)<\/title>/)[1];
  assert.notEqual(title("index.html"), title("download/index.html"));
});
