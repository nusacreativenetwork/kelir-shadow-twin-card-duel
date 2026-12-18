// Procedural wayang-kulit illustration: every card and foe is drawn from a
// silhouette recipe (headdress, nose, arms, weapon, skirt pattern) seeded by
// its art index, so all 96 cards carry a distinct figure with no image files.
import { ELEMENTS } from './data.js';

export const elementOf = (id) => ELEMENTS.find((e) => e.id === id);
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const seeded = (n) => { let s = (n * 2654435761) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

// One shadow-puppet figure standing at (x, groundY), height h, facing dir (1/-1).
export function drawWayang(ctx, x, groundY, h, art, color, accent, dir = 1, alpha = 1) {
  const rnd = seeded(art + 7);
  const u = h / 100;
  ctx.save(); ctx.translate(x, groundY); ctx.scale(dir * u, u); ctx.globalAlpha = alpha;
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round';
  const bulk = 0.8 + rnd() * 0.55;           // slim hero to hulking raksasa
  const crown = (art + ((rnd() * 3) | 0)) % 5;
  const weapon = art % 4;
  // skirt / sarong with batik dots
  ctx.beginPath();
  ctx.moveTo(-13 * bulk, -52); ctx.lineTo(13 * bulk, -52); ctx.lineTo(17 * bulk, 0); ctx.lineTo(-17 * bulk, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = accent;
  for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-13 + rnd() * 26, -46 + rnd() * 40, 1.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = color;
  // torso, leaning into the pose
  ctx.beginPath();
  ctx.moveTo(-11 * bulk, -52); ctx.quadraticCurveTo(-13 * bulk, -78, -6, -86);
  ctx.lineTo(8, -86); ctx.quadraticCurveTo(14 * bulk, -70, 11 * bulk, -52); ctx.closePath(); ctx.fill();
  // long jointed arms: front arm raised with weapon, back arm swept low
  ctx.lineWidth = 5.5;
  ctx.beginPath(); ctx.moveTo(6, -82); ctx.quadraticCurveTo(24, -88, 30, -72); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -80); ctx.quadraticCurveTo(-24, -66, -30, -46); ctx.stroke();
  ctx.lineWidth = 3;
  if (weapon === 0) { ctx.beginPath(); ctx.moveTo(30, -72); ctx.quadraticCurveTo(44, -84, 40, -98); ctx.quadraticCurveTo(34, -86, 30, -72); ctx.fill(); } // kris
  if (weapon === 1) { ctx.beginPath(); ctx.moveTo(30, -72); ctx.lineTo(52, -96); ctx.stroke(); ctx.beginPath(); ctx.moveTo(52, -96); ctx.lineTo(44, -94); ctx.lineTo(50, -86); ctx.closePath(); ctx.fill(); } // spear
  if (weapon === 2) { ctx.beginPath(); ctx.arc(36, -80, 11, -1.2, 1.2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(30, -90); ctx.lineTo(30, -70); ctx.stroke(); } // bow
  if (weapon === 3) { ctx.beginPath(); ctx.arc(34, -74, 9, 0, 7); ctx.fill(); ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(34, -74, 4, 0, 7); ctx.fill(); ctx.fillStyle = color; } // gong shield
  // head in profile with a long wayang nose
  ctx.beginPath();
  ctx.moveTo(-7, -86); ctx.quadraticCurveTo(-11, -100, -2, -104);
  ctx.lineTo(6, -102); ctx.lineTo(15, -96); ctx.lineTo(7, -93); ctx.lineTo(8, -88);
  ctx.quadraticCurveTo(2, -84, -7, -86); ctx.closePath(); ctx.fill();
  // headdress: five crowns from village cap to towering supit urang
  ctx.beginPath();
  if (crown === 0) { ctx.moveTo(-8, -102); ctx.quadraticCurveTo(0, -116, 10, -103); ctx.lineTo(2, -100); }
  if (crown === 1) { ctx.moveTo(-9, -100); ctx.quadraticCurveTo(-14, -128, 4, -140); ctx.quadraticCurveTo(2, -118, 9, -102); }
  if (crown === 2) { for (let i = 0; i < 5; i++) { const a = -2.4 + i * 0.5; ctx.moveTo(0, -102); ctx.lineTo(Math.cos(a) * 20, -102 + Math.sin(a) * 20); ctx.lineTo(3, -100); } }
  if (crown === 3) { ctx.moveTo(-8, -101); ctx.lineTo(-16, -122); ctx.lineTo(-4, -108); ctx.lineTo(4, -126); ctx.lineTo(8, -104); }
  if (crown === 4) { ctx.moveTo(-9, -100); ctx.quadraticCurveTo(14, -112, 16, -92); ctx.quadraticCurveTo(4, -98, -2, -99); }
  ctx.closePath(); ctx.fill();
  // gold trim: sash, ear disc, eye
  ctx.strokeStyle = accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-12 * bulk, -54); ctx.lineTo(12 * bulk, -54); ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath(); ctx.arc(-2, -95, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -98, 1.5, 0, 7); ctx.fill();
  ctx.restore();
}

export function drawElementShape(ctx, shape, x, y, r, color) {
  ctx.save(); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.translate(x, y);
  ctx.beginPath();
  if (shape === 'triangle') { ctx.moveTo(0, -r); ctx.lineTo(r, r * 0.8); ctx.lineTo(-r, r * 0.8); }
  if (shape === 'drop') { ctx.moveTo(0, -r); ctx.quadraticCurveTo(r, r * 0.2, 0, r); ctx.quadraticCurveTo(-r, r * 0.2, 0, -r); }
  if (shape === 'diamond') { ctx.moveTo(0, -r); ctx.lineTo(r * 0.75, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.75, 0); }
  ctx.closePath(); ctx.fill();
  if (shape === 'spiral') { ctx.lineWidth = r * 0.42; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0.4, 5.4); ctx.stroke(); }
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' '); let line = ''; let lines = 0;
  for (const w of words) {
    if (ctx.measureText(`${line} ${w}`).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH); lines++; line = w;
      if (lines >= maxLines) return;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}

// A full illustrated card. (x,y) top-left, w width; height = w*1.42.
export function drawCard(ctx, card, x, y, w, opts = {}) {
  const h = w * 1.42;
  const el = elementOf(card.element);
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = opts.lift ? 26 : 10; ctx.shadowOffsetY = opts.lift ? 14 : 5;
  rr(ctx, x, y, w, h, w * 0.07); ctx.fillStyle = '#f7ead2'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  rr(ctx, x, y, w, h, w * 0.07); ctx.strokeStyle = el.dark; ctx.lineWidth = Math.max(2, w * 0.022); ctx.stroke();
  // element banner + batik corner pattern
  ctx.save(); rr(ctx, x + 3, y + 3, w - 6, h * 0.16, w * 0.05); ctx.clip();
  ctx.fillStyle = el.color; ctx.fillRect(x, y, w, h * 0.18);
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(x + (i + 0.5) * w / 8, y + h * 0.075, w * 0.028, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = '#fff8ea'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.max(10, w * 0.088)}px Georgia, serif`;
  ctx.fillText(card.name, x + w / 2, y + h * 0.082, w * 0.9);
  // illustration window: backlit kelir with the figure and its shadow twin
  const iy = y + h * 0.185, ih = h * 0.42;
  const grad = ctx.createRadialGradient(x + w / 2, iy + ih * 0.55, 4, x + w / 2, iy + ih * 0.55, w * 0.62);
  grad.addColorStop(0, '#ffe9b8'); grad.addColorStop(1, '#e8b96f');
  rr(ctx, x + w * 0.06, iy, w * 0.88, ih, w * 0.04); ctx.fillStyle = grad; ctx.fill();
  ctx.save(); rr(ctx, x + w * 0.06, iy, w * 0.88, ih, w * 0.04); ctx.clip();
  drawWayang(ctx, x + w * 0.62, iy + ih * 0.97, ih * 0.86, card.art, 'rgba(60,35,20,.38)', 'rgba(60,35,20,.2)', -1);
  drawWayang(ctx, x + w * 0.42, iy + ih * 0.97, ih * 0.92, card.art, '#241407', '#d9a441', 1);
  ctx.restore();
  rr(ctx, x + w * 0.06, iy, w * 0.88, ih, w * 0.04); ctx.strokeStyle = 'rgba(90,55,20,.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  // cost gem, element shape, power
  ctx.beginPath(); ctx.arc(x + w * 0.14, y + h * 0.185, w * 0.105, 0, 7);
  ctx.fillStyle = opts.affordable === false ? '#8a7a63' : '#274b73'; ctx.fill();
  ctx.strokeStyle = '#f7ead2'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `800 ${w * 0.13}px Georgia, serif`;
  ctx.fillText(String(card.cost), x + w * 0.14, y + h * 0.19);
  drawElementShape(ctx, el.shape, x + w * 0.87, y + h * 0.185, w * 0.07, el.color);
  ctx.fillStyle = el.dark; ctx.font = `700 ${Math.max(10, w * 0.082)}px Georgia, serif`;
  ctx.fillText(`${card.kind.toUpperCase()} · ${el.name} ${el.en}`, x + w / 2, y + h * 0.645, w * 0.92);
  ctx.fillStyle = '#3a2410'; ctx.font = `${Math.max(9, w * 0.072)}px Georgia, serif`;
  wrapText(ctx, card.text, x + w / 2, y + h * 0.705, w * 0.8, h * 0.058, 4);
  // big readable power number
  ctx.beginPath(); ctx.arc(x + w * 0.86, y + h * 0.93, w * 0.1, 0, 7);
  ctx.fillStyle = card.kind === 'strike' ? '#b5341f' : card.kind === 'guard' ? '#274b73' : card.kind === 'heal' ? '#2e7d4f' : '#7a4a9e';
  ctx.fill(); ctx.strokeStyle = '#f7ead2'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `800 ${w * 0.12}px Georgia, serif`;
  ctx.fillText(String(card.power), x + w * 0.86, y + h * 0.935);
  ctx.fillStyle = '#8a6a35'; ctx.font = `italic ${Math.max(9, w * 0.07)}px Georgia, serif`; ctx.textAlign = 'left';
  ctx.fillText(card.rarity, x + w * 0.08, y + h * 0.935);
  ctx.restore();
  return h;
}

export function drawCardBack(ctx, x, y, w, angle = 0) {
  const h = w * 1.42;
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(angle); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  rr(ctx, 0, 0, w, h, w * 0.07); ctx.fillStyle = '#3d1d4e'; ctx.fill();
  ctx.shadowBlur = 0;
  rr(ctx, w * 0.06, h * 0.04, w * 0.88, h * 0.92, w * 0.05); ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 2; ctx.stroke();
  drawWayang(ctx, w * 0.5, h * 0.88, h * 0.62, 11, '#d9a441', '#f2d492', 1);
  ctx.fillStyle = '#f2d492'; ctx.textAlign = 'center'; ctx.font = `700 ${w * 0.16}px Georgia, serif`;
  ctx.fillText('KELIR', w / 2, h * 0.16);
  ctx.restore();
}
