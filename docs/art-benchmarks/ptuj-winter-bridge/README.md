# A winter walk through Ptuj

[Walk along the Drava](preview.html) · [Compare the ten regions](comparison.png) · [Compare character visibility](../folk-contrast/preview.html)

![The timber bridge approaching the town gate](bridge.png)

The [existing winter scene](original.png) has a grey sky, a narrow strip of buildings and open water around both ends. The castle scrolls at 0.25 and the town at 0.33, each with a large transparent interval. Their silhouettes drift apart as you walk.

The new scene borrows the warm roof colours and dark contours of Ljubljanica, the layered hills of Peca and the clear walking surface of Triglav. The wooden bridge is a folk interpretation of the [historic Ptuj crossing](https://www.kamra.si/album-slovenije/ptuj-leseni-most-cez-dravo/). Its far end meets the gateway. The near end lands to the right of the party so it remains visible on short desktop screens.

| The church and the last town houses | Cottages and hayrack | Winter woods |
| --- | --- | --- |
| ![Town](church.png) | ![Outskirts](houses.png) | ![Woodland](woods.png) |

## Motion and placement

The 996 × 560 view uses twelve WebP layers, ten from [new PNGs](layers/) and two shared with the existing winter pack. The five connected pieces of the bank share the same 2,760 px repeat and camera speed. Changing a single piece's speed would pull the crossing away from the gate or open gaps. The hills, reflections and lane can move independently.

| Layers from back to front | Speed | Placement |
| --- | ---: | --- |
| Sky, clouds | 0.02, 0.03 | The clouds also drift left relative to the camera. |
| Hills | 0.16 | Unbroken backdrop behind every stretch of bank |
| Drava, glints | 0.30, 0.33 | Overlapping water and moving highlights. Glints use the existing winter export. |
| Castle hill, woods, houses, town, bridge | 0.36 | The church is part of the waterfront painting. The bridge faces into the gate. |
| Snow road | 1.00 | Rises to keep all feet on the lane. The bottom extension stays covered in the full view. |
| Passing oak | 1.35 | Original soft-focus tree, in front while walking, faded at stops, omitted from battles |

## Implementation and checks

This study leaves the live game configuration alone. [export.cjs](export.cjs) packs the masters into [WebPs](../../../art/exports/environments/ptuj-winter-bridge/), writes the [manifest](../../../art/manifests/ptuj-winter-bridge.json), [placement and speed settings](background.json) and offline gallery data. Run `node docs/art-benchmarks/ptuj-winter-bridge/export.cjs` from the repository root with the usual test dependencies and Chrome. The source paintings are preserved. Exporting uses source-row bounds, transparent padding and mirrored joins. The bridge faces the opposite direction in the exported scene to keep it clear of the starting party.

For a separate trial build, use the contents of [background.json](background.json) as the `packs.ptuj-ljudska` entry in a copy of `data/backgrounds.json`. Build that copy with `python build.py`. The current default variant B then uses the proposed pack. Keep the two original shared exports available. The game's normal background generator knows only the earlier study and should be updated if this becomes the default.

The isolated test build used the proposed pack at the existing Ptuj B slot. All 23 Ptuj checks in `tests/parallax.test.js` passed, including measured layer travel, actor footing and foreground order. No floating gaps were found across 6,308 sampled columns at 19 positions. The gallery shows a full view and optional figures for scale. In the actual game the lane rises in battle and can hide the river and part of the bridge, particularly in a wide, shallow window.

| In-game captures | Town | Further along | Battle |
| --- | --- | --- | --- |
| Desktop | [Bridge](desktop-town.png) | [Houses](desktop-houses.png) | [Battle](desktop-battle.png) |
| Phone | [Bridge](phone-town.png) | [Houses](phone-houses.png) | [Battle](phone-battle.png) |

[ImageGen painting prompts](PROMPTS.md)
