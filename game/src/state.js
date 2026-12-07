// NACRE DEEP — game state: resources, progress, the Shear clock, saves.

import { SITES } from './world.js';

export function newGame(seed = 10) {
  const sites = {};
  for (const s of SITES) {
    sites[s.id] = { pinged: false, charted: false, worked: 0, takenByShear: false };
  }
  return {
    seed,
    sites,                 // per-site { pinged, charted, worked, takenByShear }
    phase: 'title',        // title | chart | site | dock | won | lost
    event: null,           // open EVENTS key, or null
    day: 1,
    dives: 0,
    cells: 46,             // fuel
    o2: 100,               // percent
    hull: 100, hullMax: 100,
    credits: 160,
    score: 0,
    hold: {},              // good id -> count
    holdCap: 12,
    at: 'lumen',           // current site id
    course: null,          // site id being travelled to
    travel: 0,             // 0..1 progress along the course
    fromPos: null,         // {x, depth} where travel began
    selected: 'sister',    // chart cursor
    chartedCount: 0,
    bells: 0,
    shear: 0,              // shear front position: bands closed from the east
    shearWarned: false,
    upgrades: {},
    contractsDone: {},
    drillFree: false,
    surveyT: 0,            // survey channel progress
    verbT: 0,              // class-verb channel progress
    pingAge: 99,           // seconds since last ping (drives the sweep art)
    log: [],
    ending: null,
    lostReason: '',
    saves: [null, null, null],
    time: 0,
  };
}

export function holdCount(S) {
  return Object.values(S.hold).reduce((a, b) => a + b, 0);
}

export function addLog(S, tag, text) {
  S.log.unshift({ tag, text });
  if (S.log.length > 5) S.log.length = 5;
}

export function siteById(id) {
  return SITES.find((s) => s.id === id);
}

// Shear geometry: the front is a depth-slanted line; as `shear` steps up
// it grinds west and down. Sites east of the front are closed; when it
// swallows the Belfry the game is lost.
export function siteInShear(S, site) {
  const front = 1.10 - S.shear * 0.085 - (site.depth / 880) * 0.05;
  return site.x > front;
}

export function serialize(S) {
  return JSON.stringify({ ...S, saves: S.saves });
}
export function restore(S, json) {
  const data = JSON.parse(json);
  for (const k of Object.keys(S)) delete S[k];
  Object.assign(S, data);
  return S;
}
