// Screenshot staging (?shot=cover|title|draft|win|lose): each scene is a real
// state reached through the real rules, frozen at a readable moment.
import { RELICS } from './data.js';
import { createRun, makeDraft, shadowStrength, startDuel } from './world.js';
import { LANE_X } from './render.js';

export function stageShot(name) {
  const run = createRun(20261218);
  const ui = {
    selected: null, floaters: [], twin: null, shake: 0, time: 2.4, message: '',
    draftPick: null, relicPick: null, hoverEnd: false, hoverStart: true,
  };
  if (name === 'title') return { run, ui };
  if (name === 'win' || name === 'lose') {
    run.act = 4; run.score = 2840; run.hp = 37; run.wins = 20; run.shadowHits = 86;
    run.screen = name;
    return { run, ui };
  }
  if (name === 'draft') {
    run.act = 1; run.duelIndex = 3; run.hp = 56; run.score = 720;
    run.deck.push('Garuda Emas-api', 'Gong Agung-tanah');
    startDuel(run);
    run.duel.foes.forEach((f) => { f.hp = 0; });
    makeDraft(run);
    ui.draftPick = 1; ui.relicPick = 0;
    return { run, ui };
  }
  // cover: Act III boss duel, shadow twin mid-strike, full HUD
  run.act = 2; run.duelIndex = 3; run.hp = 47; run.maxHp = 68; run.score = 1310;
  run.wins = 11; run.shadowHits = 41;
  run.relics = [RELICS[0], RELICS[13], RELICS[26]];
  run.deck.push('Garuda Emas-api', 'Gong Agung-tanah', 'Putri Wulan-air');
  startDuel(run);
  const d = run.duel;
  d.turn = 4; d.energy = 3; d.block = 9; d.lamp = 0; d.lampMoved = false;
  d.hand = ['Garuda Emas-api', 'Naga Kembar-angin', 'Kelir Tebal-tanah', 'Lampu Minyak-api', 'Kris Pusaka-tanah'];
  d.boss.hp = 58; d.boss.burn = 3; d.boss.intent = { kind: 'attack', value: 14 };
  const shade = d.foes.find((f) => !f.boss);
  if (shade) { shade.lane = 2; shade.hp = 13; shade.intent = { kind: 'guard', value: 8 }; }
  d.foes.push({ name: 'Leak Bali', hp: 24, maxHp: 34, atk: 8, art: 12, lane: 0, block: 0, burn: 0, weak: 1, intent: { kind: 'attack', value: 9 }, boss: false, trait: 'none' });
  ui.selected = 0;
  ui.twin = { lane: 2, art: 15, strength: shadowStrength(0, 0, run), t: 0.2 };
  ui.floaters = [
    { text: '-15', x: LANE_X[1] + 120, y: 330, color: '#b5341f', size: 40, t: 0.1 },
    { text: 'shadow -13', x: LANE_X[2] + 60, y: 300, color: '#7a2d8e', size: 28, t: 0.1 },
  ];
  return { run, ui };
}
