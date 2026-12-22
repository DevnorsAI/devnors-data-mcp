// Animated chat demo (demo.svg for README.md, demo-en.svg for README.en.md): one dark, generic chat
// window on a transparent background, so a single file works on GitHub's light and dark pages. The
// user asks about contract termination in the Civil Code; the agent calls the local server's
// legal_law_search tool, the five hits (articles 562 to 566, real opening words) come back, and the
// answer cites them with the source link. The hit rows are Chinese in both files (the data is).
//
// Animation: CSS @keyframes inside the SVG (no JS, no SMIL), 12 s loop. The question starts
// half-typed, the source line lands by ~6 s and the final frame is held ~5 s, then fades.
// Only opacity and translate are animated. Typing and streaming use a cover in the background colour
// that steps right glyph by glyph (word by word for the English answer), using measured advances so
// no half glyph ever shows. The static (un-animated) state is the complete final frame, so
// prefers-reduced-motion and any renderer without CSS animation show it.
//
// demo(lang) returns { svg, css }: svg has live <text> and ids; export.mjs converts the text to paths
// (resvg keeps the ids) and then injects css.
import { f, rrect, circ } from './geom.mjs';
import { BRAND } from './tokens.mjs';
import { text, width, glyph, shadowFilter } from './kit.mjs';
import { CHAT, chrome, bubblePath, avatar, toolRow, check } from './chat.mjs';
import { QUESTION, QUERY, TOOL, SERVER_NAME, ARTICLES, SOURCE_URL, LAW_NAME, DEMO } from './content.mjs';

export const W = 960;
// elements that are hidden in the resting (final) frame; export.mjs adds opacity="0" to them
export const HIDDEN_AT_REST = ['qtype', 'qcov', 'acov0', 'acov1', 'run', 'sendflash'];
const T = 12;                       // loop length, seconds (spec: <= 12 s, final frame held >= 4 s)
const SIZE = 20;
const K = 0.75;                     // chrome scale relative to the 1600-wide canvases
const PRETYPED = 0.4;               // share of the question already typed at t = 0

// x offsets (from the text origin) after each reveal unit: glyphs, or words for English answers
function stops(str, opts, byWord = false) {
  const chars = [...str], out = [];
  for (let i = 1; i <= chars.length; i++) {
    if (byWord && i < chars.length && chars[i] !== ' ') continue;
    out.push(width(chars.slice(0, i).join(''), opts));
  }
  return out;
}

export function demo(lang = 'zh') {
  const L = DEMO[lang], ANSWER = L.answer;
  const css = [], ids = [];
  const pct = t => `${f((t / T) * 100)}%`;
  const anim = (id, stops) => {
    const k = `k-${id}`;
    ids.push(id);
    css.push(`@keyframes ${k}{${stops.map(([t, p]) => `${pct(t)}{${Object.entries(p).map(([a, v]) => `${a}:${v}`).join(';')}}`).join('')}}`);
    css.push(`#${id}{animation:${k} ${T}s linear infinite both}`);
  };
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  const fadeIn = (id, t0, { dur = 0.24, rise = 6 } = {}) => anim(id, [
    [0, { opacity: 0, transform: `translateY(${rise}px)` }],
    [t0, { opacity: 0, transform: `translateY(${rise}px)`, 'animation-timing-function': EASE }],
    [t0 + dur, { opacity: 1, transform: 'translateY(0)' }],
    [T, { opacity: 1, transform: 'translateY(0)' }],
  ]);
  const show = (id, t0, t1 = T) => anim(id, [[0, { opacity: 0 }], [t0, { opacity: 0 }], [t0 + 0.01, { opacity: 1 }], [t1, { opacity: 1 }], [Math.min(T, t1 + 0.01), { opacity: t1 >= T ? 1 : 0 }], [T, { opacity: t1 >= T ? 1 : 0 }]]);

  // ---------- geometry ----------
  const win = { x: 32, y: 24, w: W - 64 };
  const bar = 42, pad = 24;
  const R = win.x + win.w - pad, ax = win.x + pad, tx = ax + 40;
  const defs = [];
  const clips = [];
  const clipBox = (id, x, y, w, h) => { clips.push(`<clipPath id="${id}"><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/></clipPath>`); return id; };
  const content = [];        // everything that fades out at the end of the loop
  // question typing: starts PRETYPED, one glyph every `per` seconds from t = 0.2
  const q = QUESTION[lang], qOpts = { size: SIZE }, qw = width(q, qOpts);
  const qStops = stops(q, qOpts), n0 = Math.round(qStops.length * PRETYPED);
  const per = lang === 'zh' ? 0.06 : 0.026, tType = 0.2, tEnd = tType + (qStops.length - n0) * per;
  const t = { send: tEnd + 0.25 };
  t.tool = t.send + 0.45; t.done = t.tool + 0.95; t.rows = t.done + 0.12;
  t.ans = t.rows + ARTICLES.length * 0.14 + 0.3;
  t.out = T - 0.7;
  // step reveal: a cover slides right to each stop in turn (stop i at t0 + i * dt), then hides
  const reveal = (id, t0, dt, st, full, last = T) => {
    const k = [[0, { opacity: 1, transform: 'translateX(0)' }], [t0, { opacity: 1, transform: 'translateX(0)', 'animation-timing-function': 'steps(1,end)' }]];
    st.forEach((x, i) => k.push([t0 + (i + 1) * dt, { opacity: 1, transform: `translateX(${f(x + 2)}px)`, 'animation-timing-function': 'steps(1,end)' }]));
    const te = t0 + st.length * dt;
    k.push([te + 0.01, { opacity: 0, transform: `translateX(${f(full)}px)` }], [last, { opacity: 0, transform: `translateX(${f(full)}px)` }]);
    anim(id, k);
    return te;
  };

  let cy = win.y + bar + 20;

  // user bubble
  const bw = qw + 40, bh = 50, bx = R - bw;
  if (bx < ax) throw new Error('demo question bubble too wide');
  content.push(`<g id="bubble"><path d="${bubblePath(bx, cy, bw, bh, 18, 6)}" fill="${BRAND[600]}"/>${text(bx + 20, cy + 32.5, q, { size: SIZE, fill: '#FFFFFF' })}</g>`);
  fadeIn('bubble', t.send, { rise: 8 });
  cy += bh + 18;

  // assistant: avatar + tool row
  const tr = toolRow(tx, cy, { name: TOOL, arg: 'query', val: QUERY, size: SIZE, h: 40, k: K });
  if (tx + tr.w > R) throw new Error('demo tool row too wide');
  content.push(`<g id="tool">${avatar(ax + 15, cy + 18, 15)}${tr.svg}</g>`);
  fadeIn('tool', t.tool, { rise: 6 });
  // running: three pulsing dots; done: check
  {
    const dx = tr.statusX - 9, dy = tr.cy;
    content.push(`<g id="run">${[0, 1, 2].map(i => `<path id="run${i}" d="${circ(dx + i * 9, dy, 2.6)}" fill="${CHAT.kw}"/>`).join('')}</g>`);
    anim('run', [[0, { opacity: 0 }], [t.tool, { opacity: 0 }], [t.tool + 0.2, { opacity: 1 }], [t.done, { opacity: 1 }], [t.done + 0.01, { opacity: 0 }], [T, { opacity: 0 }]]);
    for (let i = 0; i < 3; i++) {
      const st = [[0, { opacity: 0.3 }]];
      for (let k = t.tool + i * 0.15; k < t.done; k += 0.6) st.push([k, { opacity: 0.3 }], [k + 0.2, { opacity: 1 }], [k + 0.4, { opacity: 0.3 }]);
      st.push([T, { opacity: 0.3 }]);
      anim(`run${i}`, st.filter((s, j, a) => j === 0 || s[0] > a[j - 1][0]));
    }
    content.push(`<g id="done">${check(tr.statusX, tr.cy, K)}</g>`);
    fadeIn('done', t.done, { dur: 0.2, rise: 0 });
  }
  cy += tr.h + 8;

  // tool result panel: five hits, article number + real opening words + a source arrow
  {
    const px = tx, pw = R - tx, rowH = 33, ph = 12 + ARTICLES.length * rowH + 8;
    const panel = `<path d="${rrect(px + 0.75, cy + 0.75, pw - 1.5, ph - 1.5, 10)}" fill="${CHAT.panel}" stroke="${CHAT.rowEdge}" stroke-width="1.5"/>`;
    content.push(`<g id="panel">${panel}</g>`);
    fadeIn('panel', t.done + 0.05, { dur: 0.2, rise: 0 });
    const noW = width(ARTICLES[0][0], { size: SIZE, w: 500 });
    ARTICLES.forEach(([no, lead], i) => {
      const yy = cy + 12 + i * rowH + 22;
      const id = `hit${i + 1}`;
      let g = text(px + 16, yy, no, { size: SIZE, w: 500, fill: CHAT.art });
      g += text(px + 16 + noW + 16, yy, lead, { size: SIZE, fill: CHAT.out });
      if (px + 16 + noW + 16 + width(lead, { size: SIZE }) > px + pw - 40) throw new Error(`demo hit too wide: ${lead}`);
      g += glyph('external', px + pw - 22, yy - 6, 14, CHAT.dim, 2);
      content.push(`<g id="${id}">${g}</g>`);
      fadeIn(id, t.rows + i * 0.14, { rise: 4 });
    });
    cy += ph + 20;
  }

  // answer: two streamed lines, then the source line
  {
    const lh = 32, aOpts = { size: SIZE };
    let at = t.ans;
    ANSWER.forEach((ln, i) => {
      const yy = cy + SIZE * 0.95 + i * lh, w = width(ln, aOpts);
      if (tx + w > R) throw new Error(`demo answer line too wide: ${ln}`);
      const st = stops(ln, aOpts, lang === 'en');
      const dt = lang === 'en' ? 0.075 : 0.026;
      const cid = clipBox(`ac${i}`, tx - 2, yy - SIZE - 3, w + 6, lh);
      content.push(`<g id="ans${i}">${text(tx, yy, ln, { size: SIZE, fill: CHAT.plain })}<g clip-path="url(#${cid})"><rect id="acov${i}" x="${f(tx - 2)}" y="${f(yy - SIZE - 3)}" width="${f(w + 6)}" height="${lh}" fill="${CHAT.bg}"/></g></g>`);
      show(`ans${i}`, at);
      at = reveal(`acov${i}`, at, dt, st, w + 6) + 0.08;
    });
    t.src = at + 0.1;
    cy += SIZE * 0.95 + (ANSWER.length - 1) * lh + 14;
    // source line
    const sy = cy + 22;
    let g = text(tx, sy, L.source, { size: SIZE, fill: CHAT.dim });
    const lx = tx + width(L.source, { size: SIZE }) + 12;
    g += text(lx, sy, 'source_url', { fam: 'mono', size: 18, fill: CHAT.dim });
    const ux = lx + width('source_url', { fam: 'mono', size: 18 }) + 10;
    g += text(ux, sy + 0.5, SOURCE_URL, { fam: 'mono', size: SIZE, fill: CHAT.art });
    g += glyph('external', ux + width(SOURCE_URL, { fam: 'mono', size: SIZE }) + 13, sy - 7, 15, CHAT.art, 2);
    content.push(`<g id="src">${g}</g>`);
    fadeIn('src', t.src, { rise: 4 });
    cy = sy + 12;
  }
  if (t.src + 0.3 > 6.6 || t.out - t.src < 4) throw new Error(`demo timing: source line at ${t.src.toFixed(2)} s`);

  // composer: the question being typed (it starts part-typed), then the follow-up placeholder
  cy += 22;
  const compH = 48, cx0 = win.x + 16, cx1 = win.x + win.w - 16;
  const winH = cy + compH + 14 - win.y;
  const H = Math.round(win.y + winH + 40);
  let comp = `<path d="${rrect(cx0 + 0.75, cy + 0.75, cx1 - cx0 - 1.5, compH - 1.5, 12)}" fill="${CHAT.composer}" stroke="${CHAT.edge}" stroke-width="1.5"/>`;
  const sbx = cx1 - 26, sby = cy + compH / 2;
  comp += `<path d="${circ(sbx, sby, 14)}" fill="${BRAND[600]}"/>`;
  comp += `<path d="M${f(sbx)} ${f(sby + 6.5)}V${f(sby - 6.5)}M${f(sbx - 5.5)} ${f(sby - 1)}L${f(sbx)} ${f(sby - 6.5)}L${f(sbx + 5.5)} ${f(sby - 1)}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const qy = cy + compH / 2 + 7, qx = cx0 + 18;
  if (qx + qw + 8 > sbx - 18) throw new Error('demo question too wide for the composer');
  const ph1 = `<g id="ph1">${text(qx, qy, L.followUp, { size: SIZE, fill: CHAT.dim })}</g>`;
  const qcid = clipBox('qc', qx - 2, qy - SIZE - 3, qw + 6, SIZE + 10);
  const typed = `<g id="qtype">${text(qx, qy, q, { size: SIZE, fill: CHAT.plain })}` +
    `<g clip-path="url(#${qcid})"><rect id="qcov" x="${f(qx - 2)}" y="${f(qy - SIZE - 3)}" width="${f(qw + 6)}" height="${SIZE + 10}" fill="${CHAT.composer}"/></g>` +
    `<rect id="qcar" x="${f(qx)}" y="${f(qy - SIZE + 1)}" width="2" height="${SIZE + 4}" fill="${BRAND[400]}"/></g>`;
  // the send button dips when the question is sent
  comp += `<path id="sendflash" d="${circ(sbx, sby, 14)}" fill="#FFFFFF"/>`;
  anim('ph1', [[0, { opacity: 0 }], [t.send + 0.1, { opacity: 0 }], [t.send + 0.11, { opacity: 1 }], [t.out, { opacity: 1 }], [T - 0.1, { opacity: 0 }], [T, { opacity: 0 }]]);
  anim('qtype', [[0, { opacity: 1 }], [t.send, { opacity: 1 }], [t.send + 0.01, { opacity: 0 }], [T, { opacity: 0 }]]);
  // the cover starts past the pre-typed glyphs; the caret follows the last typed glyph
  {
    const rest = qStops.slice(n0), x0 = qStops[n0 - 1];
    const k = [[0, { opacity: 1, transform: `translateX(${f(x0 + 2)}px)` }], [tType, { opacity: 1, transform: `translateX(${f(x0 + 2)}px)`, 'animation-timing-function': 'steps(1,end)' }]];
    rest.forEach((x, i) => k.push([tType + (i + 1) * per, { opacity: 1, transform: `translateX(${f(x + 2)}px)`, 'animation-timing-function': 'steps(1,end)' }]));
    k.push([tEnd + 0.01, { opacity: 0, transform: `translateX(${f(qw + 6)}px)` }], [T, { opacity: 0, transform: `translateX(${f(qw + 6)}px)` }]);
    anim('qcov', k);
    const c = [[0, { transform: `translateX(${f(x0)}px)` }], [tType, { transform: `translateX(${f(x0)}px)`, 'animation-timing-function': 'steps(1,end)' }]];
    rest.forEach((x, i) => c.push([tType + (i + 1) * per, { transform: `translateX(${f(x)}px)`, 'animation-timing-function': 'steps(1,end)' }]));
    c.push([T, { transform: `translateX(${f(qw)}px)` }]);
    anim('qcar', c);
  }
  anim('sendflash', [[0, { opacity: 0 }], [t.send - 0.12, { opacity: 0 }], [t.send - 0.06, { opacity: 0.35 }], [t.send + 0.12, { opacity: 0 }], [T, { opacity: 0 }]]);

  // ---------- window ----------
  defs.push(shadowFilter('win-sh', [
    { dy: 2, b: 4, c: '#0F172A', o: 0.12 }, { dy: 18, b: 30, c: '#0F172A', o: 0.20 }, { dy: 0, b: 28, c: BRAND[600], o: 0.16 },
  ]));
  const ch = chrome(win.x, win.y, win.w, winH, { k: K, bar, title: L.window, status: SERVER_NAME, filter: 'win-sh', clipId: 'win-clip' });
  defs.push(ch.defs, ...clips);

  // whole conversation fades out before the loop restarts
  anim('content', [[0, { opacity: 1 }], [t.out, { opacity: 1 }], [T - 0.1, { opacity: 0 }], [T, { opacity: 0 }]]);
  // un-animated state = final frame: hide the pre-send composer states, covers already off-line
  css.push(`${HIDDEN_AT_REST.map(i => '#' + i).join(',')}{opacity:0}`);
  css.push('@media (prefers-reduced-motion:reduce){*{animation:none!important}}');

  const title = lang === 'zh'
    ? `对话演示：用户问“${q}”，AI Agent 调用本地 ${SERVER_NAME} 的 ${TOOL}（query="${QUERY}"），返回《${LAW_NAME}》${ARTICLES.map(a => a[0]).join('、')}，并按条引用作答、附官方出处 source_url`
    : `Chat demo: the user asks "${q}"; the AI agent calls ${TOOL} (query="${QUERY}") on the local ${SERVER_NAME} server, gets Articles 562 to 566 of the Civil Code of the People's Republic of China, and answers article by article with the official source_url`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <title>${title}</title>
  <defs>${defs.join('\n')}</defs>
  ${ch.svg}
  ${comp}
  ${ph1}${typed}
  <g id="content">${content.join('\n  ')}</g>
</svg>
`;
  return { svg, css: css.join('\n'), title, H, ids, timing: t };
}
