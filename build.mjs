#!/usr/bin/env node
/**
 * Production build for a single-file page.
 *
 * The page keeps its CSS and its theme script inline, so the build minifies the
 * HTML with html-minifier-terser (including the inline <style> and <script>),
 * bundles Prism and the Dart grammar from the pinned npm package instead of
 * cdnjs, and copies the self-hosted fonts into ./dist.
 */
import { build as esbuild } from 'esbuild';
import { minify } from 'html-minifier-terser';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');

const PRISM_ENTRY = 'src/prism-entry.js';
const PRISM_THEME = 'node_modules/prismjs/themes/prism-tomorrow.min.css';
const COPY = ['fonts'];
// Source reference -> built reference.
const REWRITE = {
  'prism.css': 'assets/prism.css',
  'prism.js': 'assets/prism.js',
};

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{231A}-\u{23FF}\u{FE0F}\u{20E3}]/u;
const gzip = (buffer) => zlib.gzipSync(buffer, { level: 9 }).length;
const rows = [];

async function copyRecursive(from, to) {
  const stat = await fsp.stat(from);
  if (stat.isDirectory()) {
    await fsp.mkdir(to, { recursive: true });
    for (const entry of await fsp.readdir(from)) {
      await copyRecursive(path.join(from, entry), path.join(to, entry));
    }
  } else {
    await fsp.mkdir(path.dirname(to), { recursive: true });
    await fsp.copyFile(from, to);
  }
}

async function build() {
  await fsp.rm(OUT, { recursive: true, force: true });
  await fsp.mkdir(path.join(OUT, 'assets'), { recursive: true });

  // --- Prism + the Dart grammar, bundled from npm ---
  const prism = await esbuild({
    entryPoints: [path.join(ROOT, PRISM_ENTRY)],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    write: false,
    legalComments: 'none',
  });
  const prismCode = prism.outputFiles[0].text;
  if (!prismCode.includes('dart')) {
    throw new Error('the Prism bundle does not contain the Dart grammar');
  }
  await fsp.writeFile(path.join(OUT, 'assets/prism.js'), prismCode);
  const prismSourceBytes =
    fs.statSync(path.join(ROOT, 'node_modules/prismjs/prism.js')).size +
    fs.statSync(path.join(ROOT, 'node_modules/prismjs/components/prism-dart.js')).size;
  rows.push(['assets/prism.js', prismSourceBytes, Buffer.byteLength(prismCode)]);

  // --- Prism theme ---
  const themeSource = fs.readFileSync(path.join(ROOT, PRISM_THEME), 'utf8');
  const theme = await esbuild({
    stdin: { contents: themeSource, loader: 'css', resolveDir: ROOT },
    minify: true,
    write: false,
  });
  const themeCode = theme.outputFiles[0].text;
  await fsp.writeFile(path.join(OUT, 'assets/prism.css'), themeCode);
  rows.push(['assets/prism.css', Buffer.byteLength(themeSource), Buffer.byteLength(themeCode)]);

  // --- the page ---
  const source = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  let html = source;
  for (const [from, to] of Object.entries(REWRITE)) {
    html = html.split(`"${from}"`).join(`"${to}"`);
  }

  const remote = html.match(/(?:src|href)="https?:\/\/[^"]+"/g);
  if (remote) throw new Error(`the page still loads remote assets: ${remote.join(', ')}`);
  const emoji = html.match(EMOJI);
  if (emoji) throw new Error(`the interface still contains emoji: ${[...new Set(emoji)].join(' ')}`);
  const dartBlocks = (html.match(/class="language-dart"/g) || []).length;
  if (dartBlocks < 1) throw new Error('the page has no Dart code block left to highlight');

  const minified = await minify(html, {
    collapseWhitespace: true,
    conservativeCollapse: true,
    removeComments: true,
    minifyCSS: true,
    minifyJS: true,
    removeAttributeQuotes: false,
    removeRedundantAttributes: true,
    useShortDoctype: true,
  });

  if (!minified.includes('language-dart')) {
    throw new Error('minification dropped the code blocks');
  }
  await fsp.writeFile(path.join(OUT, 'index.html'), minified);
  rows.push(['index.html', Buffer.byteLength(source), Buffer.byteLength(minified)]);

  // --- static assets ---
  for (const entry of COPY) {
    await copyRecursive(path.join(ROOT, entry), path.join(OUT, entry));
  }
  const fonts = (await fsp.readdir(path.join(OUT, 'fonts'))).filter((f) => f.endsWith('.woff2'));
  const fontBytes = fonts.reduce((sum, f) => sum + fs.statSync(path.join(OUT, 'fonts', f)).size, 0);
  rows.push([`fonts/ (${fonts.length} woff2)`, fontBytes, fontBytes, 0]);

  console.log('file                        source      built      gzip');
  let before = 0;
  let after = 0;
  let gz = 0;
  for (const [name, src, out, fixed] of rows) {
    before += src;
    after += out;
    const isFonts = fixed !== undefined;
    const bytes = isFonts ? 0 : gzip(fs.readFileSync(path.join(OUT, name)));
    gz += bytes;
    console.log(
      `${name.padEnd(26)} ${String(src).padStart(9)}  ${String(out).padStart(9)}  ${(isFonts ? '-' : String(bytes)).padStart(8)}`
    );
  }
  const saved = before === 0 ? 0 : Math.round((1 - after / before) * 100);
  console.log(`\ntotal ${before} -> ${after} bytes (${saved}% smaller), ${gz} bytes gzipped`);
  console.log(`build written to ${path.relative(ROOT, OUT)}/`);
}

build().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
