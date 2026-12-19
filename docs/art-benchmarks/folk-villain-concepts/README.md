# Seven proposed folklore villains

[Open the interactive preview](preview.html) · [Original and painted frame measurements](../../../art/manifests/folk-villain-concepts-gameplay.json) · [Painting references](PROMPTS.md)

These seven designs are separate from the current roster. Choose a character to see both poses and select **Compare** to put its original pixel sheet beside the painting. The landscape is a viewing aid. It does not assign an encounter to a region.

![Seven encounter concepts in Trnovski gozd](concepts.png)

| Painting | Frame | Visible height in each frame | Files |
| --- | ---: | ---: | --- |
| [Črni Pes](preview.html#crni-pes) | 64 px | 46 / 33 px | [Original](../../../art/source/enemies/crni-pes/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/hounds.png) · [WebP](../../../art/exports/enemies/crni-pes/folk-art/gameplay/idle-attack.webp) |
| [Črni psi](preview.html#crni-psi) | 48 px | 24 / 21 px | [Original](../../../art/source/enemies/crni-psi/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/hounds.png) · [WebP](../../../art/exports/enemies/crni-psi/folk-art/gameplay/idle-attack.webp) |
| [Jaga baba](preview.html#jaga-baba) | 48 px | 44 / 44 px | [Original](../../../art/source/enemies/jaga-baba/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/forest-women.png) · [WebP](../../../art/exports/enemies/jaga-baba/folk-art/gameplay/idle-attack.webp) |
| [Krivopeta](preview.html#krivopeta) | 48 px | 44 / 44 px | [Original](../../../art/source/enemies/krivopeta/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/forest-women.png) · [WebP](../../../art/exports/enemies/krivopeta/folk-art/gameplay/idle-attack.webp) |
| [Vedomec](preview.html#vedomec) | 48 px | 33 / 25 px | [Original](../../../art/source/enemies/vedomec/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/vedomec.png) · [WebP](../../../art/exports/enemies/vedomec/folk-art/gameplay/idle-attack.webp) |
| [Rabolj](preview.html#rabolj) | 64 px | 60 / 60 px | [Original](../../../art/source/enemies/rabolj/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/horned-bosses.png) · [WebP](../../../art/exports/enemies/rabolj/folk-art/gameplay/idle-attack.webp) |
| [Trdoglav](preview.html#trdoglav) | 64 px | 60 / 58 px | [Original](../../../art/source/enemies/trdoglav/sprite-sheet.png) · [PNG](../../../art/source/enemies/folk-art/gameplay/horned-bosses.png) · [WebP](../../../art/exports/enemies/trdoglav/folk-art/gameplay/idle-attack.webp) |

## Implementation handoff

The pixel sheets and encounter cards remain in [the enemy folders](../../../art/source/enemies/). Use the transparent WebP strips for painted previews. Each strip has two equal columns, idle on the left and action on the right. Render at the listed frame size with smooth scaling. All 14 painted poses match the original visible heights and baselines at 50% opacity.

Claude will handle placement and difficulty balancing during implementation. The [first encounter notes](../../enemies/first-encounters-research.md) and [additional villain research](../../enemies/additional-folklore-villains.md) contain early proposals. Region assignments, enemy groups, stats and rewards remain open. Test the difficulty curve across all three knowledge levels after choosing placements.
