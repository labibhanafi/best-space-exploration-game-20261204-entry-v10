// NACRE DEEP — deterministic staged scenes for the screenshots.
// ?shot=cover|dive|dock|finale&seed=10 freezes a mid-game moment exactly;
// the same states are reachable in real play.

import { newGame, addLog } from './state.js';

export function shotName() {
  const q = new URLSearchParams(location.search);
  return q.get('shot');
}

function base(seed) {
  const S = newGame(seed);
  S.phase = 'chart';
  S.log = [];
  return S;
}
function chart(S, ids, pings = []) {
  for (const id of ids) S.sites[id].charted = true;
  for (const id of [...ids, ...pings]) S.sites[id].pinged = true;
  S.chartedCount = ids.length;
}

export function stagedState(name, seed) {
  if (!name) return null;
  const S = base(seed);
  if (name === 'cover') {
    S.day = 6; S.dives = 11;
    S.cells = 41; S.o2 = 78; S.hull = 86; S.credits = 1240; S.score = 2310;
    S.at = 'sister'; S.selected = 'smoker';
    S.hold = { core: 2, pearl: 1, lace: 2, silk: 1 };
    chart(S, ['lumen', 'anselm', 'first', 'pearlfall', 'glassg', 'slowice', 'marigold', 'sister'],
      ['ghost', 'tern', 'smoker', 'halfchoir']);
    S.shear = 2;
    S.upgrades = { lamp: true };
    S.contractsDone = { 'c-gardens': true };
    S.delivered = { pearl: 1 };
    S.event = 'bloom';
    S.saves = [
      { label: 'D9 · DAY 5 · 1105 CR', data: null },
      { label: 'D4 · DAY 3 · 640 CR', data: null },
      null,
    ];
    addLog(S, 'SELL', 'Hold sold at Cape Lumen: +385 cr.');
    addLog(S, 'DRILL', 'vent core +1 from First Chimney.');
    addLog(S, 'CHART', "Sister's Chimney charted (8/12).");
    addLog(S, 'PING', 'Black Smoker Row: VENT contact, 612 m.');
    return S;
  }
  if (name === 'dive') {
    S.day = 3; S.dives = 5;
    S.cells = 38; S.o2 = 84; S.hull = 94; S.credits = 420; S.score = 860;
    S.at = 'sister'; S.selected = 'sister'; S.phase = 'site';
    S.hold = { core: 1 };
    chart(S, ['lumen', 'anselm', 'first', 'sister'], ['pearlfall']);
    S.verbT = 0.9;
    addLog(S, 'PING', "Sister's Chimney: VENT contact, 388 m.");
    addLog(S, 'CHART', "Sister's Chimney charted (4/12).");
    return S;
  }
  if (name === 'dock') {
    S.day = 4; S.dives = 7;
    S.cells = 22; S.o2 = 100; S.hull = 71; S.credits = 640; S.score = 1330;
    S.at = 'lumen'; S.selected = 'lumen'; S.phase = 'dock';
    S.hold = { core: 2, pearl: 1, lace: 1 };
    chart(S, ['lumen', 'anselm', 'first', 'pearlfall', 'glassg', 'sister'], []);
    S.upgrades = { hold: true };
    addLog(S, 'DOCK', 'Cape Lumen: air, light, and posted prices.');
    return S;
  }
  if (name === 'finale') {
    S.day = 9; S.dives = 17;
    S.cells = 18; S.o2 = 46; S.hull = 62; S.credits = 2110; S.score = 2980;
    S.at = 'belfry'; S.selected = 'belfry';
    S.hold = { bell: 2, resin: 1 };
    S.bells = 2;
    chart(S, ['lumen', 'anselm', 'first', 'pearlfall', 'glassg', 'slowice', 'marigold', 'sister', 'tern', 'oyster', 'halfchoir', 'drop'],
      ['smoker', 'widow', 'crack']);
    S.shear = 3;
    S.upgrades = { lamp: true, scrub: true };
    S.contractsDone = { 'c-gardens': true, 'c-choir': true };
    S.event = 'finale';
    addLog(S, 'BELL', "A Belfry Bell comes up out of Bellkeeper's Drop. (2/2)");
    addLog(S, 'SOUND', 'The Half-Heard Choir answers its name.');
    return S;
  }
  return null;
}
