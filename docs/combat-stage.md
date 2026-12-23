# The painted battle animations: how they are built

**Status:** IMPLEMENTED in v0.47.0 (branch `feat/folk-combat-motion`). The scenes and the direction are Codex's (PR #87),
approved by the Game Director on 23 Dec 2026: [direction](art-workflow/FOLK_COMBAT_ANIMATION.md),
[cast and moves](art-workflow/FOLK_COMBAT_ROSTER.md), [studies](art-benchmarks/folk-motion/README.md).

| File | What it holds |
| --- | --- |
| `src/stage-props.js` | the painted props (sword, club, clouds, notes, flames …), painted once, when first needed |
| `src/stage.js` | noting an action, the clock, the drawing board, the scenes of 15 heroes, 11 enemies and 6 challengers |
| `tests/stage.test.js` | the checks below |

## The rules come first

`staged(info, fn)` runs an action's own rules and only looks. It compares the battle before and after and hands the scene
what really happened: who was hit, healed, raised, shielded, turned to stone or put to sleep, whether a shield took the
blow or it missed. A scene never picks a target, rolls dice or changes a turn's length. The same dice give the same battle
with and without scenes (tested).

- **Numbers land with the blow.** The floating numbers of an action wait until its hit shows; a beaten enemy falls then.
  Health bars change at once, as before.
- **Outcomes:** a shield stops the blow at a crest; a miss passes while the heroes step aside; Skrivni rov's counterattack
  is a scene of its own; Okamnitev leaves no stone on the Lintvern; hearts, sprigs, flames and drops show only where the
  rules left them.
- **Boss warnings** (the Lintvern's breath, Vrtinec, Ognjeni vihar) are drawn every frame from the real charge, so a
  broken charge leaves nothing on the stage.

## The drawing board

Scenes keep Codex's coordinates (attacker at x 190, enemies at 566, 719, 889). Each frame the stage finds where those
actors stand now and maps the board onto them: near an actor nothing is stretched, only the empty middle is. Actors are
found by who they are, never by slot, so a redraw or a reinforcement cannot take someone else's blow. The actors stay the
battle's own elements; a scene only leans, lifts or turns them to the attack picture.

Two canvases per scene, one behind the actors and one in front, under names, health and numbers. 24 held pictures a
second, played at 1.2 × the studies' speed. The clock stops with the pause. At most four scenes at once; a new action of the
same actor ends the old one. **Reduced motion:** no scene, a held attack picture, numbers at once.

## Where the game differs from the studies

- Kmečka moč at stopnja 3 is **two sacks of salt**, not a boulder (Game Director, 22 Dec 2026).
- Urška, Črtomir, Bogomila, Kekec and Lambergar are not in the game, so their scenes and props stay in the studies.
- The Lintvern's claws, stomp and firestorm keep his quiet picture: his attack picture has the flame painted in.
- Sounds are the game's own; the studies' synthesised cues were not taken over.
- A crossword's words play the hero's scene of that rank; a skill without a blow of its own plays the hero's first one.
