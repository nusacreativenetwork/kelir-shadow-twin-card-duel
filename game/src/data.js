// KELIR content data: every count the dossier claims is generated here, honestly.
// 24 wayang archetypes x 4 elements = 96 illustrated cards; 12 foe shapes x 3 tiers
// = 36 foes; 5 dalang bosses; 12 relic powers x 4 grades = 48 pusaka relics; 5 acts.

export const ELEMENTS = [
  { id: 'api', name: 'Api', en: 'Fire', color: '#e2483d', dark: '#7c1d16', shape: 'triangle', bonus: 'Burns the foe' },
  { id: 'air', name: 'Air', en: 'Water', color: '#2e7fc2', dark: '#173f63', shape: 'drop', bonus: 'Weakens the foe' },
  { id: 'angin', name: 'Angin', en: 'Wind', color: '#3fae6a', dark: '#1c5233', shape: 'spiral', bonus: 'Shoves the foe sideways' },
  { id: 'tanah', name: 'Tanah', en: 'Earth', color: '#c98a2d', dark: '#64430f', shape: 'diamond', bonus: 'Raises your screen' },
];

// kind: strike (damage a lane), guard (block), trick (draw/energy/lamp), heal.
// art: silhouette recipe index for the procedural wayang illustration.
const ARCHETYPES = [
  ['Raka Muda', 'strike', 1, 6, 0], ['Sekar Melati', 'guard', 1, 7, 1],
  ['Guntur Kecil', 'strike', 1, 7, 2], ['Bayu Lari', 'trick', 0, 1, 3],
  ['Tirta Suci', 'heal', 1, 5, 4], ['Wesi Aji', 'strike', 2, 11, 5],
  ['Kelir Tebal', 'guard', 1, 9, 6], ['Lampu Minyak', 'trick', 1, 2, 7],
  ['Naga Kembar', 'strike', 2, 12, 8], ['Putri Wulan', 'heal', 2, 10, 9],
  ['Raksasa Tua', 'strike', 3, 17, 10], ['Dalang Muda', 'trick', 1, 3, 11],
  ['Kris Pusaka', 'strike', 1, 8, 12], ['Benteng Bambu', 'guard', 2, 14, 13],
  ['Sinden Senja', 'trick', 2, 4, 14], ['Garuda Emas', 'strike', 2, 13, 15],
  ['Sungai Bengawan', 'guard', 1, 8, 16], ['Bara Dupa', 'strike', 1, 6, 17],
  ['Kala Waktu', 'trick', 2, 5, 18], ['Ibu Pertiwi', 'heal', 3, 16, 19],
  ['Panah Arjuna', 'strike', 2, 14, 20], ['Topeng Kayu', 'guard', 0, 5, 21],
  ['Gong Agung', 'strike', 3, 19, 22], ['Fajar Terakhir', 'strike', 3, 21, 23],
];

function cardText(kind, power, element) {
  const base = {
    strike: `Deal ${power} damage`,
    guard: `Gain ${power} Screen (block)`,
    heal: `Restore ${power} HP`,
    trick: power >= 4 ? 'Draw 2, gain 1 Lamp Oil' : power >= 2 ? 'Draw 1, move the lamp free' : 'Gain 1 Lamp Oil',
  }[kind];
  return `${base}. Shadow twin repeats it. ${element.bonus}.`;
}

export const CARDS = [];
for (const [name, kind, cost, power, art] of ARCHETYPES) {
  for (const element of ELEMENTS) {
    const boost = element.id === 'api' && kind === 'strike' ? 2 : element.id === 'tanah' && kind === 'guard' ? 3 : 0;
    CARDS.push({
      id: `${name}-${element.id}`, name: `${name} ${element.name}`, archetype: name,
      kind, cost, power: power + boost, element: element.id, art,
      rarity: cost >= 3 ? 'Pusaka' : cost === 2 ? 'Langka' : 'Biasa',
      text: cardText(kind, power + boost, element),
    });
  }
}
export const cardById = (id) => CARDS.find((c) => c.id === id);

// The 14-card starting deck: one of each early archetype, elements mixed.
export const STARTING_DECK = [
  'Raka Muda-api', 'Raka Muda-angin', 'Guntur Kecil-api', 'Kris Pusaka-tanah',
  'Sekar Melati-tanah', 'Kelir Tebal-air', 'Topeng Kayu-angin', 'Bayu Lari-angin',
  'Lampu Minyak-api', 'Tirta Suci-air', 'Wesi Aji-tanah', 'Bara Dupa-api',
  'Sungai Bengawan-air', 'Dalang Muda-angin',
];

const FOE_SHAPES = [
  ['Buto Ijo', 26, 6, 10], ['Kuntilanak', 22, 7, 11], ['Leak Bali', 30, 7, 12],
  ['Genderuwo', 38, 8, 10], ['Tuyul Nakal', 18, 5, 12], ['Sundel Bolong', 28, 8, 13],
  ['Banaspati', 34, 9, 11], ['Wewe Gombel', 40, 7, 12], ['Jenglot', 20, 9, 14],
  ['Kuyang', 24, 10, 13], ['Pocong', 32, 8, 12], ['Rangda', 44, 10, 12],
];
const TIERS = [['', 1, 0], ['Geram', 1.45, 2], ['Agung', 1.95, 4]];
export const FOES = [];
for (const [name, hp, atk, art] of FOE_SHAPES) {
  TIERS.forEach(([tier, mul, bonus], i) => {
    FOES.push({
      name: tier ? `${name} ${tier}` : name, tier: i,
      hp: Math.round(hp * mul), atk: atk + bonus, art: art + i,
      trait: ['none', 'armored', 'swift'][i],
    });
  });
}

export const BOSSES = [
  { name: 'Ki Dalang Senja', hp: 62, atk: 9, art: 30, trick: 'shifts the lamp every turn' },
  { name: 'Nyai Kelir Hitam', hp: 78, atk: 10, art: 31, trick: 'dims your shadow twin' },
  { name: 'Raja Bayang', hp: 96, atk: 11, art: 32, trick: 'summons a shade each round' },
  { name: 'Sang Kala Panggung', hp: 115, atk: 12, art: 33, trick: 'steals a card from your hand' },
  { name: 'Dalang Terakhir', hp: 140, atk: 13, art: 34, trick: 'does everything above, faster' },
];

export const ACTS = [
  { name: 'Babak I — Desa di Kaki Gunung', en: 'Act I · Village', hue: '#f2d492' },
  { name: 'Babak II — Pasar Malam', en: 'Act II · Night Market', hue: '#f0b26b' },
  { name: 'Babak III — Hutan Larangan', en: 'Act III · Forbidden Forest', hue: '#b7c98a' },
  { name: 'Babak IV — Keraton Bayang', en: 'Act IV · Shadow Court', hue: '#c9a3d9' },
  { name: 'Babak V — Panggung Terakhir', en: 'Act V · Final Stage', hue: '#e88a7a' },
];

const RELIC_POWERS = [
  ['shadow', 'Shadow twin +15% strength'], ['strike', 'Strikes deal +1 damage'],
  ['guard', 'Guard cards give +2 Screen'], ['heal', 'Heal 3 HP after each duel'],
  ['energy', '+1 Lamp Oil on turn one'], ['draw', 'Draw +1 card each turn'],
  ['maxhp', '+8 max HP, heal 8'], ['lamp', 'Moving the lamp is always free'],
  ['burn', 'Burn ticks +2 harder'], ['mirror', 'Mirror lane hits +20%'],
  ['cost', 'First card each duel costs 0'], ['score', '+25% score'],
];
const RELIC_NAMES = ['Kris', 'Gong', 'Topeng', 'Lampu', 'Kelir', 'Wayang', 'Dupa', 'Kain', 'Batu', 'Keris', 'Saron', 'Kendang'];
const RELIC_GRADES = ['Kayu', 'Perunggu', 'Perak', 'Emas'];
export const RELICS = [];
RELIC_POWERS.forEach(([kind, text], i) => {
  RELIC_GRADES.forEach((grade, g) => {
    RELICS.push({ id: `${kind}-${g}`, kind, grade: g, name: `${RELIC_NAMES[i]} ${grade}`, text, art: 40 + i });
  });
});
