// NACRE DEEP — boot, the frame loop, and the autopilot attract.
// The survey runs itself behind the title until the first key or click;
// in play, the same autopilot never touches the captain's boat.

import { W, H } from './config.js';
import { SITES } from './world.js';
import { newGame, addLog, holdCount, siteById, siteInShear } from './state.js';
import * as A from './actions.js';
import { drawHeader, drawSection, drawBandStrip, hotspots } from './render.js';
import { drawRail, drawSiteView, drawDock, drawTitle, drawEnd } from './panels.js';
import { dispatch, keyAction, cycleSelected } from './input.js';
import { shotName, stagedState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const shot = shotName();
let S = stagedState(shot, 10) ?? newGame(10);
let auto = !shot && S.phase === 'title';
let autoT = 0;

const hooks = {
  start() {
    // First input always takes the boat back from the attract autopilot —
    // which may already have sailed her off the title phase on its own.
    if (auto || S.phase === 'title') {
      S = newGame(10);
      S.phase = 'chart';
      auto = false;
      addLog(S, 'DIVE', 'The Nacre leaves Cape Lumen on a falling tide.');
      addLog(S, 'PING', 'Ghost Thermocline: ANOMALY contact, 150 m.');
    }
  },
  restart() {
    S = newGame(10);
    S.phase = 'chart';
    auto = false;
    addLog(S, 'DIVE', 'A fresh chart, a full tank, the same deep.');
  },
};

// --- autopilot: plays the real game on the title screen ----------------------
function autopilot(dt) {
  autoT -= dt;
  if (autoT > 0 || S.course || S.surveyT > 0 || S.verbT > 0) return;
  autoT = 0.8;
  if (S.event) { dispatch(S, 'choice:0', hooks); return; }
  if (S.phase === 'title') S.phase = 'chart';
  if (S.phase === 'dock') {
    A.sellAll(S);
    if (S.cells < 24) A.buyCells(S);
    if (S.hull < 75) A.repair(S);
    S.phase = 'chart';
    return;
  }
  const here = siteById(S.at);
  const st = S.sites[S.at];
  if (S.o2 < 30 || holdCount(S) >= S.holdCap) { A.setCourse(S, 'lumen'); return; }
  if (here.cls !== 'dock' && !st.charted) { A.startSurvey(S); return; }
  if (here.cls !== 'dock' && st.worked < 2 && here.finds.length) { A.startVerb(S); return; }
  // next uncharted, un-sheared site, nearest first
  const targets = SITES
    .filter((s) => !S.sites[s.id].charted && !siteInShear(S, s) && s.id !== S.at)
    .sort((a, b) => Math.abs(a.x - here.x) - Math.abs(b.x - here.x));
  if (targets.length) { S.selected = targets[0].id; A.setCourse(S, targets[0].id); }
  else A.setCourse(S, 'lumen');
  if (S.phase === 'won' || S.phase === 'lost') { S = newGame(10); S.phase = 'chart'; }
}

// --- frame ----------------------------------------------------------------------

function draw(t) {
  ctx.fillStyle = '#e7f4f2';
  ctx.fillRect(0, 0, W, H);
  hotspots.length = 0;
  drawHeader(ctx, S);
  if (S.phase === 'site') drawSiteView(ctx, S, t);
  else if (S.phase === 'dock') drawDock(ctx, S);
  else drawSection(ctx, S, t);
  if (S.phase === 'chart') drawBandStrip(ctx, S);
  drawRail(ctx, S);
  if (S.phase === 'title' || auto) drawTitle(ctx, S, t);
  if (S.phase === 'won' || S.phase === 'lost') drawEnd(ctx, S);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (auto) autopilot(dt);
  A.update(S, dt);
  draw(S.time + (shot ? 2.2 : performance.now() / 1000));
  if (!shot) requestAnimationFrame(frame);
}
if (shot) { draw(2.2); } else { requestAnimationFrame(frame); }

// --- input wiring -----------------------------------------------------------------

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (W / r.width);
  const my = (e.clientY - r.top) * (H / r.height);
  if (auto) { hooks.start(); return; }
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const h = hotspots[i];
    if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
      let a = h.action;
      if (e.shiftKey && a.startsWith('load:')) a = 'save:' + a.slice(5);
      dispatch(S, a, hooks);
      return;
    }
  }
});
window.addEventListener('keydown', (e) => {
  if (['Tab', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', ' '].includes(e.key)) e.preventDefault();
  if (auto) { hooks.start(); return; }
  const a = keyAction(S, e.key);
  if (!a) return;
  if (a.startsWith('cycle:')) { cycleSelected(S, Number(a.slice(6))); return; }
  dispatch(S, a, hooks);
});

// For the headless play-test harness: the whole game, reachable.
window.__game = {
  get S() { return S; },
  set S(v) { S = v; },
  actions: A,
  dispatch: (a) => dispatch(S, a, hooks),
  hooks,
};
