[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/nusacreativenetwork/kelir-shadow-twin-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/nusacreativenetwork/kelir-shadow-twin-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# KELIR — Shadow-Twin Card Duel

**Every card you play strikes twice: once where you aim it, and once by its
shadow twin in the mirrored lane. Move the lamp to aim the shadow.**

A complete wayang kulit (Indonesian shadow-puppet) deckbuilder:
**96 illustrated cards · 5 lakon acts · 20 duels · 36 shadow foes ·
5 dalang bosses · 48 pusaka relics · a draft after every duel ·
4 elements · telegraphed enemy intents · generative gamelan music ·
fully offline, zero image/audio files.**

## The twist

You are the dalang. Foes stand in three lanes behind the backlit kelir screen.
Every card you play is repeated by its **shadow twin** in the mirrored lane
(left ↔ right, centre stays), at a strength set by how close the **lamp**
stands to that mirrored lane: aligned 100%, one step 70%, two steps 45%.
You may move the lamp once per turn for free — and dalang bosses shove it —
so every hand is a decision: play now, or re-aim the shadow first?

Four elements (Api/Fire, Air/Water, Angin/Wind, Tanah/Earth), told apart by
colour and shape, add burn, weaken, lane-shoves and screen. Foes telegraph
their intent (attack / guard / curse / lamp-shove) so you can counter them.
Win duels to draft 1 of 3 cards; beat a boss to also take a pusaka relic.
Finish all 5 acts for a rating from D—Penonton to S—Dalang Agung; lose and
the lamp goes out.

## Play

Keyboard + mouse, fully offline, no network requests, no image or audio
files: every wayang figure is drawn procedurally and the gamelan
(saron/kempul/gong) is synthesised with WebAudio.

- Click a card (or keys `1`–`8`), then click a lane (or `←` `↓` `→`)
- `Q` / `W` / `E` move the lamp · `Enter` end turn · `M` mute

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Self-test (plays 12 full campaigns with a greedy bot):
open `http://localhost:8080/?autotest=1`.
Screenshot staging: `?shot=cover|title|draft|win|lose`.

## Layout

- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)
- `vendor/makefun-game.ts` — kit library, unchanged
- `game/src/data.js` — 96 cards, 36 foes, 5 bosses, 48 relics, 5 acts
- `game/src/world.js` — pure duel simulation (shadow twin, lamp, intents, draft)
- `game/src/art.js` — procedural wayang illustration + card rendering
- `game/src/render.js` — stage, HUD, hand, title / draft / win / loss screens
- `game/src/audio.js` — generative gamelan
- `game/src/main.js` — input, animation, staging, autotest

MIT licensed. Original idea, art, names and music.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
