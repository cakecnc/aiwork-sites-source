import { v12Css, addedRuntime, changedRuntime } from "./v12-contract.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import { transform } from "lightningcss";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = file => file.endsWith(".css") ? v12Css(fs.readFileSync(path.join(root, file), "utf8")) : fs.readFileSync(path.join(root, file), "utf8");
const hash = content => createHash("sha256").update(content).digest("hex");
const marker = "/* Foreground copy: static green light on the text region under the mouse.";
const fullCss = read("app/cinematic-theme.css");
const css = fullCss.split("/* V10 cleanup:")[0];
const additions = css.slice(css.indexOf(marker));
const ast = postcss.parse(additions);
const rules = [];
ast.walkRules(rule => rules.push(rule));
const values = rule => Object.fromEntries(rule.nodes.filter(n => n.type === "decl").map(n => [n.prop, n.value]));
const baseline = JSON.parse(read("qa/all-foreground-v8-baseline/runtime-hashes.json"));

// Selector matching below is a deliberately limited, fail-closed AST model.
// It tests target scoping and simulated hover ancestry, NOT layout, native form
// rendering, actual hit testing, CSS cascade or a browser's computed styles.
function parseSelectors(selector) {
  const result = [];
  transform({ filename: "selector.css", code: Buffer.from(`${selector}{color:green}`),
    visitor: { Selector(value) { result.push(value); } } });
  return result;
}
const selectors = parseSelectors(rules[0].selector);
const oldHoverRules = [];
postcss.parse(css.slice(0, css.indexOf(marker))).walkRules(rule => {
  if (rule.selector?.includes(":hover") && values(rule)["text-shadow"] && rule.selector.includes(":not(:disabled")) {
    oldHoverRules.push(...parseSelectors(rule.selector));
  }
});
const node = (tag, attrs = {}, text = "", children = []) => {
  const value = { tag, attrs, text, children, parent: null, hovered: false };
  children.forEach(child => { child.parent = value; });
  return value;
};
const descendants = element => element.children.flatMap(child => [child, ...descendants(child)]);
const ancestors = element => element?.parent ? [element.parent, ...ancestors(element.parent)] : [];
function hovered(element) {
  const tree = ancestors(element).at(-1) ?? element;
  for (const item of [tree, ...descendants(tree)]) item.hovered = false;
  for (const item of [element, ...ancestors(element)]) item.hovered = true;
}
function matches(element, tokens, scope = null) {
  let split = -1;
  tokens.forEach((token, index) => { if (token.type === "combinator") split = index; });
  const compound = tokens.slice(split + 1);
  if (!compound.every(token => component(element, token))) return false;
  if (split === -1) return true;
  const previous = tokens.slice(0, split);
  const relation = tokens[split].value;
  const candidates = relation === "child" ? [element.parent].filter(Boolean)
    : relation === "descendant" ? ancestors(element) : assert.fail(`Unsupported combinator: ${relation}`);
  return previous.length ? candidates.some(parent => matches(parent, previous, scope)) : candidates.includes(scope);
}
function component(element, token) {
  if (token.type === "universal") return true;
  if (token.type === "type") return element.tag === token.name;
  if (token.type === "class") return (element.attrs.class ?? "").split(/\s+/).includes(token.name);
  if (token.type === "attribute") {
    if (!Object.hasOwn(element.attrs, token.name)) return false;
    if (!token.operation) return true;
    assert.equal(token.operation.operator, "equal");
    return element.attrs[token.name] === token.operation.value;
  }
  assert.equal(token.type, "pseudo-class", `Unsupported selector token: ${JSON.stringify(token)}`);
  if (token.kind === "root") return !element.parent;
  if (token.kind === "hover") return element.hovered;
  if (token.kind === "disabled") return Object.hasOwn(element.attrs, "disabled");
  if (["active", "focus-visible"].includes(token.kind)) return false;
  if (["is", "where"].includes(token.kind)) return token.selectors.some(selector => matches(element, selector));
  if (token.kind === "not") return !token.selectors.some(selector => matches(element, selector));
  if (token.kind === "has") return token.selectors.some(selector => {
    const relative = selector[0]?.type === "combinator" ? selector : [{ type: "combinator", value: "descendant" }, ...selector];
    return descendants(element).some(child => matches(child, relative, element));
  });
  assert.fail(`Unsupported pseudo-class: ${token.kind}`);
}
const targets = element => selectors.some(selector => matches(element, selector));
const existingControl = element => oldHoverRules.some(selector => matches(element, selector));
function mount(...children) {
  const content = node("div", { class: "aiwork-cinematic-content" }, "", children);
  node("html", {}, "", [node("body", {}, "", [content])]);
  return content;
}

function parseHtml(html) {
  const document = node("document");
  let current = document;
  const voidTags = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
  // Static React output escapes attribute delimiters. Scripts/styles are not copy.
  const source = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  for (const match of source.matchAll(/<(\/?)([\w:-]+)\b([^>]*?)>|([^<]+)/g)) {
    if (match[4]) { current.text += match[4]; continue; }
    const [, closing, tag, attributes] = match;
    if (closing) {
      const found = [current, ...ancestors(current)].find(item => item.tag === tag);
      if (found?.parent) current = found.parent;
      continue;
    }
    const attrs = {};
    for (const attr of attributes.matchAll(/([^\s=/]+)(?:="([^"]*)"|='([^']*)'|=([^\s>]+))?/g)) {
      attrs[attr[1]] = attr[2] ?? attr[3] ?? attr[4] ?? "";
    }
    const child = node(tag, attrs);
    child.parent = current; current.children.push(child);
    if (!voidTags.has(tag)) current = child;
  }
  const htmlNode = document.children.find(item => item.tag === "html");
  assert.ok(htmlNode, "Static route must contain an html root");
  htmlNode.parent = null;
  return htmlNode;
}
const walkFiles = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(item =>
  item.isDirectory() ? walkFiles(path.join(directory, item.name)) : [path.join(directory, item.name)]);

// The saved baseline is local QA evidence, not a second runtime implementation.
test("v9 foreground layer stays additive; unrelated v8 sources and assets are unchanged", () => {
  assert.equal(hash(css.slice(0, css.indexOf(marker)).trimEnd() + "\n"), baseline["app/cinematic-theme.css"]);
  assert.equal(baseline["app/cinematic-theme.css"], "76c1ff7b1431667f916b74fbdb01c1c8e0370dbcffb9a26d4787e612cb6bc60a");
  assert.equal(baseline["app/components/matrix-engine.js"], "07b5333383c473ea9fe7f499dc6092fd2311d13a4335c4dd6192bc8fbbefc4f3");
  for (const [file, expected] of Object.entries(baseline)) {
    // v10 scene cleanup is independently guarded by scene-cleanup.test.mjs.
    // v12 restores only card-transition composition; verify the unchanged
    // historical prefix instead of silently replacing the baseline hash.
    if (file === "app/header-flow.css") {
      assert.equal(hash(read(file).split("/* V12 motion repair:")[0].trimEnd() + "\n"), expected, file);
      continue;
    }
    if (![...changedRuntime, "app/cinematic-theme.css", "app/components/matrix-engine.js", "app/components/CinematicMatrix.tsx"].includes(file)) assert.equal(hash(file.endsWith(".css") ? read(file) : fs.readFileSync(path.join(root, file))), expected, file);
  }
  const runtime = ["app", "public"].flatMap(dir => walkFiles(path.join(root, dir))).map(file => path.relative(root, file)).filter(file => !addedRuntime.includes(file)).sort();
  assert.deepEqual(runtime, Object.keys(baseline).sort(), "No new JS, wrappers, handlers, controls or assets");
});

test("new text paint compiles and changes only static color/shadow plus two contrast backings", () => {
  assert.equal(rules.length, 4);
  const compiled = transform({ filename: "cinematic-theme.css", code: Buffer.from(css), errorRecovery: false });
  assert.deepEqual(compiled.warnings, []);
  for (const rule of rules) {
    assert.equal(rule.parent.name, "media");
    assert.equal(rule.parent.params, "(hover: hover) and (pointer: fine)");
    assert.match(rule.selector, /:root body \.aiwork-cinematic-content/);
    for (const [property] of Object.entries(values(rule))) assert.ok(["color", "text-shadow", "background"].includes(property), property);
    for (const declaration of rule.nodes.filter(n => n.type === "decl")) assert.equal(declaration.important, undefined);
  }
  assert.equal(rules.filter(rule => values(rule).background).length, 2);
  assert.doesNotMatch(additions, /@keyframes|will-change\s*:|cursor\s*:|outline\s*:|filter\s*:|animation\s*:|transition\s*:/);
});

test("text headings, prose, table, glossary, code, fields and copy-only divs are targeted", () => {
  for (const tag of ["h1","h2","h3","h4","h5","h6","p","span","strong","b","em","small","i","bdi","li","dt","dd","caption","th","td","time","blockquote","summary","legend","figcaption","code","pre","kbd","samp","a","label","input","textarea","select","option"]) {
    const copy = node(tag, {}, "Copy"); mount(copy); hovered(copy); assert.ok(targets(copy), tag);
  }
  for (const name of ["eyebrow", "home-user-prompt", "home-evidence"]) {
    const copy = node("div", { class: name }, "Copy"); mount(copy); hovered(copy); assert.ok(targets(copy), name);
  }
});

test("hovering nested links/code selects that fragment, not its whole paragraph or siblings", () => {
  const a = node("a", { href: "/privacy" }, "Privacy");
  const code = node("code", {}, "drive.file");
  const p = node("p", {}, "Read ", [a, code]);
  const sibling = node("p", {}, "Other paragraph");
  const section = node("section", {}, "", [p, sibling]); mount(section);
  hovered(a);
  assert.ok(targets(a)); assert.ok(!targets(p)); assert.ok(!targets(code)); assert.ok(!targets(sibling)); assert.ok(!targets(section));
  hovered(code); assert.ok(targets(code)); assert.ok(!targets(a)); assert.ok(!targets(p));
  hovered(p); assert.ok(targets(p), "The paragraph's own copy is still a text region");
});

test("container whitespace cannot light cards, navigation or structural list siblings", () => {
  for (const tag of ["div","section","article","main","nav","header","footer","ul","ol","aside"]) {
    const title = node("h3", {}, "Title"); const body = node("p", {}, "Body");
    const container = node(tag, {}, "", [title, body]); mount(container); hovered(container);
    assert.ok(!targets(container), tag); assert.ok(!targets(title)); assert.ok(!targets(body));
  }
  for (const wrapper of [
    node("li", {}, "", [node("span", {}, "01"), node("div", {}, "", [node("h3", {}, "Title"), node("p", {}, "Body")])]),
    node("li", {}, "", [node("span", {}, "01"), node("strong", {}, "Open page")]),
  ]) {
    mount(node("ol", { class: "compact-flow" }, "", [wrapper])); hovered(wrapper); assert.ok(!targets(wrapper));
  }
});

test("foreground-only scope excludes scene glyphs even if the scene is moved inside content", () => {
  const glyph = node("span", {}, "AIWORK 01");
  const scene = node("div", { class: "aiwork-cinematic-scene" }, "", [glyph, node("canvas")]);
  const copy = node("p", {}, "Foreground"); const content = mount(copy);
  scene.parent = content.parent; content.parent.children.unshift(scene);
  hovered(glyph); assert.ok(!targets(glyph)); assert.ok(!targets(copy));
  scene.parent.children.shift(); scene.parent = content; content.children.push(scene);
  hovered(glyph); assert.ok(!targets(glyph));
});

test("hidden, inert, disabled, honeypot and decorative image descendants never get new paint", () => {
  for (const attrs of [{ hidden: "" }, { inert: "" }, { "aria-disabled": "true" }, { disabled: "" }, { class: "honeypot" }, { class: "product-mark" }, { class: "swatches" }]) {
    const child = node("span", {}, "Excluded"); const owner = node("span", attrs, "", [child]); mount(owner);
    hovered(child); assert.ok(!targets(child), JSON.stringify(attrs));
    hovered(owner); assert.ok(!targets(owner), JSON.stringify(attrs));
  }
  for (const type of ["checkbox", "radio", "range", "color", "hidden"]) {
    const input = node("input", { type }); mount(input); hovered(input); assert.ok(!targets(input), type);
  }
});

test("existing button/menu/CTA labels keep their complete v8 lighting behavior", () => {
  for (const [tag, name] of [["button","theme-option"],["button","language-option"],["button","character-option"],["a","primary-button"],["a","hashcat-paypal"],["a","research-paypal"]]) {
    const label = node("strong", {}, "Label"); const control = node(tag, { class: name }, "", [label]); mount(control); hovered(label);
    assert.ok(!targets(label)); assert.ok(!targets(control)); assert.ok(existingControl(label)); assert.ok(existingControl(control));
  }
  const disabled = node("button", { disabled: "" }, "Disabled", [node("span", {}, "Label")]); mount(disabled); hovered(disabled.children[0]);
  assert.ok(!targets(disabled.children[0])); assert.ok(!existingControl(disabled));
});

test("preview copy and menu titles are ordinary text, not newly clickable controls", () => {
  const preview = node("div", { class: "browser-preview" }, "", [node("p", {}, "Preview"), node("button", {}, "Sample")]);
  const menu = node("div", { class: "theme-menu-head" }, "", [node("strong", {}, "Theme"), node("span", {}, "Note")]); mount(preview, menu);
  for (const copy of [preview.children[0], ...menu.children]) { hovered(copy); assert.ok(targets(copy)); }
  hovered(preview.children[1]); assert.ok(!targets(preview.children[1])); assert.ok(!existingControl(preview.children[1]));
  assert.deepEqual(Object.keys(values(rules[0])).sort(), ["color", "text-shadow"]);
});

test("mouse capability alone enables static copy in reduced-motion and all quality tiers", () => {
  for (const rule of rules) {
    assert.doesNotMatch(rule.parent.params, /prefers-reduced-motion|no-preference/);
    assert.doesNotMatch(rule.selector, /data-theme|data-cinematic-performance|:focus|:active/);
    assert.match(rule.selector, /:hover/);
  }
  for (const rule of rules.slice(0, 2)) assert.match(rule.selector, /:hover:not\(:has\(:hover\)\)$/);
  // No fallback turns unsupported :has into a broad ancestor-hover rule.
  assert.equal(ast.nodes.filter(n => n.type === "atrule").length, 1);
  assert.doesNotMatch(additions, /@supports|:hover\s+\*/);
});

test("prompt and native file button use AAA-contrast backing without changing normal surfaces", () => {
  const luminance = hex => hex.slice(1).match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, i) => sum + value * [.2126, .7152, .0722][i], 0);
  assert.ok((luminance("#b8ffcd") + .05) / (luminance("#001c09") + .05) > 15);
  assert.match(rules[1].selector, /\.home-user-prompt/);
  assert.match(rules[3].selector, /::file-selector-button$/);
  assert.match(rules[2].selector, /::placeholder$/);
  for (const rule of rules.filter(rule => values(rule).background)) assert.equal(values(rule).background, "#001c09");
});

test("cinematic pages retain foreground hover rules and the new home has no glow layer", () => {
  const routes = walkFiles(path.join(root, "out")).filter(file => /(?:^|\/)index\.html$/.test(file));
  const expectedRoutes = ["activate/index.html", "404/index.html", "_not-found/index.html", "contact/index.html", "download/index.html", "features/index.html", "hashcat/index.html", "how-to-use/browser/index.html", "how-to-use/daum-email/index.html", "how-to-use/documents/index.html", "how-to-use/getting-started/index.html", "how-to-use/index.html", "how-to-use/web-research/index.html", "index.html", "pricing/index.html", "privacy/index.html", "product/index.html", "research/index.html", "security/index.html"];
  assert.deepEqual(routes.map(route => path.relative(path.join(root, "out"), route)).sort(), expectedRoutes.sort(), "Every expected exported route must be present");
  const routeCoverage = [];
  let checked = 0;
  const uncovered = [];
  for (const route of routes) {
    if (route === path.join(root,"out/index.html")) {
      const landing = fs.readFileSync(route,"utf8");
      assert.match(landing,/id="showcase"/);
      assert.doesNotMatch(landing,/class="aiwork-cinematic-(scene|content)"/);
      const styles = read("app/showcase/landing.css");
      assert.match(styles,/#showcase button:focus-visible/);
      assert.match(styles,/#showcase a:hover/);
      continue;
    }
    const beforeRoute = checked;
    const document = parseHtml(fs.readFileSync(route, "utf8"));
    for (const copy of descendants(document).filter(item => item.text.trim() && [item, ...ancestors(item)].some(parent => parent.attrs.class?.split(/\s+/).includes("aiwork-cinematic-content")))) {
      const lineage = [copy, ...ancestors(copy)];
      if (lineage.some(item => ["head","script","style","title"].includes(item.tag) || Object.hasOwn(item.attrs, "hidden") || Object.hasOwn(item.attrs, "inert") || Object.hasOwn(item.attrs, "disabled") || item.attrs["aria-disabled"] === "true" || item.attrs.class === "honeypot")) continue;
      hovered(copy);
      checked++;
      if (!targets(copy) && !existingControl(copy)) uncovered.push({ route: path.relative(root, route), tag: copy.tag, class: copy.attrs.class, text: copy.text.trim().slice(0, 50) });
    }
    routeCoverage.push({ route: path.relative(path.join(root, "out"), route), textParents: checked - beforeRoute });
  }
  assert.deepEqual(uncovered, []);
  assert.equal(routeCoverage.length, expectedRoutes.length-1);
  for (const coverage of routeCoverage) assert.ok(coverage.textParents > 0, `No foreground text checked for ${coverage.route}`);
  console.log(`Foreground selector coverage: ${checked} direct text parents across ${routeCoverage.length} cinematic route files.`);
});
