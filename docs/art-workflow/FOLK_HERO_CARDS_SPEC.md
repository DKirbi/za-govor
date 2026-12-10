# Folk hero cards: art spec for Codex

**Status:** PARTLY DELIVERED — written by Claude (Lead Developer) on 8 Dec 2026 for the Game Director to brief Codex. The game is
ready for the art; no hero card painting exists in the repository yet (checked on `main` and every branch on 8 Dec 2026:
only skill cards and Krpan's mare-lift illustration). Format choices below are **PROPOSED** until the Game Director
approves them.

**Art:** Codex. **Export, wiring and tests:** Claude. Codex commits masters and a manifest only, never `art/exports/`,
`src/` or `dist/` (as in the other art specs).

**Update 10 Dec 2026 (v0.41.0):** 2 of 15 delivered, approved and in the game: Martin Krpan and Peter Klepec (PR #78).
Export: `tools/art_hero_cards.py`. On the full-screen card the plate stands under the painting, not over it. The text
below is the original brief.

## Why the game needs them

The hero's card is the first thing the player sees of a hero (Game Director, 8 Dec 2026): the first time a hero comes
into the party (the starter as a journey begins, a hero who joins on the road or at a shrine) their card flashes in over
the whole screen, the game holds, and Enter or a click beside it goes on. The same card is the front of the hero's flip
card on the hero screen (*Srečanje na poti*, *Po bitki*, *Dosežki in junaki*).

Today both show the **prototype board**: an SVG drawn in code (`CardArt` in `src/game.js`), 240 × 104, with a paper
plate under it. Codex's hero cards replace that board everywhere, so the heroes match the painted skill cards. When the
art lands, only `heroCardArt()` in `src/achievements.js` and the hero screen's card front change.

## One card per hero (15)

| Priority | Hero (game id) | Folder under `art/source/characters/` | Reviewed spec |
|---|---|---|---|
| 1 | Martin Krpan (`krpan`) | `martin-krpan` | [`docs/characters/martin-krpan`](../characters/martin-krpan) |
| 1 | Zeleni Jurij (`jurij`) | `zeleni-jurij` | none yet |
| 1 | Kurent (`kurent`) | `kurent` | [`docs/characters/kurent`](../characters/kurent) |
| 2 | Kresnik (`kresnik`) | `kresnik` | [`docs/characters/kresnik`](../characters/kresnik) |
| 2 | Kralj Matjaž (`matjaz`) | `kralj-matjaz` | [`docs/characters/kralj-matjaz`](../characters/kralj-matjaz) |
| 2 | Erazem Predjamski (`erazem`) | `erazem-predjamski` | [`docs/characters/erazem-predjamski`](../characters/erazem-predjamski) |
| 2 | Lepa Vida (`vida`) | `lepa-vida` | [`docs/characters/lepa-vida`](../characters/lepa-vida) |
| 2 | Ajdovska deklica (`ajda`) | `ajdovska-deklica` | [`docs/characters/ajdovska-deklica`](../characters/ajdovska-deklica) |
| 2 | Peter Klepec (`klepec`) | `peter-klepec` | none yet |
| 3 | Perun, Svarog, Mokoš, Veles, Dažbog, Stribog | `perun`, `svarog`, `mokos`, `veles`, `dazbog`, `stribog` | none yet |

Priority 1 are the three starters: every new player meets one of them first.

Who each hero is, in the game's own words, is the back of their card (`LORE` in `src/game.js` and `src/journey.js`) and
the subtitle in `CHARS` (`src/game.js`). Paint from those and from the reviewed specs; where a hero has no reviewed spec,
keep the folklore restrained and note in the manifest which details are the game's own fiction (as for the skill
cards).

## What a hero card shows (PROPOSED)

- **The hero, not an action.** A calm, full-figure or three-quarter portrait in their own place: Krpan with his mare and
  salt on a karst road, Kurent on the Ptuj plain in snow, Kralj Matjaž under Peca. The skill cards already show the
  actions; the hero card is who they are.
- **Readable silhouette first**, the place second. The hero stays recognisable as the same person as on their three skill
  cards (costume, props, colours).
- **The same painted folk-card style** as the 24 skill cards (`art/manifests/folk-skill-cards.json`,
  `FOLK_SKILL_CARDS_SPEC.md`): flat colour, dark outlines, warm folk palette, modest texture, no ornate gallery finish.
- **No text in the art.** The game sets the name, subtitle and skills on a plate over the bottom of the card, as on the
  skill cards (the bottom fifth of the image stays calm enough for white text on a dark gradient).
- **Gods** keep their signs (lightning, anvil, spindle, horns, sun, wind) and are shown as figures, as on their future
  skill cards (`CODEX_ART_BACKLOG.md` §A).

## Format and delivery

- **Master:** 1536 × 1024 PNG, RGB, no alpha (3:2 landscape, the size of the skill-card masters and of the card window
  on screen). *PROPOSED* — if the Game Director prefers a portrait card to set heroes apart from skills, say so before
  painting: the card window would change with it.
- **Path:** `art/source/characters/<folder>/folk-art/hero-card/hero-card-concept.png`
- **Manifest:** `art/manifests/folk-hero-cards.json`, one entry per hero, in the form of
  `art/manifests/zeleni-jurij-skill-cards.json`: `hero` (game id), `file`, `width`, `height`, `format`, `colorMode`,
  `alpha`, `scene` (one line), `folkloreNotes` (what is tradition, what is the game's fiction), `approvalState`.
- Claude then exports each to `art/exports/characters/<folder>/folk-art/hero-card/card.webp` (768 × 512, as the skill
  cards), indexes them in `art/exports/characters/hero-cards.json`, inlines them in the build and swaps the prototype
  board for the painting on the encounter card and the hero screen. A hero without a painting keeps the prototype board
  until theirs arrives.
