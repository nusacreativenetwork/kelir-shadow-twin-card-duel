// KELIR entry point: canvas loop, mouse + keyboard input, animation events,
// screenshot staging (?shot=cover|title|draft|win|lose) and ?autotest=1.
import { CARDS, FOES, RELICS, BOSSES, ACTS } from './data.js';
import {
  advance, createRun, endTurn, makeDraft, mirrorLane, moveLamp, pickDraftCard,
  pickDraftRelic, playCard, shadowStrength, startDuel,
} from './world.js';
import {
  AGAIN_BTN, END_TURN, LANE_X, START_BTN, draftCardRect, draftRelicRect,
  drawDraft, drawDuel, drawEnd, drawTitle, handRect, lampRect,
} from './render.js';
import { sfx, startAudio, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let run = createRun(Number(params.get('seed')) || 20261218);
const ui = { selected: null, floaters: [], twin: null, shake: 0, time: 0, message: '', draftPick: null, relicPick: null, hoverEnd: false, hoverStart: false };
let pendingDraftAt = 0;

function floater(text, x, y, color, size = 30) { ui.floaters.push({ text, x, y, color, size, t: 0 }); }

function showEvents(events) {
  for (const e of events || []) {
    if (e.type === 'play') sfx.play();
    if (e.type === 'shadow') {
      ui.twin = { lane: e.lane, art: e.card.art, strength: e.strength, t: 0 };
      sfx.shadow();
    }
    if (e.type === 'hit') { floater(`-${e.amount}`, LANE_X[e.lane], 300, '#b5341f', 36); sfx.hit(); }
    if (e.type === 'shadowHit') floater(`bayangan -${e.amount}`, LANE_X[e.lane], 340, '#7a2d8e', 28);
    if (e.type === 'ko') { floater(`${e.name} tumbang!`, LANE_X[e.lane], 250, '#7c1d16', 30); ui.shake = 9; }
    if (e.type === 'block') floater(`Screen +${e.amount}`, 116, 470, '#274b73', 28);
    if (e.type === 'heal') floater(`♥ +${e.amount}`, 116, 470, '#2e7d4f', 28);
    if (e.type === 'foeHit') { floater(`-${e.amount} ♥`, 116, 470, '#b5341f', 34); ui.shake = 7; sfx.hurt(); }
    if (e.type === 'burn') floater(`burn -${e.amount}`, LANE_X[e.lane], 280, '#e2483d', 26);
    if (e.type === 'lampShove') { floater('lampu digeser dalang!', LANE_X[e.lane], 440, '#7c1d16', 24); sfx.lamp(); }
    if (e.type === 'duelWon') { ui.message = 'Duel menang!'; pendingDraftAt = ui.time + 1.1; sfx.win(); }
    if (e.type === 'duelLost') { run.screen = 'lose'; sfx.lose(); }
  }
}

function tryPlay(lane) {
  if (ui.selected === null) return;
  const events = playCard(run, ui.selected, lane);
  if (!events) { ui.message = 'Lamp Oil tidak cukup!'; return; }
  ui.selected = null; ui.message = '';
  showEvents(events);
}

function doEndTurn() {
  if (run.screen !== 'duel' || run.duel.over) return;
  ui.selected = null;
  showEvents(endTurn(run));
}

function confirmDraft() {
  if (ui.draftPick === null) return;
  if (run.draft.relics.length && ui.relicPick === null) return;
  pickDraftCard(run, run.draft.cards[ui.draftPick]);
  if (run.draft.relics.length) pickDraftRelic(run, run.draft.relics[ui.relicPick]);
  ui.draftPick = null; ui.relicPick = null;
  sfx.draft();
  advance(run);
}

function newRun() {
  run = createRun((Math.random() * 1e9) | 0);
  ui.selected = null; ui.floaters = []; ui.message = '';
  startDuel(run);
}

const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

canvas.addEventListener('pointerdown', (ev) => {
  startAudio();
  const rect = canvas.getBoundingClientRect();
  const x = (ev.clientX - rect.left) * 1280 / rect.width;
  const y = (ev.clientY - rect.top) * 720 / rect.height;
  if (run.screen === 'title') { if (inRect(x, y, START_BTN)) newRun(); return; }
  if (run.screen === 'win' || run.screen === 'lose') { if (inRect(x, y, AGAIN_BTN)) { run = createRun(7); } return; }
  if (run.screen === 'draft') {
    run.draft.cards.forEach((_, i) => { if (inRect(x, y, draftCardRect(i))) ui.draftPick = i; });
    run.draft.relics.forEach((_, i) => { if (inRect(x, y, draftRelicRect(i))) ui.relicPick = i; });
    if (x >= 520 && x <= 760 && y >= 640 && y <= 694) confirmDraft();
    return;
  }
  if (run.screen !== 'duel') return;
  if (inRect(x, y, END_TURN)) { doEndTurn(); return; }
  for (let lane = 0; lane < 3; lane++) {
    const r = lampRect(lane);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + 42) {
      if (moveLamp(run, lane)) { sfx.lamp(); ui.message = ''; } else ui.message = 'Lampu sudah digeser giliran ini';
      return;
    }
  }
  const hand = run.duel.hand;
  for (let i = hand.length - 1; i >= 0; i--) {
    if (inRect(x, y, handRect(i, hand.length, ui.selected))) {
      ui.selected = ui.selected === i ? null : i;
      return;
    }
  }
  if (ui.selected !== null && y > 70 && y < 470) {
    const lane = x < 490 ? 0 : x < 790 ? 1 : 2;
    tryPlay(lane);
  }
});

window.addEventListener('keydown', (ev) => {
  startAudio();
  const k = ev.key.toLowerCase();
  if (k === 'm') { ui.message = toggleMute() ? 'suara mati' : 'suara hidup'; return; }
  if (run.screen === 'title' && (k === 'enter' || k === ' ')) { newRun(); return; }
  if ((run.screen === 'win' || run.screen === 'lose') && k === 'enter') { run = createRun(7); return; }
  if (run.screen === 'draft') {
    if (['1', '2', '3'].includes(k)) ui.draftPick = Number(k) - 1;
    if (['q', 'w', 'e'].includes(k) && run.draft.relics.length) ui.relicPick = 'qwe'.indexOf(k);
    if (k === 'enter') confirmDraft();
    return;
  }
  if (run.screen !== 'duel') return;
  if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(k)) {
    const i = Number(k) - 1;
    if (i < run.duel.hand.length) ui.selected = ui.selected === i ? null : i;
  }
  if (['q', 'w', 'e'].includes(k)) moveLamp(run, 'qwe'.indexOf(k));
  if (k === 'arrowleft') tryPlay(0);
  if (k === 'arrowdown') tryPlay(1);
  if (k === 'arrowright') tryPlay(2);
  if (k === 'enter') doEndTurn();
  if (k === 'escape') ui.selected = null;
});

function autotest() {
  const results = [];
  const assert = (name, ok) => results.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  assert('96 cards', CARDS.length === 96);
  assert('36 foes', FOES.length === 36);
  assert('48 relics', RELICS.length === 48);
  assert('5 bosses, 5 acts', BOSSES.length === 5 && ACTS.length === 5);
  assert('mirror lanes', mirrorLane(0) === 2 && mirrorLane(1) === 1 && mirrorLane(2) === 0);
  const probe = createRun(3); startDuel(probe);
  assert('shadow aligned 100%', shadowStrength(2, 0, probe) === 1);
  assert('shadow far 45%', shadowStrength(0, 0, probe) === 0.45);
  // greedy bot plays full campaigns on 12 seeds; every run must terminate
  let terminated = 0, totalWins = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const r = createRun(seed * 977);
    startDuel(r);
    let guard = 0;
    while (r.screen !== 'win' && r.screen !== 'lose' && guard++ < 4000) {
      if (r.screen === 'duel') {
        if (r.duel.over === 'won') { makeDraft(r); continue; }
        if (r.duel.over === 'lost') { r.screen = 'lose'; break; }
        let played = true;
        while (played && !r.duel.over) {
          played = false;
          for (let i = 0; i < r.duel.hand.length && !played; i++) {
            const foe = r.duel.foes.filter((f) => f.hp > 0).sort((a, b) => a.hp - b.hp)[0];
            if (foe && playCard(r, i, foe.lane)) played = true;
          }
        }
        if (!r.duel.over) endTurn(r);
        if (r.hp <= 0) r.screen = 'lose';
      } else if (r.screen === 'draft') {
        pickDraftCard(r, r.draft.cards[0]);
        if (r.draft.relics.length) pickDraftRelic(r, r.draft.relics[0]);
        advance(r);
      }
    }
    if (r.screen === 'win' || r.screen === 'lose') terminated++;
    if (r.screen === 'win') totalWins++;
  }
  assert(`12 campaigns terminate (${terminated}/12, bot won ${totalWins})`, terminated === 12);
  const summary = results.join('\n');
  console.log(summary);
  window.__autotest = summary;
  document.title = results.every((r) => r.startsWith('PASS')) ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
  const pre = document.createElement('pre');
  pre.id = 'autotest'; pre.textContent = summary;
  pre.style.cssText = 'position:fixed;inset:auto 0 0 0;background:#111;color:#7f7;font-size:20px;z-index:9';
  document.body.appendChild(pre);
}

const shot = params.get('shot');
if (shot) { const staged = stageShot(shot); run = staged.run; Object.assign(ui, staged.ui); }
if (params.get('autotest')) autotest();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) ui.time += dt; else ui.time = 2.4; // frozen, readable staging frame
  ui.floaters = ui.floaters.filter((f) => (f.t += dt * 0.55) < 1);
  if (ui.twin && (ui.twin.t += dt * 0.8) >= 1.6) ui.twin = null;
  if (ui.shake > 0) ui.shake = Math.max(0, ui.shake - dt * 26);
  if (pendingDraftAt && ui.time >= pendingDraftAt && run.screen === 'duel' && run.duel.over === 'won') {
    pendingDraftAt = 0; ui.message = '';
    if (run.act === 4 && run.duelIndex === 3) { run.score += run.hp * 10; run.screen = 'win'; }
    else makeDraft(run);
  }
  if (run.screen === 'title') drawTitle(ctx, run, ui);
  else if (run.screen === 'duel') drawDuel(ctx, run, ui);
  else if (run.screen === 'draft') drawDraft(ctx, run, ui);
  else drawEnd(ctx, run, ui, run.screen === 'win');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
