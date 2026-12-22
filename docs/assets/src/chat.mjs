// Generic chat-window pieces for the animated demo. Generic chrome only: three
// dots, a plain title and a status pill; no client logos, colours or layout of any real product.
import { f, rrect, circ } from './geom.mjs';
import { BRAND, SYNTAX, LIGHTS } from './tokens.mjs';
import { text, width, glyph } from './kit.mjs';

// colours inside the chat window (the window is dark on both GitHub themes)
export const CHAT = {
  bg: '#0B1020', bar: '#10182E', hair: '#1C2640', edge: '#27324F', title: '#8792AE',
  row: '#131B31', rowEdge: '#24304D', panel: '#0E1528', avatar: '#1A2440',
  composer: '#0E1528', ok: '#3FB950', okInk: '#7EE2A0', okFill: '#12301F',
  dim: '#7584A6', art: '#A8B8FF', ...SYNTAX,
};

// user bubble: rounded 24/k, small corner bottom-right (points at the speaker)
export function bubblePath(x, y, w, h, r = 24, rs = 8) {
  return `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${r} ${r} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - rs)}A${rs} ${rs} 0 0 1 ${f(x + w - rs)} ${f(y + h)}` +
    `H${f(x + r)}A${r} ${r} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${r} ${r} 0 0 1 ${f(x + r)} ${f(y)}Z`;
}

// window chrome: body, title bar, hairlines, glass edge, dots, title, status pill
// k scales the chrome (1 on the 1600 canvases, 0.6 on the 960-wide demo)
export function chrome(x, y, w, h, { k = 1, bar = 56, title = '对话', status = '', filter = '', clipId, pal = {} }) {
  const r = 20 * k, sw = 2 * k, P = { ...CHAT, ...pal };
  let under = `<path d="${rrect(x, y, w, h, r)}" fill="${P.bg}"${filter ? ` filter="url(#${filter})"` : ''}/>`;
  under += `<g clip-path="url(#${clipId})"><rect x="${x}" y="${y}" width="${w}" height="${bar}" fill="${P.bar}"/>` +
    `<path d="M${x} ${f(y + bar)}H${x + w}" stroke="${P.hair}" stroke-width="${sw}"/></g>`;
  under += `<path d="${rrect(x + sw / 2, y + sw / 2, w - sw, h - sw, r - sw / 2)}" fill="none" stroke="${P.edge}" stroke-width="${sw}"/>`;
  under += `<path d="M${f(x + r)} ${f(y + 3 * k)}H${f(x + w - r)}" stroke="#FFFFFF" stroke-opacity=".10" stroke-width="${sw}"/>`;
  LIGHTS.forEach((c, i) => { under += `<path d="${circ(x + 30 * k + i * 26 * k, y + bar / 2, 7 * k)}" fill="${c}"/>`; });
  if (title) under += text(x + w / 2, y + bar / 2 + 8.5 * k, title, { size: 24 * k, w: 500, fill: CHAT.title, anchor: 'middle' });
  if (status) {
    const ts = 23 * k, tw = width(status, { fam: 'mono', size: ts });
    const pw = 16 * k + 10 * k + 10 * k + tw + 16 * k, ph = 36 * k, px = x + w - 20 * k - pw, py = y + (bar - ph) / 2;
    under += `<path d="${rrect(px, py, pw, ph, ph / 2)}" fill="${CHAT.ok}" fill-opacity=".14"/>`;
    under += `<path d="${circ(px + 16 * k + 5 * k, py + ph / 2, 5 * k)}" fill="${CHAT.ok}"/>`;
    under += text(px + 16 * k + 10 * k + 10 * k, py + ph / 2 + ts * 0.36, status, { fam: 'mono', size: ts, fill: CHAT.okInk });
  }
  const defs = `<clipPath id="${clipId}"><path d="${rrect(x, y, w, h, r)}"/></clipPath>`;
  return { defs, svg: under };
}

// assistant avatar: dark disc with the agent glyph
export function avatar(cx, cy, r) {
  return `<path d="${circ(cx, cy, r)}" fill="${CHAT.avatar}"/>` + glyph('agent', cx, cy, r * 1.1, CHAT.kw, r * 0.105);
}

// tool call row: plug glyph, tool name, (query="…"), and a status at the right end.
// Returns { svg, w, h, statusX } so callers can animate the status separately.
export function toolRow(x, y, { name, arg, val, size = 24, h = 50, k = 1 }) {
  const mono = { fam: 'mono', size };
  const parts = [[name, CHAT.plain], ['(', CHAT.punc], [arg + '=', CHAT.plain], [`"${val}"`, CHAT.str], [')', CHAT.punc]];
  const ix = x + 16 * k, gx = ix + 26 * k + 12 * k;
  let tw = 0; for (const [s] of parts) tw += width(s, mono);
  const w = gx - x + tw + 18 * k + 22 * k + 18 * k;
  let s = `<path d="${rrect(x + k, y + k, w - 2 * k, h - 2 * k, 12 * k)}" fill="${CHAT.row}" stroke="${CHAT.rowEdge}" stroke-width="${2 * k}"/>`;
  s += glyph('mcp-plug', ix + 13 * k, y + h / 2, 26 * k, CHAT.kw, 2.25 * k);
  let cx = gx;
  for (const [t, c] of parts) { s += text(cx, y + h / 2 + size * 0.36, t, { ...mono, fill: c }); cx += width(t, mono); }
  const statusX = cx + 18 * k + 11 * k;
  return { svg: s, w, h, statusX, cy: y + h / 2 };
}
export const check = (cx, cy, k = 1) => glyph('check', cx, cy, 22 * k, CHAT.ok, 2.5 * k);
