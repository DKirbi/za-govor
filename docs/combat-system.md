# Combat System Rules

> **Status:** Core action/status distinction and interruption rules CONFIRMED. Detailed presentation, timing and stacking behaviour remain OPEN where noted.

This document records shared combat principles that apply to heroes and enemies. Character-specific skills may add further rules, but should not silently redefine these foundations.

## 1. Actions and statuses

**Actions** and **statuses** are separate concepts.

- **Actions** describe something a combatant is actively doing on screen, such as attacking, casting, dancing, charging or performing another ability.
- **Statuses** describe a condition or effect currently applied to a combatant, such as being poisoned, burning, frozen, stunned, weakened or otherwise affected.
- Actions and statuses can be instantaneous or lasting. A lasting action occupies the combatant for its duration; a lasting status remains active for its defined duration or until its removal condition is met.
- An action or status may have a dedicated screen effect, animation and/or icon. These visual indicators should make the current state and its gameplay meaning legible to the player.

**Important:** Do not automatically treat words such as *stunned*, *frozen* or *interrupted* as interchangeable. Define whether each is an action interruption, a status, or a visual/gameplay effect in the relevant mechanic.

### 1.1 Action commitment example — Kurent's Bells

While Kurent performs his Bells dance, he is unavailable to the letter mesh and cannot contribute letters to word puzzles. He can still take damage, but incoming damage does not interrupt the dance; he completes its full duration. This is a lasting action commitment, not a stun or damage immunity.

## 2. Timed attacks and interruption

Heroes and enemies use timed attacks. If a hero's and an enemy's attacks clash at the same time, they can interrupt one another.

**Interruption does not cancel the attack.** The interrupted attack still goes through, but its damage is reduced:

| Combatant whose attack is interrupted | Damage dealt |
|---|---:|
| Normal hero or enemy | 50% (0.5×) |
| Boss or mini-boss | 75% (0.75×) |

The same interruption rule applies to both sides: hero attacks can be interrupted by enemies, and enemy attacks can be interrupted by heroes.

**Damage-over-time effects are not reduced by interruption.** Existing poison and burn effects continue unaffected.

## 3. Enemies on screen — at most three (Game Director, 24 Nov 2026)

**Status:** CONFIRMED and IMPLEMENTED (v0.20.0, prepared as v0.18.0, `FOE_SLOTS` and `stepIn` in `src/game.js`).

- A battle can bring more enemies than fit, but **at most three stand on screen** at a time. The rest wait in line (`B.queue`).
- When an enemy on screen is beaten, the next in line **steps into its place after 2.5 s** of game time (the clock stops while the game is paused or a crossword is open, as for every enemy).
- When the **last enemy on screen** is beaten and someone still waits, the next steps in **at once**, so the field is never empty.
- The battle is won only when nobody stands and nobody waits.
- The Lintvern's wyverns that he calls when he enrages join the line and fly in where there is room. Ordinary battles still have one to three enemies; whether some get more waiting is a balance question for the simulator.

## 3a. Bosses' health bars and events (Game Director, 24 and 28 Nov 2026)

**Status:** CONFIRMED and IMPLEMENTED (v0.23.0, `src/bosses.js`); the details marked PROPOSED in
`docs/progression-design.md` §12 are built that way and wait for confirmation.

- The gods as challengers and Povodni mož have **two health bars**, the Lintvern **three**. The bar drains as one bar,
  from the right.
- Damage on the letter mesh stops at the **gold mark in the middle of a bar**. ~~There a timed event opens at once.~~
  **SUPERSEDED (Game Director, 6 Dec 2026; IMPLEMENTED v0.35.0):** at the mark the boss first **gathers strength** for
  30 / 20 / 15 s on Malček / Učenjak / Knjižni molj (Mirni način: 6 / 4 / 3 words). Meanwhile it **does not strike**,
  a gold ring with the seconds hangs over it (in place of its crown), it pulses gold, and the player's blows run on to
  the end of that bar (the word whose blow reaches the mark stops there, so the window opens after it; *PROPOSED,
  built v0.36.1*). **Emptying the bar during the charge breaks it and the event is skipped** ("this is the
  player's chance to skip the minigame"). Otherwise, when the ring is full, the **timed event** opens on the letter
  wheel (Kolo črk, a minute; a typed crossword with clues when the player chose *Klasična križanka* in
  *Nastavitve → Križanke*, and taking turns under *Oboje*, since v0.26.0): its words take what is left of that bar,
  and the last event lands the last blow. The rules are told once, before the duel (*Kako se igra*); in the fight
  only the ring and the pulse show the charge. Companions (Povodni mož's vile, the wyverns) still strike during it
  (PROPOSED).
- While an event lasts, only its words hurt the boss, the boss **strikes every hero every 15 s** (Mirni način: after
  every third word sent) and every other enemy, burn and timer of the mesh waits.
- If the minute runs out, the rest of that bar goes back to the mesh. An event never opens over another crossword: it
  waits for the zagovor to close.
- A boss's second phase (the Lintvern's) starts after an event (or a broken charge), never inside an event or a charge.

## 3b. Formation: three on a side in two columns (Game Director, 6 Dec 2026)

**Status:** CONFIRMED (the idea) and IMPLEMENTED (v0.33.0, `FORMATIONS` and `formSlots` in `src/game.js`); who stands
where is OPEN.

- On a phone three heroes and three enemies in one row did not fit: the third hero stood in the first enemy. Now **three
  on a side stand in two columns with depth**: **two in front** (towards the other side; the nearer one lower, the
  farther one higher) **and one behind**, at middle depth. The enemies mirror the heroes. Two on a side stand
  scattered as well, one in front and one behind (28 Dec 2026); one alone stands a little in from the edge.
- The other formation, **one in front and two behind**, is built (`FORMATIONS['1-2']`) but not used yet.
- **The order decides the place:** the party's first hero (the starter) stands in front, nearest; the second in front,
  farther; the third behind. Enemies the same, by their place in the battle. Choosing or shuffling the places is for
  later (Game Director: "we can think of shuffling them later"). The visual front has no effect on the rules yet (e.g.
  Svarog's hammer still falls on the first living hero, who now also stands in front).
- Figures overlap by depth (the nearer one is drawn over the others). Since 28 Dec 2026 a name and a health bar stand as
  far back as their figure, so nobody's bar covers someone in front; the places leave every number in view. The far
  row rises less in a short scene (a phone's scene shrinks to 170 px when the word bar grows), so no head or status line
  is cut off.

- **Bigger figures (Game Director, 28 Dec 2026, from an A/B test):** 1.6 times on a computer, 1.5 times on a phone
  (`--figure-…` in `src/tokens.css`), less in a low scene. Health and its number share one bar at the feet, the level is
  not shown in the scene, the diamond and the dots until an attack (Mirni način) stand over the heads.
- **Who a word hits:** the opponent under the arrow, chosen with a tap or `←` `→`. *Nastavitve → Boj → Naključni nasprotnik*
  picks a random living one for every word, solved crossword row and zagovor (`aimByChance` in `src/game.js`); then there is no arrow.

## 3c. No cards over a battle (Game Director, 23 Dec 2026)

**Status:** CONFIRMED and IMPLEMENTED (v0.46.0, `actionNote` in `src/game.js`). Supersedes the attack cards without text of
6 Dec 2026.

- Painted cards show only when a hero is met and when a signature card is won. Nothing stands over the actors in a battle.
- The damage, healing and shield **numbers stay**, over whoever they reach. A bonus with no number of its own (Kraljeva
  vojska's +3, Dažbog's ×2) floats over the hero with its badge; an action without a number floats its name. The log keeps
  the rest.

## 4. Screen communication and special effects

Enemies may have unique actions, statuses and special effects. Their current states should be communicated clearly on screen, using appropriate combinations of:

- Dedicated status or action icons.
- Distinctive animations and visual effects.
- Clear duration or progress feedback where useful.
- Consistent visual language so the player can recognise the effect and understand its gameplay significance.

The exact icon set, animation conventions, stacking rules, duration display and UI placement are **OPEN** and should be developed as the combat roster and enemy behaviours are reviewed.

## 5. Implementation guidance

- Keep the underlying action state distinct from applied status effects.
- Make duration, interruption behaviour and damage modifiers explicit for each mechanic.
- Do not assume that every action is interruptible; define exceptions such as Kurent's Bells.
- Do not let interruption retroactively remove damage-over-time effects already applied.
- Character- and enemy-specific documentation should reference these shared rules and record only their exceptions or additional behaviours.
