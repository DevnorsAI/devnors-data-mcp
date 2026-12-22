// "How it connects" diagram (1600 wide, shown ~830px): an MCP client reaches Devnors 数据 either through
// the remote Streamable HTTP server or a local stdio server (uvx devnors-mcp); both call
// POST /v1/data/query with the same API key, which covers the 8 data domains.
// One language per file: architecture-{light,dark}.svg (README.md, Chinese) and
// architecture-en-{light,dark}.svg (README.en.md, English). No sub-labels in the other language, and
// no text under 30 units, so it stays readable at ~830px. The domain grid is real markdown in the
// README, so the diagram only states the count.
// Same node cards, icon tiles and arrows as the Python SDK repo's architecture diagram.
import { f, rrect } from './geom.mjs';
import { THEMES, BRAND } from './tokens.mjs';
import { glyph64 } from './icons.mjs';
import { stage, text, width, chip, shadowFilter } from './kit.mjs';
import { REMOTE_URL, ENDPOINT, SERVER_NAME, DOMAINS as N_DOMAINS, CAPABILITIES } from './content.mjs';

export const W = 1600;
const MIN_TEXT = 30;

const COPY = {
  zh: {
    client: 'MCP 客户端', clients: ['Claude · Cursor', 'VS Code · Codex', 'Cherry Studio …'],
    remote: '远程 Streamable HTTP', remoteTag: '免安装',
    local: '本地 stdio', localTag: '本机运行',
    gateway: 'Devnors 数据', domains: [`${N_DOMAINS} 个数据域`, `${CAPABILITIES} 项能力`],
    title: `接入方式：MCP 客户端（Claude、Cursor、VS Code、Codex 等）可以远程连接 ${REMOTE_URL}（Streamable HTTP，免安装，请求头 Authorization: Bearer devnors_sk_…），也可以在本机用 uvx ${SERVER_NAME} 以 stdio 运行（Key 放在环境变量 DEVNORS_API_KEY）；两种方式都调用 Devnors 数据统一接口 ${ENDPOINT}，覆盖 ${N_DOMAINS} 个数据域、${CAPABILITIES} 项能力`,
  },
  en: {
    client: 'MCP client', clients: ['Claude · Cursor', 'VS Code · Codex', 'Cherry Studio …'],
    remote: 'Remote, Streamable HTTP', remoteTag: 'No install',
    local: 'Local, stdio', localTag: 'Runs locally',
    gateway: 'Devnors Data', domains: [`${N_DOMAINS} data domains`, `${CAPABILITIES} capabilities`],
    title: `How it connects: an MCP client (Claude, Cursor, VS Code, Codex and others) either connects to the remote server at ${REMOTE_URL} (Streamable HTTP, nothing to install, header Authorization: Bearer devnors_sk_…) or runs the server locally over stdio with uvx ${SERVER_NAME} (key in the DEVNORS_API_KEY environment variable); both call the Devnors Data endpoint ${ENDPOINT}, which covers ${N_DOMAINS} data domains and ${CAPABILITIES} capabilities`,
  },
};

function tile(name, x, y, N) {
  const s = N / 64;
  return `<path fill="${BRAND[600]}" d="${rrect(x, y, N, N, N * 0.25)}"/><path fill="url(#tile-hl)" d="${rrect(x, y, N, N, N * 0.25)}"/>` +
    `<path stroke="#FFFFFF" stroke-width="${f(2.5 * s)}" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${glyph64(name, x, y, N)}"/>`;
}

function arrowHead(x, y, color, size = 10) {
  return `<path d="M${f(x - size)} ${f(y - size)}L${f(x)} ${f(y)}L${f(x - size)} ${f(y + size)}" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
}

// orthogonal connector with rounded elbows: from (x0,y0) right to xm, vertical to y1, right to x1
function elbow(x0, y0, xm, y1, x1, r = 20) {
  if (Math.abs(y1 - y0) < 1) return `M${f(x0)} ${f(y0)}H${f(x1)}`;
  const s = y1 > y0 ? 1 : -1;
  return `M${f(x0)} ${f(y0)}H${f(xm - r)}A${r} ${r} 0 0 ${s > 0 ? 1 : 0} ${f(xm)} ${f(y0 + s * r)}` +
    `V${f(y1 - s * r)}A${r} ${r} 0 0 ${s > 0 ? 0 : 1} ${f(xm + r)} ${f(y1)}H${f(x1)}`;
}

export function architecture(themeName, lang = 'zh') {
  const th = THEMES[themeName], C = COPY[lang];
  const dark = th.name === 'dark';
  const M = 40, pad = 32, TILE = 60;
  // columns: client | remote over local | gateway, with room for the connectors between them
  const col = [{ x: M, w: 340 }, { w: 600 }, { w: 420 }];
  const gap = (W - 2 * M - col[0].w - col[1].w - col[2].w) / 2;
  if (gap < 76) throw new Error('architecture: connector gaps too narrow');
  col[1].x = col[0].x + col[0].w + gap; col[2].x = col[1].x + col[1].w + gap;
  const ry = 56, mh = 232, mgap = 32, rowH = mh * 2 + mgap;
  const sideH = 286, sy = ry + (rowH - sideH) / 2;
  const remote = { x: col[1].x, y: ry, w: col[1].w, h: mh }, local = { x: col[1].x, y: ry + mh + mgap, w: col[1].w, h: mh };
  const client = { x: col[0].x, y: sy, w: col[0].w, h: sideH }, gw = { x: col[2].x, y: sy, w: col[2].w, h: sideH };
  const H = ry + rowH + 56;

  const st = stage(th, W, H, 'stage', {
    r: 28,
    glows: [{ cx: W * 0.5, cy: H / 2, rx: 760, ry: 300, color: BRAND[600], op: th.glowOp * 0.6 }],
    fadeCx: 0.5, fadeCy: 0.5, fadeR: 0.6,
  });
  const lineReq = dark ? BRAND[300] : BRAND[600];

  const defs = st.defs + shadowFilter('node-sh', dark
    ? [{ dy: 2, b: 4, c: '#000000', o: 0.30 }, { dy: 16, b: 32, c: '#000000', o: 0.35 }]
    : [{ dy: 2, b: 4, c: '#0F172A', o: 0.05 }, { dy: 14, b: 28, c: '#0F172A', o: 0.07 }, { dy: 20, b: 40, c: BRAND[600], o: 0.08 }]) +
    `<linearGradient id="tile-hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>`;
  let s = '';

  const put = (n, x, y, str, o) => {
    if ((o.size || 28) < MIN_TEXT) throw new Error(`architecture: "${str}" is under ${MIN_TEXT} units`);
    if (x + width(str, o) > n.x + n.w - pad) throw new Error(`architecture: "${str}" does not fit`);
    s += text(x, y, str, o);
  };
  const card = (n, { accent = false } = {}) => {
    s += `<path d="${rrect(n.x, n.y, n.w, n.h, 20)}" fill="${accent ? (dark ? '#111A33' : '#F5F8FF') : th.surface}" filter="url(#node-sh)"/>` +
      `<path d="${rrect(n.x + 1, n.y + 1, n.w - 2, n.h - 2, 19)}" fill="none" stroke="${accent ? (dark ? '#2B3F8F' : BRAND[200]) : th.border}" stroke-width="2"/>`;
  };
  // title row: icon tile + bold title, vertically centred on the tile
  const head = (n, icon, title) => {
    s += tile(icon, n.x + pad, n.y + pad, TILE);
    put(n, n.x + pad + TILE + 20, n.y + pad + TILE / 2 + 12, title, { size: 34, w: 700, fill: th.ink });
  };
  const lineY = (n, k) => n.y + pad + TILE + 46 + k * 50;
  // a tag chip followed by a muted note on one line
  const tagLine = (n, k, tag, note, o) => {
    const y = lineY(n, k);
    const c = chip(th, n.x + pad, y - 33, tag, { kind: 'tint', size: 30, w: 500, h: 46 });
    s += c.svg;
    put(n, n.x + pad + c.w + 16, y, note, o);
  };

  // client
  card(client);
  head(client, 'agent', C.client);
  C.clients.forEach((str, k) => put(client, client.x + pad, lineY(client, k), str, { size: 30, fill: th.ink2 }));
  // remote and local
  card(remote, { accent: true });
  head(remote, 'mcp-plug', C.remote);
  put(remote, remote.x + pad, lineY(remote, 0), REMOTE_URL, { fam: 'mono', size: 30, fill: th.brandInk });
  tagLine(remote, 1, C.remoteTag, 'Bearer devnors_sk_…', { fam: 'mono', size: 30, fill: th.muted });
  card(local);
  head(local, 'python', C.local);
  put(local, local.x + pad, lineY(local, 0), `uvx ${SERVER_NAME}`, { fam: 'mono', size: 30, fill: th.brandInk });
  tagLine(local, 1, C.localTag, 'DEVNORS_API_KEY', { fam: 'mono', size: 30, fill: th.muted });
  // gateway
  card(gw);
  head(gw, 'endpoint', C.gateway);
  put(gw, gw.x + pad, lineY(gw, 0), ENDPOINT, { fam: 'mono', size: 30, fill: th.brandInk });
  C.domains.forEach((str, k) => put(gw, gw.x + pad, lineY(gw, k + 1), str, { size: 30, fill: th.ink2 }));

  // fork: client -> remote / local ; merge: remote / local -> gateway
  {
    const cy = client.y + client.h / 2;
    const x0 = client.x + client.w + 12, x1 = remote.x - 12, xm = (x0 + x1) / 2;
    for (const n of [remote, local]) {
      const ty = n.y + n.h / 2;
      s += `<path d="${elbow(x0, cy, xm, ty, x1)}" stroke="${lineReq}" stroke-width="3" stroke-linecap="round" fill="none"/>` + arrowHead(x1, ty, lineReq);
    }
    const gy = gw.y + gw.h / 2;
    const y0 = remote.x + remote.w + 12, y1 = gw.x - 12, ym = (y0 + y1) / 2;
    for (const n of [remote, local]) {
      const fy = n.y + n.h / 2;
      s += `<path d="${elbow(y0, fy, ym, gy, y1)}" stroke="${lineReq}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    }
    s += arrowHead(y1, gy, lineReq);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <title>${C.title}</title>
  <defs>${defs}</defs>
  ${st.body}
  ${s}
</svg>
`;
}
