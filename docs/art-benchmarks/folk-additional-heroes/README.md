# Four additional heroes in folk art

[Open the interactive gallery](preview.html) · [Compare the original sprites](compare.png) · [Painting prompts and references](PROMPTS.md)

![Črtomir, Bogomila, Kekec and Lambergar using their first skills at Bled](skills.png)

Choose a hero to see both poses. **Compare** places the original sprite on the left of each painting. **Use skills** shows all four in action. The ten locations use the game’s existing painted parallax layers. On small screens the gallery fits the group to the available space and reports the displayed frame size.

## Artwork

The designs follow the playable heroes on [additional-heroes at 582f4d1](https://github.com/DKirbi/za-govor/commit/582f4d1c302e14c523ecac29d94e8287f03f67c6). Each uses one 48 × 48 game frame per pose, facing right. The WebP sheets store the pair at five times that resolution. Visible heights exclude transparent margins and include the hero’s equipment.

| Hero | Skill | Height in both poses | Files |
| --- | --- | ---: | --- |
| [Črtomir](preview.html#crtomir) | Odpor | 42 px | [Original](crtomir-pixel.png) · [PNG](../../../art/source/characters/crtomir/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/crtomir/folk-art/gameplay/idle-attack.webp) · [Measurements](../../../art/manifests/crtomir-folk-gameplay.json) |
| [Bogomila](preview.html#bogomila) | Voda Savice | 44 px | [Original](bogomila-pixel.png) · [PNG](../../../art/source/characters/bogomila/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/bogomila/folk-art/gameplay/idle-attack.webp) · [Measurements](../../../art/manifests/bogomila-folk-gameplay.json) |
| [Kekec](preview.html#kekec) | Vesela pesem | 47 px | [Original](kekec-pixel.png) · [PNG](../../../art/source/characters/kekec/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/kekec/folk-art/gameplay/idle-attack.webp) · [Measurements](../../../art/manifests/kekec-folk-gameplay.json) |
| [Lambergar](preview.html#lambergar) | Viteški udarec | 46 px | [Original](lambergar-pixel.png) · [PNG](../../../art/source/characters/lambergar/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/lambergar/folk-art/gameplay/idle-attack.webp) · [Measurements](../../../art/manifests/lambergar-folk-gameplay.json) |

![Idle poses with Ljubljana Castle in the background](lineup.png)

Črtomir raises his sword behind a round shield, with a red sash and dark cloak. Bogomila offers water from her bowl, with the flowers of her wreath echoed along the hem. Kekec plays a shepherd’s pipe and lifts one boot in time. Lambergar carries the gold rosette on a blue shield and wears a matching steel helmet.

## In-game checks

The game uses these four WebP sheets. Run `python tools/art_extra.py` after changing an export and `python build.py` to rebuild the game. The pixel PNGs in this gallery preserve the original comparison.

The screenshots below come from a separate style test. A temporary copy of the additional-heroes build displayed the new WebPs beside heroes and enemies from [the earlier folk-art collection](https://github.com/DKirbi/za-govor/tree/25695b01588e343c1252c124ebc4e096ce0fd8b3/docs/art-benchmarks). The four new heroes kept their original positions and sizes on the road and in battle. All eight poses matched their original top and bottom at 50% opacity at 48 px on phones and 96 px on desktop. Each hero switched to the right frame for a skill and returned to the left frame at rest.

| Bled | Triglav |
| --- | --- |
| [Desktop battle](desktop-bled.png) | [Desktop battle](desktop-triglav.png) |
| [Phone travel](phone-bled.png) | [Phone battle](phone-triglav.png) |
