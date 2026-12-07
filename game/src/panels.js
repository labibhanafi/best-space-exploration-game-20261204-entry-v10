// NACRE DEEP — the right rail (decision card, contracts, hold, log, saves)
// and the full-frame scenes: site close-up, the Cape Lumen dock register,
// title and ending overlays.

import { W, H, SECTION, INK, INK_SOFT, PAPER, CORAL, AMBER, GOLD, SERIF, SANS, depthY } from './config.js';
import { CLASSES, CONTRACTS, EVENTS, GOODS, SITES, UPGRADES } from './world.js';
import { holdCount, siteById, siteInShear } from './state.js';
import { sellAll } from './actions.js';
import { card, pill, txt, button, hot } from './render.js';
import { mulberry32 } from './random.js';

const RX = 808, RW = 456;

// --- right rail ---------------------------------------------------------------

export function drawRail(c, S) {
  let y = SECTION.y;
  y = drawFocalCard(c, S, RX, y, RW);
  y = drawContracts(c, S, RX, y + 10, RW);
  y = drawHold(c, S, RX, y + 10, RW);
  y = drawLog(c, S, RX, y + 10, RW);
  drawSaves(c, S, RX, 700, RW);
  txt(c, 'CLICK a contact to dive · E ping · J survey · K work her · F dock · 1-3 choose',
    RX, 782, `15px ${SANS}`, INK_SOFT, 'left', '600');
}

function drawFocalCard(c, S, x, y, w) {
  if (S.event) return drawDecision(c, S, x, y, w);
  const site = siteById(S.at === 'lumen' && S.phase === 'dock' ? S.selected : S.at);
  const shown = S.phase === 'chart' || S.phase === 'site' ? siteById(S.selected) : site;
  const st = S.sites[shown.id];
  const cls = CLASSES[shown.cls];
  const h = 246;
  card(c, x, y, w, h, '#ffffff', INK);
  pill(c, x, y, w, 40, cls.color);
  txt(c, `${shown.name.toUpperCase()}`, x + 16, y + 27, `19px ${SERIF}`, INK, 'left', '700');
  txt(c, `${cls.label} · ${shown.depth} M`, x + w - 16, y + 27, `16px ${SANS}`, INK, 'right', '700');
  const status = siteInShear(S, shown) ? 'INSIDE THE SHEAR — CLOSED'
    : st.charted ? 'CHARTED ✓' : st.pinged ? 'PINGED — UNCHARTED' : 'UNPINGED CONTACT';
  txt(c, status, x + 16, y + 66, `16px ${SANS}`, INK_SOFT, 'left', '700');
  const finds = shown.finds.length
    ? shown.finds.map((g) => GOODS[g].label).join(' · ')
    : 'air, light, posted prices';
  txt(c, `HOLDS: ${S.upgrades.lamp || st.pinged ? finds : 'ping her to listen'}`, x + 16, y + 90, `15px ${SANS}`, INK, 'left');
  // verb row
  const bw = (w - 48) / 3;
  button(c, x + 16, y + 106, bw, 52, 'PING', 'hear her class', '#dff7ff', INK, 'ping', 'E');
  button(c, x + 24 + bw, y + 106, bw, 52, 'SURVEY', 'chart this place', '#dff7ff', INK, 'survey', 'J');
  button(c, x + 32 + 2 * bw, y + 106, bw, 52, cls.verb, 'work the site', '#ffe9c9', INK, 'verb', cls.verbKey);
  // second row: view + dock
  button(c, x + 16, y + 170, (w - 40) / 2, 52, S.phase === 'site' ? 'BACK TO CHART' : 'CLOSE-UP', 'see her up close', '#e8f6ee', INK, 'view', 'V');
  button(c, x + 24 + (w - 40) / 2, y + 170, (w - 40) / 2, 52, 'DIVE / DOCK', 'F — travel & trade', '#e8f6ee', INK, 'dockkey', 'F');
  return y + h;
}

function drawDecision(c, S, x, y, w) {
  const ev = EVENTS[S.event];
  const h = 246;
  card(c, x, y, w, h, '#fff7f2', CORAL);
  pill(c, x, y, w, 40, ev.band);
  txt(c, ev.title, x + 16, y + 27, `19px ${SERIF}`, '#ffffff', 'left', '700');
  txt(c, 'CHOOSE', x + w - 16, y + 27, `15px ${SANS}`, '#ffffff', 'right', '700');
  wrapText(c, ev.beat, x + 16, y + 62, w - 32, 19, `15.5px ${SERIF}`, INK);
  ev.choices.forEach((ch, i) => {
    const by = y + 114 + i * 42;
    button(c, x + 16, by, w - 32, 36, `${i + 1} · ${ch.label}`, null, i === 0 ? '#ffe1dc' : '#ffffff', INK, `choice:${i}`, '');
    txt(c, ch.price, x + w - 30, by + 23, `15px ${SANS}`, '#b3402f', 'right', '700');
  });
  return y + h;
}

function drawContracts(c, S, x, y, w) {
  const h = 104;
  card(c, x, y, w, h, '#ffffff', INK);
  txt(c, 'CONTRACTS — CAPE LUMEN BOARD', x + 16, y + 24, `16px ${SANS}`, INK, 'left', '700');
  CONTRACTS.forEach((ct, i) => {
    const done = S.contractsDone[ct.id];
    txt(c, done ? `✓ ${ct.text}` : `• ${ct.text}`, x + 16, y + 50 + i * 24, `15.5px ${SANS}`, done ? '#7a9a7a' : INK, 'left');
    txt(c, `${ct.reward} cr`, x + w - 16, y + 50 + i * 24, `15.5px ${SANS}`, '#b8860b', 'right', '700');
  });
  return y + h;
}

function drawHold(c, S, x, y, w) {
  const h = 96;
  card(c, x, y, w, h, '#ffffff', INK);
  txt(c, `THE HOLD — ${holdCount(S)}/${S.holdCap} ABOARD`, x + 16, y + 24, `16px ${SANS}`, INK, 'left', '700');
  const entries = Object.entries(S.hold).filter(([, n]) => n > 0);
  if (!entries.length) txt(c, 'empty — work a site with K', x + 16, y + 52, `15.5px ${SANS}`, INK_SOFT, 'left');
  entries.forEach(([g, n], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = x + 16 + col * ((w - 32) / 2), ly = y + 52 + row * 24;
    const price = GOODS[g].price ? `${GOODS[g].price} cr` : 'RELIC';
    txt(c, `${GOODS[g].label} ×${n} — ${price}`, lx, ly, `15.5px ${SANS}`, g === 'bell' ? '#c2187a' : INK, 'left', g === 'bell' ? '700' : '400');
  });
  return y + h;
}

function drawLog(c, S, x, y, w) {
  const h = 112;
  card(c, x, y, w, h, INK, null);
  txt(c, 'DISCOVERY LOG', x + 16, y + 24, `16px ${SANS}`, GOLD, 'left', '700');
  S.log.slice(0, 4).forEach((e, i) => {
    txt(c, `${e.tag} — ${e.text}`, x + 16, y + 50 + i * 20, `15px ${SANS}`, PAPER, 'left');
  });
  return y + h;
}

function drawSaves(c, S, x, y, w) {
  txt(c, "CAPTAIN'S SAVES — click to load, S+slot to keep", x, y - 6, `15px ${SANS}`, INK_SOFT, 'left', '700');
  const bw = (w - 16) / 3;
  S.saves.forEach((sv, i) => {
    const label = sv ? sv.label : 'EMPTY SLOT';
    card(c, x + i * (bw + 8), y + 6, bw, 40, sv ? '#dff7ff' : '#eef4f4', INK);
    txt(c, `${i + 1} · ${label}`, x + i * (bw + 8) + 10, y + 31, `13.5px ${SANS}`, INK, 'left', '600');
    if (sv) hot(x + i * (bw + 8), y + 6, bw, 40, `load:${i}`);
  });
}

export function wrapText(c, s, x, y, maxW, lh, font, color) {
  c.font = font; c.fillStyle = color; c.textAlign = 'left';
  const words = s.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (c.measureText(test).width > maxW && line) { c.fillText(line, x, yy); line = word; yy += lh; }
    else line = test;
  }
  if (line) c.fillText(line, x, yy);
  return yy;
}

// --- site close-up --------------------------------------------------------------

export function drawSiteView(c, S, t) {
  const site = siteById(S.at);
  const { x, y, w, h } = SECTION;
  const d = site.depth;
  const top = d < 200 ? '#8fe3dd' : d < 450 ? '#37b8c9' : d < 650 ? '#3a6fd8' : '#5b34a0';
  const bot = d < 200 ? '#37b8c9' : d < 450 ? '#3a6fd8' : d < 650 ? '#6a3fb5' : '#43235e';
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  c.fillStyle = g; c.fillRect(x, y, w, h);
  // seabed
  c.fillStyle = 'rgba(13,43,51,0.35)';
  c.beginPath(); c.moveTo(x, y + h - 70);
  const rng = mulberry32(site.depth * 3 + 5);
  for (let px = 0; px <= w; px += 38) c.lineTo(x + px, y + h - 70 + rng() * 22);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  drawSiteFeature(c, site, x, y, w, h, t);
  // the sub, large, at left
  c.save();
  c.translate(x + 190, y + h - 190 + Math.sin(t * 1.3) * 5);
  c.scale(2.6, 2.6);
  const lg = c.createLinearGradient(0, 0, 90, 26);
  lg.addColorStop(0, 'rgba(255,238,170,0.55)'); lg.addColorStop(1, 'rgba(255,238,170,0)');
  c.fillStyle = lg;
  c.beginPath(); c.moveTo(16, 2); c.lineTo(110, 24); c.lineTo(110, -18); c.closePath(); c.fill();
  c.fillStyle = '#fdfdf8';
  c.beginPath(); c.ellipse(0, 0, 21, 9.5, 0, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
  c.fillStyle = '#ffb02e'; c.fillRect(-4, -15, 9, 7);
  c.fillStyle = '#ff5a49';
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-27, -7); c.lineTo(-27, 7); c.closePath(); c.fill();
  c.fillStyle = '#37b8c9';
  for (const dx of [-9, 0, 9]) { c.beginPath(); c.arc(dx, -1, 3.1, 0, 7); c.fill(); }
  c.restore();
  // caption + channel bars
  pill(c, x + 14, y + 14, 470, 32, 'rgba(13,43,51,0.85)');
  txt(c, `${site.name.toUpperCase()} — ${CLASSES[site.cls].label} · ${site.depth} M`, x + 26, y + 35, `16px ${SANS}`, PAPER, 'left', '700');
  if (S.surveyT > 0) channelBar(c, x + 14, y + 56, 'SURVEYING', 1 - S.surveyT / 1.4, '#7fe7ff');
  if (S.verbT > 0) channelBar(c, x + 14, y + 56, 'WORKING', 1 - S.verbT / 2.0, AMBER);
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h);
}

function channelBar(c, x, y, label, frac, color) {
  pill(c, x, y, 240, 24, 'rgba(13,43,51,0.85)');
  c.fillStyle = color; c.fillRect(x + 4, y + 4, 232 * Math.max(0, Math.min(1, frac)), 16);
  txt(c, label, x + 248, y + 17, `15px ${SANS}`, PAPER, 'left', '700');
}

function drawSiteFeature(c, site, x, y, w, h, t) {
  const fx = x + w * 0.62, fy = y + h - 92;
  const col = CLASSES[site.cls].color;
  const rng = mulberry32(site.depth * 7 + 11);
  c.fillStyle = col; c.strokeStyle = col;
  switch (site.cls) {
    case 'vent': {
      for (const [dx, hh] of [[-70, 120], [0, 170], [70, 95]]) {
        c.beginPath();
        c.moveTo(fx + dx - 22, fy); c.lineTo(fx + dx - 8, fy - hh); c.lineTo(fx + dx + 8, fy - hh); c.lineTo(fx + dx + 22, fy);
        c.closePath(); c.fillStyle = '#3a4a52'; c.fill();
        for (let i = 0; i < 7; i++) {
          const px = fx + dx + Math.sin(t * 1.7 + i * 1.9 + dx) * (6 + i * 3);
          const py = fy - hh - ((t * 26 + i * 23) % 90);
          c.fillStyle = `rgba(255,176,46,${0.75 - (py - (fy - hh)) / -160})`;
          c.beginPath(); c.arc(px, py, 4.5 - i * 0.3, 0, 7); c.fill();
        }
      }
      break;
    }
    case 'reef': case 'garden': {
      for (let i = 0; i < 9; i++) {
        const bx = fx - 130 + i * 32, sway = Math.sin(t * 1.2 + i) * 6;
        c.lineWidth = 6; c.beginPath();
        c.moveTo(bx, fy); c.quadraticCurveTo(bx + sway, fy - 50, bx + sway * 1.6, fy - 88 - rng() * 30); c.stroke();
        c.beginPath(); c.arc(bx + sway * 1.6, fy - 92 - rng() * 26, 7, 0, 7); c.fill();
      }
      break;
    }
    case 'wreck': {
      c.save(); c.translate(fx, fy - 26); c.rotate(-0.1);
      c.fillRect(-130, -16, 260, 34);
      c.fillRect(-40, -52, 90, 38);
      c.fillRect(58, -34, 10, 20);
      c.fillStyle = 'rgba(13,43,51,0.5)';
      for (let i = 0; i < 6; i++) c.fillRect(-110 + i * 38, -8, 16, 16);
      c.restore();
      break;
    }
    case 'vault': {
      c.lineWidth = 16; c.beginPath(); c.arc(fx, fy, 120, Math.PI, 0); c.stroke();
      c.lineWidth = 9; c.beginPath(); c.arc(fx, fy, 76, Math.PI, 0); c.stroke();
      break;
    }
    case 'spire': {
      for (const [dx, hh] of [[-90, 130], [-30, 190], [40, 150], [100, 105]]) {
        c.beginPath(); c.moveTo(fx + dx, fy - hh); c.lineTo(fx + dx + 17, fy); c.lineTo(fx + dx - 17, fy); c.closePath(); c.fill();
      }
      break;
    }
    case 'anomaly': {
      for (let i = 0; i < 4; i++) {
        c.lineWidth = 3; c.globalAlpha = 0.8 - i * 0.17;
        c.beginPath(); c.arc(fx, fy - 90, 26 + i * 26 + Math.sin(t * 1.5 + i) * 4, 0, 7); c.stroke();
      }
      c.globalAlpha = 1;
      // the bell
      c.fillStyle = GOLD;
      c.beginPath(); c.moveTo(fx - 16, fy - 62); c.quadraticCurveTo(fx, fy - 96, fx + 16, fy - 62);
      c.lineTo(fx + 20, fy - 48); c.lineTo(fx - 20, fy - 48); c.closePath(); c.fill();
      break;
    }
    case 'trench': {
      c.fillStyle = 'rgba(13,20,40,0.85)';
      c.beginPath(); c.moveTo(fx - 130, fy + 4); c.lineTo(fx - 26, fy + 4); c.lineTo(fx + 8, fy - 58); c.lineTo(fx + 40, fy + 4); c.lineTo(fx + 130, fy + 4);
      c.lineTo(fx + 130, fy + 26); c.lineTo(fx - 130, fy + 26); c.closePath(); c.fill();
      c.strokeStyle = CORAL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(fx - 26, fy + 2); c.lineTo(fx + 8, fy - 56); c.lineTo(fx + 40, fy + 2); c.stroke();
      break;
    }
    default: {
      c.beginPath(); c.arc(fx, fy - 40, 44, Math.PI, 0); c.fill();
    }
  }
}

// --- dock register ---------------------------------------------------------------

export function drawDock(c, S) {
  const { x, y, w, h } = SECTION;
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#fdf6d8'); g.addColorStop(1, '#ffe9a8');
  c.fillStyle = g; c.fillRect(x, y, w, h);
  txt(c, 'CAPE LUMEN — THE REGISTER', x + 20, y + 40, `24px ${SERIF}`, INK, 'left', '700');
  txt(c, 'Air, light, and posted prices. The Shear cannot reach the Dock.', x + 20, y + 64, `16px ${SANS}`, INK_SOFT, 'left');
  const total = Object.entries(S.hold).reduce((a, [gg, n]) => a + (GOODS[gg]?.price ?? 0) * n, 0);
  let ry = y + 88;
  const row = (label, sub, action, key) => {
    button(c, x + 20, ry, w - 40, 46, label, null, '#ffffff', INK, action, key);
    if (sub) txt(c, sub, x + w - 82, ry + 29, `16px ${SANS}`, '#b8860b', 'right', '700');
    ry += 56;
  };
  row('SELL EVERYTHING ABOARD', total ? `+${total} cr` : 'hold empty', 'sell', 'S');
  row('BUY 10 CELLS', '10 cr', 'cells', 'B');
  row('PATCH THE HULL', '2 cr a point', 'repair', 'R');
  UPGRADES.forEach((u, i) => {
    row(`FIT: ${u.name.toUpperCase()}`, S.upgrades[u.id] ? 'FITTED ✓' : `${u.price} cr · ${u.note}`, `upgrade:${u.id}`, `${i + 1}`);
  });
  row('DEPART — BACK TO THE CHART', '', 'depart', 'F');
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, y, w, h);
}

// --- title & endings ---------------------------------------------------------------

export function drawTitle(c, S, t) {
  c.fillStyle = 'rgba(244,251,250,0.88)'; c.fillRect(0, 0, W, H);
  card(c, 240, 210, 800, 330, '#ffffff', INK);
  txt(c, 'NACRE DEEP', 640, 300, `54px ${SERIF}`, INK, 'center', '700');
  txt(c, 'A SURVEY OF THE PELLUCID DEEP', 640, 336, `19px ${SANS}`, INK_SOFT, 'center', '600');
  wrapText(c, 'Under the ice of Ondralis lies an ocean no sun has seen. Captain Sanna Reyes takes the DSV Nacre down its sonar chart: chart twelve places, raise two Belfry Bells, and ring them at the Drowned Belfry — before the Crush Shear grinds the deep lanes shut.',
    300, 380, 680, 24, `17px ${SERIF}`, INK);
  button(c, 490, 452, 300, 52, 'BEGIN THE SURVEY', null, GOLD, INK, 'start', '⏎');
  txt(c, 'the survey runs itself until you touch a key', 640, 580, `15px ${SANS}`, INK_SOFT, 'center');
}

export function drawEnd(c, S) {
  card(c, 240, 220, 800, 300, S.phase === 'won' ? '#ffffff' : '#2b1530', INK);
  const ink = S.phase === 'won' ? INK : PAPER;
  if (S.phase === 'won') {
    txt(c, S.ending === 'true' ? 'THE BELLS RING TRUE' : 'BRONZE AND HOME', 640, 290, `36px ${SERIF}`, INK, 'center', '700');
    wrapText(c, S.ending === 'true'
      ? 'Hung in their ropes, the two bells answer the tolling with a chord the whole Deep can hear. The count is kept. The Shear may have the lanes — it will not have the names.'
      : 'The tower bronze buys a warm winter at Cape Lumen. Some nights, under the ice, something still tolls — and nobody answers.',
      300, 336, 680, 24, `17px ${SERIF}`, INK);
  } else {
    txt(c, 'THE DEEP KEEPS HER', 640, 290, `36px ${SERIF}`, PAPER, 'center', '700');
    wrapText(c, S.lostReason + ' The chart, at least, is truer than it was.', 300, 336, 680, 24, `17px ${SERIF}`, PAPER);
  }
  txt(c, `SCORE ${S.score} · ${S.chartedCount} CHARTED · DAY ${S.day}`, 640, 440, `18px ${SANS}`, ink, 'center', '700');
  button(c, 490, 462, 300, 48, 'SURVEY AGAIN', null, GOLD, INK, 'restart', 'R');
}
