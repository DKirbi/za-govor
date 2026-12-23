# Signature cards: what the game needs from the art

**Status:** all 45 paintings are in the game since 0.46.0 (23 Dec 2026), exported by `tools/art_collection_cards.py` from
`art/manifests/signature-cards.json`.

## The rule (CONFIRMED, Game Director, 22 Dec 2026)

- Four paintings for each hero: the hero's card and **one for each skill**. Not one for each stopnja.
- A signature card shows the skill at stopnja 3, its strongest form.
- **Martin Krpan, Kmečka moč: sacks of salt**, not the boulder.
- The front carries only the painting, the skill's name and the hero's name. The game draws the names, the gold frame and the plate: **no text, no frame, no rounded corners in the painting**.

## Format

| | |
| --- | --- |
| Painting's window on the card | about 324 × 410 on a computer, 280 × 400 on a phone |
| Master | portrait **2:3**, 1024 × 1536 PNG (delivered so; first asked for as 4:5) |
| Export | 640 × 960 WebP, about 75 KB (45 of them: 3.4 MB) |
| Safe area | the hero's face and the weapon within the middle 80 % of the width; a phone crops the sides; the lower fifth lies under the plate |

## How the game finds them

`art/exports/characters/signature-cards.json`, keyed by hero id and skill number, the numbers in the order of `moves` in `src/game.js`:

```json
{
  "krpan:2": {
    "card": "art/exports/characters/martin-krpan/folk-art/signature/kmecka-moc/card.webp",
    "alt": "Martin Krpan hurls two sacks of salt at armed men."
  }
}
```

The index is written by the export tool; `python3 build.py` asks for all 45. A replaced painting needs `python3
tools/art_collection_cards.py`, and a new tracing in `src/foil.js`.

Hero ids: krpan, jurij, kurent, kresnik, matjaz, erazem, klepec, vida, ajda, perun, svarog, mokos, dazbog, stribog, veles.

The hero's card reads `character-cards.json` as before; its window is about 316 × 186, so the 3:2 paintings fit as they are.

## Decided

- **The shine** is drawn by the game over the painting: two traced paths for each card and a moving light (`src/foil.js`,
  from Codex's prototype). No mask files.
- **The battle shows no cards** (Game Director, 23 Dec 2026).
