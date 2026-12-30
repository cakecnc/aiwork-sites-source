import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { render } from "../deploy/gwimunrok.mjs";

const files = new URL("../deploy/gwimunrok/", import.meta.url);
const text = (path) => readFileSync(new URL(path, files), "utf8");
const paths = { ko: "", "en-US": "en/", ja: "ja/", "zh-Hans": "zh-Hans/", "zh-Hant": "zh-Hant/" };
const locales = JSON.parse(readFileSync(new URL("../deploy/gwimunrok.json", import.meta.url), "utf8"));
const unique = new Set();

for (const [lang, dir] of Object.entries(paths)) {
  test("Standalone game page and device images · " + lang, () => {
    const page = text(dir + "index.html");
    assert.equal(page, render(lang), "Regenerate using node deploy/gwimunrok.mjs");
    assert.deepEqual(Object.keys(locales[lang]).sort(), Object.keys(locales.ko).sort());
    assert.ok(page.includes('<html lang="' + lang + '">'));
    assert.ok(page.includes('rel="canonical" href="https://aiwork.to/gwimunrok/' + dir + '"'));
    assert.equal((page.match(/hreflang="x-default"/g) || []).length, 1);
    assert.doesNotMatch(page, /undefined|\[object Object\]|href="https:\/\/apps\.apple\.com|\.mov\b|localhost/);
    for (const [target, route] of Object.entries(paths)) {
      assert.ok(page.includes('hreflang="' + target + '" href="/gwimunrok/' + route + '#privacy"'));
    }
    for (const id of ["support", "privacy", "play", "heroes", "journey"]) {
      assert.equal(page.split('id="' + id + '"').length, 2);
    }
    assert.ok(page.includes('href="mailto:support@aiwork.to"'));
    assert.ok(page.includes('href="/contact/#support"'));
    assert.equal((page.match(/class="portrait"/g) || []).length, 5);
    for (const [device, w, h] of [["phone", 2868, 1320], ["pad", 2752, 2064]]) {
      const file = device + "-" + lang + ".png";
      assert.ok(page.includes("href=\"/gwimunrok/" + file + "\""));
      const bytes = readFileSync(new URL(file, files));
      assert.equal(bytes.toString("ascii", 1, 4), "PNG");
      assert.equal(bytes.readUInt32BE(16), w);
      assert.equal(bytes.readUInt32BE(20), h);
      const sha = createHash("sha256").update(bytes).digest("hex");
      assert.ok(!unique.has(sha), "Each device and language needs its own capture");
      unique.add(sha);
    }
  });
}
test("No site runtime, trackers or network calls in game page script", () => {
  assert.doesNotMatch(text("game.js"), /\b(fetch|WebSocket|localStorage|sessionStorage|XMLHttpRequest|sendBeacon|document\.cookie)\b/);
  for (const file of ["ink", "brush", "gate"]) {
    assert.ok(text(file + "-license.txt").includes("SIL OPEN FONT LICENSE"));
    assert.equal(readFileSync(new URL(file + ".woff", files)).toString("ascii", 0, 4), "wOFF");
  }
});
