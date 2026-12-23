# Signature cards: what the game needs from the art

**Status:** the logic is in the game since 0.45.0 (PR #85). The paintings are Codex's; until they arrive the skill's battle painting stands in, whole, on a blurred copy of itself.

## The rule (CONFIRMED, Game Director, 22 Dec 2026)

- Four paintings for each hero: the hero's card and **one for each skill**. Not one for each stopnja.
- A signature card shows the skill at stopnja 3, its strongest form.
- **Martin Krpan, Kmečka moč: sacks of salt**, not the boulder.
- The front carries only the painting, the skill's name and the hero's name. The game draws the names, the gold frame and the plate: **no text, no frame, no rounded corners in the painting**.

## Format

| | |
| --- | --- |
| Painting's window on the card | about 324 × 410 on a computer, 280 × 400 on a phone |
| Master | portrait **4:5**, at least 1024 × 1280 PNG |
| Export | 640 × 800 WebP, about 60–90 KB (45 of them: about 3–4 MB in the build) |
| Safe area | the hero's face and the weapon within the middle 80 % of the width; a phone crops the sides |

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

`python3 build.py` puts in whatever the file lists and says how many of the 45 there are; the rest keep the stand-in. No code change is needed.

Hero ids: krpan, jurij, kurent, kresnik, matjaz, erazem, klepec, vida, ajda, perun, svarog, mokos, dazbog, stribog, veles.

The hero's card reads `character-cards.json` as before; its window is about 316 × 186, so the 3:2 paintings fit as they are.

## OPEN

- **The shine** on a weapon or an object: painted in, or a separate mask the game can animate. A mask would be a transparent WebP of the same size as the painting, white where it shines; the game has no code for it yet.
- Whether the battle boards keep today's skill paintings or use the signature paintings.
