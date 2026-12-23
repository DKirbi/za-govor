# Za govor! · Folk theatre for skills and attacks

**Approved art direction** for heroes, enemies, challengers and bosses. The Game Director selected the [nine painted studies](../art-benchmarks/folk-motion/preview.html) as the motion reference. The [roster guide](FOLK_COMBAT_ROSTER.md) applies that direction to the rest of the cast and marks new ideas as proposals.

**Make a panjska končnica come alive.** Imagine a tiny travelling theatre performing the scene on the skill card. An actor lifts a horn. A painted curl slides out of its bell, gathers two leaves and tips a wolf backwards. The audience can see the trick. That is part of its charm.

![Kurent hops while painted notes cross the bridge towards the enemies. Red, orange and yellow arcs ring his bells.](../art-benchmarks/folk-motion/zvonci-stage.webp)

*Zvonci. The hop tells us who made the sound. The arcs tell us where it came from. The notes show where it goes.*

## Start with the card

1. **Find the verb.** Say what happens in one sentence. “Kurent shakes his bells and the song reaches three foes.” If the sentence names several events, pick the one the player must see first.
2. **Choose the telling shape.** Look at the actual card and the character brief. Borrow the outline, colour and direction of one memorable object. Keep the existing location on stage. Leave the card’s border, lettering and scenery on the card.
3. **Give the actor one gesture.** Choose the pose that makes the object believable. A little weight shift, a hop or a planted strike is often enough. Let the moving prop do the rest.
4. **Give the gesture a consequence.** A foe tips back as the note arrives. A shield catches the blow. A flower occupies the spot where winter stood. End with a clear, quiet stage.

| Card | Performance | What to carry forward |
| --- | --- | --- |
| ![Perun’s storm card](../art-benchmarks/folk-motion/art/nevihta.webp) | ![Storm clouds slide down with gold bolts](../art-benchmarks/folk-motion/nevihta-stage.webp) | **Nevihta** uses a scalloped cloud bank, parallel painted rain strokes and angular gold forks. The strikes travel down the line in order. |
| ![Stribog blows a curled ribbon](../art-benchmarks/folk-motion/art/burja.webp) | ![A cream gust crosses the stage](../art-benchmarks/folk-motion/burja-stage.webp) | **Burja** carries the curl from the mouth of the horn. The ribbon follows a shallow wave while separate leaves turn and fade. |
| ![Three Kurents around a snowman](../art-benchmarks/folk-motion/art/pregon-zime.webp) | ![Kurent dances as the snowman sinks](../art-benchmarks/folk-motion/pregon-zime-stage.webp) | **Pregon zime** gives the dance a little plot. Kurent dances alone. The snowman slips below the snow line and a flower takes his place. |

The performance images are frames from the review reel. Their nameplates belong to the reel. Keep the battle view free of extra captions and theatre furniture.

## How it should look

| Element | Direction |
| --- | --- |
| Figures | Preserve the painted face, clothing, proportions, handedness and silhouette. Keep the feet on the same baseline between poses. Use a simple contact shadow so a hop reads as height. |
| Props | Paint flat, readable shapes with a dark, slightly uneven contour, a restrained highlight and a little fixed brush grain. Favour warm cream, ochre, brick red, leaf green and muted blue drawn from that character’s card. A pale edge helps a dark note cross a busy roofline. |
| Gesture | Move the whole painting on a pivot near its feet. Switch cleanly between idle and action. Pull a prop from the actual hand, mouth, weapon, bell belt or sky. Do not bend limbs with image warps or stretch faces between frames. |
| Depth | Treat the landscape, actors and props as separate pieces of scenery. Put a wave behind the cast, a note in front and status information above both. Keep faces, health, targeting and charge warnings readable. |
| Impact | Use a decisive stop, a small tip, a lifted heel or two short ink strokes. Let a heavy object hang for a beat before it falls. Avoid camera shake, white screen flashes, glow, bloom, realistic sparks, smoke simulation and procedural electric noise. |
| Material | Every effect should still look like an object that could be cut out and moved by hand. A repeated shape with a different rhythm can carry a whole skill family. Keep surface grain attached to the piece as it moves. |

## Physical attacks and stage space

**Keep the attacker planted and put the weapon over the target.** Apply this to all parts, including counters, enemies, bosses and challengers. Use [the same painted pieces](../art-benchmarks/folk-motion/props.js) and [the same swing](../art-benchmarks/folk-motion/motion.js) on both sides.

- Give the actor a small anticipation and one existing arm pose at the same foot position. If the held tool would be misleading, use a quiet or empty hand. Never attach a second swinging weapon to the performer or run them across the stage to make contact.
- Use one **sword** for every edged slash and one **club** for wooden and heavy blunt strikes. The same pivot, ink sweep, timing and stop apply within each family. Mirror the strike for a foe. Anchor the grip next to the actual recipient and let the tip cross the torso at the hit cue. Keep faces readable as the target recoils.
- Let the result distinguish skills. Krpan’s *Mesarica* leaves a little red mark. Kresnik’s *Ognjeni meč* leaves a flame. Both use the same sword. Krpan’s *Lipov kij*, Kurent’s *Ježevka*, Svarog’s *Kladivo* and Peter’s staff use the same club. Punches, shield impacts and bites land directly at the recipient too. A thrown object may travel.
- Keep the cast small. Never add decorative actors, doubles or a crowd for a buff. Use a standard for a rally, leaves for spring and bell waves for a dance. In the demos keep at most one full-size ally where an actual heal, revival, dodge or protection needs a recipient. In battle use the party already present and add actors only when gameplay brings them into play.
- Reserve hops and steps for skills where movement is the story, such as a bell dance or an evasion. Preserve sound, spell and projectile travel.

## How it should move

Use three beats. **Prepare** with a visible change of stance. **Release** the prop with a decisive change of speed. **Land** on the affected character and let the scene settle. Hold the strongest silhouette long enough for a player who looks up late. Rehearse at normal speed first.

These timings come from the [review player](../art-benchmarks/folk-motion/motion.js). They describe playback, in seconds. They do not define turn length, input locks or when damage resolves.

| Study | First sound | Target reactions | Scene length |
| --- | ---: | --- | ---: |
| Blisk | 0.46 | 0.46 | 1.18 |
| Grom | 0.52 | 0.72 | 1.55 |
| Nevihta | 0.58 | 0.58, 0.78, 0.98 | 1.98 |
| Ježevka | 0.51 | 0.51 | 1.29 |
| Zvonci | 0.20 | 0.83, 1.26, 1.68 | 2.00 |
| Pregon zime | 0.43 | 1.15, 1.66, 2.14 | 2.76 |
| Sapica | 0.25 | 0.65, 0.87, 1.12 | 1.65 |
| Burja | 0.27 | 0.68, 0.90, 1.16 | 2.02 |
| Vihar | 0.29 | 0.91, 1.18, 1.48 | 2.35 |

The studies use 24 held frames per second. Most of the punch comes from **when a shape appears and stops**. A bolt drops in a few frames. A song takes time to cross the stage. A heavy wave rolls beneath a faster curl. Use the same contrast in tempo when adapting to shorter battle windows.

### A reusable treatment for sound

- **At the source**, ring the bell, open the singer’s mouth or lift the pipe. Pair each visible accent with the audible onset. Kurent’s five bell beats fall at 0.20, 0.56, 0.92, 1.28 and 1.64 seconds. Short nested yellow, orange and red arcs open beside his waist and disappear between beats.
- **In flight**, give notes weight and direction. Let one lead and another follow along a different arc. Tilt them gently, then let them disappear into the intended recipient. A note is a carrier of sound. Five rings do not imply five hits.
- **At the destination**, match the reaction to the result. A lullaby lowers a head, a song of encouragement raises a shield, a weakening song lowers a weapon. The player should understand the event with sound muted.
- **Vary the performer.** Kurent has a bouncing brass rhythm. Vida’s song rides a long sea-foam curve. Kekec’s pipe skips uphill. Mora’s lullaby descends slowly. A spoken order can travel through a line of answering banners. Stribog’s horn sends wind when the skill is about wind.

### Meaning, power and restraint

**Skill tier** chooses the scene. **Rank** changes what that scene needs to show. A higher number alone rarely needs more props. A new target, second hit, new weapon or added protection usually does. Keep ordinary moves short enough to repeat comfortably. Save the little narrative reversal for a signature action.

- A hit has a contact point. A block stops at the shield. A dodge passes the old position. A heal settles on its beneficiary. A delay interrupts the foe’s preparation. A failed or resisted effect leaves no false state behind.
- For ongoing effects, use one small sign at application and the existing status display for duration. A brief red brush mark can indicate bleeding. A stone faceplate can hold a petrified pose. Let a delayed reaction happen when the stored protection or counter is used.
- Keep a boss’s **warning, release and recovery** distinct. An approaching threat should still read during a crossword. Show the warning for the actual charge window. A cancelled attack must never finish its damaging animation.

## From study to battle

The [study player](../art-benchmarks/folk-motion/README.md) stages one hero and three fixed targets. A live fight can have moving actors, fewer targets, allies on either side, redirected attacks or no eligible recipient.

- **Read the resolved action.** Use actor ID, side, move, rank, actual recipients, outcome and any charge or commitment time. Mirror travel for the opposing side and anchor to the live actor bounds. Reactions follow the recipients in the result. Never infer them from the number of notes or the gallery scene.
- **Keep the puzzle playable.** Clip props to the action scene. Preserve taps, letter paths, timers, puzzle geometry and ordinary game feedback. A skill may change letters through its existing rules. The animation must never reach into the grid to do it.
- **Share the stage.** Give an imminent boss warning priority over decorative scenery. When actions overlap, retire trailing leaves and echoes first. Keep each important contact and any active commitment legible. Clear outstanding props and sound on scene exit. Respect pause, mute, volume and reduced motion.
- **Use existing art at source resolution.** The current painted hero pairs have two 240 × 240 frames in a 480 × 240 WebP, drawn smoothly in a logical 48 × 48 square. Check the asset manifest for other sizes and facing. The [prop library](../art-benchmarks/folk-motion/props.js) paints reusable pieces once. Cache them and animate placement, angle and opacity.
- **Keep the sources straight.** The [card brief](FOLK_SKILL_CARDS_SPEC.md) guides the picture. The [character notes](../characters/README.md) guide identity. The [art handoff](FOLK_ART_HANDOFF.md) locates the painted packs. The active battle code determines what actually happens. Record differences as open questions. These little stage stories are game interpretations, not claims about folklore.

## Brief for a new move

Copy this into the character’s art notes before drawing.

| Field | What to supply |
| --- | --- |
| Identity | Character, side, skill, tier, rank differences and links to card, sprite and gameplay rule |
| One-sentence scene | Who acts, what crosses the stage and what visibly changes |
| Pieces | Existing pose, any missing pose, source anchor, reusable props, new painted shapes and layer order |
| Beats | Preparation, release, sound, contact order, recovery and any held state |
| Outcomes | Actual recipients, no target, block, dodge, immunity, extra hit, cleanse or later trigger as applicable |
| Review | Normal-speed clip, phone-sized view, muted and reduced-motion versions, unresolved decisions |

## Review on a phone

1. Play the move while solving a clue. Without looking away from the grid, can you tell which side acted? On a quick glance, can you identify the action and its recipient?
2. Check a narrow 320 px layout and a 390 px layout with the full battle UI. Try a bright snow scene and a dark forest. Inspect a frame at impact for hidden faces, badges or charge warnings.
3. Test one recipient, a full line, consecutive words, overlapping actions and a target leaving the scene. Confirm that a real multi-hit reads differently from decoration.
4. Mute the audio. Then enable reduced motion. A held action pose, one still symbol and the normal outcome indicator should carry the meaning without a sweeping trajectory.
5. Compare the frame with the skill painting and the nine studies. If the story needs a tooltip, simplify the gesture or change the prop. Keep shared strikes identical and take any secondary effect from the skill card.
