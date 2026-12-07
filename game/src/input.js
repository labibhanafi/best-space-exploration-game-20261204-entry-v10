// NACRE DEEP — input: clicks on render hotspots + the keyboard.
// Every intent funnels through dispatch() so the mouse, the keys, the
// autopilot and the test harness all speak the same language.

import { SITES, UPGRADES } from './world.js';
import { addLog, serialize, restore } from './state.js';
import * as A from './actions.js';

export function dispatch(S, action, hooks) {
  if (action === 'start') { hooks.start(); return; }
  if (action === 'restart') { hooks.restart(); return; }
  if (S.phase === 'title' || S.phase === 'won' || S.phase === 'lost') return;

  if (action.startsWith('course:')) {
    const id = action.slice(7);
    S.selected = id;
    if (id === S.at && !S.course) { if (S.phase !== 'dock') S.phase = 'site'; }
    else A.setCourse(S, id);
    return;
  }
  if (action.startsWith('choice:')) { A.applyChoice(S, Number(action.slice(7))); return; }
  if (action.startsWith('upgrade:')) { if (S.phase === 'dock') A.buyUpgrade(S, action.slice(8)); return; }
  if (action.startsWith('load:')) {
    const sv = S.saves[Number(action.slice(5))];
    if (sv?.data) { const saves = S.saves; restore(S, sv.data); S.saves = saves; addLog(S, 'SAVE', 'The captain re-opens an earlier page.'); }
    return;
  }
  if (action.startsWith('save:')) {
    const i = Number(action.slice(5));
    const label = `D${S.dives} · DAY ${S.day} · ${S.credits} CR`;
    S.saves[i] = { label, data: serialize({ ...S, saves: [null, null, null] }) };
    addLog(S, 'SAVE', `Kept in slot ${i + 1}: ${label}.`);
    return;
  }
  switch (action) {
    case 'ping': A.doPing(S); break;
    case 'survey': A.startSurvey(S); break;
    case 'verb': A.startVerb(S); break;
    case 'view':
      if (!S.course && S.phase !== 'dock') S.phase = S.phase === 'site' ? 'chart' : 'site';
      break;
    case 'dockkey':
      if (S.phase === 'dock') { S.phase = 'chart'; }
      else if (S.at === 'lumen') { S.phase = 'dock'; S.o2 = 100; }
      else A.setCourse(S, 'lumen');
      break;
    case 'sell': if (S.phase === 'dock') A.sellAll(S); break;
    case 'cells': if (S.phase === 'dock') A.buyCells(S); break;
    case 'repair': if (S.phase === 'dock') A.repair(S); break;
    case 'depart': if (S.phase === 'dock') S.phase = 'chart'; break;
  }
}

export function keyAction(S, key) {
  if (S.phase === 'title') return (key === 'Enter' || key === ' ') ? 'start' : null;
  if (S.phase === 'won' || S.phase === 'lost') return key.toLowerCase() === 'r' ? 'restart' : null;
  if (S.event) {
    if (['1', '2', '3'].includes(key)) return `choice:${Number(key) - 1}`;
    return null;
  }
  if (S.phase === 'dock') {
    const k = key.toLowerCase();
    if (k === 's') return 'sell';
    if (k === 'b') return 'cells';
    if (k === 'r') return 'repair';
    if (k === 'f' || key === 'Enter') return 'depart';
    if (['1', '2', '3', '4'].includes(key)) return `upgrade:${UPGRADES[Number(key) - 1].id}`;
    return null;
  }
  const k = key.toLowerCase();
  if (k === 'e') return 'ping';
  if (k === 'j') return 'survey';
  if (k === 'k') return 'verb';
  if (k === 'f') return 'dockkey';
  if (k === 'v') return 'view';
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') return 'cycle:1';
  if (key === 'ArrowLeft' || key === 'ArrowUp') return 'cycle:-1';
  if (key === 'Enter') return `course:${S.selected}`;
  return null;
}

export function cycleSelected(S, dir) {
  const ids = SITES.map((s) => s.id);
  let i = ids.indexOf(S.selected);
  i = (i + dir + ids.length) % ids.length;
  S.selected = ids[i];
}
