// Generate the standalone game pages ahead of the Bluehost static export.
// Keep these pages independent of the AIWORK Browser runtime and its preferences.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const root = new URL("./gwimunrok/", import.meta.url);
const copy = JSON.parse(readFileSync(new URL("./gwimunrok.json", import.meta.url), "utf8"));
const base = "https://aiwork.to/gwimunrok/";
const slugs = { ko: "", "en-US": "en/", ja: "ja/", "zh-Hans": "zh-Hans/", "zh-Hant": "zh-Hant/" };
const fonts = { ko: "brush", "en-US": "ink", ja: "gate", "zh-Hant": "gate" };
const support = "support@aiwork.to";
const languages = Object.keys(slugs);
const revision = (file) => createHash("sha256").update(readFileSync(new URL(file, root))).digest("hex").slice(0, 12);
const titleCase = (word) => word[0].toUpperCase() + word.slice(1);
const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const focusLanguages = (lang, anchor = "") => languages.map((l) =>
  `<a data-language lang="${l}" hreflang="${l}" href="/gwimunrok/${slugs[l]}${anchor}"${l === lang ? ' aria-current="page"' : ""}>${esc(copy[l].lang)}</a>`
).join("\n");

export function render(lang) {
  if (!languages.includes(lang)) throw new TypeError("Unsupported language");
  const item = copy[lang];
  const t = (key) => esc(item[key]);
  const title = t("title") + " · " + t("subtitle");
  const font = fonts[lang];
  const canonical = base + slugs[lang];
  const devices = [{ type: "phone", name: "iPhone", width: 2868, height: 1320 }, { type: "pad", name: "iPad", width: 2752, height: 2064 }];
  const photo = (device) => "/gwimunrok/" + device + "-" + lang + ".png";
  const section = (id, label) => `<a href="#${id}">${t(label)}</a>`;
  const card = (name, i) => `<li>
          <button class="portrait" disabled type="button" data-look="0" aria-label="${esc(name)} · ${esc(item.weapons[i])} · ${t("outfit")}">
            <span class="frame"><img alt="" width="768" height="512" loading="lazy" src="/gwimunrok/hero${i + 1}.webp"></span>
            <b>${esc(name)}</b><span class="weapon">${esc(item.weapons[i])}</span>
          </button>
        </li>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b1021">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${title} | AIWORK</title>
  <meta name="description" content="${t("description")}">
  <link rel="canonical" href="${canonical}">
  ${languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${base + slugs[l]}">`).join("\n  ")}
  <link rel="alternate" hreflang="x-default" href="${base}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AIWORK">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${t("description")}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${base}moon.webp">
  <meta property="og:image:width" content="1852">
  <meta property="og:image:height" content="849">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/gwimunrok/fox.png" type="image/png">
  <link rel="apple-touch-icon" href="/gwimunrok/fox.png">
  ${font ? `<link rel="preload" as="font" type="font/woff" crossorigin href="/gwimunrok/${font}.woff">` : ""}
  <link rel="stylesheet" href="/gwimunrok/pass.css?v=${revision("pass.css")}">
  <script src="/gwimunrok/game.js?v=${revision("game.js")}" defer></script>
</head>
<body id="top">
  <a class="skip" href="#main">${t("skip")}</a>
  <header>
    <div class="head-inner">
      <a class="brand" href="/#apps" aria-label="AIWORK · ${t("home")}">
        <img src="/gwimunrok/fox.png" alt="" width="38" height="38">AIWORK
      </a>
      <nav aria-label="${t("title")}">
        ${section("play","play")}${section("heroes","heroes")}${section("journey","journey")}${section("support","support")}${section("privacy","privacy")}
      </nav>
      <details class="languages">
        <summary aria-label="${t("language")} · ${t("lang")}">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.3" ry="9"/><path d="M3 12h18"/></svg>
          ${t("lang")}
        </summary>
        <div>${focusLanguages(lang)}</div>
      </details>
    </div>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero" aria-labelledby="game-title">
      <img class="art" src="/gwimunrok/moon.webp" width="1852" height="849" alt="" fetchpriority="high">
      <div class="cover">
        <p class="platform">${t("announcement")} <span>·</span> iPhone &amp; iPad<br>${t("androidPlatform")}</p>
        <h1 id="game-title"><span>${t("title")}</span> <small>${t("subtitle")}</small></h1>
        <p class="tagline">${t("tagline").replace("\n", "<br>")}</p>
        <a class="cta" href="#play">${t("screens")} <span aria-hidden="true">↓</span></a>
      </div>
    </section>
    <section id="play" class="wrap battle" aria-labelledby="battle-title">
      <div class="section-head">
        <div><p class="eyebrow">${t("pass")}</p><h2 id="battle-title">${t("strike")}</h2></div>
        <p>${t("guide")}</p>
      </div>
      <figure>
        <a id="game-screen" href="${photo("phone")}" aria-label="${t("enlarge")}">
          <img src="${photo("phone")}" alt="${t("combat")} · iPhone" width="2868" height="1320" loading="lazy" decoding="async">
          <span aria-hidden="true">⤢</span>
        </a>
        <figcaption><span>${t("gallery")}</span>
          <div role="group" aria-label="${t("caption")}">${devices.map((dev,i) =>
            `<a data-device data-width="${dev.width}" data-height="${dev.height}" data-description="${t("combat")} · ${dev.name}" href="${photo(dev.type)}"${i ? "" : ' aria-current="true"'}>${dev.name}</a>`
          ).join("")}</div>
        </figcaption>
      </figure>
      <dialog id="zoom" aria-label="${t("gallery")}">
        <form method="dialog"><button aria-label="${t("close")}" autofocus>×</button></form>
        <img alt="">
      </dialog>
    </section>
    <section id="heroes" aria-labelledby="heroes-title">
      <div class="wrap">
        <p class="eyebrow">${t("heroes")}</p>
        <h2 id="heroes-title">${t("roster")}</h2>
        <p>${t("rosterIntro")}</p>
        <ul>${item.names.map(card).join("\n        ")}</ul>
        <p class="hint" id="style-hint" hidden>${t("pick")}</p>
        <p id="outfit" data-label="${t("look")}" aria-live="polite"></p>
      </div>
    </section>
    <section id="journey" class="wrap" aria-labelledby="journey-title">
      <p class="eyebrow">${t("journey")}</p>
      <h2 id="journey-title">${t("tease")}</h2>
      <div class="chapters">
        <article><span aria-hidden="true">01</span><h3>${t("freeTitle")}</h3><p>${t("freeText")}</p></article>
        <article><span aria-hidden="true">02 – 10</span><h3>${t("unlockTitle")}</h3><p>${t("unlockText")}</p></article>
      </div>
    </section>
    <section id="support" class="wrap lower" aria-labelledby="support-title">
      <div><p class="eyebrow">${t("title")}</p><h2 id="support-title">${t("support")}</h2></div>
      <div>
        ${item.faq.map(([question, apple, android]) => `<details>
          <summary>${esc(question)}</summary>
          <p><strong>iPhone &amp; iPad</strong><br>${esc(apple)}</p>
          <p><strong>Android</strong><br>${esc(android)}</p>
        </details>`).join("\n        ")}
        <p>${t("supportText")}</p>
        <div class="links"><a href="mailto:${support}">${support}</a><a href="/contact/#support">${t("help")} ↗</a></div>
      </div>
    </section>
    <section id="privacy" class="wrap lower" aria-labelledby="privacy-title" tabindex="-1">
      <div>
        <p class="eyebrow">${t("title")}</p>
        <h2 id="privacy-title">${t("privacy")}</h2>
        <p class="date">C&amp;C Corporation<br>${t("updated")} · <time datetime="2026-12-30">2026-12-30</time><br>${t("androidRevision")} · <time datetime="2027-01-01">2027-01-01</time></p>
        <div class="policy-languages" role="group" aria-label="${t("language")}">${focusLanguages(lang,"#privacy")}</div>
      </div>
      <div>
        ${item.policy.map(([h,p]) => `<h3>${esc(h)}</h3>\n        <p>${esc(p)}</p>`).join("\n        ")}
        <p>${t("privacyContact")} · <a href="mailto:${support}">${support}</a></p>
        <div class="links">
          <a href="https://www.apple.com/legal/privacy/" rel="noreferrer">${t("apple")} ↗</a>
          <a href="${t("googleLink")}" rel="noreferrer">${t("google")} ↗</a>
        </div>
      </div>
    </section>
  </main>
  <footer>
    <div class="wrap">
      <p>© C&amp;C Corporation</p>
      <details><summary>${t("license")}</summary>
        ${["brush","ink","gate"].map((name) => `<a href="/gwimunrok/${name}-license.txt">Ledger ${titleCase(name)}</a>`).join("\n        ")}
      </details>
      <a href="/#apps">AIWORK · ${t("home")}</a>
      <a href="#top">${t("backTop")} ↑</a>
    </div>
  </footer>
</body>
</html>
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const lang of languages) {
    const name = fileURLToPath(new URL(slugs[lang] + "index.html", root));
    mkdirSync(dirname(name), { recursive: true });
    writeFileSync(name, render(lang));
  }
}
