# Folk artwork · implementation handoff for Claude

Start with the [interactive encounter review](../art-benchmarks/folk-contrast/encounters/preview.html). Open it locally and select **Walk the riverbank** to see how Ljubljana changes as the party travels. The preview needs the repository's relative file layout.

## Branches

| Branch | Scope |
| --- | --- |
| [codex/art-redesigns](https://github.com/DKirbi/za-govor/tree/codex/art-redesigns) | Art library, studies, parallax packs and integration patches for the current game. Production code is unchanged on this branch. |
| [additional-heroes](https://github.com/DKirbi/za-govor/tree/additional-heroes) | Črtomir, Bogomila, Kekec and Lambergar are playable here. Their painted sprite integration is in `a8c87db`. This art library also contains their paintings so the galleries work in a standalone checkout. |
| [codex/folk-villain-concepts](https://github.com/DKirbi/za-govor/tree/codex/folk-villain-concepts/docs/art-benchmarks/folk-villain-concepts) | Seven proposed enemies. Keep the concepts separate until encounter placement and difficulty have been reviewed. The [villain handoff](https://github.com/DKirbi/za-govor/blob/codex/folk-villain-concepts/docs/art-benchmarks/folk-villain-concepts/README.md) lists the original sizes and open decisions. |

The additional heroes branch already descends from the villain studies. Use the hero-specific changes when porting to a release branch. Do not register any new enemies, change rewards or modify encounter tables as part of this visual pass.

## Status (Claude, 21 Dec 2026)

Steps 1–5 are IMPLEMENTED on `feat/folk-art-pass` (0.42.0), pending the Game Director's review. Notes for the next art pass:

- The painted cast goes through one tool, `tools/art_folk_sprites.py`, monuments included; neither `loader` patch was needed.
- The Lintvern's two poses were registered by scale and shift only (median error 3.5 px in the 1254 px painting). One fire
  frame still serves all three of his attacks; Kremplji and Topot would need poses of their own.
- Step 6 and the seven proposed enemies are untouched.

## Implementation order

1. **Roster and props.** Review the [original nine heroes](../art-benchmarks/folk-heroes/README.md), [six gods](../art-benchmarks/folk-gods/README.md), [four additional heroes](../art-benchmarks/folk-additional-heroes/README.md) and [existing enemies, objects and icons](../art-benchmarks/folk-world/README.md). Use the associated manifests to preserve logical frame dimensions, foot positions and facing. Keep the WebP pairs at source resolution and use smooth scaling. Verify idle and action frames at desktop and phone sizes.
2. **Shrines.** Use the [new carved monuments](../art-benchmarks/folk-monuments/README.md) for all six deity stops. These supersede the small shrine studies in the older object gallery. Give only the travelling monuments twice hero height and keep the altar still. Prayer changes the candles and sacred details.
3. **Landscapes.** Follow the [winter Ptuj](../art-benchmarks/ptuj-winter-bridge/README.md) and [Ljubljanica](../art-benchmarks/ljubljanica-bank/README.md) instructions for the corresponding B packs. Keep shared layers. Preserve the existing A fallback. Use the warm limestone bridge from the current Ljubljanica manifest. Keep the three Tromostovje thresholds visible through the brick wall, including on short phone routes. The two viewpoints show the same landmark.
4. **Lighting.** Follow the [encounter contract](ENCOUNTER_LIGHTING_HANDOFF.md). Apply the lighting patch before the bank patch. Darken scenery only at an actionable stop or in combat. Keep the walking surface unchanged, especially snow. Retain the normal travelling light until a prompt actually appears.
5. **Lintvern.** The [oversized boss](../art-benchmarks/lintvern-boss/README.md) needs its own right-edge slot. Reserve room for the health bar, target and supporting enemies. Keep the smaller complete dragon for Zmajček and Zmajev mladič. The large poses need final registration before animation.
6. **Skill-card proposals.** The [Peter Klepec](../characters/peter-klepec/folk-art/skills/README.md) and [Zeleni Jurij](../characters/zeleni-jurij/folk-art/skills/README.md) paintings are [six source concepts](../../art/manifests/folk-skill-cards-proposed-heroes.json). Keep them outside the live skill manifest until the individual paintings and skills are approved.

## Verification

Run the patch checks in the linked handoffs against the destination branch. Choose the shrine loader matching its hero pipeline. Rebuild generated files using the destination branch's generators. The full isolated review on `additional-heroes` passed 206 lighting checks, 41 background checks, 19 Ljubljanica parallax checks and 24 riverbank and statue checks. Verify on a physical phone before release. Watch a full crossing, inspect both landings at a stop and in a crowded fight, pray at each shrine, and check that leaving restores ordinary lighting.
