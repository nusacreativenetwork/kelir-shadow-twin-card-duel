// KELIR duel simulation: pure state, no DOM, so ?autotest=1 can play whole runs.
// The twist: every card you play casts a SHADOW TWIN into the mirrored lane
// (left<->right, centre stays). The twin repeats the card at a strength set by
// how close the LAMP stands to the mirror lane: aligned 100%, one step 70%,
// two steps 45%. You may move the lamp once per turn for free; cards and
// dalang bosses shove it too, so aiming the shadow is the decision every hand.
import { ACTS, BOSSES, CARDS, FOES, RELICS, STARTING_DECK, cardById } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffle = (rng, a) => { for (let i = a.length - 1; i > 0; i--) { const j = (rng() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const mirrorLane = (lane) => 2 - lane;
export function shadowStrength(lamp, targetLane, run) {
  const base = [1, 0.7, 0.45][Math.abs(lamp - mirrorLane(targetLane))];
  let mul = base + 0.15 * relicCount(run, 'shadow');
  if (targetLane !== 1) mul += 0.2 * relicCount(run, 'mirror');
  if (run?.duel?.boss?.art === 31) mul *= 0.75; // Nyai Kelir Hitam dims the twin
  return Math.min(mul, 1.6);
}
export const relicCount = (run, kind) => (run?.relics || []).filter((r) => r.kind === kind).length;

export function createRun(seed = 1) {
  return {
    seed, rng: makeRng(seed), screen: 'title', act: 0, duelIndex: 0,
    hp: 75, maxHp: 75, score: 0, deck: [...STARTING_DECK], relics: [],
    duel: null, draft: null, log: [], wins: 0, turns: 0, shadowHits: 0,
  };
}

function pickFoes(run) {
  const tier = Math.min(2, run.act >> 1);
  const pool = FOES.filter((f) => f.tier === tier);
  const count = run.duelIndex === 3 ? 1 : 2 + (run.rng() < 0.45 ? 1 : 0);
  const lanes = shuffle(run.rng, [0, 1, 2]).slice(0, count);
  return lanes.map((lane) => {
    const f = pool[(run.rng() * pool.length) | 0];
    const scale = 1 + run.act * 0.07 + run.duelIndex * 0.04;
    return { ...f, hp: Math.round(f.hp * scale), maxHp: Math.round(f.hp * scale), atk: f.atk + Math.floor(run.act / 2), lane, block: 0, burn: 0, weak: 0, intent: null, boss: false };
  });
}

export function startDuel(run) {
  const isBoss = run.duelIndex === 3;
  const foes = pickFoes(run);
  let boss = null;
  if (isBoss) {
    const b = BOSSES[run.act];
    boss = { ...b, hp: Math.round(b.hp * 0.85), maxHp: Math.round(b.hp * 0.85), lane: 1, block: 0, burn: 0, weak: 0, intent: null, boss: true, trait: 'boss' };
    foes.length = 0; foes.push(boss);
    if (run.act >= 2) foes.push({ name: 'Bayang Kecil', hp: 20, maxHp: 20, atk: 6, art: 12, lane: 0, block: 0, burn: 0, weak: 0, intent: null, boss: false, trait: 'none' });
  }
  run.duel = {
    foes, boss, turn: 0, lamp: 1, lampMoved: false, energy: 3, block: 0,
    drawPile: shuffle(run.rng, [...run.deck]), hand: [], discard: [],
    firstCardFree: relicCount(run, 'cost') > 0, over: null,
  };
  run.screen = 'duel';
  rollIntents(run);
  startTurn(run, true);
  return run.duel;
}

function rollIntents(run) {
  for (const foe of run.duel.foes) {
    const r = run.rng();
    foe.intent = foe.boss && r < 0.3 ? { kind: 'lamp', label: 'Geser lampu!' }
      : r < 0.62 ? { kind: 'attack', value: foe.atk + ((run.rng() * 4) | 0) }
      : r < 0.82 ? { kind: 'guard', value: 6 + run.act * 2 }
      : { kind: 'curse', value: 2 };
  }
}

export function drawCards(run, n) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (!d.drawPile.length) { d.drawPile = shuffle(run.rng, d.discard); d.discard = []; }
    if (d.drawPile.length && d.hand.length < 8) d.hand.push(d.drawPile.pop());
  }
}

function startTurn(run, first = false) {
  const d = run.duel;
  d.turn++; run.turns++;
  d.energy = 4 + (first ? relicCount(run, 'energy') : 0);
  d.block = 0; d.lampMoved = false;
  drawCards(run, 5 + relicCount(run, 'draw') - (first ? 0 : 0));
  if (first) d.hand = d.hand.slice(0, 5 + relicCount(run, 'draw'));
}

export function moveLamp(run, lane) {
  const d = run.duel;
  if (!d || lane === d.lamp) return false;
  if (d.lampMoved && !relicCount(run, 'lamp')) return false;
  d.lamp = lane; d.lampMoved = true;
  return true;
}

function damageFoe(run, foe, amount, events, shadow) {
  if (!foe || foe.hp <= 0) return;
  let dmg = Math.round(amount);
  if (foe.trait === 'armored') dmg = Math.max(1, dmg - 2);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked; dmg -= blocked;
  foe.hp -= dmg;
  events.push({ type: shadow ? 'shadowHit' : 'hit', lane: foe.lane, amount: dmg, name: foe.name });
  if (shadow && dmg > 0) run.shadowHits++;
  if (foe.hp <= 0) { foe.hp = 0; run.score += Math.round((foe.boss ? 300 : 60) * (1 + 0.25 * relicCount(run, 'score'))); events.push({ type: 'ko', lane: foe.lane, name: foe.name }); }
}

function applyCard(run, card, lane, scale, events, shadow) {
  const d = run.duel;
  const foe = d.foes.find((f) => f.lane === lane && f.hp > 0) || d.foes.find((f) => f.hp > 0);
  const power = Math.max(1, Math.round(card.power * scale));
  if (card.kind === 'strike') {
    damageFoe(run, foe, power + relicCount(run, 'strike'), events, shadow);
    if (foe && foe.hp > 0) {
      if (card.element === 'api') foe.burn += 2 + relicCount(run, 'burn');
      if (card.element === 'air') foe.weak += 1;
      if (card.element === 'angin') {
        const dest = [0, 1, 2].find((l) => l !== foe.lane && !d.foes.some((f) => f.lane === l && f.hp > 0));
        if (dest !== undefined) { foe.lane = dest; events.push({ type: 'shove', lane: dest, name: foe.name }); }
      }
      if (card.element === 'tanah') d.block += 3;
    }
  } else if (card.kind === 'guard') {
    d.block += power + 2 * relicCount(run, 'guard');
    events.push({ type: 'block', amount: power, shadow });
  } else if (card.kind === 'heal') {
    run.hp = Math.min(run.maxHp, run.hp + power);
    events.push({ type: 'heal', amount: power, shadow });
  } else if (!shadow) { // trick: only the real card draws / fuels, twin still flashes
    if (card.power >= 4) { drawCards(run, 2); d.energy += 1; }
    else if (card.power >= 2) { drawCards(run, 1); d.lampMoved = false; }
    else d.energy += 1;
    events.push({ type: 'trick', amount: card.power });
  }
}

// Play hand[index] at a lane. Returns events for animation, or null if illegal.
export function playCard(run, index, lane) {
  const d = run.duel;
  if (!d || d.over || index < 0 || index >= d.hand.length) return null;
  const card = cardById(d.hand[index]);
  const cost = d.firstCardFree ? 0 : card.cost;
  if (cost > d.energy) return null;
  d.energy -= cost; d.firstCardFree = false;
  d.hand.splice(index, 1); d.discard.push(card.id);
  const events = [{ type: 'play', card, lane }];
  applyCard(run, card, lane, 1, events, false);
  const twinLane = mirrorLane(lane);
  const strength = shadowStrength(d.lamp, lane, run);
  events.push({ type: 'shadow', card, lane: twinLane, strength });
  applyCard(run, card, twinLane, strength, events, true);
  checkDuelEnd(run, events);
  return events;
}

function checkDuelEnd(run, events) {
  const d = run.duel;
  if (d.foes.every((f) => f.hp <= 0)) {
    d.over = 'won'; run.wins++;
    run.hp = Math.min(run.maxHp, run.hp + 4 + 3 * relicCount(run, 'heal'));
    events.push({ type: 'duelWon' });
  } else if (run.hp <= 0) { run.hp = 0; d.over = 'lost'; events.push({ type: 'duelLost' }); }
}

// Enemy phase, then a fresh player turn. Returns events.
export function endTurn(run) {
  const d = run.duel;
  const events = [];
  if (!d || d.over) return events;
  d.discard.push(...d.hand); d.hand = [];
  for (const foe of d.foes) {
    if (foe.hp <= 0) continue;
    if (foe.burn > 0) { foe.hp -= foe.burn; events.push({ type: 'burn', lane: foe.lane, amount: foe.burn, name: foe.name }); foe.burn = Math.max(0, foe.burn - 1); if (foe.hp <= 0) { foe.hp = 0; events.push({ type: 'ko', lane: foe.lane, name: foe.name }); continue; } }
    const intent = foe.intent;
    if (intent.kind === 'attack') {
      let dmg = Math.max(1, intent.value - (foe.weak > 0 ? 3 : 0));
      const blocked = Math.min(d.block, dmg);
      d.block -= blocked; dmg -= blocked; run.hp -= dmg;
      events.push({ type: 'foeHit', lane: foe.lane, amount: dmg, name: foe.name });
    } else if (intent.kind === 'guard') { foe.block += intent.value; events.push({ type: 'foeGuard', lane: foe.lane, amount: intent.value, name: foe.name }); }
    else if (intent.kind === 'curse') { d.discard.push('Topeng Kayu-angin'); events.push({ type: 'curse', lane: foe.lane, name: foe.name }); }
    else if (intent.kind === 'lamp') { d.lamp = (d.lamp + 1 + ((run.rng() * 2) | 0)) % 3; events.push({ type: 'lampShove', lane: d.lamp, name: foe.name }); }
    if (foe.weak > 0) foe.weak--;
  }
  if (d.boss && d.boss.hp > 0 && run.act === 2 && d.turn % 2 === 0 && d.foes.filter((f) => f.hp > 0).length < 3) {
    const lane = [0, 2].find((l) => !d.foes.some((f) => f.lane === l && f.hp > 0));
    if (lane !== undefined) d.foes.push({ name: 'Bayang Kecil', hp: 18, maxHp: 18, atk: 6, art: 12, lane, block: 0, burn: 0, weak: 0, intent: { kind: 'attack', value: 6 }, boss: false, trait: 'none' });
  }
  checkDuelEnd(run, events);
  if (!d.over) { rollIntents(run); startTurn(run); }
  return events;
}

// After a won duel: draft 1 of 3 cards; boss wins also offer 1 of 3 relics.
export function makeDraft(run) {
  const bossWin = run.duelIndex === 3;
  const cards = shuffle(run.rng, [...CARDS]).slice(0, 3).map((c) => c.id);
  const relics = bossWin ? shuffle(run.rng, [...RELICS]).slice(0, 3).map((r) => r.id) : [];
  run.draft = { cards, relics, pickedCard: false, bossWin };
  run.screen = 'draft';
  return run.draft;
}

export function pickDraftCard(run, id) {
  run.deck.push(id); run.score += 15;
  if (run.draft) run.draft.pickedCard = true;
}
export function pickDraftRelic(run, id) {
  const relic = RELICS.find((r) => r.id === id);
  run.relics.push(relic);
  if (relic.kind === 'maxhp') { run.maxHp += 8; run.hp = Math.min(run.maxHp, run.hp + 8); }
  return relic;
}

// Advance after draft: next duel, next act, or the final win screen.
export function advance(run) {
  run.draft = null;
  if (run.duelIndex < 3) { run.duelIndex++; startDuel(run); }
  else if (run.act < 4) { run.act++; run.duelIndex = 0; run.hp = Math.min(run.maxHp, run.hp + 20); startDuel(run); }
  else { run.screen = 'win'; run.score += run.hp * 10; }
}

export function rating(run) {
  const s = run.score;
  return s >= 2600 ? 'S — DALANG AGUNG' : s >= 2000 ? 'A — DALANG' : s >= 1400 ? 'B — PENGGAMEL' : s >= 800 ? 'C — PENONTON SETIA' : 'D — PENONTON';
}
export const actName = (run) => ACTS[run.act].name;
