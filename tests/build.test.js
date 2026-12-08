"use strict";

const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{231A}-\u{23FF}\u{FE0F}\u{20E3}]/u;

function build() {
  execFileSync(process.execPath, ["build.mjs"], { cwd: ROOT, stdio: "pipe" });
  return fs.readFileSync(path.join(DIST, "index.html"), "utf8");
}

const html = build();

test("the built page keeps every section and code block", () => {
  assert.strictEqual((html.match(/class="language-dart"/g) || []).length, 2);
  assert.ok(html.includes('id="themeToggle"'));
  assert.strictEqual((html.match(/class="section-number"/g) || []).length, 2);
});

test("the page loads nothing from a third party", () => {
  const remote = html.match(/(?:src|href)="https?:\/\/[^"]+"/g);
  assert.strictEqual(remote, null, `remote assets: ${remote}`);
  assert.ok(!html.includes("cdnjs.cloudflare.com"));
  assert.ok(!html.includes("fonts.googleapis.com"));
  assert.ok(html.includes('src="assets/prism.js"'));
  assert.ok(html.includes('href="assets/prism.css"'));
  assert.ok(html.includes('href="fonts/fonts.css"'));
});

test("Prism and the Dart grammar are bundled from the pinned package", () => {
  const prism = fs.readFileSync(path.join(DIST, "assets/prism.js"), "utf8");
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "node_modules/prismjs/package.json"), "utf8"));
  const pinned = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).devDependencies.prismjs;
  assert.strictEqual(pkg.version, pinned.replace(/^[\^~]/, ""),
    "the installed Prism must be the version package.json pins");
  assert.ok(prism.includes("dart"), "the Dart grammar is missing from the bundle");
  assert.ok(prism.includes("highlightAll"), "Prism would not highlight the page automatically");
  assert.ok(!/https?:\/\/cdnjs/.test(prism));
});

test("the interface carries no emoji", () => {
  for (const file of ["index.html"]) {
    const text = fs.readFileSync(path.join(ROOT, file), "utf8");
    const hits = text.match(EMOJI);
    assert.strictEqual(hits, null, `${file} still contains ${hits && [...new Set(hits)].join(" ")}`);
  }
  assert.strictEqual(html.match(EMOJI), null);
});

test("the theme toggle is an inline icon that follows the theme", () => {
  assert.ok(html.includes("icon-sun"));
  assert.ok(html.includes("icon-moon"));
  assert.ok(html.includes("aria-pressed"));
  assert.ok(html.includes("light-mode .theme-toggle .icon-sun"));
});

test("the build minifies the page and shrinks it", () => {
  const source = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  assert.ok(html.length < source.length, "the built page is not smaller than the source");
  assert.ok(!html.includes("<!--"), "comments were not stripped");
  assert.ok(html.split("\n").length < source.split("\n").length / 3, "the page is barely minified");
});

test("the fonts are self-hosted", () => {
  assert.ok(fs.existsSync(path.join(DIST, "fonts/cairo-arabic.woff2")));
  assert.ok(fs.existsSync(path.join(DIST, "fonts/fira-code-latin.woff2")));
  const css = fs.readFileSync(path.join(DIST, "fonts/fonts.css"), "utf8");
  assert.ok(css.includes("url(cairo-arabic.woff2)"));
  assert.match(css, /font-weight: 400 800/);
});
