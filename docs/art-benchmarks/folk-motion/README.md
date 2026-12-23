# A folk theatre for Za govor!

[Claude implementation handoff](../../art-workflow/FOLK_COMBAT_CLAUDE.md)

[Play Part 3 · enemies, bosses and challengers](preview.html?part=3) · [See the third cast](part3-scenes.jpg)

Open `preview.html?part=3` or run `node pack.cjs part-3.html --part3` from this folder. The player opens on Lintvern’s *Ognjeni dih*. Select **Enemies**, **Bosses** or **Challengers**, then a portrait and a move. **Cycle all** includes the six alternate outcomes. Choose the buttons below the cards to compare a hit with a block, interception, resistance or dodge, or to interrupt a boss event. The crossword samples Mora, Povodni mož, Lintvern, Perun, Stribog and Veles.

[Part 3 staging](part3.js) covers 17 roles and 33 actions, including reactions and stage events. The [painted props](part3-art.js) reuse the first two programmes’ grain and palette. The original Lintvern, Povodni mož and Vodna vila strips come from `codex/art-redesigns` under `art/exports/enemies`. Five regional foes reuse the sheets and tints specified in [game.js](../../../src/game.js). The cards are stills from the animations.

Use the reel to review timing. The demo shortens charges and shows one pulse per event. *Okrepitve* labels the half-health transition and one arriving wyvern. The live game owns spawn counts, the duration of a charge, all letter changes and the actual recipients. Two heroes stand in for the party on group hits. A successful interruption prevents the event pulse. Lintvern’s ordinary breath can be dodged and carries no interruption option.

[Play Part 2 · ten performers and thirty skills](preview.html?part=2) · [See the second cast](part2-scenes.jpg)

For Part 2, open `preview.html?part=2` or run `node pack.cjs part-2.html --part2` from this folder. Select **Martin Krpan → Kmečka moč** for the three rank controls. **Cycle all** includes all three ranks. On the other cards the demo plays one representative outcome per skill. Party members share the same 198-unit frame size. Two standards represent Matjaž’s army.

[Part 2 staging](part2.js) uses nine existing painted strips, 15 card thumbnails, and [new theatre props](part2-art.js). Urška's two poses are a provisional drawing from her blue and red game palette. The last five performers use stills from the actual performances in the card buttons. Krpan uses a static empty hand where the painted club would contradict the skill. The demo retains Peter’s current name *Vilin dar* with the proposed *Rastoča moč* artwork.

[Play Part 1 · ten performers and thirty skills](preview.html?part=1) · [Three-part checklist](../../art-workflow/FOLK_COMBAT_PLAN.md)

To share the expanded demo, run `node pack.cjs part-1.html --part1` from this folder. In the source viewer, use `preview.html?part=1`. Opening `preview.html` without a query keeps the original nine scenes. The expanded cast and cues are in [part1.js](part1.js). The seven additional sheets in `part1-art/` come from the same painted pack as the original cast. The 21 skill thumbnails use the local folk card concepts.

[Approved animation direction](../../art-workflow/FOLK_COMBAT_ANIMATION.md) · [Cast and move guide](../../art-workflow/FOLK_COMBAT_ROSTER.md)

[Open the nine studies](preview.html)

Start with Kurent’s **Zvonci**, then try Perun’s **Nevihta** and Stribog’s **Burja**. The paintings below the stage are the actual skill references. Each plays its own short scene. **Cycle all** loops the cast. Use the speaker for synthesized cues or drag the timeline to see where a prop enters and where the target tips back.

In **Crossword**, solve the six missing letters with the buttons or a keyboard. Watch for which actions you can follow while looking down. A correct letter immediately replaces the previous animation. The test uses sample words and omits the battle HUD, balance rules and save system.

## Painted cast

The art handoff points to [codex/art-redesigns at e9ccbdd](https://github.com/DKirbi/za-govor/tree/e9ccbdd/docs/art-benchmarks). Its [starters](https://github.com/DKirbi/za-govor/tree/e9ccbdd/docs/art-benchmarks/folk-starters), [gods](https://github.com/DKirbi/za-govor/tree/e9ccbdd/docs/art-benchmarks/folk-gods) and [villains](https://github.com/DKirbi/za-govor/tree/e9ccbdd/docs/art-benchmarks/folk-world) supply the six WebP strips in `art/`. These are unmodified copies from the character and enemy gameplay folders. The viewer uses complete 240 px frames, smooth scaling and the original facing. Only a switch of pose, a pivot at the feet or a short hop moves an actor.

The other nine WebPs are review thumbnails of the skill concepts in [the character art library](../../../art/source/characters). The set uses the [Ptuj town and bridge](../ptuj-winter-bridge/bridge.png) and follows the [folk card brief](../../art-workflow/FOLK_SKILL_CARDS_SPEC.md).

## Shared physical strikes

In every programme use `planted` for the attacker and `impact(kind,t,hit,target,mirror)` for the recipient. Reuse `sword` for every slash and `club` for blunt hits. The target tuple supplies identity, horizontal centre and baseline. Mirror the strike for the other side. Put any secondary effect after contact. Compare Kurent, Krpan and Peter for clubs, then Kresnik, Krpan and Lambergar for swords. See [the staging rules](../../art-workflow/FOLK_COMBAT_ANIMATION.md#physical-attacks-and-stage-space).

## Stage cues

- **Kurent** has a planted staff cue, a two-second bell dance and a solo dance to chase winter away. The coloured arcs come from the Zvonci card. Musical notes carry the sound across the stage. In Pregon zime the snowman slides under the snow and a flower takes his place.
- **Perun** summons a gold zigzag from one cream cloud, sends a pair of short thunder marks ahead of a strike, then pulls down a dark bank of rain clouds with a forked bolt.
- **Stribog** blows the small curl, the long ribbons and the wave crest from his three paintings. The leaves travel with the wind. The crest passes behind the cast.

`props.js` paints the reusable props once. `motion.js` stages them at 24 frames per second. It keeps visual reactions and sound times separate so that a bell can ring before its note arrives. `controls.js` runs the player, audio and crossword.

To share a single file, run `node pack.cjs <destination.html>` from this folder. The output contains the scene, all art, scripts and sound synthesis. No network connection is needed.
