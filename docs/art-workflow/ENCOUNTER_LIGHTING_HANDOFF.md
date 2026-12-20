# Encounter lighting · Handoff for Claude

**Leave the walking surface at its original brightness in every region, including winter Ptuj.** Use the approved **Stronger contrast** treatment across all ten regions. Keep ordinary travel lighting until the party reaches an actionable stop. Hold the treatment for the encounter or battle. Restore ordinary lighting on departure.

[Walk the route](../art-benchmarks/folk-contrast/encounters/preview.html) · [See the ten comparisons](../art-benchmarks/folk-contrast/encounters/all-regions.jpg) · [Review the runtime patch](../art-benchmarks/folk-contrast/encounters/runtime.patch) · [Open the regression test](../art-benchmarks/folk-contrast/encounters/encounter.test.js)

![Travel and encounter lighting at the same camera position in Ptuj, Ljubljanica and Trnovski gozd](../art-benchmarks/folk-contrast/encounters/examples.jpg)

## Related art changes for Claude

[Review the two views of Tromostovje](../art-benchmarks/ljubljanica-bank/README.md) and [the six monuments](../art-benchmarks/folk-monuments/README.md). Each has separate integration instructions and a patch. The lighting patch can ship independently. The riverbank preview uses the new pack and the shrine picker uses the enlarged statues. Their appearance in this preview does not change the live game.

## What to integrate

The patch is a tested reference. Production integration belongs to Claude. It touches four source files and needs no new runtime images. The preview uses painted actors from the art studies. Integration works with the existing pixel sprites too. Keep this change independent of the replacement Ptuj pack, sprite migration, encounter placement and balance.

1. From the repository root, inspect the patch and the destination files. Apply the patch **once** or port the changes below if the destination has diverged. The JS and CSS next to the viewer are copies of the reference functions and rules inside the patch.
2. Copy the regression test into `tests/` alongside the existing harness and add `encounter.test.js` to the list in `tests/run-all.js`. Preserve the other registered tests.
3. Rebuild through `build.py`. Use the usual full and demo release process. The review gallery, comparison sheets and test cast stay outside the build.

```powershell
$review = 'docs/art-benchmarks/folk-contrast/encounters'
git apply --check "$review/runtime.patch"
if ($LASTEXITCODE -ne 0) { throw 'Review overlapping source changes before porting the lighting hooks' }
git apply "$review/runtime.patch"
Copy-Item -LiteralPath "$review/encounter.test.js" -Destination 'tests/encounter.test.js'
python build.py
node tests/encounter.test.js
node tests/backgrounds.test.js
node tests/parallax.test.js
node tests/parallax-phone.test.js
node tests/journey.test.js
python build.py --demo
node tests/demo.test.js
```

## Trigger contract

Use the travel state as the authority. A character can be stationary on a clear road. A chest can be visible well before the party reaches it.

| Moment | Extra lighting | Scope |
| --- | --- | --- |
| Entering a region, moving or pausing manually on a clear stretch | Off | Keep the current travel gradient, ordinary shadows and passing trees. |
| A new object scrolls into view | Off | Visibility and proximity alone do not start an encounter. |
| Arrival at a stop with a real travel prompt | On | Highlight the party and the single matching travel object. A group of foes at that stop counts as one object. |
| Chest, well, shrine, merchant, recruit, trap, spikes, ordinary fight, elite, boss or signpost | On | Use the same rule for every type, including a signpost at the region end. |
| A well has healed the party and its follow-up prompt remains | On | The well can already be marked passed. Keep the treatment until the follow-up closes. |
| Opening a bag, healing, pausing or viewing an overlay | Unchanged | Preserve the underlying encounter state. A temporary healing prompt by itself does not count. |
| Entering battle, including god challenges and boss phases | On | Start the battle scene focused. Keep it through every turn and action. |
| Opening an independent puzzle, catalog, title, story card or other full-screen view | No additional lighting on that view | Do not shade text, puzzles, menus or interface panels. Recompute on return. |
| Skipping a stop, leaving it, winning, changing region or loading a save | Recompute | A restored interaction or retry at the same stop stays focused. Clear road returns to ordinary lighting. |

### Runtime hooks

- In [src/backgrounds.js](../../src/backgrounds.js), use [prepareEncounter](../art-benchmarks/folk-contrast/encounters/encounter.js) once per travel or battle scene. Call it in `bgLayers` after the layers have been inserted, and in the flat-background path before its early return. A gallery must never get the extra overlay.
- Insert one decorative, pointer-transparent `i.encounter-shade` immediately before the lane in the DOM. Locate the lane by `L.stand != null`. Use `road-tile` for Ptuj C. Mark the lane `encounter-lane`. Keep the overlay outside `M.els` and `P.layers` to preserve the index mapping in `bgPlace`. Leave `.pbg-dim`, foreground order, scrolling speeds, scale, drift, feet and collision logic intact.
- In [src/journey.js](../../src/journey.js), call `syncEncounter(T.scene, R, T.objs)` inside `renderTravelPanel` after the null guard. The matching condition is `R.prompt && !R.walking` with an entry in `T.objs` satisfying `Math.abs(o.x - R.x) < 1`. This is the existing arrival tolerance in world units. Toggle `.encounter` on the scene and `.at-stop` on the matching wrapper only. Use `R.prompt` directly, before any healing prompt substitution. Do not select the next unpassed stop for the well follow-up. No per-frame search or saved lighting flag is necessary.
- In the road and battle foe constructors in [src/journey.js](../../src/journey.js) and [src/game.js](../../src/game.js), append `var(--encounter-light, )` to existing inline tint filters. Preserve regional recolouring, including Zmajev mladič. The reference targets the painted `.sp` child so outer hit, stun, attack, charge and boss effects retain their existing filters. Dead, downed and training-glow states keep their own treatment.
- In [src/game.css](../../src/game.css), use the [shared CSS](../art-benchmarks/folk-contrast/encounters/encounter.css). Keep all styles scoped to scenes. Avoid a brightness filter on the scene root, which also darkens labels, status pips and actors.

## Approved appearance

The original five-way comparison is historical. Remove its lane lift completely, including the filter transition. Keep the extra light on the figures. The viewer's **Scenery only** and **Original lighting** checkboxes are comparison tools. Leave them out of player settings.

| Element | While focused |
| --- | --- |
| Distant scenery | Add a cool overlay in RGB (29, 30, 55). Alpha is 7% at the top and 28% at halfway, holding to the bottom behind the lane. These numbers specify overlay opacity. |
| Snow, grass or road | Keep this layer in front of the overlay. Apply no filter, tint or transition to the lane. Leave front trees and flowers unchanged. |
| Party and active figures or interactable objects | Brightness 1.08 and saturation 1.06, with the narrow warm edge and dark lower edge from the reference CSS. No sprite resizing. |
| Contact shadow | Soft ellipse 84% of sprite width and 17% of height, centred just beneath the feet. Preserve normal shadows on the road. |
| Timing | Fade the wash in over 240 ms and out over 180 ms using ease-out on the same scene. A newly mounted scene starts in the correct state immediately. Never delay input or navigation to wait for a fade. |
| Reduced motion | Switch immediately with no transition. The existing reduced-motion preference also governs the usual game animations. |

## Coverage

| Region | Background key | Folk lane | Shade strength |
| --- | --- | --- | ---: |
| Ptuj | `ptuj` | `road` | 100% |
| Peca | `peca` | `ground` | 100% |
| Triglav | `triglav` | `grass-lane` | 100% |
| Bled | `bled` | `grass-lane` | 100% |
| Trnovski gozd | `gozd` | `grass-lane` | 35% |
| Piranske soline | `piran` | `grass-lane` | 100% |
| Predjamski grad | `predjama` | `grass-lane` | 100% |
| Ljubljansko barje | `barje` | `grass-lane` | 100% |
| Ljubljanica | `ljubljanica` | `promenade` in the river study, `road` in the existing pack | 100% |
| Ljubljanski grad | `grad` | `foreground-grass-lane` | 100% |

Shade strength multiplies the extra overlay alone. Trnovski gozd keeps the night setting from the approved study, so the maximum extra alpha there is 9.8%. Keep the other focus effects at their usual strength.

- **Ptuj C, D and E** use `road-tile`, `road-tile-tall` and `road-tile-tall` respectively. The [wooden bridge study](../art-benchmarks/ptuj-winter-bridge/README.md) already has a `road` with `stand`. Its inclusion in the viewer does not change Ptuj's default variant.
- **Flat variant A** has the lane painted into the background. Use the same top colour, peak at 45% of scene height and taper to transparent by 76%. Skip the separate lane filter. Keep ordinary travel identical. Leave variant assignments and pack manifests alone.

## Verification

The revised patch in an isolated build of `additional-heroes` at `a8c87db` passed 206 encounter checks, 41 background checks 19 Ljubljanica parallax checks and 24 [riverbank and monument checks](../art-benchmarks/ljubljanica-bank/riverbank.test.js). Desktop and emulated phone checks cover prompt and battle lighting, including a computed filter of `none` on each separate lane. The viewer exercised 14 encounter choices against 15 layered scenes. The small comparison scenes hold the camera and subject still to isolate the lighting change.

Before release, run the integration checks above on the destination branch. On a physical phone, watch a walk into a chest, a retreat and retry, a well visit and a boss fight. Check the lit figures against foreground trees, verify HP and targeting stay readable, and look for frame drops during filters or flashes as screens change. Physical device performance remains unmeasured.
