# Martin Krpan in the painted landscapes

**Proposed art study** based on [main at 7ef8378](https://github.com/DKirbi/za-govor/commit/7ef8378c52492fe2c3ab729fd13c3f1c038de07a). The game still uses its pixel sheets.

[Open the interactive preview](preview.html) locally. Choose **Compare** to put the old and new artwork next to each other. Select **48 px** or **96 px** to judge how clearly the figure reads in combat. Pan across any of the ten painted regions. The caption reports the actual frame size when a narrow screen limits the detail view.

![Martin Krpan standing and striking with his limewood cudgel at Bled](bled.png)

The broad hat, dark moustache, red sash and warm brown clothing follow the [Lipov kij painting](../../../art/source/characters/martin-krpan/folk-art/skills/lipov-kij/skill-card-concept.png). The small tied sack keeps the salt trade visible in both poses. The raised two-handed strike follows the card. The pixel attack shows the end of a downward swing.

## In-game scale

These captures use a temporary copy of the main build with only Krpan's sprite URL and image smoothing overridden in the browser. The demo page above uses the original WebP layers, fixed battle framing and a manual pan. It leaves out passing trees and the battle overlay so the figure can be judged against the paint.

| [Desktop idle · 96 CSS px](desktop-idle.png) | [Phone attack · 48 CSS px](phone-attack.png) |
| --- | --- |
| ![Krpan opposite Škrat at Ptuj on desktop](desktop-idle.png) | ![Krpan attacking at Ptuj in a phone viewport](phone-attack.png) |

The [transparent source](../../../art/source/characters/martin-krpan/folk-art/gameplay/idle-attack.png) has an uneven gutter. The [WebP strip](../../../art/exports/characters/martin-krpan/folk-art/gameplay/idle-attack.webp) packs two 240 × 240 frames on a common baseline. Use the [manifest](../../../art/manifests/martin-krpan-folk-gameplay.json) for the exact rectangles. The character keeps a logical frame size of 48. The existing attack animation switches from the left half to the right half and back.

## Pixel art on main

[Characters, enemies, shrines and objects](main-sprites.png) shows all **38 distinct two-frame sheets** plus the five regional variants. Labels include the source keys. [Items, signs and effects](main-details.png) shows **25 item icons**, **9 supporting images** and **19 pixel icons** for roles, effects and stat changes.

| Group | Sheets | Source |
| --- | ---: | --- |
| Folk heroes | 9 | `krpan`, `jurij`, `kurent`, `kresnik`, `matjaz` in [game.js](../../../src/game.js). `erazem`, `klepec`, `vida`, `ajda` in [art-extra.js](../../../src/art-extra.js) |
| Gods | 6 | `perun`, `svarog`, `mokos`, `dazbog`, `stribog`, `veles` in `game.js`. [Shrine challenges](../../../src/shrines.js) reuse them with a glow |
| Enemies and bosses | 6 | `skrat`, `mora`, `volkodlak`, `vila`, `povodni`, `lintvern` in `game.js` |
| Gallery target | 1 | `dummy` in `game.js` |
| Merchant and road objects | 6 | `krosnjar`, `skrinja`, `vodnjak`, `plaz`, `puscice`, `kazipot` in `art-extra.js` |
| Shrines | 7 | Six `svetisce-<god>` sheets plus the generic `svetisce` in `art-extra.js`. The road and prayer screens use the six specific sheets |
| Knowledge levels | 3 | `lv-malcek`, `lv-ucenjak`, `lv-molj` in `art-extra.js` |

Vešča uses Mora, Perkmandeljc uses Škrat, Pesjan uses Volkodlak, and Zmajček and Zmajev mladič both use Lintvern. Their tints and scale are defined in `ENEMIES` in `game.js`. A change to one of these four base drawings also affects its variants.

[art_extra.py](../../../tools/art_extra.py) generates `art-extra.js`, including `ICONS`, `ART` and ten fallback region backgrounds. [effects.js](../../../src/effects.js) draws the pixel icons as SVG. The separate [title](../../../src/art-title.js) and [loading scene](../../../src/art-loader.json) also use pixel art. [build.py](../../../build.py) reuses the Krpan, Matjaž, Kurent and signpost sheets for the loader. Any rollout should check that screen along with the gallery, party picker, portraits, journey and battle.

<details>
<summary>Generation references and final prompt</summary>

Built-in ImageGen, transparent background. Inputs in order were the [main strip](krpan-main.png), [Lipov kij](../../../art/source/characters/martin-krpan/folk-art/skills/lipov-kij/skill-card-concept.png), [Kmečka moč](../../../art/source/characters/martin-krpan/folk-art/skills/kmecka-moc/skill-card-concept.png), [winter Ptuj](../../../docs/art-benchmarks/ptuj-winter-parallax/layered-composite-preview.png) and [Predjama](../../../docs/art-benchmarks/predjama-parallax/runtime-pack-composite.png).

```text
Use case: style-transfer. Repaint the two poses of the tiny pixel strip in image 1 as a single transparent full-body 2D game character strip in the game's existing painted folk style.
Image 1 = pose and layout reference only. Image 2 = primary definitive character and art reference, the Lipov kij painting. Image 3 = secondary reference for his face, red sash, costume and linen salt sack. Images 4 and 5 = the painted parallax scenery where the character must belong; do not draw any scenery.
Deliver a horizontal 2:1 sprite strip with a real alpha background: EXACTLY TWO separated full-body depictions of the SAME Martin Krpan. One centered within each square half, generous clear gutter, identical head size and costume, boots planted at identical baseline on an invisible floor. Both face viewer's RIGHT in readable three-quarter profile. Entire figures including hats, toes, and clubs must fit with transparent breathing room on all sides. Each figure occupies about 83 percent of image height.
Match image 2 with great fidelity, as if painted by that very same hand on the same board. Slovenian panjske končnice folk painting. A powerfully built, broad, stout, capable country strongman, about four heads tall. Wide flat dark brown felt hat with shallow crown and band, short dark brown hair, prominent nose, bold arched eyebrow, simple black dot eye, big dark curled moustache, clean chin, ruddy cheek. Warm cream linen shirt, rolled sleeves, thick bare forearms, walnut brown sleeveless open waistcoat with two brass buttons, single vermilion red waist sash with short tail, tobacco brown trousers tucked into heavy dark brown boots. A small off-white tied salt sack slung compactly behind his left shoulder on his back, visible behind him on viewer's left, in BOTH poses. He carries one light honey-gold limewood cudgel with a thicker rounded end as in image 2.
LEFT half: confident calm idle, planted boots apart, torso upright, nearer hand in a fist at his hip and the other hand gripping the handle of his stout wooden cudgel held upright on viewer's right beside him, tip slightly below hat top. RIGHT half: striking with the same club, determined eye, legs braced and bent, powerful forward lean, arms thrust to the right, two hands together gripping the handle, club extended diagonally up and right like image 2. Keep the two heads and hats the SAME SIZE.
Flat opaque blocks of warm tempera with gentle dry-brushed wood grain, simple carved shapes, strong warm dark umber hand-painted contours like image 2, few interior lines, bold silhouette that reads at thumbnail size. No pixel art, no gradients or 3D highlights, no glossy cartoon rendering, no realistic anatomy detail. No frame, no horse, no other characters, no text or labels, no icons, no motion lines, no background, no ground, no cast shadows, no white sticker surround, no checkerboard.
```

</details>
