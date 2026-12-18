// All KELIR screens drawn on one 1280x720 canvas: the backlit kelir screen,
// three lanes of shadow foes, the movable lamp and its cone, the player's
// fanned hand, the opponent's intent cards, draft, title, win and loss.
import { ACTS, BOSSES, RELICS, cardById } from './data.js';
import { drawCard, drawCardBack, drawWayang, rr } from './art.js';
import { mirrorLane, rating, shadowStrength } from './world.js';

export const W = 1280, H = 720;
export const LANE_X = [345, 640, 935];
export const GROUND_Y = 452;
export const END_TURN = { x: 1092, y: 612, w: 164, h: 62 };
export const START_BTN = { x: 490, y: 556, w: 300, h: 66 };
export const AGAIN_BTN = { x: 490, y: 588, w: 300, h: 60 };

export function handRect(i, n, selected) {
  const w = 152, gap = Math.min(138, 760 / Math.max(1, n));
  const total = gap * (n - 1) + w;
  const x = 640 - total / 2 + i * gap;
  const lift = selected === i ? 46 : 0;
  return { x, y: 512 - lift, w, h: w * 1.42, angle: (i - (n - 1) / 2) * 0.045 };
}
export const draftCardRect = (i) => ({ x: 250 + i * 280, y: 182, w: 222, h: 222 * 1.42 });
export const draftRelicRect = (i) => ({ x: 330 + i * 230, y: 520, w: 200, h: 92 });
export const lampRect = (lane) => ({ x: LANE_X[lane] - 52, y: 412, w: 104, h: 40 });

function text(ctx, s, x, y, size, color, align = 'center', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, fill, stroke) {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2.5; ctx.stroke(); }
}
function button(ctx, r, label, sub, hot) {
  panel(ctx, r.x, r.y, r.w, r.h, hot ? '#b5341f' : '#7c1d16', '#d9a441');
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - (sub ? 11 : 0), 25, '#ffe9b8');
  if (sub) text(ctx, sub, r.x + r.w / 2, r.y + r.h / 2 + 17, 14, '#f2d492', 'center', 400);
}

// The theatre: dark hall, wooden frame, glowing cream kelir, banana-trunk base.
function drawStage(ctx, run, ui) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#170d24'); g.addColorStop(0.72, '#2a1430'); g.addColorStop(1, '#12081c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // hanging ornaments
  for (let i = 0; i < 16; i++) {
    const x = 40 + i * 80, sway = Math.sin(ui.time * 0.8 + i) * 4;
    ctx.strokeStyle = 'rgba(217,164,65,.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, 26 + (i % 3) * 9); ctx.stroke();
    ctx.fillStyle = i % 2 ? '#d9a441' : '#b5341f';
    ctx.beginPath(); ctx.arc(x + sway, 32 + (i % 3) * 9, 5, 0, 7); ctx.fill();
  }
  const act = ACTS[run.act];
  const screen = ctx.createRadialGradient(640, 300, 60, 640, 300, 640);
  screen.addColorStop(0, '#fff3d0'); screen.addColorStop(0.62, act.hue); screen.addColorStop(1, '#d99a4e');
  panel(ctx, 92, 58, 1096, 436, screen, '#5a3410');
  ctx.lineWidth = 10; ctx.strokeStyle = '#3a2008'; rr(ctx, 92, 58, 1096, 436, 14); ctx.stroke();
  ctx.lineWidth = 3; ctx.strokeStyle = '#d9a441'; rr(ctx, 104, 70, 1072, 412, 10); ctx.stroke();
  // painted backdrop hills + sun disc on the kelir
  ctx.save(); rr(ctx, 104, 70, 1072, 412, 10); ctx.clip();
  ctx.fillStyle = 'rgba(181,52,31,.75)';
  ctx.beginPath(); ctx.arc(640, 218, 74, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(90,52,16,.35)';
  ctx.beginPath(); ctx.moveTo(104, 482);
  for (let x = 104; x <= 1176; x += 88) ctx.quadraticCurveTo(x + 44, 372 + ((x * 7) % 53), x + 88, 440);
  ctx.lineTo(1176, 482); ctx.closePath(); ctx.fill();
  // lane guides
  ctx.strokeStyle = 'rgba(90,52,16,.4)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
  for (const x of LANE_X) { ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x, 452); ctx.stroke(); }
  ctx.setLineDash([]);
  ctx.restore();
  // banana trunk the puppets are planted in
  panel(ctx, 110, 452, 1060, 34, '#4a6b2f', '#2c4519');
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  for (let x = 130; x < 1160; x += 46) ctx.fillRect(x, 456, 5, 26);
}

function drawLamp(ctx, run, ui) {
  const d = run.duel;
  const lx = LANE_X[d.lamp], ly = 486;
  // light cone up the kelir, widening the shadow of the mirrored lane
  const cone = ctx.createLinearGradient(0, ly, 0, 80);
  cone.addColorStop(0, 'rgba(255,214,120,.5)'); cone.addColorStop(1, 'rgba(255,214,120,.05)');
  ctx.fillStyle = cone;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 190, 82); ctx.lineTo(lx + 190, 82); ctx.closePath(); ctx.fill();
  // oil lamp
  ctx.fillStyle = '#8a5a16';
  ctx.beginPath(); ctx.moveTo(lx - 30, ly + 12); ctx.quadraticCurveTo(lx, ly + 26, lx + 30, ly + 12);
  ctx.quadraticCurveTo(lx, ly + 2, lx - 30, ly + 12); ctx.fill();
  const flick = Math.sin(ui.time * 11) * 3;
  const flame = ctx.createRadialGradient(lx, ly - 12, 2, lx, ly - 12, 30);
  flame.addColorStop(0, '#fff6cf'); flame.addColorStop(0.45, '#ffb63d'); flame.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.ellipse(lx + flick * 0.4, ly - 14, 13, 24 + flick, 0, 0, 7); ctx.fill();
  // lamp lane buttons Q W E
  ['Q', 'W', 'E'].forEach((key, lane) => {
    const r = lampRect(lane);
    const active = d.lamp === lane;
    panel(ctx, r.x, r.y + 4, r.w, 32, active ? '#d9a441' : 'rgba(23,13,36,.78)', active ? '#ffe9b8' : 'rgba(217,164,65,.55)');
    text(ctx, `${key} · ${['Kiri', 'Tengah', 'Kanan'][lane]}`, r.x + r.w / 2, r.y + 21, 16, active ? '#3a2008' : '#f2d492');
  });
  text(ctx, d.lampMoved ? 'lamp moved' : 'move lamp free', lx, 502, 13, 'rgba(242,212,146,.9)', 'center', 400);
}

function intentLabel(intent) {
  return intent.kind === 'attack' ? `ATK ${intent.value}` : intent.kind === 'guard' ? `BLK +${intent.value}`
    : intent.kind === 'curse' ? 'CURSE' : 'LAMP!';
}

function drawFoes(ctx, run, ui) {
  const d = run.duel;
  for (const foe of d.foes) {
    if (foe.hp <= 0) continue;
    const x = LANE_X[foe.lane];
    const h = foe.boss ? 318 : 238;
    const bob = Math.sin(ui.time * 1.6 + foe.lane * 2) * 4;
    // cast shadow on the kelir, offset away from the lamp
    const off = (foe.lane - d.lamp) * 46;
    drawWayang(ctx, x + off, GROUND_Y, h * 1.06, foe.art, 'rgba(70,40,18,.30)', 'rgba(70,40,18,.16)', -1);
    drawWayang(ctx, x, GROUND_Y + bob, h, foe.art, foe.boss ? '#2b0d33' : '#241407', foe.boss ? '#e2483d' : '#d9a441', -1);
    // name plate, HP bar, block, status, intent card
    const pw = foe.boss ? 264 : 208;
    panel(ctx, x - pw / 2, 84, pw, 58, 'rgba(23,13,36,.88)', foe.boss ? '#e2483d' : '#d9a441');
    text(ctx, foe.name, x, 102, foe.boss ? 21 : 19, '#ffe9b8');
    rr(ctx, x - pw / 2 + 12, 118, pw - 24, 13, 6); ctx.fillStyle = '#3a2a18'; ctx.fill();
    rr(ctx, x - pw / 2 + 12, 118, (pw - 24) * Math.max(0, foe.hp / foe.maxHp), 13, 6);
    ctx.fillStyle = foe.hp / foe.maxHp > 0.35 ? '#c93a26' : '#ff7a3d'; ctx.fill();
    text(ctx, `${foe.hp} / ${foe.maxHp}`, x, 125, 12, '#fff');
    const tags = [foe.block ? `BLK ${foe.block}` : '', foe.burn ? `BURN ${foe.burn}` : '', foe.weak ? 'WEAK' : ''].filter(Boolean);
    tags.forEach((tag, i) => {
      const tw = 76, tx = x - (tags.length * tw + (tags.length - 1) * 8) / 2 + i * (tw + 8);
      panel(ctx, tx, 146, tw, 24, '#7c1d16', '#ffb63d');
      text(ctx, tag, tx + tw / 2, 159, 14, '#ffe9b8');
    });
    panel(ctx, x - 84, 176, 168, 62, '#fff8ea', '#b5341f');
    text(ctx, intentLabel(foe.intent), x, 196, 23, '#7c1d16');
    if (ui.selected !== null && ui.selected !== undefined) {
      const twin = mirrorLane(foe.lane);
      text(ctx, `twin → ${['LEFT', 'CENTRE', 'RIGHT'][twin]} ${Math.round(shadowStrength(d.lamp, foe.lane, run) * 100)}%`, x, 222, 16, '#7a2d8e');
    }
  }
  // mirror guide: the selected card strikes here AND in the mirrored lane
  if (ui.selected !== null && ui.selected !== undefined) {
    ctx.save();
    ctx.strokeStyle = 'rgba(122,45,142,.85)'; ctx.lineWidth = 4; ctx.setLineDash([12, 9]);
    ctx.beginPath(); ctx.moveTo(LANE_X[0], 392); ctx.quadraticCurveTo(640, 336, LANE_X[2], 392); ctx.stroke();
    ctx.setLineDash([]);
    for (const [ax, dir] of [[LANE_X[0], -1], [LANE_X[2], 1]]) {
      ctx.fillStyle = '#7a2d8e';
      ctx.beginPath(); ctx.moveTo(ax + dir * 16, 392); ctx.lineTo(ax - dir * 8, 380); ctx.lineTo(ax - dir * 8, 404); ctx.closePath(); ctx.fill();
    }
    panel(ctx, 520, 340, 240, 34, 'rgba(61,29,78,.94)', '#ffb63d');
    text(ctx, 'MIRRORED LANES', 640, 358, 18, '#ffe9b8');
    ctx.restore();
  }
  // the shadow twin mid-strike
  if (ui.twin && ui.twin.t < 1) {
    const x = LANE_X[ui.twin.lane];
    drawWayang(ctx, x + 58, GROUND_Y, 230, ui.twin.art, 'rgba(43,13,51,.55)', '#e2483d', ui.twin.lane === 0 ? 1 : -1, 0.85);
    panel(ctx, 452, 252, 376, 44, 'rgba(124,29,22,.94)', '#ffb63d');
    text(ctx, `SHADOW TWIN ×${ui.twin.strength.toFixed(2).replace(/0$/, '')}`, 640, 275, 27, '#ffe9b8');
  }
}

function drawHud(ctx, run, ui) {
  const d = run.duel;
  panel(ctx, 18, 14, 470, 40, 'rgba(23,13,36,.85)', 'rgba(217,164,65,.6)');
  text(ctx, `${ACTS[run.act].name} · Duel ${run.duelIndex + 1}/4${d.boss ? ' · BOSS' : ''}`, 34, 35, 17, '#f2d492', 'left');
  panel(ctx, 792, 14, 470, 40, 'rgba(23,13,36,.85)', 'rgba(217,164,65,.6)');
  text(ctx, `Skor ${run.score}   ·   Deck ${run.deck.length}   ·   Pusaka ${run.relics.length}`, 1246, 35, 17, '#f2d492', 'right');
  // opponent's hand: face-down intent cards across the top of the kelir
  const n = d.foes.filter((f) => f.hp > 0).length + 2;
  for (let i = 0; i < n; i++) drawCardBack(ctx, 556 + i * 36, 6, 42, (i - n / 2) * 0.09);
  // player vitals, energy oil, block
  panel(ctx, 18, 512, 196, 196, 'rgba(23,13,36,.9)', '#d9a441');
  text(ctx, 'DALANG (YOU)', 116, 538, 16, '#f2d492');
  text(ctx, `♥ ${run.hp} / ${run.maxHp}`, 116, 574, 32, run.hp <= 15 ? '#ff7a5c' : '#ffe9b8');
  rr(ctx, 38, 596, 156, 14, 7); ctx.fillStyle = '#3a2a18'; ctx.fill();
  rr(ctx, 38, 596, 156 * Math.max(0, run.hp / run.maxHp), 14, 7); ctx.fillStyle = '#c93a26'; ctx.fill();
  text(ctx, `Screen (block) ${d.block}`, 116, 634, 20, '#9fd0ff');
  for (let i = 0; i < Math.max(4, d.energy); i++) {
    ctx.beginPath(); ctx.arc(62 + i * 36, 676, 14, 0, 7);
    ctx.fillStyle = i < d.energy ? '#ffb63d' : 'rgba(255,182,61,.18)'; ctx.fill();
    ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; ctx.stroke();
  }
  text(ctx, 'Lamp Oil', 116, 700, 13, 'rgba(242,212,146,.8)', 'center', 400);
  // piles + end turn
  text(ctx, `Draw ${d.drawPile.length}`, 1134, 540, 17, '#f2d492');
  text(ctx, `Discard ${d.discard.length}`, 1134, 566, 17, 'rgba(242,212,146,.75)');
  drawCardBack(ctx, 1106, 452, 56, 0.08);
  button(ctx, END_TURN, 'END TURN', 'Enter ↵', ui.hoverEnd);
  if (ui.message) { panel(ctx, 340, 404, 600, 36, 'rgba(23,13,36,.88)', '#d9a441'); text(ctx, ui.message, 640, 423, 17, '#ffe9b8'); }
  if (run.relics.length) {
    run.relics.slice(-6).forEach((r, i) => {
      panel(ctx, 18 + i * 44, 462, 38, 38, 'rgba(61,29,78,.92)', '#d9a441');
      text(ctx, '◆', 37 + i * 44, 482, 20, '#f2d492');
    });
  }
}

function drawHand(ctx, run, ui) {
  const d = run.duel;
  d.hand.forEach((id, i) => {
    const card = cardById(id);
    const r = handRect(i, d.hand.length, ui.selected);
    const cost = d.firstCardFree ? 0 : card.cost;
    drawCard(ctx, card, r.x, r.y, r.w, { angle: r.angle, lift: ui.selected === i, affordable: cost <= d.energy });
    text(ctx, String(i + 1), r.x + r.w / 2, 706, 15, ui.selected === i ? '#ffb63d' : 'rgba(242,212,146,.7)');
  });
  if (ui.selected !== null && ui.selected !== undefined && d.hand[ui.selected]) {
    panel(ctx, 452, 404, 376, 36, 'rgba(23,13,36,.88)', '#d9a441');
    text(ctx, 'Click a lane - shadow strikes mirrored', 640, 423, 16, '#ffe9b8');
  }
}

function drawFloaters(ctx, ui) {
  for (const f of ui.floaters) {
    const y = f.y - f.t * 74;
    ctx.globalAlpha = Math.max(0, 1 - f.t);
    ctx.font = `700 ${f.size || 30}px Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,248,234,.9)'; ctx.strokeText(f.text, f.x, y);
    text(ctx, f.text, f.x, y, f.size || 30, f.color);
    ctx.globalAlpha = 1;
  }
}

export function drawDuel(ctx, run, ui) {
  ctx.save();
  if (ui.shake > 0) ctx.translate((Math.random() - 0.5) * ui.shake, (Math.random() - 0.5) * ui.shake);
  drawStage(ctx, run, ui);
  drawLamp(ctx, run, ui);
  drawFoes(ctx, run, ui);
  drawHud(ctx, run, ui);
  drawHand(ctx, run, ui);
  drawFloaters(ctx, ui);
  ctx.restore();
}

export function drawTitle(ctx, run, ui) {
  drawStage(ctx, run, ui);
  // giant hero + shadow twin framing the title
  drawWayang(ctx, 252, GROUND_Y, 330, 8, 'rgba(70,40,18,.35)', 'rgba(70,40,18,.2)', 1);
  drawWayang(ctx, 198, GROUND_Y, 346, 8, '#241407', '#d9a441', 1);
  drawWayang(ctx, 1082, GROUND_Y, 330, 30, 'rgba(43,13,51,.55)', '#e2483d', -1);
  drawWayang(ctx, 1028, GROUND_Y, 346, 30, '#2b0d33', '#e2483d', -1);
  text(ctx, 'KELIR', 640, 138, 104, '#7c1d16');
  panel(ctx, 442, 182, 396, 46, 'rgba(23,13,36,.88)', '#d9a441');
  text(ctx, 'SHADOW-TWIN CARD DUEL', 640, 206, 26, '#ffe9b8');
  panel(ctx, 372, 248, 536, 128, 'rgba(255,248,234,.92)', '#b5341f');
  text(ctx, 'Every card you play casts a shadow twin', 640, 278, 23, '#3a2410');
  text(ctx, 'into the mirrored lane. Move the lamp to aim it:', 640, 306, 21, '#3a2410', 'center', 400);
  text(ctx, 'aligned 100% · one step 70% · two steps 45%', 640, 334, 21, '#b5341f');
  text(ctx, '96 illustrated wayang cards · 5 lakon acts · 20 duels', 640, 406, 20, '#5a3410');
  text(ctx, '36 shadow foes · 5 dalang bosses · 48 pusaka relics · drafts', 640, 434, 20, '#5a3410');
  ACTS.forEach((a, i) => {
    panel(ctx, 190 + i * 182, 462, 168, 40, 'rgba(23,13,36,.85)', '#d9a441');
    text(ctx, a.en, 274 + i * 182, 483, 15, '#f2d492');
  });
  button(ctx, START_BTN, '▶  MULAI LAKON', 'click or press Enter · keys 1-5, Q/W/E, ←↓→', ui.hoverStart);
  text(ctx, 'Mouse + keyboard · M mute · a complete original card game, offline', 640, 656, 16, 'rgba(242,212,146,.85)', 'center', 400);
  drawFloaters(ctx, ui);
}

export function drawDraft(ctx, run, ui) {
  drawStage(ctx, run, ui);
  drawWayang(ctx, 150, GROUND_Y, 300, 11, '#241407', '#d9a441', 1);
  drawWayang(ctx, 1130, GROUND_Y, 300, 14, '#2b0d33', '#e2483d', -1);
  text(ctx, run.draft.bossWin ? 'BOSS KALAH! Pilih kartu + pusaka' : 'MENANG! Pilih 1 kartu untuk deck-mu', 640, 112, 36, '#7c1d16');
  text(ctx, `♥ ${run.hp}/${run.maxHp} · Skor ${run.score} · Deck ${run.deck.length} kartu · ${ACTS[run.act].name}`, 640, 146, 19, '#5a3410');
  run.draft.cards.forEach((id, i) => {
    const r = draftCardRect(i);
    const picked = ui.draftPick === i;
    drawCard(ctx, cardById(id), r.x, r.y - (picked ? 18 : 0), r.w, { lift: picked });
    if (picked) { rr(ctx, r.x - 6, r.y - 24, r.w + 12, r.h + 12, 18); ctx.strokeStyle = '#ffb63d'; ctx.lineWidth = 5; ctx.stroke(); }
    if (!run.draft.relics.length) text(ctx, `tekan ${i + 1}`, r.x + r.w / 2, r.y + r.h + 22, 16, '#5a3410');
  });
  if (run.draft.relics.length) {
    run.draft.relics.forEach((id, i) => {
      const relic = RELICS.find((r) => r.id === id);
      const r = draftRelicRect(i);
      panel(ctx, r.x, r.y, r.w, r.h, ui.relicPick === i ? '#3d1d4e' : 'rgba(23,13,36,.92)', '#d9a441');
      text(ctx, `◆ ${relic.name}`, r.x + r.w / 2, r.y + 28, 19, '#ffe9b8');
      text(ctx, relic.text, r.x + r.w / 2, r.y + 58, 14, '#f2d492', 'center', 400);
    });
    text(ctx, 'Pusaka relic — pilih satu juga', 640, 504, 18, '#ffe9b8');
  }
  const ready = ui.draftPick !== null && (!run.draft.relics.length || ui.relicPick !== null);
  button(ctx, { x: 520, y: 640, w: 240, h: 54 }, ready ? 'LANJUT ▶' : 'PILIH DULU', null, ready);
  drawFloaters(ctx, ui);
}

export function drawEnd(ctx, run, ui, won) {
  drawStage(ctx, run, ui);
  if (won) {
    drawWayang(ctx, 316, GROUND_Y, 330, 23, 'rgba(70,40,18,.35)', 'rgba(70,40,18,.2)', 1);
    drawWayang(ctx, 262, GROUND_Y, 346, 23, '#241407', '#d9a441', 1);
    drawWayang(ctx, 1018, GROUND_Y, 330, 15, '#2b0d33', '#e2483d', -1);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = ['#e2483d', '#d9a441', '#3fae6a', '#2e7fc2'][i % 4];
      const x = (i * 173 + ui.time * 40) % W, y = (i * 97 + ui.time * 90) % 520;
      ctx.fillRect(x, y, 9, 5);
    }
    text(ctx, 'LAKON TAMAT — MENANG!', 640, 128, 54, '#7c1d16');
    panel(ctx, 420, 168, 440, 150, 'rgba(255,248,234,.94)', '#d9a441');
    text(ctx, rating(run), 640, 206, 38, '#b5341f');
    text(ctx, `Skor akhir ${run.score} · ♥ ${run.hp}/${run.maxHp}`, 640, 248, 22, '#3a2410');
    text(ctx, `${run.wins} duel dimenangkan · ${run.shadowHits} pukulan bayangan`, 640, 280, 19, '#3a2410', 'center', 400);
  } else {
    drawWayang(ctx, 640, GROUND_Y, 360, 34, '#2b0d33', '#e2483d', -1);
    text(ctx, 'LAMPU PADAM — KALAH', 640, 128, 54, '#7c1d16');
    panel(ctx, 420, 168, 440, 150, 'rgba(255,248,234,.94)', '#b5341f');
    text(ctx, `Sampai ${ACTS[run.act].name}`, 640, 210, 24, '#3a2410');
    text(ctx, `Skor ${run.score} · ${run.wins} duel dimenangkan`, 640, 248, 22, '#3a2410');
    text(ctx, `${run.shadowHits} pukulan bayangan mendarat`, 640, 280, 19, '#3a2410', 'center', 400);
  }
  button(ctx, AGAIN_BTN, '↻  LAKON BARU', 'click or press Enter', ui.hoverStart);
  drawFloaters(ctx, ui);
}
