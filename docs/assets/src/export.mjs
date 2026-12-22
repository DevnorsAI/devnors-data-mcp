// Regenerate every README image in docs/assets/ from the sources in this folder.
//
//   kit.mark()        -> mark.svg (the brand mark: H1 of both READMEs at 72px, footer at 32px)
//   demo.mjs          -> demo.svg (README.md), demo-en.svg (README.en.md): animated chat, one file
//                        for light and dark pages
//   architecture.mjs  -> architecture-light.svg, architecture-dark.svg (README.md, Chinese)
//                        architecture-en-light.svg, architecture-en-dark.svg (README.en.md, English)
//   social.mjs        -> social-preview.png (1280x640, upload in GitHub Settings -> Social preview)
//
// icons/ holds the 8 data-domain tiles used by the README's domain grid. They are exported by the
// Python SDK repo's export.mjs from the same icons.mjs and copied here unchanged.
//
// Usage, from the repo root (resvg is installed outside the repo, so no node_modules/ lands in git):
//   npm i --prefix "${TMPDIR:-/tmp}/resvg" @resvg/resvg-js@2.6.2
//   RESVG_FROM="${TMPDIR:-/tmp}/resvg" FONT_DIR=/path/to/fonts node docs/assets/src/export.mjs [name ...]
//
// FONT_DIR must contain NotoSansSC-{Regular,Medium,Bold}.otf and JetBrainsMono-{Regular,Bold}.ttf.
// Every exported SVG has its text converted to paths (no <text>, no web fonts, no external refs) and
// must stay under 500 KB. Shared tokens, icons and drawing primitives: tokens.mjs, geom.mjs,
// icons.mjs, kit.mjs (the same files as in the Python SDK repo); chat.mjs holds the generic chat
// window. Facts shown in the images: content.mjs.
//
// Rules that keep the text crisp: never mix JetBrains Mono and CJK in one <text> (kit.text() splits
// the runs), break CJK lines by hand at punctuation, keep text >= 30 units on the 1600-wide
// diagram (>= 18 on the 960-wide demo), and one language per image.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg, font } from './resvg.mjs';
import { mark } from './kit.mjs';
import { demo, HIDDEN_AT_REST } from './demo.mjs';
import { architecture } from './architecture.mjs';
import { social } from './social.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(here, '..');
const repo = path.resolve(here, '../../..');
const only = process.argv.slice(2);
const want = name => !only.length || only.includes(name);
const MAX = 500 * 1024;

// Path data: 1 decimal is plenty at these sizes, and command letters need no spaces.
const compactPath = d => d
  .replace(/-?\d+\.\d+/g, n => String(+(+n).toFixed(1)))
  .replace(/\s*([MLHVCSQTAZmlhvcsqtaz])\s*/g, '$1')
  .replace(/\s+-/g, '-')
  .trim();

const escXml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function toPaths(svg, title, css = '') {
  let s = new Resvg(svg, { font }).toString()
    .replace(/(?<=\sd=")[^"]*/g, compactPath)
    .replace(/-?\d+\.\d{3,}/g, n => String(+(+n).toFixed(2)))
    .replace(/<defs\/>/g, '')
    .replace(/^\s+/gm, '')
    .replace(/\n/g, '')
    .replace(/<svg([^>]*)>/, `<svg$1 role="img"><title>${escXml(title)}</title>${css ? `<style>${css}</style>` : ''}`);
  if (/<text[\s>]/.test(s)) throw new Error('a <text> element survived the export');
  if (/(?:href|src)="(?!#)|url\((?!#)|@import/.test(s)) throw new Error('external reference in export');
  return s + '\n';
}

function write(name, data) {
  const file = path.join(outDir, name);
  fs.writeFileSync(file, data);
  const size = fs.statSync(file).size;
  if (name.endsWith('.svg') && size > MAX) throw new Error(`${name} is ${size} bytes (limit ${MAX})`);
  console.log(path.relative(repo, file), size, 'bytes');
}

const titleOf = svg => (svg.match(/<title>([^<]*)<\/title>/) || [])[1] || '';

if (want('mark')) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none"><title>Devnors 数据</title>${mark(0, 0, 64)}</svg>`;
  write('mark.svg', toPaths(svg, 'Devnors 数据'));
}

if (want('demo')) {
  for (const [lang, suffix] of [['zh', ''], ['en', '-en']]) {
    const d = demo(lang);
    let s = toPaths(d.svg, d.title, d.css);
    // The resting state (no CSS animation) must be the final frame. resvg drops elements that are
    // invisible, so the pre-send states are hidden after conversion with a presentation attribute,
    // which any running CSS animation overrides.
    for (const id of HIDDEN_AT_REST) {
      const re = new RegExp(`<(g|path|rect) id="${id}"`);
      if (!re.test(s)) throw new Error(`demo element #${id} was lost in the export`);
      s = s.replace(re, `<$1 id="${id}" opacity="0"`);
    }
    for (const id of d.ids) if (!s.includes(`id="${id}"`)) throw new Error(`demo element #${id} was lost in the export`);
    write(`demo${suffix}.svg`, s);
    const tm = d.timing;
    console.log(`  ${lang}: sent ${tm.send.toFixed(2)} s, source line ${tm.src.toFixed(2)} s, held until ${tm.out.toFixed(2)} s`);
  }
}

if (want('architecture')) {
  for (const [lang, suffix] of [['zh', ''], ['en', '-en']]) {
    for (const theme of ['light', 'dark']) {
      const svg = architecture(theme, lang);
      write(`architecture${suffix}-${theme}.svg`, toPaths(svg, titleOf(svg)));
    }
  }
}

if (want('social')) {
  const svg = social();
  const img = new Resvg(svg, { font, fitTo: { mode: 'width', value: 1280 } }).render();
  if (img.width !== 1280 || img.height !== 640) throw new Error(`social preview is ${img.width}x${img.height}, expected 1280x640`);
  write('social-preview.png', img.asPng());
}
