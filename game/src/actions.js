// NACRE DEEP — every verb the captain can order, and the world ticking.

import { CLASSES, CONTRACTS, EVENTS, GOODS, UPGRADES } from './world.js';
import { addLog, holdCount, siteById, siteInShear } from './state.js';
import { mulberry32 } from './random.js';

// --- travel ---------------------------------------------------------------

export function courseCost(S, site) {
  const from = S.fromPos ?? siteById(S.at);
  const dx = Math.abs(site.x - from.x) * 46;
  const dd = Math.abs(site.depth - from.depth) / 55;
  return Math.max(1, Math.ceil(dx + dd));
}

export function setCourse(S, id) {
  if (S.event || S.course || S.phase === 'won' || S.phase === 'lost') return false;
  const site = siteById(id);
  if (!site || id === S.at) return false;
  if (siteInShear(S, site)) { addLog(S, 'SHEAR', `${site.name} is inside the Shear.`); return false; }
  const cost = courseCost(S, site);
  if (S.cells < cost) { addLog(S, 'CELLS', `Not enough cells — the run wants ${cost}.`); return false; }
  S.cells -= cost;
  S.phase = 'chart';
  S.fromPos = { x: siteById(S.at).x, depth: siteById(S.at).depth };
  S.course = id;
  S.travel = 0;
  S.travelDur = 1.1 + cost * 0.35;
  // Crossing the Shear's teeth on the way costs hull.
  const front = 1.10 - S.shear * 0.085;
  if ((S.fromPos.x - front) * (site.x - front) < 0) {
    S.hull -= 8;
    addLog(S, 'SHEAR', 'You cross the grinding front — hull -8.');
  }
  return true;
}

// --- ping / survey / the class verb ---------------------------------------

export function doPing(S) {
  const st = S.sites[S.at];
  if (S.course || S.event) return;
  S.pingAge = 0;
  if (!st.pinged) {
    st.pinged = true;
    S.score += 5;
    const site = siteById(S.at);
    addLog(S, 'PING', `${site.name}: ${CLASSES[site.cls].label} contact, ${site.depth} m.`);
  }
}

export function startSurvey(S) {
  const st = S.sites[S.at];
  if (S.course || S.event || st.charted || S.surveyT > 0) return;
  if (!st.pinged) doPing(S);
  S.surveyT = 1.4;
}

export function startVerb(S) {
  const site = siteById(S.at);
  const st = S.sites[S.at];
  if (S.course || S.event || S.verbT > 0) return;
  if (site.cls === 'dock') return;
  if (!st.charted) { addLog(S, 'SURVEY', 'Chart her first (J).'); return; }
  // At the Belfry, working her IS the ringing — but only once both bells
  // are raised; before that she is worked like any other place (her own
  // bell among her finds), or the second bell could never be raised.
  if (site.id === 'belfry' && S.bells >= 2) { openFinale(S); return; }
  S.verbT = 2.0;
}

function finishVerb(S) {
  const site = siteById(S.at);
  const st = S.sites[S.at];
  const rng = mulberry32(S.seed * 977 + S.at.length * 131 + st.worked * 17);
  st.worked++;
  if (S.drillFree) { S.drillFree = false; addLog(S, 'DRILL', 'The bloom-heat drives the drill for free.'); }
  if (site.cls === 'anomaly') {
    for (const c of CONTRACTS) if (c.kind === 'sound' && c.site === site.id && !S.contractsDone[c.id]) {
      S.contractsDone[c.id] = true; S.credits += c.reward;
      addLog(S, 'CONTRACT', `${c.text} — paid ${c.reward} cr.`);
    }
  }
  if (!site.finds.length) { addLog(S, CLASSES[site.cls].verb, `${site.name} gives up nothing more.`); return; }
  const good = site.finds[Math.floor(rng() * site.finds.length)];
  if (good === 'bell') {
    S.bells++; S.hold.bell = (S.hold.bell ?? 0) + 1;
    S.score += 150;
    addLog(S, 'BELL', `A Belfry Bell comes up out of ${site.name}. (${S.bells}/2)`);
    return;
  }
  if (holdCount(S) >= S.holdCap) { addLog(S, 'HOLD', 'The hold is full — sell at Cape Lumen.'); return; }
  S.hold[good] = (S.hold[good] ?? 0) + 1;
  S.score += 25;
  addLog(S, CLASSES[site.cls].verb, `${GOODS[good].label} +1 from ${site.name}.`);
}

// --- events -----------------------------------------------------------------

export function maybeEvent(S) {
  const id = S.at;
  if (id === 'sister' && !S.eventsSeen?.bloom) return 'bloom';
  if (id === 'marigold' && !S.eventsSeen?.hull) return 'hull';
  return null;
}

export function openFinale(S) {
  if (S.bells >= 2) { S.event = 'finale'; return; }
  addLog(S, 'BELL', `The Belfry tolls for ${2 - S.bells} more bell(s).`);
}

export function applyChoice(S, idx) {
  const ev = EVENTS[S.event];
  if (!ev) return;
  const ch = ev.choices[idx];
  if (!ch) return;
  if (S.event === 'finale' && idx === 0 && S.bells < 2) return;
  S.eventsSeen = S.eventsSeen ?? {};
  S.eventsSeen[S.event] = true;
  const fx = ch.fx ?? {};
  if (fx.cells) S.cells = Math.max(0, S.cells + fx.cells);
  if (fx.o2) S.o2 = Math.max(1, S.o2 + fx.o2);
  if (fx.hull) S.hull = Math.max(1, S.hull + fx.hull);
  if (fx.score) S.score += fx.score;
  if (fx.drillFree) S.drillFree = true;
  if (fx.goods) for (const [g, n] of Object.entries(fx.goods)) {
    if (g === 'bell') { S.bells += n; S.hold.bell = (S.hold.bell ?? 0) + n; }
    else S.hold[g] = (S.hold[g] ?? 0) + n;
  }
  if (ch.out) addLog(S, 'CHOICE', ch.out);
  const wasFinale = S.event === 'finale';
  S.event = null;
  if (wasFinale && fx.ending) {
    S.phase = 'won';
    S.ending = fx.ending;
    if (fx.ending === 'true') S.score += 500 + S.day * 10;
    else { S.score += 120; S.credits += 3 * GOODS.bronze.price; }
  }
}

// --- the dock ---------------------------------------------------------------

export function sellAll(S) {
  let total = 0;
  for (const [g, n] of Object.entries(S.hold)) {
    if (g === 'bell') continue;
    total += (GOODS[g]?.price ?? 0) * n;
    noteDelivered(S, g, n);
    delete S.hold[g];
  }
  if (total > 0) { S.credits += total; S.score += Math.floor(total / 4); addLog(S, 'SELL', `Hold sold at Cape Lumen: +${total} cr.`); }
  for (const c of CONTRACTS) {
    if (c.kind === 'goods' && !S.contractsDone[c.id]) {
      // goods contracts are checked against lifetime deliveries
      if ((S.delivered?.[c.good] ?? 0) >= c.n) {
        S.contractsDone[c.id] = true; S.credits += c.reward;
        addLog(S, 'CONTRACT', `${c.text} — paid ${c.reward} cr.`);
      }
    }
  }
  return total;
}

export function buyCells(S) {
  if (S.credits >= 10) { S.credits -= 10; S.cells += 10; addLog(S, 'DOCK', '+10 cells (10 cr).'); }
}
export function repair(S) {
  const missing = S.hullMax - S.hull;
  const afford = Math.floor(S.credits / 2);
  const fix = Math.min(missing, afford);
  if (fix > 0) { S.hull += fix; S.credits -= fix * 2; addLog(S, 'DOCK', `Hull patched +${fix} (${fix * 2} cr).`); }
}
export function buyUpgrade(S, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || S.upgrades[id] || S.credits < up.price) return;
  S.credits -= up.price;
  S.upgrades[id] = true;
  if (id === 'keel') { S.hullMax += 40; S.hull += 40; }
  if (id === 'hold') S.holdCap = 18;
  addLog(S, 'FITTING', `${up.name} fitted — ${up.note}.`);
}

// Track lifetime deliveries for goods contracts (called from sellAll path).
export function noteDelivered(S, good, n) {
  S.delivered = S.delivered ?? {};
  S.delivered[good] = (S.delivered[good] ?? 0) + n;
}

// --- the tick -----------------------------------------------------------------

export function update(S, dt) {
  if (S.phase === 'won' || S.phase === 'lost' || S.phase === 'title') return;
  S.time += dt;
  S.pingAge += dt;
  if (S.event) return;

  // travel
  if (S.course) {
    S.travel += dt / (S.travelDur ?? 2);
    if (S.travel >= 1) {
      S.travel = 1;
      S.at = S.course; S.course = null; S.dives++;
      const site = siteById(S.at);
      if (site.cls === 'dock') {
        S.phase = 'dock'; S.o2 = 100;
        addLog(S, 'DOCK', 'Cape Lumen: air, light, and posted prices.');
      } else {
        S.phase = 'site';
        doPing(S);
        const ev = maybeEvent(S);
        if (ev) S.event = ev;
        if (S.at === 'belfry') openFinale(S);
      }
      advanceShear(S);
    }
  }

  // oxygen: drains with depth, breathes back on the sunlit shelf
  const here = siteById(S.at);
  const depth = S.course ? lerpDepth(S) : here.depth;
  if (S.phase !== 'dock') {
    if (depth < 100) S.o2 = Math.min(100, S.o2 + dt * 1.4);
    else {
      const rate = 0.34 + depth / 900;
      S.o2 -= dt * rate * (S.upgrades.scrub ? 0.62 : 1);
    }
    if (S.o2 <= 0) { S.o2 = 0; return lose(S, 'The last of the air went out at ' + Math.round(depth) + ' m.'); }
  }
  if (S.hull <= 0) return lose(S, 'The hull folded under the pressure.');

  // survey channel
  if (S.surveyT > 0) {
    S.surveyT -= dt;
    if (S.surveyT <= 0) {
      const st = S.sites[S.at];
      st.charted = true; S.chartedCount++;
      S.score += 40 + Math.round(here.depth / 12);
      addLog(S, 'CHART', `${here.name} charted (${S.chartedCount}/12).`);
      for (const c of CONTRACTS) if (c.kind === 'chart' && c.site === here.id && !S.contractsDone[c.id]) {
        S.contractsDone[c.id] = true; S.credits += c.reward;
        addLog(S, 'CONTRACT', `${c.text} — paid ${c.reward} cr.`);
      }
    }
  }
  // verb channel
  if (S.verbT > 0) {
    S.verbT -= dt;
    if (S.verbT <= 0) finishVerb(S);
  }
}

function lerpDepth(S) {
  const to = siteById(S.course);
  return S.fromPos.depth + (to.depth - S.fromPos.depth) * S.travel;
}

function advanceShear(S) {
  // The Shear grinds in one step every two dives.
  if (S.dives % 2 === 0) {
    S.shear++;
    const belfry = siteById('belfry');
    if (siteInShear(S, belfry)) return lose(S, 'The Shear ground the Belfry flat before it could be rung.');
    if (S.shear >= 3 && !S.shearWarned) {
      S.shearWarned = true;
      addLog(S, 'SHEAR', 'The Crush Shear is closing the deep lanes.');
    }
  }
  if (S.dives > 0 && S.dives % 4 === 0) S.day++;
}

function lose(S, reason) {
  S.phase = 'lost';
  S.lostReason = reason;
}
