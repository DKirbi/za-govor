# Za govor — journey and progression design (updated 8 Dec 2026, v0.39.0)

Prototype: https://claude.ai/artifact/NTdMnud7X8Um2p38G1fVnb

This replaces the earlier "three starters and cursed-god bosses" proposal. Everything below is built in the browser prototype unless marked *not built*.

## Status at a glance
- **28 Dec — v0.52.0, branch `feat/easier-malcek-ucenjak` (built, Game Director 27–28 Dec):** Malček about half as hard; Učenjak's enemies have less health than Malček's and hit harder; levels ask for XP by Znanje; Knjižni molj unchanged (§4g).
- **27 Dec — v0.51.2, branch `fix/hero-card-once` (built, Game Director 27 Dec):** a hero's card is shown once, on the meeting screen on the road, not again when they join; the three starters' hero cards are open from the start, so a journey begins without a card.
- **23 Dec — v0.49.0, branch `feat/skill-origin-stories` (built, Game Director 23 Dec):** every skill card tells where its skill comes from (`docs/characters/skill-origins.md`); *mojstrska karta* is now *karta veščine*.
- **23 Dec — v0.48.0, branch `feat/codex-card-design` (built, Game Director 23 Dec):** Codex's card design itself, not only his paintings; Veščine paid in diamonds: the points in the corner, a button with one or two diamonds at each skill, what a stopnja changes in a note over the hero's painting; a signature card is not shown at all until its skill is at stopnja 3 (supersedes the gray cards and the text buttons of 22 Dec); the party's relics as cards after them.
- **23 Dec — v0.47.0, branch `feat/folk-combat-motion` (built, Game Director 23 Dec):** Codex's painted battle animations for every skill, enemy and challenger (`docs/combat-stage.md`).
- **23 Dec — v0.46.0, branch `feat/card-collection` (built, Game Director 23 Dec):** Codex's 45 signature paintings with their shine; cards for opponents (open once beaten) and items (open once found) in *Dosežki in junaki*; no cards over a battle.
- **8 Dec — v0.39.0, branch `feat/encounter-cards` (built, Game Director 8 Dec):** first encounters: a hero's card flashes in the first time the hero comes into the party, a skill's card the first time the skill fires in a journey battle, with the whole game held; Enter, a click beside the card or *Naprej* go on; once ever on a device. Zeleni Jurij's painted skill cards are in the game (§11.8). Codex's hero cards are still to be painted (`docs/art-workflow/FOLK_HERO_CARDS_SPEC.md`).
- **6 Dec — v0.36.0, branch `feat/pc-layout` (built, Game Director 6 Dec, from the PC demo):** on a computer the scene is 430 px tall (330) and keeps more of it in a battle; Kolo črk puts the crossword large on the left and a smaller wheel on the right, keyboard first and the mouse still able (§11.4); far hills and mountains of the folk backgrounds no longer hover over the sky (`docs/art-benchmarks/background-parallax-roadmap.md`).
- **6 Dec — v0.31.0, branch `feat/tap-last-letter-sends` (built, Game Director 6 Dec):** tapping the last picked letter again sends the word again in the mesh and Kolo črk; the first still clears, ⌫ takes the last letter off, Pošlji stays; the chest unchanged (§11.5).
- **30 Nov — v0.29.0, branch `feat/god-pact-rivals` (built, Game Director 30 Nov):** after a won challenge the player keeps the god's gift or invites the god into the party; a god who joins comes along on the next journey, where their rival comes for Spopad bogov (three health bars); won: the god stays and a duel card; lost: the god leaves (§2b). Stacked on v0.27.0; the Veščine build v0.28.0 (PR #56) is on main and merged in too.
- **29–30 Nov — v0.28.0, branch `feat/vescine-view-and-letter-taps` (PR #56, built):** Veščine at every well and signpost, with the skill cards; tapping the last picked letter takes it off and the first clears the word; ⌫ instead of ✕ in the mesh, Kolo črk and the chest (§11.5).
- **29 Nov — v0.27.0, branch `feat/rebalance-party-of-three` (built, Game Director 29 Nov: "do the rebalance"):** balance for a party of three (§4e): a gentler road from Trnovski gozd to Barje, gods that follow the road (170 + 60 a region), a health factor by Znanje (Ptuj and Peca tougher on Učenjak and Knjižni molj; Učenjak above Knjižni molj); bosses unchanged. Gods about equally strong with a factor each (30 Nov; Veles was too weak). Journeys won at the design paces: Malček 48 %, Učenjak 34 %, Knjižni molj 29 % (0.26.0: 24 / 13 / 18 %).
- **28 Nov — v0.26.0, branch `feat/crosswords-wheel-and-pause-exit` (PRs #52 and #53 combined; built, Game Director 28 Nov: "prioritise the wheels because the crosswords might be too difficult for some"):** every crossword — the zagovor and Zaseda, and a lock crossword should an enemy use one again (none has since v0.23.0) — opens on *Kolo črk* on every device; *Nastavitve → Križanke* offers **Kolo črk / Klasična križanka / Oboje** as an **accessibility choice, not a difficulty**, and the bosses' health-bar events follow it too (§11.4, §12). Also *Izhod* from the pause window leaves at once (§11.11).
- **28 Nov — v0.23.0, branch `feat/boss-bars-events` (built, stacked on PR #46):** bosses and mini-bosses with **health bars** — two for the gods and Povodni mož, three for the Lintvern — and a **timed letter-wheel event** at the middle of each bar (§12); the bar drains from the right; the old lock crossword and Zmajeva uganka gave way to the events.
- **25 Nov — v0.20.0 (prepared 24 Nov as v0.18.0), PR #39 `feat/party-three-gods-queue` (built, Game Director's decisions of 24 Nov):** a party of **three** at most (§2); **two shrines** per journey, never in the last region, and the gods' new rules: a fair fight with everyone healed and skill points spendable before it, a won challenge keeps the gift to the journey's end (no longer into the next journey), a lost one never ends the journey and lets the gift go out after the next region (§2a); **at most three enemies on screen**, the rest wait in line (`docs/combat-system.md` §3).
- **24 Nov (decided; built since):** the wheel-križanka on every device's settings, keeping the in-game keyboard (§11.4, built v0.22.0 for the zagovor and v0.26.0 for every crossword); bosses and mini-bosses with **two or three health bars** and a **timed letter-wheel event** for each (§12, built v0.23.0).
- **25 Nov — v0.19.0, PR #38 `codex/folk-skill-cards` (built, draft for review):** Codex's painted skill cards in battle as an A/B test and collected on the hero screen; 59 achievements and 15 story cards (`docs/achievements-design.md`, `data/achievements.json`); Codex's folk parallax backgrounds for six regions as preview variants (§11.8; `docs/art-benchmarks/background-parallax-roadmap.md`).
- **20 Nov — v0.17.0, branch `feat/balance-e` (built, balance E from simulations of the real game, §4c):** every hero levels on their own and more slowly, with one point of their own a level; skill points are spent, and skills shown, only at wells and signposts; three battles a region and one chest or trap; enemies steeper in the second half, tougher bosses, Knjižni molj steeper. Malček is won about half the time at a word every 10 s (balance D: 98 %). A simulator that plays the built game (`tools/sim/`).
- **17 Nov — v0.13.0, branch `feat/balance-d` (built, balance version D from the simulations):** the party levels together and shares its skill points; a reviewed hero fires every skill they know up to the number of their letters; enemies grow by region, with a third enemy from Bled and strong enemies from Trnovski gozd; Ptuj is the same tutorial on every Znanje; Knjižni molj steepens towards the castle; Povodni mož and a new Lintvern with three attacks, scorched letters and wyverns; opt-in battle statistics for testers (§4b). Monsters and gods get their own review later; D is the working balance until then.
- **Decided by the user (11 Nov):** the 2D side-scrolling journey is the point of the game; the levels are places in Slovenia visited one after another, with no level list; the dragon at Ljubljana castle is the final battle; healing happens only at special places such as wells; the player starts with one character; four is the most in a party; only one god per play, and gods are stronger; Erasmus of Lueg (Erazem Predjamski) is a new character and more should be explored; all characters are unlocked; there are items with mythical Slavic names; merchants sell potions, poisons and attack boosts; traps, chests and wells have their own sprites; the web prototype is expanded for fast testing and Godot stays the end goal.
- **16 Nov, late — v0.11.0, branch `0.11.0-alpha-fixes` (built, after testing #16):** *Težavnost* merged into *Znanje* (§3c); **starter-help words** in the letter mesh (§11.3); a new level heals fully (§4); **finishing a region heals the party** (§3); **malček: one second chance per journey at full health** (§3c); **chests and wells by chance in every region**, by Znanje (§1).
- **16 Nov, evening — v0.10.0, PR #16 `0.9.0-alpha-fixes` (built):** the journey saved at checkpoints by Znanje and *Izhod* (§11.11); word input (§11.5); 3-letter words on every tier and no hints on knjižni molj (§11.3); chests and rock slides with region words (§11.6, §11.7, `data/words.json`); *Kaj pomeni?* and chips-only word reports (§11.9); hero-screen footer, puzzle names at stops, the signpost walking on, the ambush announced (§11.8, `zagovor-080-alpha-fixes.md`); credits (`zagovor-store-release.md`).
- **16 Nov, afternoon (decided; what is still *not built*, section 11):** geographic word seeding; at most one recruitable hero per region; ~~starter-help words by Znanje~~ (built in 0.11.0 on the mesh); the križanka on a letter wheel and the in-game keyboard removed (PC/tablet setting for the classic form); the full rock-slide redesign; post-match screen and folk cards; road encounters played in the scene (§11.10); ~~Znanje scaling monster health~~ (settled in 0.11.0: Težavnost is part of Znanje).
- **16 Nov, v0.9.0 (built, corrections to "skill expansion and fixes"):** skill 1 known from the start, points learn skills 2 and 3 or raise any skill to **stopnja 3** (stronger, longer effects, one extra effect per stopnja; section 4); a hero with a point to spend glows and a chorus sings; **shrines of challenge**, one god each, three per journey, the god's challenge when the journey ends (section 2a); **Težavnost** with three settings (section 3c); wells no longer raise the fallen; the tap-to-demo on hero screens is no longer announced.
- **13 Nov, v0.9.0 (built, "skill expansion and fixes"):** XP only from beaten enemies; levels 1–9, each with a skill point; three heroes per journey, favouring the hero of each place; only a hero who joins is unlocked; spikes that only hurt.
- **12 Nov (built):** the darts event (*Puščice v zidu*, renamed *Past s konicami* on 13 Nov), the start screen with silhouettes and three known starters, attacks for the healers, every potion used automatically.
- **Evening fixes (built, 11 Nov):** partial healing outside wells, automatic potions, wells raise the fallen (no longer, 16 Nov), gold and XP from every enemy, one-word chests and rock slides with partial outcomes, Krpan as the first starter with unlocks.
- **Built:** the journey (ten regions, 56 stop slots; a journey keeps three hero stops, three shrines and some of the ten chests and ten wells), choosing the first hero, meeting and swapping heroes, shrines of the gods, wells, the pedlar, gold, 23 items, random regional enemies, sprites for every stop, four new heroes, battle abilities for all fifteen heroes.
- **Gods as challengers (16 Nov, replacing the cursed-god trial of 13 Nov; 21 and 24 Nov):** a god you pray to lends a gift and comes for a challenge at the end of that region (section 2a).
- **Not balance-tested:** the journey runs end to end in automated tests, but nobody has played it through for difficulty.

## Character and combat design references

This document records the journey, progression and prototype roster overview. For reviewed character-specific decisions, use [the character documentation index](characters/README.md) and the linked specifications there. The current detailed reviews cover Ajdovska deklica, Erazem Predjamski, Kralj Matjaž, Kresnik and Kurent. Lepa Vida and Peter Klepec remain prototype-level entries pending their individual reviews.

**Source-of-truth rule:** Detailed character specifications contain the latest reviewed skill behaviour, rank values, recruitment constraints, folklore context and open questions. Older summaries in this progression document may describe earlier prototype behaviour; if they conflict with a reviewed specification, flag the discrepancy rather than silently treating the older summary as current.

Shared action/status and interruption rules are maintained separately in [Combat System Rules](combat-system.md). Apply those rules across heroes and enemies unless a character or enemy specification explicitly documents an approved exception.

## 1. The journey
One road, walked left to right. The party stands still and the world scrolls past; the background pans slowly across the landmark of the region. Walking stops at every stop and a prompt offers what can be done there, and names the puzzle that waits there (v0.10.0). A signpost at the end of each region leads to the next; after it the party walks on by itself (v0.10.0).

| # | Region | Landmark in the background | Hero of the place (6× more likely to wait there) | Stops | Enemies |
| --- | --- | --- | --- | --- | --- |
| 1 | Ptuj | castle above the snowy town | Kurent | battle, hero, battle, chest, battle, well\*, battle | Škrat, Vešča |
| 2 | Peca | King Matjaž's cave | Kralj Matjaž | battle, shrine, chest or trap†, battle, hero, well\*, battle | Perkmandeljc, Škrat, Pesjan |
| 3 | Triglav | the three peaks | Ajdovska deklica | battle, shrine, chest or trap†, hero, battle, pedlar, well\*, battle | Pesjan, Perkmandeljc, Vešča |
| 4 | Bled | island church, castle on the cliff | — (Kresnik has no home and turns up anywhere) | battle, shrine, chest or trap†, battle, well\*, battle | Vodna vila, Vešča, Škrat |
| 5 | Trnovski gozd | moonlit forest | Martin Krpan | battle, shrine, chest or trap†, hero, battle, well\*, battle | Mora, Volkodlak, Vešča |
| 6 | Piranske soline | salt pans, Piran at sunset | Lepa Vida | battle, shrine, chest or trap†, pedlar, hero, battle, well\*, battle | Vodna vila, Pesjan, Mora |
| 7 | Predjamski grad | the castle in the cliff | Erazem Predjamski | battle, chest or trap†, hero, battle, well\*, ambush | Zmajev mladič, Perkmandeljc, Volkodlak |
| 8 | Ljubljansko barje | pile dwellings in the mist | Zeleni Jurij | battle, shrine, chest or trap†, hero, battle, pedlar, well\*, battle | Škrat, Mora, Volkodlak, Vodna vila |
| 9 | Ljubljanica | Tromostovje | Peter Klepec | chest or trap†, battle, hero, battle, well\*, **boss: Povodni mož** | Vodna vila, Mora |
| 10 | Ljubljanski grad | the castle wall at sunset | — | chest or trap†, pedlar, well\*, **boss: Lintvern** | — |

- **Stops since balance E (20 Nov, v0.17.0, Game Director):** every region from Peca on has **three battles** (the ambush at Predjamski grad and Povodni mož count; the Lintvern stands alone at the castle) and **one event: a chest or a trap, never both** (†). Before, a region could hold a chest, a rock slide and spikes at once.
- **Random enemies:** each battle draws its enemies from the region's pool. One enemy while the party is a single hero, two after that, three from Bled with three or more heroes (§4b). The very first fight is always one Škrat with the tutorial tips.
- **Scaling:** by region, from `data/world.json → balance` (§4c; bosses have their own numbers).
- **Three heroes per journey (13 Nov):** a hero always waits at Ptuj; two more regions with a hero stop are picked at random and the other hero stops are left out, so one journey never meets everyone. At a hero stop the hero of the place is six times as likely as anyone else, and heroes not yet unlocked twice as likely; if nobody is left, the stop becomes a well. **(16 Nov, stricter — see §11.2: at most one recruitable hero per region, randomized among the region's own heroes when several belong there. *Not built.*)**
- **Shrines and heroes are planned per journey:** only three of the six shrines and three of the hero stops stay on any one journey (sections 1 and 2a).
- **Chests and traps (20 Nov, v0.17.0; † in the table):** every region has one event slot. When a journey starts it becomes a chest with the chance of the chest line below (60 / 45 / 30 % by Znanje), otherwise a trap: a rock slide or a wall of spikes, half and half (`chance.traps`). Ptuj's is always a chest (`firstChest`). The plan is kept in the save (`eventAt`); an older save gets one when it loads. *The rest of this bullet describes v0.11.0–0.16.0, where chests were a slot of their own.*
- **Chests and wells by chance (16 Nov, v0.11.0; \* in the table):** every region has a place for a chest and a place for a well. When a journey starts, each place stays with a chance set by **Znanje** — chests 60 / 45 / 30 %, wells 75 / 55 / 40 % on malček / učenjak / knjižni molj (`data/world.json → chance`), on average about 6 / 4.5 / 3 chests and 7.5 / 5.5 / 4 wells. A journey always keeps at least one chest, and **a well in each half of the road**. The plan is kept in the save (`chestAt`, `wellAt`); a 0.10.0 save gets its wells planned when it loads. (In v0.10.0 only six regions had a chest, by Težavnost 90 / 70 / 50 %.)
- **Data:** regions, stop order, enemy pools, items and save checkpoints live in `data/world.json`, the words of each region in `data/words.json`, so the Godot game can read the same files.

## 2. Party rules
- **Start screen:** all fifteen characters are shown. On a fresh game only **Martin Krpan, Zeleni Jurij and Kurent** are known and can start; the other twelve are nameless silhouettes. You pick one.
- **Joining unlocks (13 Nov):** a hero is unlocked for later journeys only when they join the party; greeting them and walking on leaves them unknown, so a full party has to choose whom to leave. A god is unlocked by beating them in the challenge after praying at their shrine. (Test mode shows everyone.)
- **At most three** travel together (Game Director, 24 Nov 2026: "3 is a fun number"; four before, from 11 Nov). A fourth can only take somebody's place; a hero who has fallen can be left behind this way ("Zapusti"). `PARTY_MAX` in `src/journey.js`; a save with four heroes from before still loads and keeps them until one leaves. A journey still meets three heroes (one at Ptuj, two elsewhere), so the third meeting asks whom to leave.
- **One god per journey.** A god beaten in a challenge is unlocked and can **start** a later journey. Since 30 Nov a god beaten after a prayer can also **join on the road** instead of leaving a gift, and then comes along on the next journey (§2b).
- **A hero who joins** arrives at the level of the party's lowest hero (the one they replace does not count), knowing only skill 1, with the skill points of those levels to spend at the next well or signpost (v0.17.0; v0.13.0–0.16.0: the party's level; before: half the party's average experience).
- **Gods are stronger:** attack ×1.35 (Veles ×1.5) and about a quarter more health than folk heroes.
- **Letter mesh:** the share of coloured tiles grows with the party (30 % with one hero, 46 %, 56 % with three; 62 % with four in the practice battles).

## 2a. Shrines of challenge — *Svetišče* (16 Nov; `src/shrines.js`)
- **Six shrines, one god each, each with its own look** (`tools/art_extra.py`): Perun — a carved post with the thunder mark under an old oak; Svarog — a stone forge altar with an anvil; Mokoš — a spring in a ring of stones with a spindle; Dažbog — a sun disk on a tall pole; Stribog — a windswept cairn with streamers; Veles — a dark stone in the roots, crowned with ox horns, a snake beside it. **The gods are not shown, only their signs** (16×16): lightning, anvil, spindle, sun, wind, horns.
- **Where:** Peca (Svarog or Perun), Triglav (Perun or Stribog), Bled (Dažbog or Mokoš), Trnovski gozd (Veles or Mokoš), Piranske soline (Stribog or Dažbog), Ljubljansko barje (Veles or Mokoš). A journey keeps **two** of these at random (Game Director, 24 Nov; three before), each for a different god, **never in the last region**, so a god never comes in the Lintvern's place. A god who starts the journey always finds their own shrine on it. A save from before keeps the first two of its three planned shrines.
- **The page** is titled *Svetišče* ("posvečeno bogu Perunu"), with the shrine, the god's sign above it, what praying means and two buttons: *Pokloni se* (Game Director, 27 Nov 2026; it was *Pomoli se*) / *Pojdi naprej*. The gods answer a *poklon*, never a *molitev* (CONFIRMED, 28 Nov 2026: *pokloni pred bogovi* has the better meaning), e.g. Perun: *»Zagrmelo je. Tvoj poklon je sprejet. …«*
- **A prayer at each shrine (24 Nov; before, one prayer per journey):** with two shrines a journey, that is two prayers and two challenges at most, and the two gifts stack. The god answers at once (Perun: *»Zagrmelo je. Tvoja molitev je uslišana. Preživi pot do konca in videl bom, ali si vreden te preizkušnje.«*) and lends a **gift for the rest of the journey**: every word that fires a third skill (three letters of one colour) also brings the god's power — Perun: lightning on every enemy (1.5× the strike's power); Svarog: shield (2.5×, cap 30); Mokoš: heals the party (3×, up to 70 %); Dažbog: the next word ×2; Stribog: hits everyone (1.2×) and clears locked letters and sleep; Veles: poisons every enemy. The battle header shows "dar: *god*" (both, when two are lent). State: `S.run.prayers` (`{ god, ri, result }`), `S.run.gifts`, `S.run.giftUntil`. *(OPEN, 24 Nov: "you may be healed when you pray" — praying does not heal; to be confirmed.)*
- **The challenge comes at the end of the region where you prayed (Game Director, 21 Nov; supersedes "when the journey ends"):** *na koncu poti* meant the region's road, before the player goes on to the next place. **The shrines now stand near the start of their regions, right after the first battle** (the table above), so the gift helps through the region and the god comes **before the signpost**. **A fair fight (Game Director, 24 Nov; replaces "the party first rests"):** the party does not rest first, so the road between the shrine and the region's end can still hurt; the god wants a fair challenge, so **every hero is healed to full, the fallen too**, and **skill points can be spent** (*Veščine* on the arrival screen) before the battle. The health they came with is kept (`S.run.godSnap`). Then the god arrives (*»Rekel sem, da bom videl. Zdaj pokaži.«*; arrival lines no longer mention the castle, e.g. *Pred kažipotom nebo potemni in zagrmi.*). The god's answer at the shrine says so: *»Preden zapustiš to pokrajino, bom videl …«*. If the game is reloaded at the region's end with the god still waiting, the road offers *Sprejmi izziv* instead of the signpost; an older save whose prayer region is behind it meets the god at the next region's end. A later shrine of the same god says *Perun te je na tej poti že preizkusil.* The battle, in their holy light: **170 + 60 health per region** (230 at Peca, 590 at Ljubljansko barje; `GOD_BAL` in `src/shrines.js`; 260 + 26 until v0.27.0, §4e), then **each god's own factor** (Game Director, 30 Nov: the gods should be about equally strong, Veles was too weak; §4e): health × / attack × Veles 1.3 / 1.5, Stribog 1.25 / 1.35, Mokoš 1.2 / 1.1, Perun 0.86 / 0.88, Svarog 0.78 / 0.82, Dažbog 0.58 / 0.7 (`GOD_BAL.gods`), then the difficulty; **attack 3 + half the region** (4 at Peca, 7 at Barje; was 5 + a third), times the same factor; **only their special**:
  - Perun, *Nevihta*: a chain of lightning through the whole party, 1.4× the attack on the first hero, then 0.3 less for each next (at least 0.4×).
  - Svarog, *Nebeška kovačnica*: 2× on the first hero, 0.6× on the rest, three letters red-hot (locked).
  - Mokoš, *Materina roka*: 0.8× on everyone; she takes the damage back as health.
  - Dažbog, *Sončni voz*: 0.75× on everyone; the sun climbs and every blow is 1 stronger.
  - Stribog, *Vihar*: 0.75× on everyone and the mesh is shuffled. **Between two storms he blows two gusts, *Sapica*: 0.6× on everyone, the letters stay** (Game Director, 28 Nov 2026: the mesh was shuffled with every blow). The other gods still strike only with their special.
  - Veles, *Korenine sveta*: 0.6× on everyone and four letters overgrown (locked).
- **Losing never ends the journey (Game Director, 24 Nov; replaces "losing is losing a battle"), on every Znanje:** the god leaves without a word and is not unlocked; every hero is **as healthy as they came** (the health from before the fair-fight healing, the fallen down again); no withdrawal is used up. The gift stays **until the next region is behind the party**, then goes out (*»Dar, ki ti ga je posodil Perun, je ugasnil.«*). The road goes on to the signpost, where the region's end heals as always.
- **Winning:** the god speaks a cryptic line (Perun: *»Hm … tebe si bom zapomnil. Ko bo naslednjič zagrmelo, se ozri v nebo.«*), **heals every hero again, the fallen too** (24 Nov; before, the fallen rose with half), gives every hero **250 XP**, is **unlocked** (never joins by themselves), and the **gift stays to the end of this journey** — "until the death of the party". It no longer carries into the next journey (24 Nov; 16–23 Nov it did, stored as `zg-gift`, which a new journey now forgets). The road then goes on to the signpost.
- **A god in the party:** at that god's own shrine the party meets the **godly version** at once — no prayer and no gift. The party god does not strike their other self (their letters only count for the party's common blow; the chip says "ne udari"). Winning gives the party god **a skill point at once** and every hero 250 XP. The fair fight and the loss work as for a prayer's challenge (24 Nov): everyone healed before it, and a loss gives back the health the party came with and the road goes on. Other gods' shrines are closed to a party that travels with a god.

## 2b. Gift or pact, and Spopad bogov (Game Director, 30 Nov 2026; v0.29.0, `src/shrines.js`)
**CONFIRMED (Game Director, 30 Nov):** "A player may decide between the passive effect bonus and the recruitment of the
god, without the passive bonus. The god however will have an opposite effect: at the next journey they will challenge
their rival god, which should be featured as an epic battle. We will construct the folk card arts as achievements for
battling and winning against those gods. The rivals will not count as unlockables." Answers to Claude's questions, the
same day: the god joins at once; the rivals are three pairs; the duel comes at the end of a random region; a lost duel
sends the god away; the god starts the next journey with the party; a won duel gives the god, 250 XP and full health.

- **The choice (after a prayer's challenge is won, with no god in the party):** *Dar ali zaveza?* — **Obdrži dar** (as
  before: the gift to the end of the journey) or **Povabi ga v družino**: the gift goes out at once and the god joins for
  the rest of the journey (a full party picks whom to leave, or keeps the gift after all, *Raje obdrži dar*). The god is
  unlocked either way. Not offered after the godly version at a party god's own shrine or after a duel.
- **The pact (zaveza):** a god who joins is remembered in this browser (`zg-zaveza`) for **the next journey**, which
  starts with the chosen starter **and that god** (a party of two at Ptuj; both at level 1). While a pact waits, **no
  god can start** a journey (one god per party); the start screen says so and greys the gods. The next journey takes
  the pact, whatever became of the one before.
- **The rivals:** **Perun ↔ Veles** (the thunder god and his foe from below in the reconstructed Slavic myth, Ivanov and
  Toporov), **Svarog ↔ Mokoš** (the sky's smith against mother earth) and **Dažbog ↔ Stribog** (the sun against the
  storm winds); the last two pairs are the game's own (CONFIRMED, 30 Nov). The lines they say are game fiction.
- **Spopad bogov:** the rival comes at **the end of a random region from Triglav to Ljubljansko barje** (never Ptuj,
  never Ljubljanica after Povodni mož, never the Lintvern's castle; that region's shrine is taken away), if the god of
  the pact is still in the party. The two gods face each other, the rival speaks and the party's god answers; as at a
  shrine's challenge, everyone is healed for a fair fight and skill points can be spent. The rival is **a god with three
  health bars and three events, ×1.1 health over their shrine numbers** (§2a, §4e), then **each rival's own factor**
  (`RIVAL_BAL`): health / attack Veles 0.8 / 0.85, Stribog 0.65 / 0.75, Dažbog 0.55 / 0.8, Perun 0.9 / 1, Svarog 1.1 / 1,
  Mokoš 1.05 / 1. A three-bar fight is long, so Dažbog's climbing sun and Stribog's gusts weigh more than at a shrine. The
  party's god fights normally.
- **Won:** the rival's last word, **250 XP** for every hero, **full health** (the fallen rise), the god **stays** to the
  end of the journey, and the duel's **card** (*Spopadi*, below). **The rival is not unlocked** (rivals are not
  unlockables).
- **Lost:** the journey goes on with the health the party came with; **the god of the pact leaves the party** (unless
  they are the only one left, then they stay). With no god in the party, the shrines open again.
- **Achievements (data/achievements.json, group Spopadi):** *Spopad bogov* (bronze: the first duel fought) and one gold
  card per duel won, six in all, the side counts: Strela v korenine (Perun beats Veles), Kača pod hrastom (Veles beats
  Perun), Ogenj nad zemljo (Svarog beats Mokoš), Nit okoli kladiva (Mokoš beats Svarog), Sonce nad viharjem (Dažbog beats
  Stribog), Veter zagrne sonce (Stribog beats Dažbog). They show as empty cards until the paintings come
  (`docs/art-workflow/RIVAL_DUEL_CARDS_SPEC.md`); the story cards' secret (Zlatorogova zapuščina) does not count them.
- **Balance (bot, `tools/sim` with `pact` and `recruit`, 30 Nov):**
  - First try (×1.5 / ×1.15, no rival factors): Malček won 22 % of the duels (Perun against Veles 8 %), Učenjak 35 %,
    Knjižni molj 67 %; a pact's journey won 41 % on Malček.
  - **As built (300 Malček pact journeys):** duels won **54 %**, each duel 32–64 % (Mokoš against Svarog 60, Perun
    against Veles 55, Veles against Perun 61, Svarog against Mokoš 64, Dažbog against Stribog 49, Stribog against Dažbog
    32 % — the fewest fights, 41). A pact's journey is won **48 %**, as often as any other (48 %); after a duel won 77 %,
    after a duel lost 23 %. On Učenjak (rival factors of round D1) the duels were won 62 %.
  - **The choice is balanced:** a Malček bot that always invites the god won 53 % of its journeys, one that keeps the
    gift 48 % (200 and 300 journeys).
  - **OPEN for the Game Director:** a pact's journey meets almost no shrine challenges (0.15 a journey), because a party
    with a god finds the other gods' shrines closed (§2a). The god in the party makes up for the missing gifts today.

## 3. Health, falling and healing
- Every hero has their own health bar. **Health does not come back after a battle.**
- **Wells are the main healing:** drinking restores every hero still standing to full. **Wells no longer raise the fallen (16 Nov).** Every region has a place for a well, kept by chance (§1).
- **A new level heals the hero fully (16 Nov, v0.11.0)**, besides the extra health it brings.
- **Finishing a region heals the party (16 Nov, v0.11.0):** when the party walks past the signpost into the next region, every hero still standing gets full health (`restAfterRegion` in `src/journey.js`), with a short message; the signpost says so. The fallen stay down, as at a well.
- **Heroes' healing is partial:** the skills of Mokoš and Zeleni Jurij (and Mokoš's zagovor) never lift a hero above 70 % of their health.
- **Healers attack too, weakly at first:** every move of Mokoš and Zeleni Jurij now also hits the target. Their hit starts at roughly half of a fighter's and grows with each level (Mokoš 1.8 → 2.2 → 2.6, Jurij 1.6 → 2.0 → 2.4, against about 3 for the others), so they catch up later while still healing.
- **Potions and poisons work by themselves; there is no tool belt.** The bag only shows what the party carries.

| Item | Used when |
| --- | --- |
| Živa voda | a hero drops to 30 % health or less (+60 % of their health) |
| Mrtva voda | a hero has fallen |
| Vesnin venec | a hero is at half health or less and the shield is gone (once per battle) |
| Morin prah | a hero is at 40 % or less (once per battle) |
| Rusalkina solza | four or more letters are locked, or a hero is asleep |
| Triglavov napoj, Perunova medica, Kresna žerjavica, Velesov strup, Volčja jagoda | a battle begins: one of them in an ordinary battle (in this order), all of them against an ambush or a boss. The poison goes to the enemy with the most health, the berry to the one that hits hardest |

- **A fallen hero stays down** until a hero's skill (Mokoš's Materina roka once per battle, Zeleni Jurij's Jurjevo once per journey), *Mrtva voda* or a beaten god raises them — or the difficulty decides otherwise (section 3c). Until then their letters are grey, and they can be left behind when a new hero is met.
- *Poskusi znova* after a lost battle is only offered in practice battles and the test mode.

## 3a. Rewards
- **Experience comes only from beaten enemies (13 Nov; v0.13.0–0.16.0 it went to the party, §4b; since v0.17.0 each hero standing gets their own share, §4c):** every defeated enemy drops gold at once (4 + a share of its XP) and gives XP to every hero still standing. Words, crosswords, chests, rock slides and darts give no XP.
- **Reviewed heroes earn XP from the fight (v0.12.0, first test):** for Ajdovska deklica, Erazem, Kralj Matjaž, Kresnik and Kurent a beaten enemy gives **attacks + damage + the enemy's level**: one XP for every skill they fired at it, one for every point of health they took off it (hits, their burns, counterattacks), plus its level (the region's number, 1–10; 1 in practice battles). Only heroes still standing when it falls get anything, as before. The weights are `XP_RULE` in `src/progression.js` (all 1 for this test). Other heroes keep the enemy's fixed XP. The log and the battle result show the parts (*napadi 2 · škoda 8 · raven 1*).
- **Chest (one word):** the hidden word, or any real word from all the letters, opens it: 15–25 gold, one item, and a half-full zagovor in the next battle. A real word that leaves letters unused ends the chest with a share of the gold (no item). Running out of time gives nothing. **(v0.10.0: the word comes from the region's list in `data/words.json` and never repeats on one journey; the clue shows by Znanje; ✕ and Pošlji sit next to the word — §11.7.)**
- **Rock slide (one word):** the rocks whose letters are in the word break (3 gold per rock); the others graze the party for half damage (4 each). A word with every letter breaks the whole slide. If no word is sent, every rock lands with full force (8 each). **(v0.10.0: region rock words, 22 s to fall, the rule stated in the panel; the full redesign — §11.6 — is *not built*.)**

## 3b. Spikes trap: *Past s konicami* (the darts of 12 Nov, renamed 13 Nov; ids stay `darts`/`puscice`)
**16 Nov: the trap moves onto the road — it stands on the terrain and is played there, with no screen of its own (§11.10, *not built*).** The rules below stay.
- A wall of letters: **six slots of three letters each**. Take one letter from each slot, strictly left to right, and send the word. 35 s (70 s in calm mode).
- A hidden six-letter word always exists, but **you may send early**: a real word of 3–5 letters closes that many slots. **A word that does not exist can be sent too** — then no slot is closed.
- **The spikes only hurt (13 Nov):** each letter of a real word closes one slot; the spikes of the open slots spring at the heroes one at a time, spread over the party, each hit shown on its hero (3 damage, +1 every two regions). A word from every slot still lets one spike graze (half damage). Spikes never knock a hero out, and they do nothing for the next battle; there is no reward.
- While the wall waits, it only warns: *Konice se sprožijo – pripravi se na umik!* The rules are in the intro (two rows of letters, so it fits a phone) and in the pause.
- Like the chest and the rock slide it has a *Kako se igra* intro with a solved example, and Esc pauses it (Delete clears the letters).
- On the road it stands in Trnovski gozd, at Predjamski grad and before the dragon. It has its own sprite (a stone wall with iron spikes coming out of the slots); a new terrain sprite will come from the art branch.
- Internal ids stay `darts` and `puscice`, so saved runs, `data/world.json` and the missing-word reports keep working.

## 3c. Difficulty — part of *Znanje* (16 Nov; `DIFFS` in `src/game.js`)
**Since v0.11.0 there is one difficulty, *Znanje*.** *Težavnost* was its own choice on *Nova pot* in v0.9.0–0.10.0; its three settings now come with the three Znanje tiers (`LEVELS[…].diff`), and each Znanje card on *Nova pot* says what losing means. The old `zg-diff` setting is forgotten.

| | malček → Lahka | učenjak → Srednja | knjižni molj → Težka |
| --- | --- | --- | --- |
| Enemy health (journey only) | ×0.85 | ×1 | ×1.5 (×1.25 until v0.16.0) |
| Lost battle | **the first time on a journey — withdraw:** everyone gets up with **full health** (v0.11.0; before, a third); the enemies still block the road (a god's godly version goes back into the shrine). **The second time the journey ends** (`withdraw: 1`, counted in `S.run.rescues`, kept in the save) | the journey ends | the journey ends |
| A hero down when a battle is won | gets up with a quarter of their health | stays down | **leaves the party** |
| A hero down when a region ends (v0.13.0) | (already up) | **gets up with half health** (`regionRise`) | stays gone |
| Ptuj (v0.13.0) | a loss never ends the journey and costs no second chance; the party gets up at full health | the same | the same |
| The last battle (v0.13.0) | can always be tried once more at full health (`finalRetry`), besides the second chance | — | — |

On knjižni molj only a healer's skill or *Mrtva voda* during the battle (or a beaten god at its end) saves a fallen hero. A journey that ends removes its save (§11.11).

## 4. Levels, skill points and skills (16 Nov — reviewed-hero testing scope)

- **Levels 1–9.** *Since v0.17.0 (balance E, §4c) every hero levels on their own (since v0.52.0, §4g, at a curve by Znanje; v0.51.0, §4f, and still on Knjižni molj: 0, 130, 340, 690, 1220, 1900, 2850, 4200 and 5900 XP; before at 0, 70, 180, 360, 640, 1000, 1500, 2200 and 3100), with **one point of their own** a level; v0.13.0–0.16.0 the party levelled together at 0, 45, 110, 220, 360, 540, 760, 1020 and 1350 XP with three shared points a level (§4b).* Each level adds 8 % health and 4 % attack, a little extra attack for long words (up to +10 % per letter beyond the fourth at level 9), and **heals the hero fully** (v0.11.0). Until v0.12.0 each hero levelled alone at 0, 60, 140, 240, 360, 500, 660, 840 and 1050 XP with one point a level.
- **Skill trigger remains based on the hero's own letters in the submitted word**, not total word length: one, two or three of that hero's letters selects skill 1, 2 or 3. *Since v0.13.0 a reviewed hero fires every skill they know up to that number, each at its own rank (§4b); the rest of this bullet holds for heroes whose reviews are pending.* If the selected skill is not yet known, the strongest known skill below it is used, with +15 % power for every letter beyond the selected skill's threshold. Skill 1 is known from the start.
- **Reviewed heroes — character-specific skill progression for testing:** skill 2 and skill 3 are learned in order, one skill point each. Every learned skill can then be upgraded through its documented ranks (rank 1 → 2 → 3): one skill point for rank 2, **two for rank 3** (Game Director, 22 Dec 2026). The rank values and effects come from that hero's reviewed character specification. **Do not apply the old generic `RANK_POW`, `RANK_DUR` or `SKILL_UPS` bonuses on top of those values** unless a character specification explicitly says so. The reviewed rank 1–3 definitions are the source of truth for what each skill does at each rank.
- **Heroes whose character reviews are still pending:** they continue to gain levels and receive the normal health and attack increases above. Their existing attacks remain flat for now: no skill-point upgrades, rank scaling, or additional skill effects. Do not redesign or rebalance their existing attacks as part of this testing pass.
- **Skill-point spending location (Game Director, 20 Nov, v0.17.0):** points are spent **only at a well and at the signpost at a region's end** (*Veščine* in the prompt there), and on a journey the skills are **shown only there**: no Veščine button on the hero screens (the codex in the menu keeps it), none after a battle, at shrines or at the pedlar. *(v0.13.0–0.16.0 also after every battle, at shrines and at the pedlar.)* The skill screen shows which skills are learned and the current rank of each.
- **A hero with a point to spend glows** (a ring of light from the head, CSS `.hero.spr.glow`) **only at a well or a signpost** since v0.17.0 (`trainHere` in `src/journey.js`); before, on the road, in battle and on the hero screens too. A short synthesised chorus (`chorus()` in `src/game.js`) still sings at every new level.
- **Outside a journey** (practice battles, the gallery, the codex), every skill is available at rank 1 for testing, unless the relevant test mode explicitly overrides this.
- **Built in v0.12.0:** see §4a for the reviewed heroes' rank values as implemented, the choices made where their specifications are OPEN, and §3a for their XP. Heroes whose reviews are pending were left exactly as they were (they still use the generic stopnje), as decided for this test.
- **Scope note:** this is a focused testing pass for reviewed heroes' bespoke skill kits and their rank progression. It does not author new skills or upgrade effects for unreviewed heroes, and it does not change enemy progression or the separate god skill designs.

## 4a. Reviewed heroes in the game (v0.12.0, testing pass)
Built in `src/progression.js` from the reviewed specifications (`docs/characters/*/character.md` on `docs/reviewed-character-specifications`). Only these six changed (Martin Krpan joined on 18 Nov, see below); every other hero, god and enemy works as before (they keep `RANK_POW`, `RANK_DUR` and `SKILL_UPS`). Animations, art and folk-art cards are not part of this pass.

**How the numbers are read.** Damage values are the base for a three-letter word at level 1; the word still multiplies them (length, šumnik, repeats, relics and potions, the hero's own words, the level's attack). Healing, shields, bonuses, reductions, delays, durations and charges are exact. A counterattack (no word) uses the level's attack only. **TEST** = the specification leaves the number OPEN; it is a placeholder for this test.

| Hero | Skill 1 | Skill 2 | Skill 3 |
| --- | --- | --- | --- |
| Kurent (rebalanced) | **Ježevka** 4 / 6 / 8; the target's next attack comes 2 / 3 / 4 s later | **Zvonci** (name OPEN): Kurent dances 2 s, out of the letter mesh (still hit); the bells hit 1 / 2 / 3 enemies for 3 / 4 / 5 and their next blow is 3 / 4 / 5 weaker | **Pregon zime**: every enemy −4 / 6 / 8 and attacks 3 / 4 / 5 s later; rank 2+: enemies tagged ghost, wind or cold (only Mora for now) take half their attack over 4 s and hit at half for those 4 s; rank 3: their next attack after that is halved too |
| Kralj Matjaž | **Meč** 6 / 12 / 18; ranks 2–3: each hero hit by the next enemy attack takes 3 / 6 less | **Kraljeva vojska**: every hero's next attack +3 / +6 / +10; rank 3: the next two enemy blows −3 on each hero hit | **Prebujenje**: each standing hero +3 / +6 / +6 health, the fallen rise with 15 %, ward 3 / 6 / 6; rank 3: 12 damage to every enemy |
| Kresnik (rebalanced) | **Ognjeni meč** (name OPEN) 5 / 7 / 9, ×1.5 on dragons (Lintvern, Zmajev mladič); burns 2 a second for 2 / 3 / 4 s | **Kresna strela** 10 / 13 / 16, burns 2/s for 3 s; rank 3 jumps to the enemy beside the target for 6 | **Kresna moč** (name OPEN): a flame on every enemy 5 / 7 / 9; the next 1 / 2 / 3 enemy blows that hurt him give back 25 / 50 / 70 % (rounded up, up to full health) and half of that in gold |
| Erazem | **Zamah z mečem** 7 / 11 / 15 (TEST) | **Češnje** 5 / 7 / 9 (TEST, one target); the heroes beside him +1 / +2 / +3 (TEST), not Erazem | **Skrivni rov**: the next attack that reaches him misses; rank 2 counterattack 1.5× Zamah z mečem, rank 3 the hero beside him evades too and the counter is 1.75× |
| Martin Krpan (18 Nov) | **Lipov kij** 10 / 16 / 20 | **Kmečka moč**: rank 1 two punches of 8 (two hits); rank 2 Krpan throws a sack of salt, 20 at one enemy; rank 3 two sacks (22 Dec; it was a boulder), 22 split between up to two enemies (11 each) | **Mesarica** 10 / 14 / 20; bleeds 2 a second for 2 / 3 / 4 s |
| Ajdovska deklica | **Metanje skal** 6 at one enemy; ranks 2 / 3: 5 / 8 at every enemy (TEST) | **Varstvo popotnikov**: the next 1 / 2 / 3 enemy attacks on the others land on her, halved (rounded up) | **Okamnitev**: 1 / 2 / 2 enemies skip their next 1 / 1 / 2 attacks; burns and poison go on |

**Rebalance of Kurent and Kresnik (16 Nov, from the simulations).** With the reviewed values Kresnik's skill 1 dealt about 15 / 21 / 28 per four-letter word (Matjaž 8 / 15 / 22, Erazem 9 / 13 / 19) and carried a fresh party; Kurent's delays stacked into a near stun-lock; and skills 2 and 3 of both dealt no damage, so learning them made the hero weaker in battle. Now each skill does at least as much as the one below it at the same rank, and the new values replace the specification's numbers for testing (the character specifications still hold the old ones and need updating if this stays). Measured per four-letter word at level 1 (damage on two enemies / enemy attacks per minute out of 12):

| | Skill 1 (rank 1 / 2 / 3) | Skill 2 | Skill 3 |
| --- | --- | --- | --- |
| Kurent before | 5 / 9 / 13, attacks 10 / 9 / 8 | 0, attacks 12 | 0, attacks 5 / 2 / 2 |
| Kurent now | 5 / 8 / 10, attacks 11 / 10.5 / 10 | 4 / 10 / 12 + next blow weaker | 10 / 15 / 19, attacks 9 / 8 / 8 |
| Kresnik before | 15 / 21 / 28 | 21 / 26 / 43 | 0 |
| Kresnik now | 10 / 14 / 19 | 18 / 22 / 39 | 12 / 17 / 23 + wounds given back |

**Health per level:** Ajdovska deklica +10 % of her base a level (TEST; others +8 %: 68 against 62 at level 9). Kurent never less than +1 a level (the normal +8 % already gives him 2–3).

**Choices made where the specifications are OPEN** (all easy to change in `src/progression.js`):
- *Round* (Okamnitev) = one enemy attack: the enemy lets that attack pass, whatever kind it is.
- Kraljeva vojska's bonus goes to every hero standing, Matjaž included, and is used on their next hit on their target. The ward (Meč, Prebujenje) does not add up: the bigger one stays until the next enemy attack. Prebujenje's healing does not go to the heroes it raises (they keep 15 %), and it can raise every time (no limit per battle).
- Enemy attacks go through, in order: Skrivni rov, the attacker's weakness (Zvonci, Pregon zime), Matjaž's ward and his army's −3, the party's shield, then Varstvo popotnikov. With none of these in force, the old path is unchanged.
- Skrivni rov waits for an attack that actually reaches Erazem (or, at rank 3, the hero after him in the party, else the one before); the counter goes to the attacker; either hero evading counts.
- Varstvo popotnikov uses a charge only when another hero would be hurt; her own share is not halved; she can fall from it.
- Kresna moč: 1 / 2 / 3 charges by rank (a new use replaces what is left), each used by an enemy blow that hurts Kresnik while he stays standing. Burns and poison never trigger it.
- Zvonci picks the target first, then the hardest hitters. The weakening is used up by that enemy's next blow and is taken from each hero the blow hits.
- **Kurent's delays do not add up:** until an enemy acts, a new delay only moves its attack by what it adds over the longest one so far. Before, every Ježevka and Pregon zime pushed the attack back again, which nearly stopped enemies (two enemies attacked about 2 times a minute instead of 12 under Pregon zime at one word every 5 s).
- Reviewed heroes' heals go up to full health; the 70 % cap stays for Mokoš and Zeleni Jurij.
- In calm mode Kresnik's burn is one tick (2) per word for as many words as seconds; Kurent's delays move the enemy's charge by the same share of its attack cycle.
- Enemy tags: `zmaj` (Lintvern, Zmajev mladič) and `duh` (Mora). The specification asks not to guess the other wind / cold / ghost enemies, so none are tagged yet.

**Not in this pass:** Ajdovska deklica only at Triglav and Kralj Matjaž only at Peca (recruitment), the final-boss story cards, enemy affinity tags beyond Mora, animations and art.

## 4b. Balance D — the party levels together, enemies follow a curve (17 Nov, v0.13.0)
> **SUPERSEDED in part by balance E (§4c, 20 Nov, v0.17.0):** the party's shared levels and points, Veščine after every battle, the enemy numbers by region, Povodni mož's and the Lintvern's health and Knjižni molj's steepening. Still in force from D: skills firing together, the halved zagovor bonus, three enemies from Bled, strong enemies, the Lintvern's attacks, Ptuj's rules and the tester statistics.

The simulations of 16–17 Nov (a Python model of the whole road, ten regions and every Znanje; tables in the project doc *zagovor-balance-simulations*) showed the difficulty upside down: Peca was the hardest place on Malček, while Povodni mož and the Lintvern almost never won. Four versions were compared; **D** is built. It stays the working balance until monsters and gods are reviewed.

**The party levels together.** Every beaten enemy gives **attacks + damage + its level** (the whole party's attacks and damage on it, `foeXp` in `src/progression.js`) to the party's pool, `S.run.pxp`. Levels at 0, 45, 110, 220, 360, 540, 760, 1020 and 1350 XP (`LV_XP`); each level gives every hero the level's health and attack, heals the heroes standing (the fallen stay down) and puts **three points** (`PTS_PER_LV`) in a shared pool, `S.run.pts`, which any hero can spend, including one who hit nothing. A hero who joins arrives at the party's level, knowing skill 1. Points can be spent at wells, shrines and the pedlar as before, **and on the hero screen after every battle** (a *Veščine · N točke* button next to *Na pot*). The road glows while points wait. A save from before 0.13.0 loads with the best hero's XP for the party and every unspent point in the pool.

Ptuj has **four battles, 1, 1, 2 and 2 enemies**, so the party is level 3 with six points before Peca (two heroes can both learn skill 2 and raise one skill). On Malček with steady play a starting hero reaches level 9 at Barje; skills 1–3 at rank 3 cost 11 points since 0.45.0 (it was 8, exactly what level 9 gives), so no hero is maxed in one journey.

**Skills fire together (reviewed heroes).** One, two or three of a hero's letters fire every skill they know from 1 up to that number, each at its own rank; the gift of the gods and the length of the word apply to each. Before, only the highest one fired, so learning skill 2 could make a word weaker. Heroes whose reviews are pending still fire one skill.

**The zagovor's level bonus is halved:** ×(1 + 0.05 per level above 1), so ×1.4 at level 9 (was ×1.8). It carried the late game alone.

**Enemies by region** (`data/world.json → balance`; bosses ignore it, `makeEnemy` in `src/game.js`):

| Region | Ptuj | Peca | Triglav | Bled | Trnovski gozd | Piranske soline | Predjamski grad | Ljubljansko barje | Ljubljanica | Ljubljanski grad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Health × | 1 | 0.95 | 1.2 | 1.45 | 1.75 | 1.8 | 2.3 | 2.7 | 3.0 | 3.0 |
| Attack × | 1 | 1 | 1.1 | 1.2 | 1.3 | 1.4 | 1.5 | 1.65 | 1.8 | 1.8 |

- **How many:** one enemy against a lone hero, two otherwise, **three from Bled** when the party has three or more heroes. Never two Pesjani in one battle (`single`).
- **Strong enemies** from Trnovski gozd: about two battles in five have one *Silni / Silna …* enemy with ×1.6 health and ×1.25 attack, a bigger sprite and a mark on the road.
- **By Znanje:** Malček ×0.85 health, Učenjak ×1, Knjižni molj ×1.25 (as before). **Ptuj is the same tutorial on every Znanje** (Malček's numbers). **Knjižni molj steepens:** up to +15 % health and 10 % quicker attacks by the castle (`steep`, growing region by region).
- **Povodni mož** (Ljubljanica): 240 health, hits 12, with **two vile** beside him that grow with the region.

**The Lintvern** (Ljubljanski grad, `ENEMIES.lintvern`):

| Attack | What it does |
| --- | --- |
| *Kremplji* | a scratch for 11 on one hero |
| *Topot* | 4 to everyone; 1 hero (2 from three heroes) is knocked out of the letter mesh for 6 s (*omamljen*) |
| *Ognjeni dih* | at 66 % and 33 % health he **draws breath**: 14 / 8 / 6 s on Malček / Učenjak / Knjižni molj (4 / 3 / 2 words in calm mode), then 1.2 × his attack on every hero and 4 burn on each; **10 letters are scorched** and fade one every 2.5 s (three per word in calm mode); a scorched letter used in a word burns the hero of its colour for 4 more |

- **Nothing stops him:** stuns, sleep and *Okamnitev* do nothing (*neustavljiv*), delays move him half as far, and the breath cannot be interrupted. If the second threshold comes while he is still drawing breath, the second breath follows the first.
- **Health** 170 / 250 / 313 (Malček / Učenjak / Knjižni molj: `hpBy` 200 / 250 / 250 times the Znanje factor). At half health he enrages and summons wyverns.
- **Zmajčki (wyverns):** 55 health, hit 6, only Znanje changes them. One per hero beyond the first, at most two, beside him from the start, and the same number again when he enrages. Since 24 Nov the ones he calls wait in line and fly in where one has fallen: three enemies on screen at most (`docs/combat-system.md` §3).

**Measured (D, 300 journeys each; the targets are the share of journeys won at a word pace):** Učenjak 54 % at a word every 8 s (target about half), Knjižni molj 42 % at 6 s (target 35–45 %), Malček 72 % at 10 s (target about 85 %). What still ends Malček journeys at 10–12 s is the solo battles at Ptuj (a lone Zeleni Jurij deals 2–3 a word) and the Lintvern; the Ptuj rule above came after these runs, so Malček should now do better than measured. The model leaves out potions, relics and gods' gifts, so real win rates on Učenjak and Knjižni molj should be higher.

**Play statistics (opt-in, `src/stats.js`; players, crosswords and events since 0.54.0, CONFIRMED by the Game Director 29 Dec 2026).** Off until the player agrees, once on *Nova pot* (a card under the options, not a dialog) and any time in *Nastavitve → Pomoč pri uravnoteženju*. Rows go to the word-report Google Form with *Opomba* `statistika`; the Sheet's tab *Statistika* splits them into columns.

| Beseda | When | What it adds |
| --- | --- | --- |
| every row | | `igralec` (random player id), `vzdevek` (optional nickname), `pot` (one journey), Znanje, pace, device, version, levels, unspent points, heroes with skill ranks, background variants |
| začetek | a journey battle begins | `boj` (one battle), enemies (strong ones `*`), health. **A `boj` with no zmaga or poraz was abandoned** (or the game was closed) |
| zmaga / poraz | it ends | duration, seconds on the mesh, words, average / median / slowest seconds per word, whether suggestions were on (`predlogi`), **`casi`: every word's own seconds**, crosswords solved, health, the fallen, what was left of the enemies, second chances used |
| križanka | a crossword closes | kind, wheel or typed, `izid` (rešena, čas, preskočena, preklicana, prekinjena, konec-boja), seconds, words solved, letters revealed |
| dogodek | a chest, rock slide or spikes is left | `izid` (rešen, delno, zgrešen, čas), seconds, limit, damage |
| pot-rešena / pot-končana | the journey ends | battles, words, minutes |

**`casi=5x11.4 3x6.2n`** is one entry per word, in order: letters `x` seconds, then what helped: `n` namig, `p` predlog, `v` a word laid in a row at the start, `r` revealed letters (crossword), `o` a chest's clue; no letter = found alone. Mesh times count from the previous word (the first from the battle's start), without crosswords and pauses. Also on `križanka` and `dogodek` rows. The Sheet's tab *Besede* has one row per word and *Hitrost* the medians by length and Znanje. For balancing, compare words with no help and `predlogi=ne`.

None of the words played are sent and no e-mail is asked for. The id is made on a yes and forgotten when the switch goes off; a yes from before 0.54.0 is asked again. Rows wait on the device while offline (at most 600); saying no drops them. **This is data collection, and the id and nickname make it data about a player: declare it in Google Play's Data safety form, Apple's privacy label and the privacy policy** (§11.9, `docs/platform-roadmap.md`).

**Still open:** the review of monsters and gods; Lepa Vida's review (on `main` as a document, not in the game; Martin Krpan's is in the game since 18 Nov); the character specifications still hold the old Kurent and Kresnik numbers (§4a).

## 4c. Balance E — every hero levels on their own, a harder road (20 Nov, v0.17.0)
**Why:** the Game Director found the game too easy: XP got out of hand and "the family gets more and more levels each turn". Driven by the real game (below), balance D was won **98 %** of the time on Malček at a word every 10 s (Učenjak 95 % at 8 s, Knjižni molj 96 % at 6 s); the party reached level 9 by Ljubljansko barje and lost under a tenth of its health per battle after Peca. The earlier Python model said 72 %: it left out potions, relics, chests and the gods' gifts.

**Decided by the Game Director (20 Nov) — CONFIRMED:**
- Every hero **gains XP and levels on their own**, and **more slowly**.
- **Skill points are spent only at wells and at the signpost at a region's end**, and the skills (*Veščine*) are **only shown there**: too much information elsewhere.
- **One chest or one trap per region**, never both, and **more enemies**.
- **Enemies grow in health, and somewhat in attack,** now that the heroes grow stronger with their skills.
- **Target:** of ten journeys on the easiest Znanje, **at least four are lost**.
- *(Art, same day: only the backgrounds are being enriched; the character designs stay as they are. `docs/concept-summary.md`.)*

**How it is built (IMPLEMENTED in v0.17.0):**

| | Balance D (0.13.0–0.16.0) | Balance E (0.17.0) |
| --- | --- | --- |
| XP | the whole party's attacks + damage + enemy level, into one pool | each hero standing gets **their own** attacks + damage + **support** on the beaten enemy + its level (`awardFoeXp`, `src/progression.js`); a fallen hero gets nothing. Support (Game Director, 20 Nov): one XP per point healed (raising the fallen too), per point of party shield given, and per point of a blow taken off by Kralj Matjaž's shield and army or by Ajdovska deklica's Varstvo popotnikov (`noteSupport`); weakening and dodges do not count |
| Levels | one party level at 45 / 110 / 220 / 360 / 540 / 760 / 1020 / 1350 XP | each hero's own at **70 / 180 / 360 / 640 / 1000 / 1500 / 2200 / 3100** XP (`LV_XP`) |
| Points | 3 a level into a shared pool | **1 a level, the hero's own** (`st.pts`, `PTS_PER_LV`) |
| Where points are spent | after every battle, wells, shrines, the pedlar | **wells and the signpost** only |
| Skills shown / glow | hero screens, battle, road | only at a well or the signpost (`trainHere`); the codex in the menu still shows every skill |
| A hero who joins | at the party's level | at the **lowest level in the party**, with that many points (minus one) to spend |
| Battles per region | 2 (Ptuj 4) | **3** from Peca to Ljubljanica (the ambush and Povodni mož count), Ptuj 4, the Lintvern alone |
| Chests and traps | a chest by chance, plus fixed rock slides and spikes | **one event per region**: a chest (60 / 45 / 30 % by Znanje), else a rock slide or spikes; Ptuj always a chest (`chance` in `data/world.json`) |
| A god's challenge won | 250 XP to the party, a point to the pool | 250 XP to every hero, a point to the party god |
| Tester statistics | `raven=` party level, `tocke=` pool | `raven=` and `tocke=` hero by hero (`4/3/3`) |

Saves from 0.13.0–0.16.0 load: every hero keeps their level (starting it on the new curve) and the pooled points are shared out; their chests and traps are planned on loading (`src/save.js`).

**Enemies (data/world.json → balance; tuned by simulation):**

| Region | Ptuj | Peca | Triglav | Bled | Trnovski gozd | Piranske soline | Predjamski grad | Ljubljansko barje | Ljubljanica | Ljubljanski grad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Health × (D) | 1 (1) | **0.7** (0.95) | **1.0** (1.2) | **1.6** (1.45) | **1.6** (1.75) | **2.05** (1.8) | **2.4** (2.3) | **3.05** (2.7) | **3.65** (3.0) | **3.65** (3.0) |
| Attack × (D) | 1 (1) | **0.8** (1) | **0.95** (1.1) | **1.15** (1.2) | **1.2** (1.3) | **1.35** (1.4) | 1.5 (1.5) | **1.75** (1.65) | **2.0** (1.8) | **2.0** (1.8) |

- **The bosses (Game Director, 20 Nov):** the Lintvern is the toughest enemy on every Znanje, and each boss has helpers that should fall first.
  - **Povodni mož** 260 health, hits 16 (221 / 260 / 390 by Znanje; D: 240 / 12). **His two vile** (`reka.escort` in `data/world.json`) hit at ×0.75 (6 on Malček instead of 8), and every third move (*Val*, *Poplava*, ***Zdravilni val***) one heals him for 8 % of his health (18 on Malček) while she and he stand; with him unhurt or down she strikes instead.
  - **Lintvern** 405 (289 until 0.57.0, §4h) / 320 / 480 by Znanje (`hpBy` 340 / 320 / 320 times the Znanje factor; D: 170 / 250 / 313). His wyverns add their own blows (one per hero beyond the first, at most two, and as many again when he enrages): strike them first.
  - Tried on the way: Povodni mož at 400 / 16 (more health than the Lintvern, dropped); at 220 / 14 with the vile at ×0.6 Ljubljanica became a walkover; the vile's heal at 5 / 8 / 12 % hardly changes the result. Once the bot struck the helpers first, every Znanje got easier (Malček 63 %), so Povodni mož went back up to 260 / 16.
- **Knjižni molj:** enemy health ×1.5 (D: ×1.25) and steeper towards the castle: up to +35 % health and 18 % quicker attacks (D: +15 % / 10 %).
- Unchanged from D: a third enemy from Bled with three or more heroes, strong enemies from Trnovski gozd (40 %), at most one Pesjan, Ptuj the same tutorial on every Znanje *(29 Nov: no longer on Učenjak and Knjižni molj, §4e)*, Malček's second chance and its retry at the Lintvern, Učenjak's fallen rising at a region's end.

**The simulator (`tools/sim/`, new):** a bot plays whole journeys **inside the built game** (headless Chrome, `dist/index.html`) on the game's own clock, so every rule of the game runs as it is: kits, potions, relics, chests, traps, wells, the pedlar, gods' gifts, withdrawing and the bosses. Only the player is a model (all assumptions, to be replaced by the testers' statistics):
- a word every *pace* seconds (each gap 0.6–1.4 × pace), chosen among the words really in the mesh, lengths 3 / 4 / 5 / 6 / 7 letters in 25 / 35 / 25 / 12 / 3 %, no base form twice in a battle; no hints;
- the zagovor is spoken as soon as it is full; a crossword entry takes one pace;
- chests open 80 % of the time (10 % in part); rock slides and spikes end by chance (most words break 3–4 rocks or close 4–6 slots);
- the first shrine is prayed at; every hero met joins while there is room; the pedlar sells by a fixed list (Živa voda, Alatir, Perunova sekira …);
- skill points: the next skill first, then the lowest rank, wherever the game allows;
- in a boss battle it strikes the helpers first (both vile, both wyverns, the wyverns that come when the Lintvern enrages), then the boss (Game Director, 20 Nov); elsewhere the game's own target, the first enemy standing.
`node tools/sim/run.js tools/sim/plan.json` runs the table below (about 25 minutes on two cores); `--dist` points to another build for comparisons.

**Measured (balance E as built, with support XP; journeys won, ±95 % interval):**

| Znanje | design pace | at the design pace | faster | slower | battle time per journey |
| --- | --- | --- | --- | --- | --- |
| Malček | 10 s | **55 % (±6), 300 journeys** — about 4.5 of 10 lost | 85 % at 8 s* | 17 % at 12 s* | 29 min (D: 20) |
| Učenjak | 8 s | **49 % (±8), 150** | 86 % at 6 s* | 6 % at 10 s* | 23 min |
| Knjižni molj | 6 s | **36 % (±8), 150** | 68 % at 5 s* | 0 % at 8 s* | 23 min |

Measured with the bosses as built and the bot striking boss helpers first. \* measured on an earlier build of the same day; the changes since cancel out at the design paces, so the slope should hold.

Where Malček journeys end (of 300; 139 lost): Ptuj 0 · Peca 3 · Triglav 4 · Bled 5 · Trnovski gozd 11 · Piranske soline 24 · Predjamski grad 23 · Ljubljansko barje 27 · Ljubljanica 35 · Ljubljanski grad 7. First-try wins per battle: 96–99 % up to Bled, 91–94 % from Trnovski gozd, 84 % against the Lintvern. Several tuning rounds before this (shown in the project doc *zagovor-balance-simulations*) put the losses at Peca and Triglav; the version built moves them to the second half and the bosses.

**Levels (Malček, 10 s):** the highest hero reaches about 2.6 at Peca, 4.7 at Trnovski gozd and 7.8 at the castle; the lowest about 5.5. By hero at Ljubljanica: Martin Krpan 7.8, Kresnik and Kralj Matjaž 6.4, Erazem, Ajdovska deklica and Kurent 6.2, Zeleni Jurij 5.8, Peter Klepec 5.4, Lepa Vida 5.0. The gap between a party's highest and lowest hero grows to about 2.3 levels (2.5 before support XP; Zeleni Jurij gained most, +0.9 levels). Heroes who only weaken (Lepa Vida) and late recruits still stay behind.

**Findings and open questions (PROPOSED / OPEN — for the Game Director):**
1. **The starter decides a lot.** On Malček at 10 s: starting with Martin Krpan wins 74 %, Kurent 46 %, Zeleni Jurij 41 %. Krpan's reviewed kit (Lipov kij 10 / 16 / 20) carries a fresh party. A review of the three starters together would even this out better than enemy numbers can.
2. **Pace dominates.** From 8 s to 12 s a word Malček goes from 85 % to 17 % won. The target holds for the assumed player only; the testers' statistics (seconds per word, `s/besedo`) should set the design pace of each Znanje.
3. **Support XP — DECIDED and built (Game Director, 20 Nov):** healing and shields count as XP (see the table above). Weakening (Lepa Vida's song, Kurent's bells) and Erazem's dodge still earn nothing; Lepa Vida stays the lowest hero.
4. **Učenjak and Knjižni molj lose some journeys early** (Peca and Triglav end 15 % of Učenjak journeys): one loss ends them. Their numbers sit below Malček's as they should, but nobody has asked for them; they are a proposal to review.
5. The model player never uses hints, the word proposals or the planted starter words, and solves every crossword at word pace; real Malček players get more help than the bot, real Knjižni molj players have harder crosswords.

## 4d. Skill texts and effect icons (20 Nov, v0.17.0)
**Game Director, 20 Nov (from the phone):** the skills had too much text; *s* means nothing, write the time; Kurent's sounded illogical; say the effect once and let stopnji 2 and 3 say only what changes; "−4" alone means nothing in Slovene; show stronger and weaker attack and defence with pictures, in the texts and above the heads for as long as the effect lasts.

- **Texts** (`RANK_TEXT` in `src/progression.js`, `SKILL_TEXT` and `UP_TAG` in `src/skills.js`): stopnja 1 says what the skill does, damage as *Udarec N* (superseded the same day by *za N točk*, below), then effects; stopnji 2 and 3 list only the new numbers or the new effect. Time in words with the Slovene forms (*2 sekundi*, *3 sekunde*, *5 sekund*). "Beseda z eno črko te barve" is gone from every skill; one line at the top explains the dots. Kurent: no dance in the text, Zvonci *napadejo cilj / 2 sovražnika / 3 sovražnike*, "naslednji udarec je 3 šibkejši" became the red swords with −3.
- **Wording, second pass (Game Director, 20 Nov):** the enemy in a skill is always *nasprotnik* with its Slovene forms (*nasprotnika*, *2 nasprotnika*, *3 nasprotniki*, *vse nasprotnike*), never *cilj* or *sovražnik*. Damage is *za N točk* (*za 1 točko*, *2 točki*, *3 točke*, *5 točk*; helper `tock()`), delays *napade N sekund kasneje*. **Stopnja 1 gives one well-written line of context from the hero's legend** and then the numbers; stopnji 2 and 3 only update the numbers (or name the new form, e.g. Krpan's *Vreče soli* and *Ogromna skala*). Pregon zime uses the Game Director's own wording: *Kurentov ples privabi ostale kurente, katerih zvonovi odženejo mraz in zlo. Vsi nasprotniki utrpijo 4 točke škode in napadejo 3 sekunde kasneje.* The context lines are game fiction drawn from each character specification (Krpan's club from the empress's linden, Erazem's cherries and the siege tunnel, the giantess guiding travellers through the snow above Prisank, Matjaž's army under Peca); the folklore claims stay as cautious as the specifications. Skill battle cards, Lepa Vida's role line and the zagovor finisher lines (*Strele udarijo vse nasprotnike!*) follow.
- **Nasprotnik everywhere (Game Director, 21 Nov):** *cilj* and *sovražnik* are wrong terms for the foe anywhere in the game. Every player-facing text now says *nasprotnik* (tutorial, Kako igrati, the pace and difficulty lines, item and god texts, the codex heading *Nasprotniki*, battle results and the log). The marker over the chosen foe reads **▼ izbran** and the keyboard hint *← → izberi nasprotnika*. Two exceptions stay on purpose: Peter Klepec's legend (*branil dolino pred sovražniki*, the real invaders) and the crossword clue for DAKAR (*cilj znanega relija*, a finish line). `tests/menu.test.js` fails if a string in the game calls the foe *sovražnik* or *cilj* again.
- **Icons** (`src/effects.js`, drawn in code as 16-pixel pixel art): **crossed swords = attack, a shield = defence; green with an arrow up = stronger, red with an arrow down = weaker.** The swords have gold hilts so they read as swords at 16 px. **The arrow is as tall as the swords or the shield and as wide as the shield** (an 11-pixel head and a 5-pixel shaft; Game Director, 21 Nov: the small arrow could hardly be seen). In texts and battle cards they are tokens (`{atk-} −3`).
- **Above the heads**, for as long as the effect lasts, stacked upwards: enemies with a weaker attack (Kurent's bells until their next blow, Pregon zime's ½, Lepa Vida's song, Volčja jagoda, Oslabitev) or a stronger one (the Volkodlak fed on repeated words); heroes with a stronger next attack (Kraljeva vojska +N, Perunova medica ×1,5, Dažbog ×2, Peter Klepec's growth) or a better defence (Matjaž's shield and army +N, the party's shield, Varstvo popotnikov on the others, Skrivni rov). "šibkejši" under enemies and "ščit N na junaka" / "vojska +N" under the party's health are gone; *varstvo ×N* and *vojska ×N* stay (charges the icons do not show).
- Not covered: delays (*napade pozneje*), burns, sleep and stone keep their words; no effect lowers a hero's attack or defence yet, but the red shield and red swords for heroes are ready for when one does.

## 4e. Balance for a party of three (29 Nov, v0.27.0)
**Why:** a bot check of v0.26.0 (Game Director, 29 Nov: "so we know if we need to rebalance it again") found journeys
won at the design paces Malček **24 %**, Učenjak **13 %**, Knjižni molj **18 %**, against 54 / 39 / 27 % for balance E
as built. The cause was the party of three (v0.20.0) on an enemy curve tuned for four: the same build with four heroes
won 42 % on Malček. The road from Trnovski gozd to Ljubljansko barje ended 69 % of the lost Malček journeys, the two
bosses 10 %. The gods were upside down: 260 + 26 health a region while the party grows several times over, so Malček
beat the god at Peca 4 % of the time and Veles at Barje 89 %. A tester reported that on Učenjak the enemies at Ptuj and
Peca fell to two or three three-letter words. Ptuj used Malček's health on every Znanje, Peca ×0.7.

**Decided by the Game Director (29 Nov; gods 30 Nov) — CONFIRMED:** do the proposed rebalance (the road for three heroes, gods that
follow the road, Učenjak above Knjižni molj; the bosses stay as they are), check Ptuj and Peca on Učenjak, "the
enemies' health should scale a bit in some regions"; the gods should be about equally strong, Veles was too weak (30 Nov). Targets taken (stated in the PR): Malček about half the journeys
won at 10 s (the 20 Nov target, at least 4 of 10 lost, still holds), Učenjak 35–40 % at 8 s, Knjižni molj about 25 %
at 6 s, as accepted on 20 Nov.

**Built (IMPLEMENTED in v0.27.0):**

| Region | Ptuj | Peca | Triglav | Bled | Trnovski gozd | Piranske soline | Predjamski grad | Ljubljansko barje | Ljubljanica | Ljubljanski grad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Health × (E) | 1 | 0.7 | 1.0 | 1.6 | **1.25** (1.6) | **1.55** (2.05) | **1.75** (2.4) | **2.2** (3.05) | 3.65 | 3.65 |
| Attack × (E) | 1 | **0.7** (0.8) | 0.95 | 1.15 | **1.15** (1.2) | **1.25** (1.35) | **1.4** (1.5) | **1.6** (1.75) | 2.0 | 2.0 |
| Učenjak × (`know`, new) | **1.25** | **1.35** | **1.1** | **0.8** | **0.8** | **0.8** | **0.8** | **0.8** | 1 | 1 |
| Knjižni molj × (`know`, new) | **1.35** | **1.15** | 1 | **1.25** | **1.38** | **1.38** | **1.38** | **1.38** | 1 | 1 |

- `balance.know` (data/world.json) multiplies the health of ordinary enemies on that Znanje, on top of the shared curve
  and the Znanje's own factor (×0.85 / 1 / 1.5). Bosses, gods and the Lintvern's wyverns ignore it, and the lists stop
  at Barje, so Ljubljanica (with the vile beside Povodni mož) and the castle are as before.
- **Ptuj on Učenjak and Knjižni molj is no longer Malček's** (supersedes "Ptuj is the same tutorial on every Znanje",
  balance D, 17 Nov): ×1.25 and ×1.35 of it. A lost battle at Ptuj still never ends a journey.
- **Gods** (`GOD_BAL`, `src/shrines.js`): health **170 + 60 a region**, attack **3 + half the region** (230 / 4 at Peca,
  590 / 7 at Barje; was 260 + 26 and 5 + a third), then **each god's own factor** and the Znanje's factor.
- **Gods about equally strong (Game Director, 30 Nov: "Veles sounds too weak"):** with one curve Malček beat Dažbog
  11 % of the time, Svarog 34 %, Perun 35 %, Mokoš 51 %, Stribog 85 % and Veles 96 %; their specials differ (§2a).
  Factors on health / attack (`GOD_BAL.gods`): **Veles 1.3 / 1.5, Stribog 1.25 / 1.35, Mokoš 1.2 / 1.1, Perun 0.86 /
  0.88, Svarog 0.78 / 0.82, Dažbog 0.58 / 0.7** (his sun climbs with every blow, so a shorter fight matters most).
  The specials themselves are unchanged.
- Unchanged: the bosses (Povodni mož, his vile, the Lintvern, his wyverns), the third enemy from Bled, strong enemies
  from Trnovski gozd, chests and traps, levels and XP.

**Measured on the built game** (`tools/sim`, 300 journeys at the design pace; the faster and slower paces were
measured before the gods were evened, 30 Nov, with Učenjak ×0.88 and Knjižni molj ×1.1–1.2):

| Znanje | 0.26.0 | **0.27.0** | faster | slower |
| --- | --- | --- | --- | --- |
| Malček, 10 s | 24 % | **48 % ±5.7** | 91 % at 8 s | 14 % at 12 s |
| Učenjak, 8 s | 13 % | **34 % ±5.4** | 83 % at 6 s | 6 % at 10 s |
| Knjižni molj, 6 s | 18 % | **29 % ±5.1** | 73 % at 5 s | 4 % at 8 s |

- **Where Malček journeys end** (155 of 300 lost): Peca 1, Triglav 13, Bled 5, Gozd 20, Piran 8, Predjama 19,
  Barje 22, Ljubljanica 34, the castle 33. Ordinary battles are won at the first try 92–97 % in every region; 59 % of
  journeys reach the castle (30 % before). Povodni mož is beaten by 91 % of the parties that meet him, the Lintvern by
  82 % (60 % at the first try).
- **Učenjak:** Peca and Triglav end 47 of 198 lost journeys (one loss ends a journey there); Ljubljanica 44, the castle
  49. A Peca enemy takes about 2.5 words (2.1 before), a Ptuj enemy 2.9 (2.6). **Knjižni molj** loses most from
  Gozd to Ljubljanica.
- **Gods beaten, each god:** Malček 41–60 % (Mokoš 41, Perun 43, Dažbog 49, Veles 52, Stribog 56, Svarog 60; 49 %
  in all, 33 % before); Učenjak 56–76 % (64 %); Knjižni molj 65–93 % (84 %), whose bot plays faster and clears the
  one-minute events more easily.
- **A god's gift:** journeys won with a god beaten / with none: Malček 69 / 22 %, Učenjak 51 / 9.5 %, Knjižni molj
  38 / 3 % (before the gods were evened, no Učenjak or Knjižni molj journey was won with none).
- **Starters:** Malček Krpan 66 %, Zeleni Jurij 40 %, Kurent 38 % (before 39 / 18 / 13 %); Učenjak 34 / 41 / 24 %;
  Knjižni molj 28 / 39 / 19 %.

**Findings, OPEN for the Game Director**
1. **Učenjak above Knjižni molj holds only by a little** (34 against 29 %) and only at the assumed paces (8 s and
   6 s). The testers' `s/besedo` should set each tier's pace; then the factors in `know` can be set again.
2. **Gods are easier on the harder tiers** (Knjižni molj 84 %, Malček 49 %), because the bot is faster there and the
   gods' events run on a fixed minute. Evening the gods across tiers would make the harder tiers harder still.
3. **The gift still matters a lot** on the harder tiers (Knjižni molj 38 % with a god beaten, 3 % without).
4. **Kurent** is still the weakest starter on every tier (Malček 38 %, Učenjak 24 %, Knjižni molj 19 %).
5. **When lasting levels come (§13)**, recruits on Učenjak and Knjižni molj no longer join at the party's lowest level,
   and every journey depends on the earlier ones: the simulator then needs player profiles, and the harder tiers need
   retuning on them.
6. Unchanged caveats: the bot never uses Razkrij, hints, proposals or starter words, and plays crossword and wheel
   entries at word pace.

## 4f. Enemy health follows the party (23 Dec 2026, v0.51.0)
**Decided by the Game Director (23 Dec) — CONFIRMED:** Malček needs to be a bit harder and its enemies need more health;
the difficulty rises with the full health of the whole party plus a flat number by region, and the enemies get their
parts of it; stronger heroes still take bigger chunks, but no battle should be over in a word or two: at least five.

**Built** (`foePool`, `battleScale`, `makeEnemy` in `src/game.js`; `balance.pool` in `data/world.json`). *The rule stands; the
numbers for Malček and Učenjak, and one XP curve for all, are superseded by §4g (28 Dec):*

> health of all enemies of a battle = `party` × the party's full health + `flat[0]` + `flat[1]` × region (Ptuj 0 … Ljubljanica 8)

| Znanje | party | flat | attack |
| --- | --- | --- | --- |
| Malček | 1.0 | 34 + 38 a region | ×0.68 |
| Učenjak | 1.05 | 36 + 40 a region | ×0.65 |
| Knjižni molj | 1.2 | 36 + 50 a region | ×0.78 |

- Each enemy gets its part by its own health in `ENEMIES` (a Volkodlak more than a Vešča). A strong enemy (Silni …) has ×1.6 of its part on top.
- The fallen count too. Alatir's extra health does not, so the relic stays a gain.
- Enemy attacks are softer because battles last longer; Ptuj's attack is ×0.8.
- Bosses, gods and the wyverns keep their numbers. The vile beside Povodni mož share 42 % of the pool (about as before).
- **Levels** at 130 / 340 / 690 / 1220 / 1900 / 2850 / 4200 / 5900 XP (were 70 … 3100). XP is damage dealt, so without this
  tougher enemies would level the party faster, and a stronger party would meet tougher enemies again. Heroes reach a region
  at about the level they did before. A saved journey keeps its levels.
- This replaces the health lists of §4c–§4e (`balance.hp`, `balance.know`); their attack curve stays.

**Simulated** (`tools/sim`, words on the mesh in ordinary battles won, without zagovor entries):

| | words a battle, before → now | under 5 words | under 3 words | journeys won |
| --- | --- | --- | --- | --- |
| Malček, a word every 10 s | 3.9–6.6 → 6.5–10.2 | 21–70 % → 2–19 % | 3–24 % → 0–1 % | 57 % ±13 → **41 % ±8** |
| Učenjak, 8 s | 4.0–7.9 → 6.7–10.3 | 3–63 % → 2–18 % | 0–25 % → 0–1 % | 30 % ±12 → **35 % ±9** |
| Knjižni molj, 6 s | 4.3–9.7 → 6.8–11.1 | 0–61 % → 1–16 % | 0–16 % → 0–2 % | 25 % ±11 → **24 % ±8** |
| Malček, a strong player (7 s, words of 4–7 letters) | 2.7–4.8 → 5.2–6.9 | 43–90 % → 11–33 % | 9–47 % → 0–5 % | 100 % → 100 % |

A Malček journey has about 56 minutes of battle (33 before).

**OPEN — a guaranteed five words.** Health alone cannot promise it: a strong player's long words still end some early
battles in three or four. A cap (one word takes at most a fifth of a battle's health) would. Not built.

## 4g. Malček and Učenjak easier, harder hits on Učenjak (28 Dec 2026, v0.52.0)
**Decided by the Game Director (27–28 Dec) — CONFIRMED:** Malček at least 40 % easier than in 0.51; Učenjak at least 20 %
easier than Malček was in 0.51, with less enemy health than Malček but harder hits; Knjižni molj as it is. From his own
Malček game: six to nine words took the first škrat only to half its health.

**Built** (`balance.pool` and `balance.levels` in `data/world.json`; `lvXp` in `src/game.js`; the formula of §4f):

| Znanje | party | flat | attack | levels at XP |
| --- | --- | --- | --- | --- |
| Malček (after the first region see §4h) | 0.5 (1.0) | 10 + 22 a region (34 + 38) | ×0.62 (0.68) | 80 / 210 / 430 / 755 / 1180 / 1770 / 2600 / 3660 |
| Učenjak | 0.45 (1.05) | 9 + 16 a region (36 + 40) | ×0.9 (0.65) | 70 / 180 / 360 / 640 / 1000 / 1500 / 2200 / 3100 (as before 0.51) |
| Knjižni molj | 1.2 | 36 + 50 a region | ×0.78 | 130 / 340 / 690 / 1220 / 1900 / 2850 / 4200 / 5900 |

XP is damage dealt, so less enemy health needs a gentler curve. A saved journey keeps its levels. Bosses and gods are
unchanged; the vile beside Povodni mož follow the pool.

**Simulated**, the first five regions (Ptuj to Trnovski gozd), the three starters equally, one god fought and invited if
beaten; 300 journeys a row. The player follows the testers' statistics of 6 Dec (two Učenjak journeys, 0.31.0): a word every
6.8 s, mostly of three or four letters (`tools/sim/plan-first-five.json`). On that build it needs 5.5 words a battle (testers
5.4) and loses 14 % of the party's health (testers 15 %).

| | finished | health lost a battle | enemy health | seconds a battle | words a battle |
| --- | --- | --- | --- | --- | --- |
| Malček 0.51 → **now** | 98 → **100 %** | 14.5 → **7.1 %** | 205 → **102** | 95 → **56** | 9.3 → **6.4** |
| Učenjak 0.51 → **now** | 74 → **92 %** | 15.2 → **9.1 %** | 213 → **84** | 101 → **49** | 9.3 → **5.9** |
| Knjižni molj | 19 % | 22.1 % | 241 | 102 | 9.5 |

- A slow player (a word every 10 s; 150 journeys): Malček 55 → 97 %, Učenjak 19 → 39 %.
- Whole journeys (120): Malček 87 → 99 %, Učenjak 34 → 70 % ±8, Knjižni molj 6 % ±4.

**OPEN**
1. **Zeleni Jurij's first škrat** still takes about eight words (Krpan 7 → 3, Kurent 8 → 5–6): his first skill deals so little
   that the zagovor wins the fight whatever the health. His kit needs its own review.
2. **Učenjak to Knjižni molj is a steep step** (92 → 19 %). With the numbers Učenjak had in 0.51, Knjižni molj would be
   finished 59 % of the time (150 journeys).
3. At the testers' pace a Malček journey is almost never lost.


## 4h. Malček's ramp after the first region (v0.57.0)
**Game Director — CONFIRMED (2 Jan 2027):** "About the ramp I think yours is reasonable." Enemies must not get too spongy, but the later regions should be challenging and Malček should not be won 99 % of the time. He will share telemetry with the real speed of players.

**Built** (`balance.pool.malcek.ramp` in `data/world.json`, `ramp()` and `battleScale()` in `src/game.js`, `tests/balance.test.js`). From the second region on, on Malček only:

| | Before | Ramp |
| --- | --- | --- |
| Health of a battle's enemies together | half the party's + 10 + 22 a region | the party's full health × 1.1 for every region passed: 1.10 at Peca, 1.46 at Trnovski gozd, 2.14 at Ljubljanica (`grow`) |
| With a *Silni* enemy, or Zaseda | the Silni's own part × 1.6 | the whole battle × 1.2 (`strong`) |
| Povodni mož, the Lintvern | their own numbers | their own health × 1.4 (`boss`): 309 and 405 |
| Attack | ordinary enemies × 0.62; bosses their own | × 1.5 on top: 0.93, and bosses × 1.5 (`atk`) |

The first region, gods, vile, wyverns, Učenjak and Knjižni molj are as before.

**Simulated** on the built game, 80 journeys a row, golden frames free only at Ptuj and otherwise bought:

| Malček, a word every | Won | Seconds (ordinary battles after Ptuj) | Health lost |
| --- | --- | --- | --- |
| 6.9 s, before the ramp (a frame in every battle) | 100 % (95–100) | 46 | 4 % |
| **6.9 s** | **100 % (95–100)** | 56 | 10 % |
| **8.5 s** | **84 % (74–90)** | 67 | 13 % |
| **10 s** | **55 % (44–65)** | 78 | 18 % |

Učenjak, 8 s: 80 % (70–87).

**With equipment by hero as well (v0.58.0, §7)**, 64 journeys a row: 94 % (85–98) at 6.9 s, 59 % (47–71) at 8.5 s, 28 % (19–40) at 10 s. This is the game as merged. Učenjak stays as it is (Game Director, 2 Jan 2027).

- **Speed decides, not health.** 6.9 s is the pace of the 21 reported Malček battles of 23 Dec (v0.47.0, one journey; 19 s a battle, 3.4 words). At that pace Malček is still always won; a slow beginner loses almost every second journey.
- In the trial the same day (attacks × 1.5, frames in every battle) a 10 s player won 85 %; without the frames after Ptuj it is 55 %.
- **OPEN, waits for telemetry:** one number cannot suit both players. Raising `atk` further hits the slow ones first. No battle from 0.54 or later has reached the Sheet yet.
- **The trial** (2 Jan, slow player, frames in every battle): health alone, even × 1.5 / 1.7 / 2, still won 96 % and only made battles longer (62 → 89 s), since experience is damage dealt. Attacks × 1.5 won 85 %, × 2 won 48 %. The same ramp on Učenjak: 76 → 60 %, so it is not used there.

## 5. Roster — all playable
| | Hero | Health | What they do | Moves (1 → 3 tiles) |
| --- | --- | --- | --- | --- |
| Folk | Martin Krpan | 36 | Heavy physical hits; the sword leaves a bleed (reviewed, 18 Nov, §4a) | Lipov kij → Kmečka moč → Mesarica |
| Folk | Zeleni Jurij | 26 | Small heals; unlocks letters; revives once per journey | Popek → Brstenje → Jurjevo |
| Folk | Kurent | 30 | Delays the target's next attack; his bells weaken enemies; Pregon zime delays everyone (v0.12.0, §4a) | Ježevka → Zvonci → Pregon zime |
| Folk | Kresnik | 28 | Fire that keeps burning, 1.5× on dragons; wins back part of a wound (v0.12.0, §4a) | Ognjeni meč → Kresna strela → Kresna moč |
| Folk | Kralj Matjaž | 34 | Shield on each hero, a bonus for every hero's next attack, raises the fallen (v0.12.0, §4a) | Meč → Kraljeva vojska → Prebujenje |
| **New** | **Erazem Predjamski** | 34 | Sword; cherries heal his neighbours; evades and strikes back (v0.12.0, §4a) | Zamah z mečem → Češnje → Skrivni rov |
| **New** | **Peter Klepec** | 30 | Every big move makes him 12 % stronger for the rest of the battle | Pastirska palica → Izruvano drevo → Vilin dar |
| **New** | **Lepa Vida** | 26 | Her song lowers enemy attack, the big move for all of them | Hrepenenje → Morska pena → Pesem z obale |
| **New** | **Ajdovska deklica** | 38 | Takes the others' blows (halved); turns enemies to stone (v0.12.0, §4a) | Metanje skal → Varstvo popotnikov → Okamnitev |
| God | Perun | 36 | Highest burst; the big move chains to every enemy | Blisk → Grom → Nevihta |
| God | Svarog | 42 | Hit plus shield | Kladivo → Kovani ščit → Nebeška kovačnica |
| God | Mokoš | 34 | Heals, cleanses letters, revives once per battle | Kapljica → Vir → Materina roka |
| God | Dažbog | 36 | His light makes the next word ×1.5 or ×2 | Žarek → Jutranja zarja → Sončni voz |
| God | Stribog | 34 | Hits every enemy; the big move cleans the mesh | Sapica → Burja → Vihar |
| God | Veles | 46 | Hardest hits, poison; the big move strikes everyone | Kačji pik → Medvedja šapa → Korenine sveta |

Every hero has ten domain words that hit ×1.5 (Erazem: *grad, vitez, jama, rov, češnja*…).

**Characters worth exploring next:** Zlatorog (as a guide or a rare companion), Veronika Deseniška and the Counts of Celje (a Celje region), Pegam and Lambergar (a duel as a boss fight), Desetnica (the tenth daughter who must wander — fits a travelling game), Rojenice and Sojenice (fate spirits at a crossroads stop), Kralj Samo, Miklova Zala, Rokovnjači (highwaymen as enemies), Jarnik's Divji mož, Morana and Vesna as seasonal figures.

## 6. Enemies
The six drawn enemies stay. Four regional enemies reuse their sprites with a colour shift (new sprites are a task for the next art pass):

| Enemy | Sprite of | Health / attack | Special |
| --- | --- | --- | --- |
| Vešča (witch) | Mora, green | 26 / 4 | *Zli pogled*: a hero falls asleep |
| Perkmandeljc (mine dwarf) | Škrat, blue-grey | 30 / 5 | *Zasutje*: buries four letters |
| Pesjan (dog-headed raider) | Volkodlak, brown | 52 / 7 | *Lov*: a heavy hit on everyone |
| *A bigger Pesjan* (CONFIRMED 28 Nov, *not built*) | Pesjan, larger | OPEN | takes the ordinary Volkodlak's place on the road; the Volkodlak becomes one mini-boss (§12) |
| Zmajev mladič (the olm of Postojna, once believed to be a dragon's young) | Lintvern, pale | 40 / 6 | *Jamski prah*: buries four letters |

## 7. Items
**Gold comes from chests (CONFIRMED, Game Director, 27 Nov 2026; IMPLEMENTED v0.22.0).** A chest opened with the whole word pays 35–50 gold (*zlatniki*); one opened a little with a shorter word pays up to 40 by its share. A won battle pays little: 1 gold an enemy, 5 a boss. Rock slides pay none. *(Until v0.21.0 every enemy dropped 4 + a share of its XP, about 7–25 a fight, chests 15–25 and rock slides 3 a rock: battles brought some 500–650 gold a journey and chests about 120.)* Velesov rog's +50 % still applies to both.

**The pedlar (a *krošnjar* from Ribnica) shows four things at most, each sold once (CONFIRMED, 27 Nov 2026):** **two remedies, one potion or poison** and one relic the party does not have yet (fewer potions if no relic is left). *(Game Director, 6 Dec 2026, v0.34.0: more remedies, fewer things that work by themselves; until then one remedy and two potions or poisons.)* A thing bought is marked *prodano*; the next pedlar has fresh stock. *(Until v0.21.0: four potions or poisons and two relics, the potions for sale again and again.)* Chests hold one random item, a remedy among them; ambushes and bosses drop one too (bosses always a relic).

**Remedies — the player uses them on the road and in battle (CONFIRMED, 27 Nov 2026, in battle too since 6 Dec 2026; IMPLEMENTED v0.22.0 and v0.34.0; names, prices and amounts PROPOSED)**

| Item | Price | Effect |
| --- | --- | --- |
| Zeliščni čaj | 15 | The chosen hero gets back 40 % of their health |
| Arnikino mazilo | 30 | The chosen hero gets back all their health |

**Healing by tapping (Game Director, 6 Dec 2026; IMPLEMENTED v0.34.0, `src/journey.js`):** in *Torba* the player picks a remedy and the bag closes; the remedy **hovers as its icon over the scene**, on the road or in battle, and the heroes who can be healed glow green. **One tap** on a hero picks them: the remedy hovers over their head and the main button (*Pošlji* in battle, the stop's button on the road) says **Pozdravi**. **A second tap** on the same hero heals at once, as a second tap on the last letter sends a word. ✕ (or *Pospravi*, Esc) puts the remedy back; in battle so does tapping a letter. In battle the fight goes on meanwhile. Only heroes who are hurt and still standing can be picked (a remedy does not raise the fallen, like a well since 16 Nov: that takes a healer, Mrtva voda or a beaten god). *(Until v0.34.0: in Torba, a list of the heroes; in battle the remedy waited, po bitki.)* Potions and poisons still work by themselves in battle (below).

**Green arrows (Game Director, 6 Dec 2026):** whoever is healed, a hero or an enemy, on the road or in battle (a remedy, a skill, a god's gift, Živa voda, a well, a new level), gets green arrows rising from them.

**New remedies (PROPOSED, Claude, 6 Dec 2026, waiting for the Game Director):** see the pull request of v0.34.0.

**Equipment (*oprema*, in the data `relic`), one of each in the game**

**By hero (Game Director, 2 Jan 2027; IMPLEMENTED v0.58.0, `src/inventory.js`, `data/world.json → slot`, `tests/equipment.test.js`).** Some equipment is worn by one hero and works only for that hero, who can wear **one attack, one health and one hint item**. It is put on the way a remedy is used: pick it, the heroes with room glow and the first of them is picked, a second tap or *Opremi* puts it on. It stays in the bag with the wearer's mark. The other four items work for the whole party. *(Supersedes "every relic works for the whole party".)* The rules in full: `CLAUDE.md`.

- **PROPOSED, built for review:** which item is which kind; Kurentov zvonec as a dodge (until now the first enemy attack was late); a fallen hero's item rests; no changes during a battle; finds from chests go to the first hero with room.

**Trade (Game Director, 2 Jan 2027; IMPLEMENTED v0.58.0):** the pedlar's goods lie beside the bag; one button is *Kupi* or *Prodaj* by what is picked, his gold counter beside it matches the bag's, and both turn red when there is too little. Everything can be sold, worn or not, without a question.


| Item | Price | Effect |
| --- | --- | --- |
| Perunova sekira (attack) | 60 | The wearer's blows +15 % |
| Kamen Alatir (health) | 60 | The wearer's highest health +20 % |
| Zlatorogova roža (health) | 55 | Once per journey the wearer survives a lethal hit with 1 health |
| Stribogova piščal (party) | 50 | Enemies attack 15 % slower |
| Dažbogov kolut (attack) | 50 | The wearer's blows +25 % with words of six or more letters |
| Svarogovo kladivo (health) | 45 | The wearer starts every battle with a shield of 8 |
| Mokošino vreteno (party) | 45 | The zagovor fills 30 % faster |
| Velesov rog (party) | 40 | Gold from battles and chests +50 % (since 27 Nov nearly all of it is from chests) |
| Kurentov zvonec (health) | 35 | The wearer dodges the first blow of every battle |
| Idrijska čipka (attack) | 35 | The wearer's blows another 25 % harder with Č, Š or Ž |
| Krpanova sol (attack) | 30 | Repeated words lose less power for the wearer |
| Zlata nit (hint) | 120 | Two golden frames in every battle while a hero wears it; Malček and Učenjak, only from the pedlar (0.56.0). *Praprotno seme* is no longer a relic: see the potions |
| Belokranjska pisanica (party) | 30 | Half as much time again at chests and rock slides |

**Potions and poisons — used up automatically (see section 3 for when)**

| Item | Price | Effect |
| --- | --- | --- |
| Mrtva voda | 70 | Raises a fallen hero with half health, by itself |
| Živa voda | 40 | Drunk automatically by a hero at 30 % health or less: +60 % health |
| Triglavov napoj | 35 | Fills the zagovor at once |
| Velesov strup (poison) | 30 | The target loses health for a long time |
| Morin prah (poison) | 30 | Every enemy falls asleep for a while |
| Perunova medica | 25 | The next three words hit 50 % harder |
| Praprotno seme | 35 | Three battles with a golden frame round the start of a strong word; two at once show two frames. Only from the pedlar; rarer on Knjižni molj (0.56.0) |
| Volčja jagoda (poison) | 25 | The target attacks 30 % weaker for the rest of the battle |
| Kresna žerjavica | 25 | Every enemy burns |
| Vesnin venec | 20 | Party shield +15 |
| Rusalkina solza | 15 | Cleans locked letters and wakes sleeping heroes |

On the name *Perun's Hammer*: in the sources Perun's weapon is an axe (and the thunder-stone), so the relic is **Perunova sekira**; the hammer belongs to the smith, **Svarogovo kladivo**. Easy to rename if the hammer is preferred.

## 8. Art added (11 Nov, afternoon)
- **Heroes (48×48, idle + attack):** Erazem (open helmet with a red plume, moustache, red tabard, shield; the attack throws the cherries he pelted his besiegers with), Peter Klepec (straw hat, barefoot, an uprooted tree), Lepa Vida (long dark hair, red ribbon, linen in her hand; sea foam), Ajdovska deklica (larger, half turned to stone, edelweiss in her hair; stone fist). Each has three painted cards and a backstory.
- **Road objects:** chest (closed and open), well (bucket down and up), rock slide with a warning board, shrine (carved idol with two fires; since 16 Nov six god shrines and six god signs, section 2a), pedlar with a loaded *krošnja*, signpost; a rock for the rock-slide mini-game; a gold coin.
- **Item icons:** 23 icons, 16×16.
- **Backgrounds (384×120):** Ptuj, Peca, Triglav, Bled, Piranske soline, Predjamski grad, next to the four older ones.
- Everything is generated by `tools/art_extra.py` and is still prototype art to fix the direction.

## 9. Towards Godot
- `data/world.json` (regions, stops, items, checkpoints), `data/words.json`, `data/meanings.json` and `data/clues.json` are already engine-neutral. The hero kits, enemy patterns and item effects are small switch statements in `src/game.js` / `src/journey.js` and map one to one onto GDScript `match` blocks.
- The travel screen is a camera-less scroller (party fixed, world offset), which is a `ParallaxBackground` plus one `Node2D` per stop in Godot.
- Sprite sheets are plain PNG frames (idle | attack), ready for `AnimatedSprite2D`.
- **Road encounters in the scene (§11.10)** fit this directly: the encounter object is the stop's own `Node2D`, and the puzzle panel is the same scene that battles use under the road view.
- **The journey save (§11.11)** is plain JSON (`zg-save`, versioned), so the same structure becomes a file in `user://` in Godot.

## 10. Still to decide
1. Gods as starters: a god beaten in a challenge is unlocked like anyone else, so they can also start a journey. Keep, or should gods never start?
2. Left out for now, as in the original game: a tool belt for choosing potions by hand, and more potions (slow time and others).
3. Journey length: ten regions and 19 battles is long for one sitting. **Saving decided and built (§11.11): checkpoints by Znanje.** Whether the road should also be shorter is still open.
4. Should a hero you leave behind be met again later, or are they gone (as now)?
5. Which regions come next (Bela krajina, Celje, Kras in Škocjan, Kočevski rog, Prekmurje)?
6. ~~*Praprotno seme* gives nothing on *knjižni molj*: leave it, or repurpose it?~~ **Answered 31 Dec 2026:** it brings the golden frame there for three battles, and is rare (§11.3).
7. *Kaj pomeni?* (§11.9): built with Claude's proposals as defaults — one meanings file for the whole game, chips on the battle result instead of a button in the live word bar, two chip groups. Confirm or change.
8. ~~Znanje scaling monster health overlaps Težavnost's ×0.85–×1.25~~ — **settled 16 Nov:** Težavnost is part of Znanje now (§3c), so its ×0.85 / ×1 / ×1.25 enemy health *is* Znanje's scaling. Whether higher tiers need more on top is a balance question for the next test.
9. ~~Three-letter words~~ — **decided and built 16 Nov:** accepted on every tier (§11.3).
10. ~~Save details~~ — **decided 16 Nov:** checkpoints are sparse by Znanje, so a replayed stretch after quitting is the cost of quitting; no per-stop saves, no seed, no special rule for quitting mid-battle (§11.11).
11. ~~Chests at Ljubljanica and Ljubljanski grad~~ — **decided and built 16 Nov:** a chest at the start of each. **Changed the same evening (v0.11.0):** every region has a place for a chest and for a well, each kept by chance **by Znanje** (Težavnost is part of Znanje now), with at least one chest and a well in each half of the road (§1).

## 11. Decisions of 16 Nov, from the Round 3 playtest

From the Round 3 playtest review (see `zagovor-playtest-notes.md`) and the Wordscapes-style reference. Credits and naming are in `zagovor-store-release.md`; the branch to-do in `zagovor-080-alpha-fixes.md`.

### 11.1 Geographic word seeding — *not built*
The letter pools of every letter puzzle (mesh, wheel, chest, rocks) favour words of the current region: its landmark and surroundings, the region's enemies, and the heroes recruitable there. The same algorithm guarantees a hero's personal words are actually spellable when that hero is in the party (povodni mož → *voda*, *Ljubljanica* — a tester deliberately hunted for these and the letters were never there). The first word lists are in `data/words.json` (`theme` per region, to review); chests and rock slides already draw from that file.

### 11.2 One recruitable hero per region — *not built*
Hard cap: **one** recruitable hero per region. Where two or more heroes belong to a region, the one who appears is **randomized per journey**. The current journey table has one named hero per region, so this binds mostly future regions (a Celje region with Veronika Deseniška *and* the Counts, say).

### 11.3 Znanje tiers — *malček / učenjak / knjižni molj* (bookworm)
~~Split: **Znanje** governs puzzle help, **Težavnost** governs combat consequences.~~ **Changed 16 Nov, late (v0.11.0): Znanje is the one difficulty** — malček plays with Lahka's consequences, učenjak with Srednja's, knjižni molj with Težka's (§3c), so Znanje also scales monster health (×0.85 / ×1 / ×1.25). With more health, battles run longer and monsters get more attacks in, so higher tiers demand faster solving — tuned so that good team strategy keeps it challenging but not too hard.

**Three-letter words count on every tier — built (v0.10.0).** The 4-letter minimum on *učenjak* and *knjižni molj* is removed. Three-letter words already deal the lowest damage (×1); watch for short-word spam on *knjižni molj* in the next balance test.

**Starter-help words — built on the letter mesh (v0.11.0; `plantStarters` in `src/game.js`, `LEVELS[…].starters`):** when a battle's letter mesh opens, some whole words lie **in rows, readable from the left or the right**, one word per row. About half are words of the region (`data/words.json`: chest, rock and theme words) **in any of their forms** (*sklanjatve*, *spreganje*: VINA, GRADU, KROFI), the rest any word the game may suggest; never two forms of one base form in one mesh. The battle log says so; on malček and učenjak the coach tip does too until the first word is played (the very first battle keeps its own input tips). *Premešaj* lets the words go. Battles outside a journey always get the help. The wheel-križanka (§11.4) will take the same words when it is built.

| | *malček* | *učenjak* | *knjižni molj* |
| --- | --- | --- | --- |
| Starter words | four: 5, 4, 4 and 3 letters | three: 4, 3, 3 | two of 3 letters |
| Running backwards | about a quarter | about 40 % | about half |
| How long the help lasts | the first **half of the road** (Ptuj to Trnovski gozd) | the first **quarter** (Ptuj, Peca, Triglav) | the **starting region only** (Ptuj) — a reminder of what to do |

**Hints on the mesh — the golden frame, built (v0.56.0; `src/goldstart.js`, `LEVELS[…].frame`, `tests/goldstart.test.js`).** It took the place of the *Namig* button (Game Director, 31 Dec 2026: "The namig or hint button can therefore also be removed entirely").

| | *malček* | *učenjak* | *knjižni molj* |
| --- | --- | --- | --- |
| When | **first region:** every battle, and again after 12 s without a word. **Later:** at the start of a battle, only from an item | at the start of a battle, only from an item | the same |
| Letters framed | 3 | 2 | 2 |
| *Praprotno seme* (three battles, two show two frames) | half of the pedlar's stops | half of the pedlar's stops | a quarter of them |
| *Zlata nit* (two frames in every battle, 120 zlatnikov) | about a third of the pedlar's stops | the same | not offered |

- **CONFIRMED (2 Jan 2027, supersedes Malček's frame in every battle):** "The frame is a hint so that it gets the player started." Malček has it by itself only in the region the journey starts in (today Ptuj). After that the hints disappear and come only from what Krošnjar sells, and neither item is in chests. So both are now sold on Malček too. The first pedlar stands at Triglav.
- **CONFIRMED:** the frame's end is open; the other two have it only from items; seeds last three battles and stack; Zlata nit is one of a kind and very dear; Knjižni molj has only the rare potion.
- **CONFIRMED (2 Jan 2027):** the item hint is two frames at once, of two letters each. Zlata nit shows both by itself; a seed is a frame, so two seeds show two (they stack, 31 Dec). With Zlata nit the seeds stay in the bag.
- **CONFIRMED and built (v0.58.0):** Zlata nit takes four equipment slots (2 × 2 in *Torba*, from *Popotna torba* on). It is the hint item a hero wears (§7); its frames are for the whole party.
- **PROPOSED, built for review:** the price, the pedlar's chances (a seed that comes up takes the potion's place on his cloth, otherwise it would be one potion in ten), three letters from the items on Malček, the 12 s, *Praprotno seme* as the potion, *Beseda na jeziku* as the name of the effect.

**Other hints:** *Razkrij črko* — malček 5, učenjak 2, knjižni molj none; the chest clue — always, on about every other chest, never.

### 11.4 Wheel-križanka (*Kolo črk*) — built for the zagovor (v0.22.0, 27 Nov) and every other crossword (v0.26.0, 28 Nov)
**Built (Game Director, 27 Nov 2026: "Zagovor should also have a crossword puzzle with the new circular Wordscapes style. Less words available make the puzzles harder"; `src/wheel.js`, `tests/wheel.test.js`):**
- The zagovor opens on a wheel of 7 letters. The grid (at most 8 × 8) shows only progress; there are no clues. A word is made by dragging over the letters and letting go, or by tapping them one by one and the last one again; on a computer by typing and Enter. ⟳ shuffles the wheel.
- **The theme is the key word** (PERUN, KRESNIK, KURENT, MOKOŠ, VILA, TRIGLAV, VELES), always on the wheel and in the grid (gold outline). The other grid words are **base forms** of everyday words (`LEX.suggestedWords` whose base form is the word itself): without clues an inflected form is guesswork.
- **Difficulty = how many words the letters allow (CONFIRMED 28 Nov 2026):** of 36 random wheels, Malček gets the richest (about 33 words), Učenjak a middle one (about 18), Knjižni molj the poorest that still fills the grid (about 9). Malček: 5 words of 3–6 letters, about 30 % of the letters shown in the grid; Učenjak: 6 words of 3–7 letters, 12 % shown; Knjižni molj: 6 words of 4–7 letters, none shown. Every word keeps at least two letters to find. *Razkrij črko* as in the typed crossword (5 / 2 / 0; a word with a revealed letter hits at half power).
- Each grid word found fires its hit as in the typed crossword, and the last one speaks the zagovor. **An extra word** (a real word from the wheel that is not in the grid) is a weak hit, once per word (CONFIRMED 28 Nov 2026).
- ~~**Where (CONFIRMED 28 Nov 2026, with the values above and the extra word's weak hit):** a phone opens the wheel, a computer the typed crossword; *Nastavitve → Križanka zagovora* (Kolo črk / Klasična križanka) switches either way on any device (`zg-kolo`). Zaseda, Vrtinec and Zmajeva uganka stay typed for now, and so do the chest and the rock slide.~~ **SUPERSEDED** the same day by the next point (the values and the extra word's weak hit stand).
- **Every crossword on the wheel; the choice is accessibility (CONFIRMED 28 Nov 2026, later: "We want to prioritise the wheels because the crosswords might be too difficult for some. But we want this also in the settings … either use the wheel, crossword or both. Where the choice is an accessibility one, not the difficulty setting"; built in v0.26.0):**
  - The zagovor and **Zaseda** open on the wheel, and so does an enemy's lock crossword. *No enemy uses a lock crossword since v0.23.0:* *Vrtinec* and *Zmajeva uganka* gave way to the bosses' health-bar events (§12), which are always on the wheel. (This branch was written before that change and also put Vrtinec and Zmajeva uganka on the wheel; the lock's wheel below stays built for any enemy that gets a lock again.) The chest and the rock slide are not crosswords and are unchanged.
  - **A boss's health-bar event follows the choice too (CONFIRMED, Game Director 28 Nov 2026: "If in settings the user selects the crossword, they will get the crossword. But we are putting the circle letter as a default."; built in v0.26.0):** the wheel by default; under *Klasična križanka* a typed crossword with clues; under *Oboje* it takes its turn like any crossword. The typed event keeps everything else (§12): its title, the boss strip with the time and the next blow, no way out, each word's share of the bar, the rest of the bar when it is solved.
    - *PROPOSED (built):* the typed event is the size of a lock crossword (4 everyday words by Znanje, never a geslo, which would end it at once). Its key word (POVODNI, OGENJ, STRELA …) is the ★ word **only when a theme or the clue banks already have a clue for it** — today OGENJ, GRAD, KOVAČ, ZEMLJA, MEDVED, SONCE, VETER, BURJA and ZMAJ; POVODNI, MOŽ, STRELA, NEVIHTA, JEKLO, VRETENO, ŽIVINA and ZARJA have none, so those events are everyday words only. No clues were written for them; adding clues to `data/clues.json` brings them in. In Mirni način the boss strikes after every third word **solved** (on the wheel: every third word sent, since a typed crossword has no "send"). The typed event explains itself the first time, as the typed crosswords do (*Preizkušnja: križanka*).
  - *Nastavitve → Križanke* (was *Križanka zagovora*): **Kolo črk** (default), **Klasična križanka**, **Oboje**. The page says it does not change the difficulty — Znanje does, for both forms — and it is never asked on *Nova pot*. Timers, hits and rewards are the same in either form. Stored as `zg-kolo` (`kolo`, `klasika`, `oboje`); a player who chose *Klasična križanka* before keeps it.
  - *PROPOSED (built, for the Game Director to confirm):* **the wheel is the default on computers too**, not only on phones ("prioritise the wheels"; one line in `wheelPref()` to go back to typed-on-computers). **Oboje alternates**, the wheel first, rather than picking at random, so nobody gets several typed crosswords in a row.
  - *PROPOSED (built; the locks have no enemy since v0.23.0):* Zaseda and the locks keep their typed crossword's size and clock: **4 words** on a 7-letter wheel (Malček 3–5 letters, Učenjak 3–6, Knjižni molj 4–6; the same picks and shown letters by Znanje as the zagovor), Zaseda 30 s and the locks 34 s in real time, no clock in calm mode. **A lock's key word is its geslo:** URŠKA (Vrtinec) and ZMAJ (Zmajeva uganka) are always on the wheel with a gold outline, and finding one frees the party at once with the geslo's bonus for its hidden letters, as guessing the typed geslo does. Zaseda has no key word. The header keeps the typed crossword's way out: *Preskoči* (Zaseda), *Predaj se* (a lock in calm mode).
  - *PROPOSED (built):* the timed wheels explain themselves the first time (*Zaklepanje: kolo črk*, *Zaseda: kolo črk*, the clock stopped), as the typed crosswords do; the zagovor's wheel keeps its rules behind **?** (27 Nov). While nothing is being made, the word row says in a few words what a timed wheel wants (*zlata beseda te reši takoj*, *vsaka beseda je udarec*).
  - *Kako igrati* gets a *Kolo* slide before *Križanka* and the wheel's controls for computers and phones.

The crossword grid stays as the progress display; input moves to a **letter wheel** — no picking a row or cell to type into. ~~No clues: help is pre-revealed letters here and there by tier, plus the §11.3 starter words.~~ **SUPERSEDED 6 Dec 2026:** numbered hints on every wheel (below).

**Numbered hints on every crossword (Game Director, 6 Dec 2026; IMPLEMENTED v0.35.0):**
- **CONFIRMED:** "the crossword should still have some hint questions marked numbered from 1 and so on. The numbers … should be also visible next to the puzzle itself. So the crossword instead of being on the middle should be on the far right and the word hints on the left part." Then: "we do not need the noise for vodoravno and navpično, just having the numbered hints is enough. The crossword already shows where the words flow."
  - One list of hints on the left, numbered in reading order with **one number per word** (`genCross`: across first where two words share a start); no *Vodoravno* / *Navpično*. The hint over the grid shows the number alone.
  - The grid on the far right. **Style B (CONFIRMED):** a small gold tab with the number beside each word, left of an across word and above a down word (a tiny ▸ / ▾ in it), lit for the current word, green when solved; no numbers in the cells. `genCross` keeps every tab in its own empty cell.
  - *PROPOSED (built):* a grid whose cells would shrink under 22 px on a phone (24 on a computer) beside the list goes above it instead (`cwFit`).
- **Hints on every wheel (CONFIRMED 6 Dec: "yes hints on the wheel should be for everything"):** the zagovor, Zaseda, the locks and the bosses' events, on the same list and tabs. A grid word's hint is its clue in the Znanje's own banks (Malček: malcek; Učenjak: ucenjak + malcek; Knjižni molj: molj + ucenjak), then the **reviewed wheel hints** (bank `kolo`), then an easier bank's clue (never a harder one). Each Znanje first keeps its band of letter sets (Malček the richest third, Učenjak the middle, Knjižni molj the poorest, so easier wheels still allow more words: about 33 / 20 / 10); inside the band the wheel prefers letter sets whose whole grid can be hinted and puts hinted words first. Measured on 60 wheels each (7 Dec): 93 % of grid words hinted on Malček, 85 % on Učenjak, 55 % on Knjižni molj. A word still without a hint reads *beseda s kolesa* (the key word *ključna beseda*) with its length.
  - **Hints are reviewed before they ship (CONFIRMED 6 Dec: "Common-word list, I review"):** Claude picks about 1,500 common words and drafts their hints in the clue bank's style in `data/wheel-hints.tsv` (beseda, namig, status, opomba; status *osnutek*). The Game Director marks each *potrjeno* (or edits or drops it); `tools/cluebank.py` takes only *potrjeno* rows into bank `kolo`. Not yet written: the eight boss key words without a clue (POVODNI, MOŽ, STRELA, NEVIHTA, JEKLO, VRETENO, ŽIVINA, ZARJA) come first.
  - Consequence: wheels now draw mostly on the clue banks' everyday words, so the wheels are easier and repeat words more often until the reviewed hints widen the vocabulary. Inspired by the Wordscapes kind of word game; like the other inspirations it is not named in the game (`zagovor-store-release.md`).

- **CONFIRMED, 24 Nov (replaces "PC and tablet only" and "the in-game keyboard is removed entirely"):** the wheel replaces the crossword on phones, and **a setting on every device** brings back the classic typed crossword: on a **phone with the in-game Slovene keyboard**, on a **tablet with the system keyboard**. The in-game keyboard therefore stays. Tablets currently run the phone layout with the system keyboard switched off, so tablets need their own detection.
- ~~**PROPOSED defaults (not answered yet):** wheel on phone and tablet, classic on PC; a real word from the wheel that is not in the grid (an "extra word") deals a weak hit, like a three-letter mesh word.~~ Answered 28 Nov: see *Every crossword on the wheel* above.
- **CONFIRMED: themes.** A crossword has a theme (Kurentovanje, Ptuj, the boss). On a wheel every grid word must be spelled from the same letters, so the theme lives in the **geslo** — the word that uses the theme letters (KURENT, VINOGRAD) — in the title and in the scene; the other grid words are everyday words, as the crossword rule of 11 Nov already says. Long theme words are **split into parts** (VINO + GRAD, POVODNI + MOŽ), one part per wheel, and the geslo is assembled across the parts (§12).
- **Findings (24 Nov, the real dictionary, frequency-filtered):** a wheel of a theme part plus chosen extra letters gives plenty of everyday words — VINO 84 (7 letters) / 286 (9 letters), GRAD 76 / 236, MOŽ 76 / 245, ZMAJ 67 / 202, OGENJ 67 / 230, POVODNI 23 / 136 (needs 8–9). Whole theme words alone are often too thin (KOŽUH 3, MASKA 9). The picker never chooses Č, Š or Ž by itself, so they have to be put in on purpose. The everyday clue bank (831 words) holds only 2–11 words of any wheel, so the wheel needs its own word picker (layout can reuse `genCross`), and the classic crossword keeps today's generator. A frequency filter still lets through some words unfit for the game; grid words need a reviewed list on top of `never-suggest.json`.
- **Phone layout:** grid in the top half, wheel in the thumb zone, at most 8–9 letters on the wheel; two parts of a crossword fit at about 28 px a cell, three do not, so the grid scrolls to the active part.
- **Computer layout — CONFIRMED, Game Director 6 Dec 2026 (from the PC demo; built v0.36.0):** the grid need not stand over the wheel on a computer, which has the width a phone lacks: **the crossword larger, on the left; the wheel smaller, on the right**. **The keyboard comes first on a computer**, before the wheel or an on-screen keyboard, **but a player who prefers the mouse must be able to play** too.
  - *PROPOSED (built):* the cells take the room they have, up to 54 px (38 before), the rows within 390 px; the wheel is 196 px (240 on a phone). On the right, from the top: a field with the word being typed (empty, it says *Tipkaj besedo in pritisni Enter*; ⌫ and *Pošlji* stand in it while there is a word), the wheel, then *Razkrij · n* with its key **?** and the count.
  - *PROPOSED (built):* the keys: letters, **Enter** sends, **Backspace** the last letter, **Delete** the whole word (new on the wheel, as in the mesh), the **space bar** shuffles, **?** reveals a letter. While a wheel is open, the key legend in the battle's side panel lists these (the legend gives way in a short window, as before).
  - The mouse: click the letters one by one and *Pošlji* (or the last letter again), or drag across them and let go, as on a phone.
  - **OPEN:** whether "keyboard first" should also make **Klasična križanka** (the typed crossword with clues) the default on a computer. Built as it stands, Kolo črk stays the default everywhere (28 Nov), typed on the keyboard; the classic crossword is one setting away.
  - Not changed: the classic typed crossword's layout (grid and clues side by side) and the phone.

### 11.5 Input rules — mesh — built (v0.10.0)
- **Drag and tap both stay.**
- **Drag:** lifting the finger **sends the word automatically**. A word that isn't real briefly flashes red, then clears — nothing else happens.
- ~~**Tap:** tapping the last letter again still sends, **and** a *Pošlji* button sits next to the assembled word (with ✕) as a second way to send. One Pošlji only.~~ SUPERSEDED 29 Nov 2026 (v0.28.0):
- **CONFIRMED, 6 Dec 2026 — Tap (v0.31.0):** tapping the **last** picked letter again **sends** the word again, in the mesh and Kolo črk; *Pošlji* next to the word sends too. Everything else of 29–30 Nov below stays: the first letter clears, ⌫ takes the last letter off, a drag from either is a drag. On the wheel, sliding back a letter from the last one takes it off and sends nothing (in the mesh that is a drag, which sends on lift). **OPEN:** the chest never sent on a tap and still does not (a half word that is a real word ends it with part of the reward).
- ~~**Tap, 29 Nov 2026:** a tapped word is sent with *Pošlji* (one, next to the word). Tapping the **last** picked letter again takes it off;~~ SUPERSEDED 6 Dec 2026 (v0.31.0, the last letter again sends). Still CONFIRMED from 29 Nov: tapping the **first** picked letter again clears the whole word; a drag that starts on either is still a drag. On phones **⌫** (not ✕: ✕ means close) next to the word takes the last letter off. **CONFIRMED, 30 Nov 2026:** Kolo črk and the chest follow. On the wheel, ⌫ and *Pošlji* take the count's place in the row over the wheel once letters are tapped (never while dragging). The chest's ✕ is ⌫, its *⌫ Zadnja črka* is gone, and a tap on a picked letter takes it off with the letters after it.
- **Hints stay visible while dragging:** the proposal row stands still until the finger lifts (*Namig* and its chip are gone since 0.56.0; the golden frame stays while dragging).
- **Only the shortest version of a word is proposed** (DELA, not DELATI or DELALA): a longer word that starts with a shorter proposal, or another form of the same base form, waits. The same rule picks the *Namig* word.
- A word typed on a computer keyboard stays after a "not a word" so it can be corrected.
- The wheel follows the same rules when it comes (§11.4).

### 11.6 Rock slide (*plaz*) redesign — *partly built*
Built (v0.10.0): the rocks come from the region's rock words (`data/words.json`: Peca, Triglav, Predjamski grad, Ljubljanski grad), fall slower (22 s, calm mode 40 s), and the panel says the letters may stand anywhere in the word, in any order. *Not built (next branch, with the wheel):*
- **Same-screen start:** no scene switch — a brief screen shake with boulder-rolling sound, then the slide begins on the road (§11.10).
- **All boulders visible at once, falling slowly.** The background is **blurred and darkened** during input so the task is clear.
- **Input through the letter wheel** (the keyboard is gone).
- **Blanks always shown** — `_ _ _ _ _ (0/5)`; letters taken from rocks and letters entered from the wheel both count into the word, and **more than one word is accepted**.
- **Tier shapes:** *malček* — smaller rocks and more of them (more letter hints); harder tiers — bigger rocks, fewer of them; the hardest — **one single boulder** hurtling down with only one or two letters shown.
- **Outcome:** a correct word grants minimal or no damage. **Built:** if the game has a meaning for the word it is shown; otherwise *Kaj pomeni?* appears next to it (§11.9).
- **Placement:** rock slides appear only near the **hillsides** of regions: Peca, Triglav, the cliff of Predjamski grad and the castle hill of Ljubljanski grad (the last two added 16 Nov, v0.10.0).

### 11.7 Chests and traps — built (v0.10.0), except the wheel
- **Far wider word pools:** each region has its own chest words with clues in `data/words.json` (a first list of 114 words, 11–13 per region, to review); a chest never repeats a word on one journey. Every region has a place for a chest (at the very start of Ljubljanica and Ljubljanski grad), kept on a journey by chance, by Znanje (§1; v0.11.0).
- **The clue by Znanje:** always on *malček*, on about every other chest on *učenjak*, never on *knjižni molj*.
- **Chest UI:** ✕ and *Pošlji* sit next to the assembled word; the text says a mistake can be cleared.
- *Not built:* the letter wheel here too, with shorter words from the visible letters allowed (§11.4).
- Played **on the road**, not on screens of their own (§11.10, *not built*).

### 11.8 Post-match, folk cards and character screens — *partly built*
- **Built:** hero screens (meeting a hero, after a battle, the party) end in a **full-width footer** right under the content; on a phone it sticks to the bottom of the screen, so the way on is never below the fold (checked on 360×640).
- **Built (6 Dec, v0.32.1, Game Director): belts.** The hero screens (meeting a hero, after a battle, the party, a hero's
  card from the menu), the shrine and the god screens (the god comes, the god's word, Spopad bogov) are one screen tall:
  the **top belt** (the way back, the heading, the party's tabs) and the **bottom belt** (the buttons) stay fixed, and
  only the content between them scrolls. On a phone the belts keep clear of the status bar and the navigation bar.
  *Supersedes 16 Nov: "a footer right under the content that sticks on a phone".*
  - The speaker's line (a hero's, a god's, the rival's taunt) **hovers over the lower part of the picture**, over the
    legs, with a tail up to the speaker; the picture is a little taller so the face stays clear.
  - The dashed notes on the god screens (XP, healing, unlocked, the fair fight, what a duel decides) are **toasts** over
    the bottom belt: one at a time for 3 s, sliding on to the next, then gone; a tap moves on. So the main text (*Dar
    ali zaveza?*) stands right under the picture, and nothing on the god's word has to be scrolled to on a phone.
  - On a phone the party's tabs are one row (the sprite over the name).
  - **Karte veščin** of a hero whose skills have no painting yet (the gods, Zeleni Jurij, Peter Klepec) show the skills:
    name, stopnja and what each does, on a plain board with the skill's number (I, II, III) and *slika še nastaja*.
    *Supersedes 26 Nov ("an empty board with ???") on the hero screen and in Veščine; battles and Liki in karte keep ???.*
- **Built (22 Dec, v0.45.0, Game Director): the hero's deck.** Every hero screen shows four portrait cards: the hero's
  card (level, health, the three skills as text with their stopnje; trivia on the back) and a **signature card** (*karta
  veščine*; until 23 Dec *mojstrska karta*) for each skill.
  - The back of a skill card (23 Dec, v0.49.0) shows the effect in large type, the skill's story in italics, a short
    credit and the three diamonds of stopnja 3. Select the credit to read the [source note and references](characters/skill-origins.md).
  - A signature card is open while its skill is at **stopnja 3** on this journey, a blank gray card until then. The first
    time ever it flashes in over Veščine and is an achievement for good; later it opens without a flash. *Junaki* keeps
    every card ever won open. *Supersedes 8 Dec: no card and no pause at a skill's first use in battle.*
  - **Veščine is the hero's card too:** each skill's effect now (`NOW_TEXT`, `src/progression.js`) and under it only the
    next stopnja's change, which is the button that buys it. *Supersedes the list with all three stopnje (20 Nov).*
  - **Stopnja 3 costs two points.** Mastering a hero takes 11 points; level 9 gives 8, so one journey masters at most two
    skills (3 + 4 points, one left). *Supersedes "a hero kept from start to end can finish everything".*
  - *Supersedes 20 Nov ("skills shown only at wells and signposts") for the hero's card; points are still spent only there.*
  - On the road, a click or tap on a hero's place under the scene opens the deck; with a remedy in hand it still heals.
- **Built:** *Upravljanje* in *Kako igrati* covers phone, tablet and computer (this device first), and says the game is most comfortable on a tablet or computer.
- **Built (25 Nov, v0.19.0):** the character screen's toggle between the hero's card and the **folk skill cards** (*Karte veščin*), a tapped card full screen (tap or Esc closes it). A skill's card is collected the first time the skill fires in a real journey battle (Game Director, 25 Nov), with a toast. In battle the paintings were an A/B test against the SVG boards (Game Director, 25 Nov). **Superseded 26 Nov (0.21.0):** the paintings are the default in every *Kakovost slik* setting and the test is over; a hero's skill without a painting shows an empty board with **???** in battle, on the hero screen (*Karte veščin*, now on every hero) and in *Liki in karte*. Enemies keep their hand-made boards.
- **Built (28 Nov, v0.24.0, Game Director):** a skill's card is won **when the skill is learned at a well or on a
  signpost** (a hero's first skill's card when the hero starts or joins a journey, PROPOSED) and **flashes in** at once;
  a tap turns it over, **✕ Zapri** on top closes it; the menu opens every card and every achievement the same way
  without the effects. *Supersedes 25 Nov: "collected the first time the skill fires in a journey battle".* **Superseded 8 Dec (below).** Achievement toasts come one at a time for three seconds (on a phone at
  the top, in the middle); the end of a journey, won or lost, lists everything it unlocked. In the shipping builds the platforms' native
  achievement pop-ups replace the toasts (Game Director, 28 Nov). Details in `docs/achievements-design.md` and
  `docs/achievements-platforms.md`.
- **Built (8 Dec, v0.39.0, Game Director): first encounters.** *Supersedes 28 Nov (a skill's card when it is learned, the
  first skill's card on starting or joining).*
  - **Superseded 27 Dec (v0.51.2) for heroes:** the meeting screen shows the card, joining and starting a journey bring none.
    The flash stays for a god's first coming.
  - The first time a hero comes into the party (the starter as a journey begins, a hero who joins on the road or at a
    shrine) the **hero's card** flashes in: the folk board in front (still the prototype `CardArt` board until Codex's
    hero cards exist, `docs/art-workflow/FOLK_HERO_CARDS_SPEC.md`), the name, who they are and their three skills; the
    story on the back. The kicker reads *Prvo srečanje*.
  - A **skill's card** is collected the first time the skill fires in a journey battle, and flashes in a moment
    (0.55 s) after the blow, so the strike is seen first. Learning a skill at a well brings no card.
  - While a card is up **the whole game holds** (every clock, the delayed blows, the walk), and the puzzle is blurred as
    in a pause.
  - Every card, in a battle or in a menu, closes with **Enter**, a **click or tap beside the card**, or **✕ Zapri**; on a
    computer a **Naprej** button with a nudging Enter key stands under the card's right edge (Esc still closes, but on a
    computer it also leaves full screen, so it is not taught). Space or a click turns the card. A card that is still
    landing ignores Enter and clicks beside it for 0.7 s, so the Enter that sent a word does not throw it away unseen.
  - Each card flashes in **once on a device** (the profile `zg-dosezki`: `seen.hero`, and a skill's collected card);
    *Ponastavi dosežke* shows them again. Test mode and practice battles show and record nothing.
  - *Next:* enemies' cards on their first encounter in the same way (`seen.foe` is reserved), once their art exists.
- **Built (25 Nov, v0.19.0):** **achievements** in *Dosežki in junaki* (59, groups, tiers, progress bars, secrets) and the **story cards** earned at the Lintvern win, from [achievements-design.md](achievements-design.md); the profile survives journeys.
- *Not built:* **post-match screen** (the team, the **last damage dealer** in front, statistics on the others and on their cards); the story cards' pictures; achievement icons (Codex, `achievement-art-spec.md`).

### 11.9 Word meanings collected from players — *Kaj pomeni?* — built (v0.10.0)
Replaces the 12 Nov "dictionary slip" data plan (`zagovor-next-dictionary-build.md`). Meanings are not sourced up front; players tell us which words need one, and the set grows release by release.

**Decided and built:**
- **The loop:** when a player finds a word that is **new to them** (counted by base form) and the game has **no meaning** for it, it can be asked about with *Kaj pomeni?*. One tap sends it; the chip turns to ✓ with *»Hvala! Pomen dodamo v eni od naslednjih posodobitev.«*, and the word is never offered again on that device. When the game has a meaning, the meaning shows instead.
- **What is sent:** the word, where it was played and the **region** (never shown in the UI), level, pace, device and version. Nothing personal.
- **Same pipeline as missing words:** one Google Form, unchanged; *Opomba* carries the kind (`manjka` / `pomen`), *Kje* the place and region; one row per word; the offline queue as before.
- **The report screen is chips only — no text fields** (*Pošlji besede*, in the pause and on *O igri*).
- **Gradual filling:** meanings are written by hand into `data/meanings.json` (keyed by the word or its base form; empty for now). The dictionary tools are built by the user, not in this branch. *(Superseded 6 Dec 2026 by the next bullet: still written by hand, but in the Sheet.)*
- **Through the Sheet, with no AI agent in the loop (CONFIRMED, Game Director, 6 Dec 2026; IMPLEMENTED, `feat/meanings-sheet-sync`):** the Game Director writes and confirms meanings in the word-report Sheet's **Pomeni** tab; a script, not an agent, does the rest. `tools/meanings_sheet.py` adds every new *Kaj pomeni?* request as a row under its base form, turns the rows marked `potrjeno` into `data/meanings.json` (by base form, or by form with Ključ `oblika`), and marks *V igri* with the build once a meaning is on main. `.github/workflows/meanings.yml` runs it **every Monday, after every push to main and by hand** (Actions → Run workflow), and opens a pull request from `auto/pomeni` with its test APK; nothing ships until that pull request is merged. Words marked `izloči` are only reported (removing a word needs the lexicon rebuilt on the Mac). Setup, columns and rules: [meanings-sheet.md](meanings-sheet.md).

**Claude's proposals, built as defaults (§10 item 7):**
- **One meanings file for the whole game,** keyed by base form, not one per region; the region JSON (`data/words.json`) holds word lists only. Region tallies in the reports are a priority signal for curation.
- **No extra button in the live word bar of a battle** — a stray tap under time pressure costs a word. New words appear as chips on the **battle result**; at the chest, rock slide and spikes the chip sits next to the word on the result.
- **Two chip groups** on *Pošlji besede*: *Zavrnjene besede* (`manjka`) and *Nove besede* (`pomen`). **One tap on a chip sends that word** and the chip turns to ✓; there is no send button (CONFIRMED, Game Director, 5 Dec 2026; v0.30.0 — until then a tap picked, a second tap dropped and *Pošlji izbrane* sent).

**Constraints:**
- **Glosses are written fresh** — one line, Slovene, reviewed by a native speaker. Sources may be consulted, but definitions are not copied: eSSKJ is CC BY-NC-ND (not for a commercial game); thesaurus synonyms are CC BY-SA (fine with attribution); Pleteršnik is CC BY and suits mythic and archaic words.
- **Ships bundled, offline** — no lookup at play time (Apple 4.2 review runs offline).
- **Store declarations:** sending words and regions is still data collection — declare it in Google Play's Data safety form and Apple's privacy label and in the privacy policy. Since v0.13.0 so are the opt-in battle statistics (§4b): game activity and device type, not linked to a person, sent only with consent.
- **Why reports did not arrive (found 4 Dec 2026, fixed 5 Dec):** the form asked for a Google sign-in, so Google turned away every anonymous row, from the Android app too. The game cannot read Google's answer (`no-cors`), counts a request that leaves the device as sent, and so never noticed. On 5 Dec the form opened without a sign-in (only *Beseda* is required) and a test row arrived. v0.30.0 sends once more every report a device had counted as sent, marked `ponovno` in *Podatki*. Lost battle statistics cannot be sent again (sent rows are not kept). The claude.ai artifact preview still cannot reach other sites, so there reports wait on the device.
- **Keep the form open to anonymous answers:** *Responders* = anyone with the link, no e-mail collection, no one-response limit, only *Beseda* required. Any of these asking for a sign-in silently drops every report again.

### 11.10 Road encounters stay in the scene — *not built* (needs sprites)
- The **spikes trap** (*Past s konicami*), **chests** and **rock slides** are seen on the terrain of the journey road and played there — **no separate screen**, the way wells already work.
- The party walks up to the object, the road view stays on top with the object in front of the party, and the puzzle panel opens below it — the same layout as a battle, so it can reuse the battle's screen structure and the Round 2 rule that the puzzle never scrolls away from the scene.
- Outcomes play out in place: spike hits and rock impacts land on the party sprites; the chest opens on the road.
- Pause, the *Kako se igra* intros and the pre-puzzle indicator work as they do for battles.
- **Sprites come later** from the art branch; the current ones stand in until then.
- Why: in Words for Evil every trap and chest was its own screen, so this distances *Za govor!* in presentation, not only in naming.

### 11.11 Save and exit — built (v0.10.0)
With this much reading (intros, bios, folk cards) and a long road, players must be able to stop and come back.

- **Checkpoints by Znanje** (16 Nov, replacing "save after every won battle"): the journey is saved after the **last battle of these regions** (`data/world.json → checkpoints`; counted in battles, 19 on the road, rounded to a region's end):

| Znanje | Saves | Where |
| --- | --- | --- |
| *malček* | every quarter of the road | Peca, Trnovski gozd, Predjamski grad |
| *učenjak* | every third | Triglav, Piranske soline |
| *knjižni molj* | once, at the half | Trnovski gozd (after the shrines at Bled) |

- **What is saved:** the party (heroes, health, XP, levels, skill points, stopnje), gold, bag and relics, the prayer and gift, the position on the road, the journey's plan (kept hero stops, shrines, chests and wells) and Znanje / Tempo (no Težavnost of its own since v0.11.0; a 0.10.0 save still loads and gets its wells planned). One slot (`zg-save`, with a format version); a save from an older build that no longer fits is dropped with a message.
- **The result of a checkpoint battle says *Shranjeno*.** After closing the page, *Nadaljuj pot (Peca · shranjeno)* on the start screen continues from there; *Nova pot* says the saved journey will be removed.
- **Izhod** replaces *Meni* in the road's header and is in the pause window of journey battles (and the Android back button on the road asks the same). On the road it asks first and says where the game last saved: *»Napredek je shranjen po zadnji zmagi – Peca.«* — or, before the first save, *»Napredek še ni shranjen – prvo shranjevanje: Peca.«* Leaving mid-battle starts that battle again when the journey continues.
  - **From the pause window it leaves at once** (Game Director, 28 Nov 2026; supersedes the question asked there since v0.10.0). The question used to open under the pause window, so *Nadaljuj* had to be pressed before *Izhod* could be. The pause window now shows the same save line under its buttons instead.
- **A new, finished or lost journey removes the save.**
- The sparse checkpoints are also the answer to quitting to undo a loss or reroll a stop: it costs the whole stretch since the last checkpoint. No per-stop saves, no seed, no special rule for a battle left midway.

## 12. Bosses and mini-bosses: health bars and timed letter-wheel events (24 Nov) — built (v0.23.0, 28 Nov)
Game Director, 24 Nov 2026; "implement bosses and minibosses (gods including) multiple healthbars and minigames" on
28 Nov 2026. Builds on the wheel-križanka (§11.4). Code: `src/bosses.js`, hooks in `damageEnemy`, `openCrossword`,
`battleTick` and the crossword's end (`src/game.js`) and in the wheel (`src/wheel.js`); tests: `tests/bosses.test.js`.

**CONFIRMED** (IMPLEMENTED v0.23.0 unless marked)
- **Mini-bosses have two health bars and two timed events:** the gods as challengers (§2a) and Povodni mož. **The
  Lintvern has three.** The Volkodlak: see OPEN below (not built).
- **A fixed rhythm:** the letter mesh takes an enemy to the **middle of a health bar**; there the **timed event** starts
  and its words take the **rest of that bar**. Then the mesh again to the middle of the next bar, and the next event.
  Half of a boss's health is fought on the mesh and half in the events, and the last event lands the last blow.
- **The event is the wheel-križanka, timed** (a typed crossword under *Nastavitve → Križanke → Klasična križanka*, and
  taking turns under *Oboje*: CONFIRMED 28 Nov 2026, built v0.26.0, §11.4): **a minute** (`BOSS_EVENT.sec`). Every word finished takes its share of
  the enemy's health (by its letters; half with a revealed letter). While it lasts, the enemy **hits every hero every
  15 seconds**; the other enemies wait. The event cannot be cancelled (no ✕); its ? opens the wheel's rules.
- **The event screen shows** the boss's health bars with the next events marked, the time, the seconds to the next blow
  and the party's health bars, over the grid and the wheel.
- **The health bar drains as one bar, from the right:** the full bars stay on the left, the first bar to fall is the
  rightmost (Game Director, 28 Nov 2026, on the phone).
- **Theme:** each event's key word is one part of the boss's theme (`BOSS_KEYS`).
- **A big word only pushes the health to the middle of a bar** (Game Director, 28 Nov 2026): damage outside an event
  stops at the mark; during an event only its own words hurt the boss (burns and other blows do nothing).
- **Charging before the event (Game Director, 6 Dec 2026; IMPLEMENTED v0.35.0; supersedes "so the event starts" at the
  mark):** "The minigames are quite hard … the miniboss or the boss makes a charging attack which tells the user they
  have 30s of time to damage them as much as possible before the minigame starts." The mark in the middle of a bar is
  where the boss starts to **gather strength**: 30 s on Malček, 20 s on Učenjak, 15 s on Knjižni molj (`GATHER` in
  `src/bosses.js`); **Mirni način: 6 / 4 / 3 words** (CONFIRMED 6 Dec). It does not strike while it gathers and the
  player's blows run on to the end of the bar. **Emptying the bar breaks the charge: the event is skipped**
  (CONFIRMED 6 Dec: "this is the player's chance to skip the minigame"); the next bar is then fought to its mark. When
  the ring is full the event opens and its words share what is left of the bar.
  - **Look:** a gold ring with the seconds (words in Mirni način) over the boss in place of its crown, filling up; the
    boss pulses gold, faster in the last quarter; the mark glows and the part of the bar still open is striped.
  - **Text only before the duel:** *Kako se igra: [boss] zbira moč* shows once a journey, with the clock stopped,
    before the first boss with bars (or at its first charge); it is also a slide (*Moč*) in *Kako igrati*. During the
    fight there is no card, only the ring and the pulse (the battle log notes it).
  - **Balance (Game Director, 6 Dec 2026): accepted as it is for now** — "we will rewire the difficulty later if it
    will be needed". Simulator, 80 journeys per Znanje: journeys won 54 → 75 % on Malček, 29 → 51 % on Učenjak,
    28 → 39 % on Knjižni molj. Malček no longer meets the 20 Nov target (at least 4 of 10 journeys lost); levers if it
    comes back: shorter charges, more boss health, a smaller open part of the bar.
  - *PROPOSED (built):* companions still strike during the charge (Povodni mož's vile, the Lintvern's wyverns); burns
    run on past the mark; the Lintvern's second phase waits for the end of the event or for the broken charge; a
    broken charge shows a gold card *Napad prekinjen*; the word whose blow reaches the mark stops there (its other
    heroes' blows and the gods' gifts too), so the window opens after it and one strong word cannot run through a
    charge the player never sees (7 Dec 2026, v0.36.1).
- **The difficulty stays as built** (28 Nov 2026, after the simulator table below: "the bosses should stay this hard"),
  the gods included.

**PROPOSED — built this way, for the Game Director to confirm**
- If the minute runs out, the rest of that bar is fought on the mesh and the next event still starts at the middle of
  the next bar.
- An event that comes due while the zagovor (or another crossword) is open waits and opens as it closes.
- Names and key words: Povodni mož — **Vrtinec**, POVODNI then MOŽ; the Lintvern — **Ognjeni vihar**, ZMAJ, OGENJ, GRAD;
  a god's event is named after their third skill (Perun's *Nevihta*) with two words of their theme (STRELA, NEVIHTA;
  JEKLO, KOVAČ; ZEMLJA, VRETENO; MEDVED, ŽIVINA; ZARJA, SONCE; VETER, BURJA).
- The blow: a god strikes with their special; Povodni mož and the Lintvern with half their attack on every hero
  (`BOSS_EVENT.hit`; see Balance below).
- **Mirni način:** no clock; the boss strikes after **every third word sent** (`BOSS_EVENT.calmEvery`), as enemy attacks
  in calm mode already count words.
- The events replace the old forced crosswords: Povodni mož's lock crossword (*Vrtinec*, the mesh closed) and the
  Lintvern's *Zmajeva uganka*. Povodni mož's third move is now *Poplava* (the bottom row flooded). The Lintvern's fire
  breath (66 % and 33 %) stays on the mesh; his second phase (half his health = the start of his second event) waits for
  the end of that event, never inside it or on the blow that brings it.
- An event's wheel has one word fewer than the zagovor's on the same Znanje (at least four).

**OPEN**
- **The boss flow stays as it is (Game Director, 28 Nov 2026):** Povodni mož at the Ljubljanica, the Lintvern at
  Ljubljanski grad, the gods at their shrines. No new mini-boss encounter for now.
- **Lore expansion — future mini-bosses, written down 28 Nov (not designed, not built):**
  - *Volkodlak* — **CONFIRMED 28 Nov: the Volkodlak is one mini-boss, and the ordinary one on the road becomes just a
    bigger version of the Pesjan** (whose sprite is already the Volkodlak's, tinted). *Not built.* OPEN: where he
    fights (an idea: the last battle of Trnovski gozd, under its full moon, with two bars and two events); the bigger
    Pesjan's name and numbers (Pesjan's moves, the old Volkodlak's strength, PROPOSED); whether "feeds on repeated
    words" stays with the mini-boss; the Volkodlak's achievements (*Volkodlakov strah*, *… nočna mora*, the one about
    repeated words, *every kind of foe*) — they count beaten Volkodlaki, so they wait for the mini-boss or move to the
    bigger Pesjan.
  - *Divji mož* — the wild man of Slovene folklore. He needs a folklore research pass (ChatGPT) before any design:
    region, nature (foe or guardian), look and words.
- Scorched letters carrying into the wheel — not built.
- The gods other than Stribog still use only their special outside the events (Stribog got gusts between his letter
  scrambles on 28 Nov). Whether they get plain attacks too is the Game Director's call.

**Balance (simulator, 28 Nov, 100 journeys each, bot word pace 10 / 8 / 6 s on Malček / Učenjak / Knjižni molj)**

| Build | journeys won M / U / KM | gods beaten M / U / KM | Lintvern at the first try (M) | Lintvern fight (M) |
|---|---|---|---|---|
| v0.22.0, no bars | 37 / 16 / 22 % | 59 / 68 / 70 % | 88 % | 110 s |
| bars, blow 0.5 × attack every 15 s | 22 / 13 / 11 % | 49 / 38 / 56 % | 34 % | 206 s |
| **bars, blow 0.3 × attack every 15 s (built)** | 29 / 8 / 17 % | 27 / 38 / 59 % | 52 % | 218 s |
| bars, blow 0.3 × attack every 20 s | 35 / 19 / 21 % | 49 / 53 / 70 % | 67 % | 225 s |

The target of 20 Nov (on Malček at least 4 of 10 journeys lost) holds in every row. With the bars a boss fight takes
about twice as long. The bot plays an event word every pace × `cw` seconds and never uses Razkrij, so its events are
slower than a player's, and the samples are small (a god's row moves by ±10 points between runs of the same build).
The build keeps the confirmed 15 s and sets the blow of Povodni mož and the Lintvern to **0.3 × their attack**
(PROPOSED). The gods strike with their special in the event (every 15 s, against every 9.5 s outside it); they are
clearly harder than before because a fight with bars lasts longer; a lost challenge never ends a journey. The Game
Director kept it so (28 Nov).

**Ideas of 28 Nov (Game Director's brainstorm — not decided, not built)**
- *Permanent unlocks on harder Znanje:* on the harder tiers some skills unlock for good, so heroes start a journey
  stronger and earn less XP, and meet the bosses and gods stronger.
- *Spread the bosses* (meet Povodni mož earlier, finish him later at half health) — **not pursued:** the Game Director
  keeps the current flow (28 Nov). A note for later: the Ljubljanica never reaches Piran (it flows into the Sava); the
  authentic link is the karst — the "river of seven names" runs underground near Postojna and rises at Vrhnika.
- *More mini-bosses* — the lore expansion list above.
- *Permanent unlocks* — decided the same day: §13.

**Ideas of 29 Nov (Game Director — OPEN, not built; revisits "spread the bosses" above)**
- *Povodni mož's flood sweeps the party away:* the party reaches Ljubljanica after a few regions; at half health Povodni
  mož floods them away to other regions, and the fight resumes later.
- *Or choose the way at the signpost (smerokaz):* the player picks among nearby regions and explores them, and
  Povodni mož's flood becomes a **timed attack the player can still avoid**, not a fixed step of the road.
- Claude's note: the second keeps the journey continuous (a road that forks, not a level list) and fits the timed
  boss events already built; being swept back costs the player progress. Either way the enemy curve (§4c, §4e) is
  set by region in travel order, so a branching road would need it set by how far the party has come. More
  mini-bosses (the Volkodlak, the lore list) would fill the branches.

## 13. Lasting progress by *Znanje* (Game Director, 28 Nov 2026) — *not built*

**CONFIRMED**
- **Malček never makes a hero permanently stronger.** It fills only some achievements of its own (achievements specific
  to that difficulty), nothing else.
- **On Učenjak and Knjižni molj XP is scarcer, and so the heroes' levels are permanent:** a hero keeps the levels, and
  with them the skills, from one journey to the next.
- **Skill cards won on the harder tiers look far more prominent and rare.**
- **More achievements unlock on the harder tiers.**
- **Recruits on the harder tiers (Game Director, 29 Nov 2026):** on Malček a hero met on the road joins at the party's
  lowest level with that many points to spend (balance E, §4c). On Učenjak and Knjižni molj that is not so: a hero
  comes at their own (lasting) level, so a newcomer has to be levelled, and the harder tiers are where lasting
  levels are worth earning. *Not built: it needs the lasting levels, since without them every newcomer would come at
  level 1 and the harder tiers would get much harder at once.* Balance v0.27.0 (§4e) is tuned for today's rules.

When built, this supersedes "every journey starts at level 1" (`heroState`, §4 and §4c) on Učenjak and Knjižni molj.
Malček keeps it.

**OPEN — needs the Game Director's decisions before building**
1. **One record or two?** Are a hero's lasting levels shared by Učenjak and Knjižni molj, or kept for each tier?
2. **What carries over:** levels, XP, skill points not yet spent, the skills chosen and their stopnje? Gold, the bag,
   relics, gifts and health would still start fresh. Does a lost journey keep what it earned?
3. **How scarce:** the XP factor on each tier. The simulator proposes numbers once 1–2 are settled.
4. **The ceiling:** levels stop at 9. A party that has reached 9 makes the harder tiers easier over time, so the enemy
   curve (§4c) may need to follow the heroes' level, or the tier may need a prestige reset.
5. **The rare cards:** what changes on a card won on Učenjak or Knjižni molj (frame, foil, a mark of the tier). This
   needs an art spec (ChatGPT) before Codex paints anything.
6. **Which achievements** belong to Malček only, and which are new on the harder tiers (`docs/achievements-design.md`).

**Balancing it:** today every simulated journey starts from scratch. With lasting levels, a journey's difficulty
depends on what earlier journeys earned. The simulator then needs fixed **player profiles** — saved starting states
such as "first journey on Učenjak (everyone at level 1)", "after a few journeys (heroes at 4–5)" and "veteran (heroes
at 9)" — and runs of several journeys in a row with the save carried over. That shows how fast heroes grow and when a
tier stops being a challenge.
