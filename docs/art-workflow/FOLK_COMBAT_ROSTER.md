# Folk theatre · Cast and move guide

[Three-part checklist](FOLK_COMBAT_PLAN.md) · [Part 1 demo with 30 skills](../art-benchmarks/folk-motion/preview.html?part=1) · [Part 2 demo with 30 skills](../art-benchmarks/folk-motion/preview.html?part=2)

[Part 3 demo with 39 performances](../art-benchmarks/folk-motion/preview.html?part=3)

[Art direction and review checklist](FOLK_COMBAT_ANIMATION.md) · [Play the nine studies](../art-benchmarks/folk-motion/preview.html)

[Claude implementation handoff](FOLK_COMBAT_CLAUDE.md)

**The visual language is approved.** The nine moves in the first table are working references. All other staging below is proposed. This document covers the 20 hero entries, 60 hero skills, 11 enemy definitions and six challenger roles in the current `additional-heroes` workspace, including local Urška work. It records how to portray a result. It does not change move names, numbers, targeting, art approvals or roster membership.

Use the [cast and battle actions](../../src/game.js), [rank-specific skills](../../src/progression.js), [skill upgrades](../../src/skills.js), [challengers](../../src/shrines.js) and [boss events](../../src/bosses.js) together. The gallery is a useful preview, but contains sample values and some older descriptions. For live staging use the outcome of the action that actually ran.

## Staging rule for every part

Follow [physical attacks and stage space](FOLK_COMBAT_ANIMATION.md#physical-attacks-and-stage-space). Keep the attacker in their slot. Play one shared sword slash or club blow over the actual recipient. Mirror it for enemies. Keep other contact effects such as teeth and shields on the recipient too. Rallies and dances use the existing cast, with no decorative extras.

## Working references

| Performer | First skill | Second skill | Third skill |
| --- | --- | --- | --- |
| Perun | **Blisk** · A cream cloud lowers a single solid gold bolt as the axe rises. | **Grom** · Two short thunder marks leave the axe. A dark cloud answers over one foe. | **Nevihta** · A row of clouds enters above the enemy line. A forked bolt links the staggered strikes. |
| Kurent | **Ježevka** · Lift the staff in place. The shared club lands on the foe. | **Zvonci** · The belt sets the beat. Warm arcs and tumbling notes carry it to the chosen foes. | **Pregon zime** · Kurent dances solo. A snowman sinks and a flower takes his place as the song reaches the line. |
| Stribog | **Sapica** · A small cream curl and leaves leave the horn. | **Burja** · Two ribbons roll in succession at different heights. | **Vihar** · A blue crest rises behind the line while wind crosses in front. |

The player demonstrates a three-target *Zvonci*. A live cast reaches one, two or three foes according to rank and availability. Keep the two-second dance even when there is only one recipient. Damage during the dance must not look like an interruption. Preserve the existing busy state and weakening rules. All three of Stribog’s hero moves can reach the full line.

## Proposed hero scenes

Each cell gives the main visual beat. Add secondary reactions only when the game awards them, including upgrades. A small secondary sign is usually enough.

### Gods

| Performer | First skill | Second skill | Third skill |
| --- | --- | --- | --- |
| Svarog | **Kladivo** · Lower the hammer in place. A shared blunt hit lands, then a small shield rises beside the party. | **Kovani ščit** · A hammer blow turns a blank into a shield. Its rim answers the hit. | **Nebeška kovačnica** · An anvil rolls in. One heavy stroke sends a plate forward and plants a broader guard in front of the party. |
| Mokoš | **Kapljica** · Drop a blue bead. A small splash touches the foe and a returning drop settles on the injured. | **Vir** · A spring opens at her feet. Little streams reach allies and lift away any cleared signs. | **Materina roka** · A sheltering hand opens over the party. A fallen figure rises only when a revival succeeds. |
| Veles | **Kačji pik** · The staff serpent darts out. A green drop stays for the poison cue. | **Medvedja šapa** · A heavy paw print lands over the foe. Leave the same small poison sign. | **Korenine sveta** · Slide a branching root along the ground. A serpent coil closes at each affected foot. |
| Dažbog | **Žarek** · A narrow wedge of sun hinges down from a painted disc. | **Jutranja zarja** · A half sun rises behind the attacker and leaves a ray for the boosted word. | **Sončni voz** · A wheel carries the sun across the sky. One broad ray lands and the prepared bonus stays visible. |

### Folk and literary heroes

| Performer | First skill | Second skill | Third skill |
| --- | --- | --- | --- |
| Martin Krpan | **Lipov kij** · A small load in place cues the shared club over the foe. A squat dust curl settles at contact. | **Kmečka moč** · Two punches, a throw of salt sacks or one great boulder, according to rank. See below. | **Mesarica** · The common sword slash leaves a restrained red brush mark for bleeding. |
| Kresnik | **Ognjeni meč** · The shared sword lands. Leave one tongue of fire for burn. | **Kresna strela** · A pointed ember flies straight. Only a successful rank-three chain sends a second ember sideways. | **Kresna moč** · A single flame visits each foe. A folded flame opens towards Kresnik when a later wound actually restores health. |
| Kralj Matjaž | **Meč** · Plant the feet and cut once. Show a guard only at ranks that provide one. | **Kraljeva vojska** · A standard rises behind him. Shields answer along the allied line as the next attacks gain strength. | **Prebujenje** · A bare linden puts out leaves. Raise the revived allies, set the ward, then respond to any awarded enemy hit. |
| Erazem Predjamski | **Zamah z mečem** · Raise the blade beside the red shield and play the shared slash on the foe. | **Češnje** · A pair of cherries arcs towards the besieger. A leaf turns back to adjacent heroes who receive healing. | **Skrivni rov** · A low karst arch marks cover. On a dodge, the traveller slips behind it. Reappear with a counter only when triggered. |
| Ajdovska deklica | **Metanje skal** · Lift a stone, hold it, then drop it in a steep arc. Widen the landing at ranks that reach the line. | **Varstvo popotnikov** · A stone shelter opens. When she intercepts, let the incoming piece meet her instead of its original target. | **Okamnitev** · Slide a stone faceplate over each affected figure. Hold the pose through skipped attacks. An immune foe stays free. |
| Zeleni Jurij | **Popek** · Offer a bud to a tired companion. A leaf flicks towards the foe. | **Brstenje** · A birch twig opens from tip to stem as companions recover and cleared marks fall away. | **Jurjevo** · A row of flowers opens in sequence. Greenery rises around the hero who actually returns. |
| Peter Klepec | **Pastirska palica** · Brace in place and answer with the shared club over the foe. | **Izruvano drevo** · Hold the tree still. Leaves fall from the shared club impact. | **Vilin dar** · A stump splits under the shared club. Reuse its widening split to suggest growing strength. See the naming note below. |
| Lepa Vida | **Hrepenenje** · A single low note crosses slowly and catches one listener. | **Morska pena** · A foam curl carries the note to one foe. Its weapon dips. | **Pesem z obale** · One leading note hits the target. A descending phrase lowers the weapons of the affected line. |
| Urška | **Plesni korak** · A quick slipper step sends one curved floor mark towards the foe. | **Zasuk** · A skirt turn sends one stroke out and folds a second blue curve into a party guard. | **Vodni ples** · Set a looping water ribbon beneath the party. On each actual dodge the line steps aside and the blow crosses empty space. |
| Črtomir | **Odpor** · Brace the round shield, then show the sword above it. | **Odločni govor** · Lift the sword as a signal. Standards rise on either side. | **Preboj** · Break a narrow gap with the shield edge. Close ranks again behind a ward. |
| Bogomila | **Voda Savice** · Tilt the bowl. A short white stream settles on the injured. | **Živin dar** · A wreath flower floats from the bowl and opens inside a protective ring. | **Zaobljuba** · Raise the bowl, restore the party and lift any cleared signs. Add the outer ward at the rank that grants it. |
| Kekec | **Vesela pesem** · A lifted boot and two skipping pipe notes interrupt a foe’s preparation. | **Gorska spretnost** · Skip between two stones. The selected pursuers lower their weapons as they lose the advantage. | **Kekčeva ukana** · A false trail of footprints doubles back. The chosen pursuers pause without a damage reaction. |
| Lambergar | **Viteški udarec** · Signal behind the blue shield. The shared sword lands on the foe. | **Trdni oklep** · A shield stamp lands on the foe. Its gold rosette settles on the party’s guard. | **Viteški izziv** · Raise the blade in challenge. A sharp downward beat lands and checks the foe’s advance. |

### Decisions that affect the drawing

- **[Krpan](../characters/martin-krpan/character.md)** uses the shared club and sword at the target. Keep the club out of his hand for *Mesarica*. For *Kmečka moč* rank one, land two distinct punches. At rank two the sacks appear in his hands as he prepares to throw. Leave the mare off the gameplay stage even though she appears in the [earlier card concept](FOLK_SKILL_CARDS_ADDITIONAL.md). At rank three, one boulder can reach one or two recipients. Never duplicate the boulder to explain split damage.
- **[Peter](../characters/peter-klepec/folk-art/skills/README.md)** has *Vilin dar* in the current game and *Rastoča moč* in the redesign. The stump works for both. Leave the source of his strength open. Confirm the final name and growth rules before producing timed bonus cues.
- **[Vida](FOLK_SKILL_CARDS_ADDITIONAL.md)** sings. Foam accompanies her voice. The current battle applies weakening, so avoid a delay symbol based on the older card description.
- **Urška** has gameplay definitions and pending painted cards. The water and dance treatment is a brief for that art. Show a refreshed dodge allowance without stacking a second ribbon.
- **[Kresnik](FOLK_SKILL_CARDS_SPEC.md)** uses fire. Reserve gold storm forks for Perun. Follow the active rank rules for chains and later recovery. Do not depict an automatic gold reward.
- **[Four additional heroes](../art-benchmarks/folk-additional-heroes/README.md)** already have first-skill poses. Use the round shield, bowl, pipe and rosette as identifying marks throughout their other moves.

## Enemy scenes in the Part 3 demo

Stage the threat from the enemy side. Reuse a familiar prop only if it tells the same story. A shared base sprite does not imply a shared attack. Start from the action after fallback selection, so a failed heal or sleep attempt can correctly become a basic attack.

| Enemy | Actions and stage business |
| --- | --- |
| Škrat | **Ugriz** · A small nod cues two ivory tooth marks over the hero. Keep the pickaxe out of the strike. |
| Mora | **Dušenje** · A dark fold closes briefly around one hero. **Uspavanka** · A low, descending note folds into a closed eyelid over the sleeper. |
| Volkodlak | **Zobje** · Lower the head in place and stamp opposing fangs on the hero. **Hrani se s ponovitvijo** · A repeated-word bonus raises the wolf’s head and its attack sign. No extra bite. |
| Vodna vila | **Val** · Roll a little blue crest into one target. **Poplava** · A low waterline rises along the stage edge as the game locks the bottom row. **Zdravilni val** · Reverse the crest towards the wounded boss and settle it there. |
| Povodni mož | **Objem vode** · Two curling arms of water close around one figure. **Poplava** · Raise the broad waterline. **Vrtinec** · Turn a painted spiral above the stage during the boss event. Send a ripple to each hero on an actual event hit. |
| Lintvern | **Kremplji** · Three linked claw marks land together on one hero. **Topot** · A foot drops and a low seam travels along the floor. Mark only those temporarily incapacitated. **Ognjeni dih** and **Ognjeni vihar** have separate cues below. |
| Vešča | **Urok** · A hooked dark stroke travels from her hand. **Zli pogled** · A painted eye opens towards one hero and closes as the affected hero falls asleep. |
| Perkmandeljc | **Kramp** · Raise the pickaxe in place. Reuse the blunt hit on the hero. **Zasutje** · A ledge gives way and drops a few ochre stones at the stage edge. Let the grid show the actual locks. |
| Pesjan | **Ugriz** · A low, quick bite. **Lov** · Two advancing paw marks precede one heavy bite on the target. |
| Zmajček | **Ugriz** · A small jaw snap. **Iskre** · A handful of painted ember shapes arrives together for one heavy hit. Keep the full breath silhouette for Lintvern. |
| Zmajev mladič | **Ugriz** · A quick bite stamp over the target. **Jamski prah** · A folded pale dust cloud drops from above and settles as the letter locks appear. |

### Lintvern’s three distinct threats

1. **Ognjeni dih.** During the real breath charge, open the jaw and draw two small smoke curls inward. Hold one ochre shape in the throat. At release, pass overlapping red, orange and cream flame cutouts from the mouth along the party. Let a scorched edge fold away. The battle system owns burn and the scorched letters. If the party dodges, carry the flames past the old positions.
2. **Ognjeni vihar.** Give the [boss event](../../src/bosses.js) a high band of windblown embers. Drop one brief row on an event strike. Keep the guessing area clear. Do not repeat the long inhalation for every pulse.
3. **Enrage and reinforcements.** A wing or crest rises once. Let summoned young dragons enter their assigned slots. Maintain the [large boss silhouette](../art-benchmarks/lintvern-boss/README.md) at the right edge. Petrification cannot stop Lintvern.

### Gods as challengers

Use the [challenger rules](../../src/shrines.js) to select these endings. Mirror the action across the stage and keep the original prop family. The third skill can have a very different result when its owner faces the party.

| Challenger | What changes |
| --- | --- |
| Perun | **Nevihta** strikes through the party in order. Diminish the last forks. |
| Svarog | **Nebeška kovačnica** lands hardest on the first hero. Hot iron marks accompany the letter locks. |
| Mokoš | **Materina roka** draws drops back from the party to the challenger. Show a recovery sign only if she heals. |
| Dažbog | **Sončni voz** leaves the sun one step higher as his own attack grows. |
| Stribog | **Sapica** passes across the party twice in the normal pattern. **Vihar** brings the large crest. Only the game can change the letter layout. |
| Veles | **Korenine sveta** closes a row of roots across the party. Let the existing lock indicators identify affected letters. |

The seven proposed villains have art studies and remain outside the playable move inventory. Use the same brief once their attacks are defined.

## Review across all three programmes

Pair **Mesarica** with **Lipov kij** to test weapon legibility, **Vesela pesem** with **Uspavanka** to test musical direction, then **Ognjeni dih** with **Vodni ples** to test a warning, a party-wide attack and an evasion in one scene. Play each sequence muted while solving a clue.
