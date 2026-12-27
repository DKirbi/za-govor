# Signature cards: what the game needs from the art

**Status:** all 45 paintings are in the game since 0.46.0 (23 Dec 2026), exported by `tools/art_collection_cards.py` from
`art/manifests/signature-cards.json`.

## The rule (CONFIRMED, Game Director, 22 Dec 2026)

- Four paintings for each hero: the hero's card and **one for each skill**. Not one for each stopnja.
- A signature card shows the skill at stopnja 3, its strongest form.
- **Martin Krpan, Kmečka moč: sacks of salt**, not the boulder.
- **The card's design is Codex's too** (Game Director, 23 Dec 2026): frames, plates, seals, sprites, backs and backdrop, from
  `art/previews/characters/martin-krpan/signature`. The game draws them (`src/cards.css`), so a painting still has **no text, no
  frame, no rounded corners**. A change to the prototype's design is a change for the game: say so in the pull request.

## Format

| | |
| --- | --- |
| Painting's window on the card | the whole 2:3 painting, 92 % of the card's width; the plate covers its lower fifth |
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

The hero's card reads `hero-covers.json` (key `…0` of the manifest, 768 × 512), written by the same tool. The story paintings of
`character-cards.json` are in *Junaki → Več o junaku*. The skill and rank sprites are read from `art/exports/ui/cards`; the words of
folklore from `data/deck.json`; what a skill does always from the game (`SIGN_LINE` in `src/cards.js`, the kits).

## Decided

- **The shine** is drawn by the game over the painting: two traced paths for each card and a moving light (`src/foil.js`,
  from Codex's prototype). No mask files.
- **The battle shows no cards** (Game Director, 23 Dec 2026).
