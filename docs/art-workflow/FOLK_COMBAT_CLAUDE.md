# Claude implementation handoff · Folk combat

Implement the painted combat cues in the existing battle scene. The three programmes in [folk-motion](../art-benchmarks/folk-motion/README.md) are the visual reference. This PR supplies review code and art only. Keep the approved gameplay, progression, layout, saves, targeting and turn timings intact.

## Start here

1. Read the [art direction](FOLK_COMBAT_ANIMATION.md), especially **Physical attacks and stage space**, then the [move guide](FOLK_COMBAT_ROSTER.md) and [coverage checklist](FOLK_COMBAT_PLAN.md). The planted strike revision takes precedence over older card poses.
2. Run these commands from the repository root and open the resulting HTML files locally. The packer embeds the art and sound. No server or network is needed.

```sh
node docs/art-benchmarks/folk-motion/pack.cjs part-1.html --part1
node docs/art-benchmarks/folk-motion/pack.cjs part-2.html --part2
node docs/art-benchmarks/folk-motion/pack.cjs part-3.html --part3
```

3. Compare Ježevka with Lipov kij and Pastirska palica. Compare Mesarica with Ognjeni meč. Watch Zvonci, Burja, Materina roka, Uspavanka, both Vrtinec outcomes and both Ognjeni dih outcomes. Try the crossword with sound off. Its six words and the review controls belong only to the demos.

## Coverage and identifiers

The base at `733def3` has 15 playable heroes with 45 skills, 11 enemy definitions including two bosses, and six shrine challengers. Recheck the target branch before wiring. Parts 1 and 2 preview 20 heroes and 60 skills plus two additional Kmečka moč ranks. Part 3 previews 33 actions including reactions and events, with six additional outcomes. Demo indices, English labels and fixed recipients are local to the player. Use runtime keys, action type, skill tier and learned rank.

| Live key | Demo performer and scene source |
| --- | --- |
| `perun`, `kurent`, `stribog` | [motion.js](../art-benchmarks/folk-motion/motion.js) contains the original nine studies and shared impact code |
| `svarog`, `mokos`, `veles`, `dazbog`, `kresnik` | Same keys in [part1.js](../art-benchmarks/folk-motion/part1.js) |
| `jurij`, `vida` | `zeleni-jurij`, `lepa-vida` in Part 1 |
| `krpan`, `matjaz`, `erazem`, `ajda`, `klepec` | `martin-krpan`, `kralj-matjaz`, `erazem-predjamski`, `ajdovska-deklica`, `peter-klepec` in [part2.js](../art-benchmarks/folk-motion/part2.js) |
| `urska`, `crtomir`, `bogomila`, `kekec`, `lambergar` | Part 2 references for branches that include their gameplay. Urška has a provisional puppet. Leave absent heroes out of the roster and use available party members as recipients. |
| Enemy key, or challenger `e.god` | [part3.js](../art-benchmarks/folk-motion/part3.js) lists the available actions and alternatives. Regional enemies use the shared base art and tint. Select challenger behaviour separately from the hero with the same name. |

## Integrate without changing battle results

- In [game.js](../../src/game.js) follow `heroAct`, `damageEnemy`, `enemyAct`, `hurtParty`, `hurtEach` and `landHits`. Capture the selected source and actual recipients while the gameplay code resolves them. Use [progression.js](../../src/progression.js) for `reviewedAct`, `revHits`, `revWounded` and later triggers. Include the action, side, tier, rank, hit order, actual amount, applied effects and any block, redirection, dodge, revive or resistance. Keep a distinct cue for a later counter or periodic effect. Never reroll, pick new targets, spend resources or call combat logic from animation.
- Let the result drive the performance. A block stops at the ward. A redirected hit lands on the protector. An evasion passes the old position with no injury, scorch or burn. A resisted effect leaves no status. Skip a failed heal or sleep and play the actual fallback. Play only the earned hits and revivals. Use one projectile for a split boulder. Rank one Kmečka moč has two beats, rank two throws salt sacks and rank three throws the boulder. Keep the current skill names from the build.
- Anchor to the current `UI.scene`, `UI.heroEls` and enemy elements. `renderParty` and `renderEnemies` replace nodes. Resolve bounds again by actor identity after renders, resizing, orientation changes or a queued reinforcement. Never hit a replacement occupying an old slot. Reuse party members at their displayed scale. Preserve Lintvern’s large registration, original sprite baselines, existing tints and facing.
- Port the painted pieces from [props.js](../art-benchmarks/folk-motion/props.js), the paint functions in Part 1, [part2-art.js](../art-benchmarks/folk-motion/part2-art.js) and [part3-art.js](../art-benchmarks/folk-motion/part3-art.js). Paint once and cache. Use local, clipped, pointer-transparent scenery and foreground layers. Keep the existing background, actor DOM, HUD, target selectors, status icons and charge warnings readable. Never load the demo page, Ptuj background, demo cast or review controls inside the game.
- In [game.css](../../src/game.css) and the battle calls to `attackAnim`, avoid applying the existing lunge and tier-three flash on top of a painted performance. Preserve the pose change without moving the feet. Check `e.atkT` and enemy redraws too. Keep unrelated previews and the `?liki=piksel` fallback working. Respect [folk.js](../../src/folk.js) and the existing sprite loader. If you extract a runtime module, include it once in [build.py](../../build.py) at the correct dependency point. Avoid leaking demo globals into the combined game script.
- Give the actor a small planted gesture. Animate **one shared sword** for all cuts and **one shared club** for all blunt swings, directly over the resolved target. Mirror for the enemy side. Reuse the pivot, arc and timing in `planted` and `impact`. Secondary marks may express fire, bleeding or protection. Keep an empty hand where a baked club would contradict Mesarica. Punches, shields, claws and bites also land on the recipient. No added weapon swing on the actor, decorative companions, miniature allies or running to make contact. Keep expressive bell dances, musical notes, wind, throws and deliberate evasions.
- Follow [shrines.js](../../src/shrines.js) for challenger patterns and [bosses.js](../../src/bosses.js) for gathering, interruption and event hits. Stribog takes two separate Sapica turns before Vihar. Perun’s chain diminishes, Svarog hits the leader hardest, Mokoš only gains what she actually recovers, Dažbog grows stronger and Veles binds the line. Leave letter changes to the game.
- Keep Lintvern’s breath warning tied to `startCharge` and the real clock or calm-mode word count. Release only on `breathe`. The demo shortens this wait. Vrtinec and Ognjeni vihar are separate, interruptible events. Remove a cancelled warning immediately and show a pulse only on `bossEventHit`. Link enrage to `enterPhase2` and show new wyverns only when queued enemies actually get a slot. The demo label *Okrepitve* describes that transition.
- Use one battle-owned animation clock. Keep letter input responsive during overlapping casts. Preserve essential contacts and warnings, discard lingering decoration first, and never extend a turn to play a clip. Freeze with game pause and clear timers, props and sounds on battle exit or restart. Follow existing mute and volume controls. Reduced motion should hold a pose and still cue with the normal outcome indicator.

## Verify the implementation

Run the repository build and tests after integration. Follow the destination branch’s current build instructions. At the base revision the commands are `python build.py` and `node tests/run-all.js`. Include regression tests for target identity after re-render, guarded and redirected hits, dodges, interrupted events, actual summon slots and scene cleanup. Compare outcomes with animation enabled and disabled.

Check a narrow 320 px layout, 390 px, desktop and a physical phone with the real crossword and battle HUD. Try bright snow and dark forest, one and several recipients, rapid words, calm mode, reduced motion and muted playback. Confirm that solving, tapping to heal, selecting a foe and reading warnings remain possible. Report tested cases, recordings and any missing live kits or artwork. The prototype checks in this PR cover the standalone players only.
