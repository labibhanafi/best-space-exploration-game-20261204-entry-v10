// NACRE DEEP — canvas drawing: header, the sonar section chart, gauges.
// Everything is drawn fresh each frame from state; buttons register click
// hotspots that input.js reads. No images, no fonts, no network.

import { W, SECTION, BANDS, INK, INK_SOFT, PAPER, CORAL, AMBER, GOLD, SERIF, SANS, depthY, siteX } from './config.js';
import { CLASSES, GOODS, SITES } from './world.js';
import { holdCount, siteInShear } from './state.js';
import { courseCost } from './actions.js';
import { mulberry32 } from './random.js';

export const hotspots = [];
export function hot(x, y, w, h, action) { hotspots.push({ x, y, w, h, action }); }

export function txt(c, s, x, y, font, color, align = 'left', weight = '') {
  c.font = `${weight} ${font}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = 'alphabetic';
  c.fillText(s, x, y);
}
export function pill(c, x, y, w, h, fill) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, h / 2);
  c.fill();
}
export function card(c, x, y, w, h, fill, edge) {
  c.save();
  c.shadowColor = 'rgba(13,43,51,0.20)';
  c.shadowBlur = 10;
  c.shadowOffsetY = 3;
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, 10);
  c.fill();
  c.restore();
  if (edge) {
    c.beginPath();
    c.roundRect(x, y, w, h, 10);
    c.strokeStyle = edge; c.lineWidth = 2; c.stroke();
  }
}
export function button(c, x, y, w, h, label, sub, fill, ink, action, key) {
  card(c, x, y, w, h, fill, 'rgba(13,43,51,0.35)');
  txt(c, label, x + 14, y + (sub ? 24 : h / 2 + 6), `17px ${SANS}`, ink, 'left', '700');
  if (sub) txt(c, sub, x + 14, y + 45, `15px ${SANS}`, ink, 'left');
  if (key) txt(c, key, x + w - 14, y + 24, `15px ${SANS}`, ink, 'right', '700');
  hot(x, y, w, h, action);
}

// --- header -----------------------------------------------------------------

const CHIP_DEFS = [
  ['O2', (S) => `${Math.round(S.o2)}%`, '#37b8c9'],
  ['PRESS', (S) => `${Math.round(currentDepth(S))} m`, '#c792ff'],
  ['HULL', (S) => `${Math.round(S.hull)}`, '#ff5a49'],
  ['CELLS', (S) => `${S.cells}`, '#ffb02e'],
  ['CREDITS', (S) => `${S.credits} cr`, '#ffd94d'],
  ['HOLD', (S) => `${holdCount(S)}/${S.holdCap}`, '#59d977'],
  ['BELLS', (S) => `${S.bells}/2`, '#ff6fb5'],
  ['SCORE', (S) => `${S.score}`, '#7fe7ff'],
];

export function currentDepth(S) {
  const here = SITES.find((s) => s.id === S.at);
  if (!S.course) return here.depth;
  const to = SITES.find((s) => s.id === S.course);
  return S.fromPos.depth + (to.depth - S.fromPos.depth) * S.travel;
}

export function drawHeader(c, S) {
  txt(c, 'NACRE DEEP', 16, 34, `30px ${SERIF}`, INK, 'left', '700');
  txt(c, 'A SURVEY OF THE PELLUCID DEEP · DSV NACRE', 16, 58, `15px ${SANS}`, INK_SOFT, 'left', '600');
  let x = 500;
  for (const [label, val, color] of CHIP_DEFS) {
    const w = label === 'CREDITS' || label === 'SCORE' ? 108 : 84;
    pill(c, x, 14, w, 44, '#ffffff');
    c.fillStyle = color; c.beginPath(); c.arc(x + 15, 36, 6, 0, 7); c.fill();
    txt(c, label, x + 26, 31, `12px ${SANS}`, INK_SOFT, 'left', '700');
    txt(c, val(S), x + 26, 51, `16px ${SANS}`, INK, 'left', '700');
    x += w + 6;
  }
}

// --- the section --------------------------------------------------------------

export function drawSection(c, S, t) {
  const { x, y, w, h } = SECTION;
  // depth bands
  let yPrev = y;
  for (const b of BANDS) {
    const yb = depthY(b.to);
    const g = c.createLinearGradient(0, yPrev, 0, yb);
    g.addColorStop(0, b.top); g.addColorStop(1, b.bot);
    c.fillStyle = g; c.fillRect(x, yPrev, w, yb - yPrev + 1);
    yPrev = yb;
  }
  // marine snow + thermocline shimmer (seeded, frozen per seed)
  const rng = mulberry32(421);
  c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 130; i++) {
    const sx = x + rng() * w, sy = y + rng() * h, r = rng() * 1.8 + 0.4;
    c.beginPath(); c.arc(sx, sy, r, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.20)'; c.lineWidth = 1.5;
  for (const d of [170, 410, 640]) {
    c.beginPath();
    for (let px = 0; px <= w; px += 16) c.lineTo(x + px, depthY(d) + Math.sin(px / 34 + d) * 3);
    c.stroke();
  }
  // the ice shelf
  c.fillStyle = '#eefcfd';
  c.beginPath();
  c.moveTo(x, y);
  const iceRng = mulberry32(77);
  for (let px = 0; px <= w; px += 32) c.lineTo(x + px, y + 12 + iceRng() * 14);
  c.lineTo(x + w, y); c.closePath(); c.fill();
  c.fillStyle = '#bfe9ec'; c.fillRect(x, y, w, 5);
  txt(c, 'THE ICE OF ONDRALIS', x + w / 2, y + 24, `15px ${SANS}`, INK_SOFT, 'center', '700');

  drawShear(c, S, t);
  drawRoute(c, S);
  // depth ruler
  txt(c, '0 m', x + 8, y + 44, `15px ${SANS}`, INK, 'left', '700');
  for (const d of [200, 400, 600, 800]) {
    txt(c, `${d}`, x + 8, depthY(d) + 5, `15px ${SANS}`, 'rgba(244,251,250,0.85)', 'left', '700');
    c.strokeStyle = 'rgba(244,251,250,0.25)';
    c.beginPath(); c.moveTo(x + 40, depthY(d)); c.lineTo(x + 52, depthY(d)); c.stroke();
  }
  // sites
  for (const site of SITES) drawSite(c, S, site, t);
  drawSub(c, S, t);
  drawSweep(c, S, t);
  drawGauges(c, S);
  // frame + chapter caption
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h);
  const cap = `CHAPTER IV — THE SHEAR CLOSES · DAY ${S.day} · ${S.chartedCount}/12 CHARTED`;
  pill(c, x + 12, y + h - 40, 430, 28, 'rgba(13,43,51,0.82)');
  txt(c, cap, x + 24, y + h - 21, `15px ${SANS}`, PAPER, 'left', '700');
  // the deep signal — the finale objective, stated on the chart itself
  pill(c, x + w - 330, y + h - 40, 318, 28, GOLD);
  txt(c, 'DEEP SIGNAL — BELFRY BELL · RING 2 BELLS', x + w - 171, y + h - 21,
    `14px ${SANS}`, INK, 'center', '700');
}

function drawShear(c, S, t) {
  if (S.shear <= 0) return;
  const { x, y, w, h } = SECTION;
  const frontAt = (shear, d) => x + (1.10 - shear * 0.085 - (d / 880) * 0.05) * w;
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  // the ground-away region, east of the front
  c.beginPath();
  c.moveTo(frontAt(S.shear, 0), y);
  for (let d = 0; d <= 880; d += 40) c.lineTo(frontAt(S.shear, d) + Math.sin(d / 47) * 5, depthY(d));
  c.lineTo(x + w, y + h); c.lineTo(x + w, y); c.closePath();
  c.fillStyle = 'rgba(255,90,73,0.20)'; c.fill();
  c.strokeStyle = 'rgba(255,90,73,0.5)'; c.lineWidth = 1;
  for (let i = -8; i < 26; i++) {
    c.beginPath(); c.moveTo(x + i * 34, y + h); c.lineTo(x + i * 34 + 130, y); c.stroke();
  }
  // the front edge itself
  c.strokeStyle = CORAL; c.lineWidth = 3.5;
  c.beginPath();
  for (let d = 0; d <= 880; d += 22) {
    const fx = frontAt(S.shear, d) + Math.sin(d / 47 + t * 0.4) * 3;
    if (d === 0) c.moveTo(fx, depthY(d)); else c.lineTo(fx, depthY(d));
  }
  c.stroke();
  // tomorrow's line, dashed
  c.strokeStyle = 'rgba(255,90,73,0.75)'; c.lineWidth = 2; c.setLineDash([7, 6]);
  c.beginPath();
  for (let d = 0; d <= 880; d += 44) {
    const fx = frontAt(S.shear + 1, d);
    if (d === 0) c.moveTo(fx, depthY(d)); else c.lineTo(fx, depthY(d));
  }
  c.stroke(); c.setLineDash([]);
  const lx = frontAt(S.shear, 60) - 172;
  pill(c, lx, y + 34, 158, 26, CORAL);
  txt(c, 'SHEAR TOMORROW →', lx + 10, y + 52, `14px ${SANS}`, '#ffffff', 'left', '700');
  c.restore();
}

function drawRoute(c, S) {
  // The plotted course: dock -> current -> selected, with fuel pills.
  const pts = [];
  const lumen = SITES.find((s) => s.id === 'lumen');
  const here = SITES.find((s) => s.id === S.at);
  const sel = SITES.find((s) => s.id === S.selected);
  pts.push(lumen, here);
  if (sel && sel.id !== here.id) pts.push(sel);
  c.strokeStyle = AMBER; c.lineWidth = 3;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    c.setLineDash(i === pts.length - 2 && sel && sel.id !== here.id ? [8, 6] : []);
    c.beginPath(); c.moveTo(siteX(a.x), depthY(a.depth)); c.lineTo(siteX(b.x), depthY(b.depth)); c.stroke();
    const frac = i === pts.length - 2 && sel && sel.id !== here.id ? 0.65 : 0.5;
    const mx = siteX(a.x) + (siteX(b.x) - siteX(a.x)) * frac;
    const my = depthY(a.depth) + (depthY(b.depth) - depthY(a.depth)) * frac;
    const fake = { ...S, at: a.id, fromPos: { x: a.x, depth: a.depth } };
    const cost = courseCost(fake, b);
    pill(c, mx - 26, my - 12, 52, 24, INK);
    txt(c, `${cost} ⬢`, mx, my + 5, `15px ${SANS}`, GOLD, 'center', '700');
  }
  c.setLineDash([]);
}

function drawSite(c, S, site, t) {
  const px = siteX(site.x), py = depthY(site.depth);
  const st = S.sites[site.id];
  const cls = CLASSES[site.cls];
  const inShear = siteInShear(S, site);
  const isHere = S.at === site.id && !S.course;
  const isSel = S.selected === site.id;
  c.save();
  if (inShear) c.globalAlpha = 0.45;
  // sonar ring
  const pulse = st.pinged ? (1 + 0.12 * Math.sin(t * 2.4 + site.depth)) : 1;
  c.strokeStyle = cls.color; c.lineWidth = isSel ? 3.5 : 2.5;
  c.beginPath(); c.arc(px, py, (isHere ? 17 : 13) * pulse, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(244,251,250,0.55)'; c.lineWidth = 1.5;
  c.beginPath(); c.arc(px, py, (isHere ? 23 : 19) * pulse, 0, 7); c.stroke();
  drawGlyph(c, site.cls, px, py, cls.color);
  if (st.charted) {
    c.fillStyle = GOLD;
    c.beginPath(); c.arc(px + 13, py - 13, 5, 0, 7); c.fill();
  }
  // label: two tiers, haloed; side chosen per site to keep the chart clean
  const dark = site.depth < 300;
  const ink = dark ? INK : PAPER;
  const side = LABEL_SIDE[site.id] ?? 'a';
  let lx = px, ly = py - 26, align = 'center';
  if (side === 'l') { lx = px - 22; align = 'right'; ly = py + 5; }
  if (side === 'r') { lx = px + 22; align = 'left'; ly = py + 5; }
  if (side === 'b') { ly = py + 34; }
  c.shadowColor = dark ? 'rgba(244,251,250,0.9)' : 'rgba(13,43,51,0.85)';
  c.shadowBlur = 7;
  txt(c, site.name, lx, ly, `${isSel || isHere ? 17 : 16}px ${SANS}`, ink, align, '700');
  // the class/depth tier shows only once a place is charted (or chosen):
  // one-line labels for raw contacts keep the chart breathable.
  if (st.charted || isSel || isHere) {
    txt(c, `${cls.label} · ${site.depth} M`, lx, ly + 18, `15px ${SANS}`, ink, align, '600');
  }
  c.shadowBlur = 0;
  c.restore();
  hot(px - 24, py - 24, 48, 48, `course:${site.id}`);
}

// Hand-tuned label sides so neighbours never graze.
const LABEL_SIDE = {
  lumen: 'r', anselm: 'l', ghost: 'a', pearlfall: 'a', first: 'a',
  slowice: 'a', glassg: 'b', marigold: 'a', choirf: 'a', sister: 'r',
  needles: 'a', tern: 'l', oyster: 'a', listen: 'a', halfchoir: 'b',
  smoker: 'a', crack: 'a', widow: 'l', drop: 'a', belfry: 'l', keel: 'a',
};

function drawGlyph(c, cls, px, py, color) {
  c.fillStyle = color; c.strokeStyle = color; c.lineWidth = 2.5;
  c.beginPath();
  switch (cls) {
    case 'dock':
      c.arc(px, py + 2, 8, Math.PI, 0); c.fill();
      c.fillRect(px - 1.5, py - 14, 3, 12); break;
    case 'vent':
      c.moveTo(px - 7, py + 8); c.lineTo(px - 3, py - 7); c.lineTo(px + 3, py - 7); c.lineTo(px + 7, py + 8); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,176,46,0.9)';
      c.beginPath(); c.arc(px, py - 11, 3, 0, 7); c.fill(); break;
    case 'reef': case 'garden':
      for (const dx of [-6, 0, 6]) { c.moveTo(px + dx, py + 8); c.quadraticCurveTo(px + dx * 1.7, py - 2, px + dx, py - 9); c.stroke(); }
      break;
    case 'wreck':
      c.moveTo(px - 10, py + 4); c.lineTo(px + 10, py + 4); c.lineTo(px + 6, py + 9); c.lineTo(px - 6, py + 9); c.closePath(); c.fill();
      c.fillRect(px - 1, py - 8, 2.5, 12); break;
    case 'vault':
      c.arc(px, py + 7, 9, Math.PI, 0); c.stroke();
      c.beginPath(); c.arc(px, py + 7, 4.5, Math.PI, 0); c.stroke(); break;
    case 'spire':
      c.moveTo(px, py - 12); c.lineTo(px + 5, py + 9); c.lineTo(px - 5, py + 9); c.closePath(); c.fill(); break;
    case 'anomaly':
      c.arc(px, py, 4, 0, 7); c.fill();
      c.beginPath(); c.arc(px, py, 8.5, 0, 7); c.stroke(); break;
    case 'trench':
      c.moveTo(px - 9, py - 6); c.lineTo(px - 2, py + 2); c.lineTo(px + 2, py - 4); c.lineTo(px + 9, py + 7); c.stroke(); break;
  }
}

export function subPos(S) {
  const here = SITES.find((s) => s.id === S.at);
  if (!S.course) return { x: siteX(here.x), y: depthY(here.depth) };
  const to = SITES.find((s) => s.id === S.course);
  const fx = siteX(S.fromPos.x ?? here.x), fy = depthY(S.fromPos.depth);
  return { x: fx + (siteX(to.x) - fx) * S.travel, y: fy + (depthY(to.depth) - fy) * S.travel };
}

function drawSub(c, S, t) {
  const { x, y } = subPos(S);
  c.save();
  c.translate(x, y - 34);
  // lamp cone
  const g = c.createLinearGradient(0, 0, 90, 26);
  g.addColorStop(0, 'rgba(255,238,170,0.5)'); g.addColorStop(1, 'rgba(255,238,170,0)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(16, 2); c.lineTo(96, 20); c.lineTo(96, -14); c.closePath(); c.fill();
  // hull
  c.fillStyle = '#fdfdf8';
  c.beginPath(); c.ellipse(0, 0, 21, 9.5, 0, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ffb02e'; c.fillRect(-4, -15, 9, 7);
  c.fillStyle = '#ff5a49';
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-27, -7); c.lineTo(-27, 7); c.closePath(); c.fill();
  c.fillStyle = '#37b8c9';
  for (const dx of [-9, 0, 9]) { c.beginPath(); c.arc(dx, -1, 3.1, 0, 7); c.fill(); }
  // bubbles
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) {
    const bx = -14 + i * 7, by = -16 - ((t * 14 + i * 9) % 18);
    c.beginPath(); c.arc(bx, by, 1.8, 0, 7); c.fill();
  }
  c.restore();
  txt(c, 'DSV NACRE', x - 30, y - 42, `15px ${SANS}`, PAPER, 'right', '700');
}

function drawSweep(c, S, t) {
  if (S.pingAge > 2.5) return;
  const { x, y } = subPos(S);
  const r = 40 + S.pingAge * 130;
  c.strokeStyle = `rgba(127,231,255,${0.75 - S.pingAge * 0.28})`;
  c.lineWidth = 3;
  c.beginPath(); c.arc(x, y - 30, r, 0, 7); c.stroke();
}

function drawGauges(c, S) {
  const gx = SECTION.x + SECTION.w - 56;
  const gy = SECTION.y + 58, gh = 300;
  // pressure (depth against the hull's rated 900 m) and oxygen, twin bars
  const press = Math.min(1, currentDepth(S) / 900);
  gauge(c, gx, gy, gh, press, '#c792ff', 'PRESS');
  gauge(c, gx + 26, gy, gh, S.o2 / 100, '#37b8c9', 'O2');
}
function gauge(c, x, y, h, frac, color, label) {
  c.fillStyle = 'rgba(13,43,51,0.55)'; c.fillRect(x, y, 18, h);
  c.fillStyle = color; c.fillRect(x, y + h * (1 - frac), 18, h * frac);
  txt(c, label, x + 9, y - 8, `13px ${SANS}`, PAPER, 'center', '700');
}

// Bottom strip: band names over their own gradient + the course total.
export function drawBandStrip(c, S) {
  const x = SECTION.x, y = SECTION.y + SECTION.h + 14, w = SECTION.w;
  let xp = x;
  const total = SECTION.w;
  const spans = [[0, 110], [110, 300], [300, 520], [520, 720], [720, 880]];
  BANDS.forEach((b, i) => {
    const bw = ((spans[i][1] - spans[i][0]) / 880) * total;
    const g = c.createLinearGradient(xp, 0, xp + bw, 0);
    g.addColorStop(0, b.top); g.addColorStop(1, b.bot);
    c.fillStyle = g; c.fillRect(xp, y, bw, 30);
    txt(c, b.name, xp + bw / 2, y + 20, `14px ${SANS}`, i < 2 ? INK : PAPER, 'center', '700');
    xp += bw;
  });
  c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(x, y, w, 30);
  txt(c, 'PLOTTED COURSE — 14 CELLS THE WHOLE WAY · THE SHEAR CLOSES A LANE EVERY TWO DIVES',
    x, y + 56, `15px ${SANS}`, INK_SOFT, 'left', '600');
}
