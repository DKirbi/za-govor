# Changelog

*Za govor!* follows [semantic versioning](https://semver.org/). The game shows its version at
the bottom of the start screen and on *O igri* (for example `zaprta alfa · v0.8.0 · 1a2b3c4`),
and sends it with every missing-word report.

## How versions are numbered

- **1.0.0 is the first public release** (a store listing such as Steam or Google Play). Until
  then the game stays on **0.y.z**, which in semantic versioning means "still being built,
  anything may change".
- **Minor (0.y.0):** every merged pull request that changes what players see or can do: a new
  feature, new content, a reworked screen, or a change that resets saved progress.
- **Patch (0.y.z):** fixes only, with nothing new to learn: a bug, a missing word, a typo.
- **Release stage** is shown next to the number and is not part of it. It is
  `config.stage` in `package.json`:

  | Stage | When |
  | --- | --- |
  | `zaprta alfa` (closed alpha), **now** | Invited testers only. Features are still being added (achievements, settings, items, possibly another engine), so systems and balance change from one build to the next. |
  | `zaprta beta` (closed beta) | Everything planned for 1.0 is in: the whole road to the dragon, the heroes, items and achievements, a save format that will not change. Testing is about balance, words and bugs. |
  | `odprta beta` (open beta) | The same, but anyone can join (a public link or store early access). |
  | (none) | 1.0.0 and later. |

  Who can play (closed or open) and how finished the game is (alpha or beta) are two separate
  questions. Testing with friends makes it a *closed* test; it becomes a *beta* when the
  feature list is complete.
- There is no `-alpha` suffix on the number. In semantic versioning `0.8.0-alpha` sorts *before*
  `0.8.0`, so it would promise a final 0.8.0 that never comes.

**Where it is set:** `package.json` (`version` and `config.stage`) is the only place. `build.py`
writes it into the game with the short git commit, and the Android app reads it in
`android/app/build.gradle`: `versionName` is the version, `versionCode` is
major × 10000 + minor × 100 + patch (0.8.0 → 800), so each new version installs over the last.

**Releasing a version:** bump `package.json` and add a section here in the same pull request.
After it is merged, tag the merge commit on `main` (`git tag v0.8.0 <sha> && git push origin v0.8.0`).

## 0.58.0 — 2 Jan 2027 · zaprta alfa · Torba, one button at Krošnjar's, and equipment by hero

Branch `bag-items-change`, on top of #110 (0.57.0 is #113). Rules for developers: `CLAUDE.md`.

**Torba**
- A painted bag with a grid for potions and one for equipment, in four sizes. Bigger ones are bought for good; gold stays
  between journeys (all of it after a win, half after a loss). Things are moved by dragging or tapping. The side pocket
  holds the cards won.

**Equipment by hero** (Game Director, 2 Jan 2027)
- **Some equipment works only for the hero who wears it: one attack, one health and one hint item each.** Perunova sekira,
  Dažbogov kolut, Idrijska čipka and Krpanova sol are for attack; Kamen Alatir, Svarogovo kladivo, Kurentov zvonec and
  Zlatorogova roža for health; Zlata nit is the hint. Belokranjska pisanica, Mokošino vreteno, Stribogova piščal and
  Velesov rog work for the whole party, as before.
- **Putting it on works like healing:** pick the item, the heroes with room glow and the first of them is picked; a second
  tap or *Opremi* puts it on. The item stays in the bag with the hero's mark. *Zamenjaj* and *Snemi* change it.
- Kurentov zvonec now lets its wearer dodge the first blow of a battle (the first enemy attack used to be late).
- Older saves are shared out among the heroes.

**Krošnjar**
- His goods lie beside the bag, both on one phone screen. **One button says *Kupi* or *Prodaj*** by what is picked, with the
  gold beside it; it matches the gold on the bag, and both turn red when there is too little.
- Anything can be sold, worn or not, without a question.

## 0.57.0 — 2 Jan 2027 · zaprta alfa · Malček gets harder after the first region

Branch `feat/malcek-ramp`, on top of #110. Game Director, 2 Jan 2027 (`docs/progression-design.md` §4h).

- **Malček's ramp:** from the second region on, the enemies of a battle together have the party's full health × 1.1 for every
  region passed (Peca 1.1, Ljubljanica 2.1), × 1.2 with a *Silni* enemy or in *Zaseda*. Povodni mož and the Lintvern have
  × 1.4 their health. All of them hit × 1.5.
- The first region, gods, a boss's helpers, Učenjak and Knjižni molj stay as they were.
- Simulated, 80 journeys each: 100 % won with a word every 6.9 s, 84 % at 8.5 s, 55 % at 10 s.

## 0.56.0 — 31 Dec 2026 · zaprta alfa · Kako se igra is shown, and a golden frame starts the word

Branch `feat/animated-tutorial` (0.55.0 is #104 or #111). Game Director, 30 Dec 2026 – 2 Jan 2027.

**The golden start (*Beseda na jeziku*), in place of *Namig***
- **A gold frame** stands round the first letters of a strong word (5–7 letters). In a row it is one long frame, on a slant the
  corners stay open, and its end is always open towards the next letter. A gold dot marks the first letter. It prefers starts
  whose letters belong to several heroes.
- **Malček:** three letters in every battle of the **first region**, and again after 12 s without a word. It gets the player
  started; after that the frame comes only from items, as on the other two.
- **Items, only from the pedlar, never in chests.** They work at the start of a battle: three letters on Malček, two on Učenjak
  and Knjižni molj.
  - ***Praprotno seme*** is now used up: it starts by itself and lasts three battles; two at once show two frames. The pedlar
    has it at half his stops (a quarter on Knjižni molj). In a saved journey the old *predmet* becomes one seed.
  - ***Zlata nit*** (new, 120 zlatnikov) shows two frames in every battle. The pedlar has it at about a third of his stops, not
    on Knjižni molj. Its icon is a small stand-in until it is painted.
- **The *Namig* button is gone**, with its chip and marks. The keys are now `1` *Premešaj* and `2` *Torba*.
- In the statistics `n` now means that the word began in a golden frame.

**Kako se igra: animations instead of text**
- **The letter mesh plays three examples by itself, one after another:** a word pressed letter by letter with the golden frame,
  words dragged without it, and the zagovor: the full button, the letter circle, and the crossword filling, one word dragged and
  one pressed. A computer shows a cursor and adds the keyboard. The coloured letters light up with their heroes.
- **Every other puzzle** has its own short slides too. One short line stands under each and nothing scrolls. *Začni* works at any moment.
- **A film to watch (2 Jan 2027, in place of the named tabs):** it starts by itself and goes round and round. Under it stand only dots
  and two arrows. An arrow, a dot, ← → or a swipe scrolls the animation itself, and the film goes on from there; before, a chosen
  slide repeated for good. A small pause sign stays in the corner, because moving pictures need one (WCAG 2.2.2).
- ***Kako igrati* opens with the animations** and plays them at once. The full rules are behind *Podrobna pravila*.
- With reduced motion each slide is a still picture with the letters numbered.

## 0.54.0 — 29 Dec 2026 · zaprta alfa · Play statistics that show who plays and where they stop

Branch `feat/player-stats`. Game Director, 29 Dec 2026: a random player id and an optional nickname, in the same Sheet as the word meanings.

- **Statistics (opt-in) now tell players apart:** a random id made when the player agrees, and an optional nickname (*Vzdevek*) on
  *Nova pot* and in *Nastavitve*. No e-mail. Switching it off forgets both. Whoever said yes before is asked again, since the old text had no id.
- **A row when a battle begins** (`začetek`), so an abandoned battle can be seen.
- **The seconds of every single word,** with its length and whether something helped (a hint, a suggestion, a word laid in a row), on
  every Znanje; also in crosswords, chests, rock slides and spikes. So long and short words can be compared, with and without help.
- **Crosswords, chests, rock slides and spikes** each send how they ended and how long they took.
- The words played are still never sent. Same Google Form; the Sheet's tab *Statistika* splits the rows into columns.

## 0.53.0 — 28 Dec 2026 · zaprta alfa · Bigger figures, scattered opponents, and chance may choose

Branch `feat/bigger-figures`, on top of 0.52.3. Game Director, 28 Dec 2026, from an A/B test.

- **Heroes and opponents are bigger** in a fight and on the road: 1.6 times on a computer, 1.5 times on a phone. In a low window
  they grow as far as the scene allows.
- **Two and three opponents stand scattered,** as the heroes do, instead of one beside the other. Two heroes do the same.
- **Health stands in the middle of a shorter, thicker bar** at everyone's feet. The level (R1) is no longer under a hero; it is on
  the card and in the header.
- **Over the heads:** the diamond in the colour of a hero's letters, and the dots that count the words until an opponent attacks
  in Mirni način.
- **An arrow shows who you attack,** without the dashed frame and the word *izbran*.
- **New: Nastavitve → Boj.** You choose the opponent (as before), or every word hits one at random. With chance there is no arrow.
- **Fixed:** the health bar of someone at the back no longer covers whoever stands in front.
- **Shrines on the road grow too,** so they still stand high above the heroes.
- Sizes are tokens (`--figure-…` in `src/tokens.css`). New test: `tests/figures.test.js`.

## 0.52.3 — 28 Dec 2026 · zaprta alfa · Every colour has a name

Branch `feat/design-tokens`, on top of 0.52.2. Nothing looks different.

- **Every colour, font, size and gap of the interface now lives in `src/tokens.css`:** 512 colours, each with a value for Temni
  and Svetli prikaz, and 34 sizes and fonts. The other stylesheets and the interface scripts only use the names.
- **The game can wear a theme.** `data-tema="ime"` on the page switches one on, on top of either prikaz. No theme ships yet and
  there is no setting for it.
- **Not included:** paintings, sprites, the small effect icons and the battle animations keep their own colours.
- **New test, `tests/tokens.test.js`:** fails when a colour is typed outside `tokens.css`, or a name is missing or unused.

## 0.52.2 — 28 Dec 2026 · zaprta alfa · Fights in Svetli prikaz

Branch `fix/light-fights`, on top of 0.52.1.

- **Fixed:** in Svetli prikaz, damage, healing, burning and critical hits have their own colours again. All numbers were cream.
- **Fixed:** in Svetli prikaz on a phone, an empty pale bar no longer covers the top of the scene, and the open ? stays readable.

## 0.52.1 — 28 Dec 2026 · zaprta alfa · Crosswords in Svetli prikaz keep their shape

Branch `fix/light-crossword-cells`.

- **Fixed:** in Svetli prikaz, crosswords and the letter wheel's grid no longer draw boxes around the empty space between the
  words, so the shape of the crossword is visible again.
- **Fixed:** in Svetli prikaz, the cell you are on has its gold ring again, and so does the main word of a zagovor. The same rule
  painted over both.

## 0.52.0 — 28 Dec 2026 · zaprta alfa · An easier Malček, and an Učenjak that hits hard

Branch `feat/easier-malcek-ucenjak`. Game Director, 27–28 Dec 2026. Numbers: `docs/progression-design.md` §4g.

- **Malček is about half as hard:** enemies have about half the health and hit a little softer. A battle takes about six words
  (nine before) and costs half as much health.
- **Učenjak: less health, harder hits.** Its enemies have less health than Malček's and hit about 45 % harder. 92 % of
  simulated journeys get past Trnovski gozd (74 % before).
- **Knjižni molj is unchanged.** Bosses and gods too.
- **Levels ask for XP by Znanje,** fewer on Malček and Učenjak, since XP is damage dealt. A saved journey keeps its levels.
- **Simulator** (`tools/sim`): can stop after a region (`until`), put one shrine on the road (`shrines`) and use remedies; a
  journey runs about twice as fast. `plan-first-five.json` plays the first five regions as the testers do.

## 0.51.2 — 27 Dec 2026 · zaprta alfa · A hero's card once, at the meeting

Branch `fix/hero-card-once`. Game Director, 27 Dec 2026, from a playtest.

- **A hero met on the road shows their card once,** on the meeting screen. Joining the party goes straight back to the road;
  before, the same card flashed in a second time.
- **The three starters** (Martin Krpan, Zeleni Jurij, Kurent) are known from the start: their hero cards are open in *Junaki* and a
  journey begins on the road, with no card over it.
- Unchanged: a god's card flashes in the first time the god comes, and a skill's card the first time the skill reaches stopnja 3
  (the starters' skill cards are still won).

## 0.51.1 — 27 Dec 2026 · zaprta alfa · The hero's card always fits, the painted wordmark on the loading screen

Branch `fix/meet-card-fits`. Game Director, 27 Dec 2026.

- **The hero's card fits the screen** when a hero is met, after a battle, on the road and at Veščine. It takes the height the
  screen leaves it (412 to 690 px) instead of a guess from the window's height, so it is no longer cut off at the bottom. Only
  a screen too low for the smallest readable card still scrolls.
- **On a phone** a hero met on the road and their greeting are one low row over the card, with a round button that turns the card; the
  night fills the screen. Before, the picture took the top third and the card began below it.
- **On a computer** the note and the party's tabs stand beside the heading. In a low window Obrni karto moves beside the card and
  the choices stand side by side.
- **Loading screen:** the painted *Za govor!* of the start screen in place of the pixel one (`tools/title_wordmark.js`).
- **Fixed:** small nicks in the Z of the wordmark where the device has no Georgia (Android).

## 0.51.0 — 23 Dec 2026 · zaprta alfa · Enemies as tough as the party that meets them

Branch `feat/enemy-health-from-party`, on top of 0.50.0. Game Director, 23 Dec 2026. Numbers: `docs/progression-design.md` §4f.

- **Enemy health follows the party:** the whole party's full health plus a flat number that grows by region, split among the
  enemies of the battle. Bosses and gods are unchanged.
- **Battles last:** 7 to 10 words for a typical player on Malček (4 to 7 before); one or two words almost never end one.
- **Malček is a bit harder:** 41 % of simulated journeys won (57 % before). Enemies hit softer, because battles are longer.
- **Levels ask for more XP,** since XP is damage dealt; heroes level at about the same pace as before. A saved journey keeps
  its levels.

## 0.50.0 — 23 Dec 2026 · zaprta alfa · One width, bigger letters, a sepia light mode

Branch `feat/one-width-light-mode`. Game Director, 23 Dec 2026.

- **One screen width everywhere on a computer.** The window alone sets the column's width and scale, and every screen follows
  it: the menu pages, the hero choice, the road, battles, Svetišče, the gods, Veščine, the events and the ending. Before, each
  screen was scaled by its own content (fullscreen 1920×1080: 760 px on Svetišče, 984 on the road, 1404 at a chest), and the
  hero choice lost its scale at the first click. A page with a scrollbar keeps the same middle.
- **Nothing jumps:** the hero panel has one height for all fifteen characters; in a battle the scene and the deck stay put when
  a crossword opens or a hero joins. A short window gets a compact board; the scene gives up sky before anything is scaled.
- **Bigger letters in the mesh:** 78 px tiles with 44 px letters (62 and 27 before); 64 and 36 px in a short window.
- **Light keycaps,** and Enter is the picture of the return key.
- **Svetli prikaz** (*Nastavitve → Zaslon*): sepia paper with the gold buttons; letters and keycaps turn dark on light and light
  on dark. The painted scenes and cards stay as they are, and so do the screens with the night behind the cards
  (*Dosežki in junaki*, Veščine, a hero's card). Remembered.
- **Notifications stand above the buttons,** never on them; on the hero and god screens in a row of their own.
- **Piranske soline:** the sky no longer shows between the pans. The holes in the water are filled with its own paint
  (`whole` in `tools/art_folk_parallax.py`).

## 0.49.0 — 23 Dec 2026 · zaprta alfa · Skill cards: the effect, its story and three diamonds

Branch `feat/skill-origin-stories`, on top of 0.48.0 (PR #90). Game Director, 23 Dec 2026.

- **Slovene skill stories and sources.** All 45 skill cards tell the story behind the skill. The approved text also
  revises the introductions and folklore on several hero cards. See [the source index](docs/characters/skill-origins.md).
- **Reading a card.** The effect appears in large type above the italic story. Select the book credit to read a short
  note and follow the references. The three diamonds at the bottom mark stopnja 3. Its numbers stay on the front.
- **Mojstrska karta is now *karta veščine*,** plural *karte veščin*, everywhere in the game. Achievement ids are unchanged, so
  won cards stay won.

## 0.48.0 — 23 Dec 2026 · zaprta alfa · Codex's cards as he designed them, and Veščine paid in diamonds

Branch `feat/codex-card-design`. Game Director, 23 Dec 2026. 0.46.0 had taken Codex's paintings, shine and texts but kept
the plain card layout of 0.45.0; this version brings in the design itself.

- **Every card is Codex's design** (`src/cards.css`, from `art/previews/characters/martin-krpan/signature`): the hero's card
  with its cover, red plate, level, health, attack and experience; the gilded signature cards with the skill's seal and what
  it does on a coloured plate; parchment backs; opponents and items; the night over the village behind them. The full-screen
  cards, *Junaki*, *Nasprotniki* and *Predmeti* follow.
- **Veščine:** the hero's points are the **diamonds in the corner**. Each skill shows its stopnja in golden diamonds and, in
  place of the arrow, a **button with the price**: one green diamond, two for stopnja 3. Points are still spent only at a well
  or a signpost.
- **What a skill does** now and what the next stopnja changes is a note over the hero's painting: a tap on the skill's name
  opens it, and so does a price that cannot be paid, with the reason.
- **Signature cards are a surprise:** until its skill is at stopnja 3 a card is not in the deck at all, and nothing there
  hints at it (supersedes the gray cards of 22 Dec). Then it joins the deck, on top.
- **The row over the deck:** the hero, a line, the signature cards won, then a card for each **item** (relic) the party
  carries. A hero with no other card has no row and no side buttons; the card stands in the same place.
- **Gods:** the hero's card of a god says *bog* or *boginja* in purple after the title. Empty diamonds are fainter, so the stopnje reached
  stand out.
- **Type:** the names of the characters are set in the cards' serif everywhere in the game; skills, values, labels and effects in
  the sans. Folklore and the title of a signature card stay in the serif.
- **No coloured bar along a panel's edge any more:** the hero, god, opponent and end-of-journey panels have a whole frame with a
  soft glow in their own colour, and the cards themselves glow.
- **Numbers come from the game,** not from the prototype: the plates read the reviewed heroes' kits. The words of folklore are
  in `data/deck.json`.
- **Junaki → Več o junaku** (it was *Vse stopnje*) also keeps the story painting and the *Zanimivosti* that stood on the back.
- **Fixed:** after a purchase the keyboard's focus stays on the button.

## 0.47.0 — 23 Dec 2026 · zaprta alfa · The folk theatre: painted battle animations

Branch `feat/folk-combat-motion`, with Codex's studies (PR #87). Game Director, 23 Dec 2026. How it works:
`docs/combat-stage.md`.

- **Every skill has its own scene:** 45 for the fifteen heroes. The attacker stays planted; one sword and one club land on
  whoever is really struck, and clouds, notes, waves, roots and suns cross the stage. Krpan throws sacks of salt.
- **Enemies, bosses and gods too:** a scene for each action of the eleven enemies and the six gods as challengers. The
  Lintvern's breath, Vrtinec and Ognjeni vihar build up with the real charge and vanish when it is broken.
- **The numbers land with the blow,** and a beaten enemy falls then. Health, targets, damage and turns are unchanged.
- **Out:** the jump forward, the blinking target and the white flash (they stay with reduced motion and *?liki=piksel* off
  the stage). *Liki in karte* plays the same scenes.

## 0.46.0 — 23 Dec 2026 · zaprta alfa · Codex's signature paintings, the collection, no cards over a battle

Branch `feat/card-collection`. Game Director, 23 Dec 2026.

- **No card over a battle any more.** Painted cards show only when a hero is met and when a signature card is won. The
  damage and healing numbers stay; what they leave out floats over the actor: a bonus with its badge, or the name of an
  action without a number (*Uspavanka*, *Poplava*). Supersedes the battle cards of 26 Nov and 6 Dec.
- **Signature cards have their own paintings:** all 45, portrait, from Codex (PR #85), with his hand-traced **shine** that
  sweeps over the focal thing of each card (`src/foil.js`). With reduced motion it is a still, faint tint.
- **Nasprotniki:** each opponent shows its painting, and *Odpri karto* opens the card: the attacks in front, the folklore
  and a hint for the battle on the back. It opens once the opponent is beaten, as before. Jaga baba and Črni pes are
  painted but not in the game yet; they stand under *Še prihajajo*.
- **Predmeti,** a new tab in *Dosežki in junaki*: a card for each of the 25 items, open once the item was found or bought
  on a journey (counted from this version on).
- **Texts** of the cards are Codex's (`data/collection.json`), corrected where the game has changed since: Povodni mož and
  the Lintvern challenge on the letter wheel, not with a lock crossword. Names, prices and effects come from `world.json`.
- **Out:** the 45 landscape skill paintings and the hand-made SVG boards are no longer in the build. The page is 25.1 MB
  (22.8 MB before).

## 0.45.0 — 22 Dec 2026 · zaprta alfa · The hero's deck: a portrait hero card and three signature cards

Branch `feat/hero-card-tabs`, PR #85. Game Director's reviews of 22 Dec. (0.44.0 is PR #84.)

- **The hero screens show a deck of four portrait cards** (`src/cards.js`). On top the **hero's card**: painting, level,
  health and the three skills as text with their stopnje; the trivia on the back. The others peek out beside it. A swipe,
  ← →, the side buttons or the small cards on top go through them; a tap, Space or *Obrni karto* turns a card.
- **Signature cards (mojstrske karte):** one for each skill, open while the skill is at **stopnja 3** on this journey, a
  blank gray card until then. The back says what the skill does at stopnja 3, with the hero's trivia.
- **Won for the first time ever** it flashes in over Veščine and is an **achievement** for good: 45 of them, 112 in all.
  On later journeys it opens in the deck without a flash. *Dosežki in junaki → Junaki* keeps every card ever won open.
- **A skill's first use in battle no longer shows a card or stops the fight** (supersedes 8 Dec). Skill cards collected
  under the old rule do not count as signature cards.
- **Veščine is the same card.** Each skill says what it does now, whole, and under it only what the next stopnja changes;
  at a well or a signpost that line is the button that buys it, with its price. The long list and its introduction are
  gone. All three buttons are on screen on a 360 × 760 phone. Elsewhere the line is only to read. *Vse stopnje* in Junaki
  opens the full list of a hero's stopnje.
- **Stopnja 3 costs two points** (it was one). A hero gets eight points by level 9 and mastering all three skills takes
  eleven, so one journey can master two skills at most.
- **Martin Krpan throws salt, not a boulder:** Kmečka moč is two punches, one sack, then two sacks (22 split between two
  enemies). The numbers are the same.
- **Art:** the paintings of the skills stand in, whole, until Codex's portrait ones arrive
  (`docs/art-workflow/SIGNATURE_CARDS_SPEC.md`). In battle the skill paintings show as before.
- **A hero's place under the road opens their deck**; *Nazaj na pot* or Esc returns to the same stop. With a remedy in
  hand the tap still heals.
- **Fixed:** Erazem, Peter Klepec, Lepa Vida and Ajdovska deklica had no skill texts and no Zanimivosti on their cards: an
  older entry in `src/journey.js` replaced the new one. What they say is unchanged.

## 0.44.1 — 23 Dec 2026 · zaprta alfa · The whole painting in a computer's scene

- **The whole sky shows** (Game Director, 23 Dec 2026, from the PC demo): on a computer the 16:9 painting was enlarged to
  the scene's width, so a short window cut off up to half of its height (1440×800: 56 % was left; Bled lost its castle and
  the church's spire). Now its full height always shows, as on a phone, and the repeating layers fill the sides (`whole` in
  `data/backgrounds.json`, `bgPlace` in `src/backgrounds.js`; `focusY` is gone). The scene and the deck keep their sizes, so
  nothing moves between the road and a battle.
- **Flaws the wider view uncovered:** one sun instead of two over Ljubljansko barje and Ljubljanski grad, no strip of sky
  between Peca's trees, no upside-down flowers in Bled's grass in battle.

## 0.44.0 — 22 Dec 2026 · zaprta alfa · The painted start screen

Branch `feat/folk-title-menu`, on top of `codex/menu-redesign` (PR #83). Follows the handoff in
`docs/art-benchmarks/folk-title-menu/README.md`.

- **The scene:** Codex's painted dusk (linden, Bled island, Triglav, kozolec, three travellers at a fire) replaces the
  pixel scene. Clouds, stars, firelight and the lake move in one 24-second loop that a rebuilt start screen does not
  restart. The pointer shifts them a little; a click or tap on the lake makes a ripple. Reduced motion: a still picture.
- **The wordmark** is set in Georgia Bold. Devices without it (Android, Linux) get Gelasio Bold, which has the same
  metrics (9 KB, SIL OFL 1.1, credited on *O igri*). The heart is drawn, because a ♥ character is an emoji on phones.
- **The ribbon** now reads *Besedna igra slovenskih pripovedk* (it was *Besedna igra s slovansko mitologijo*).
- **The menu** keeps its items, order, keys and diamonds. On a computer the items are slightly smaller, as in the
  design; on a phone they keep their size. The scene gives way when the menu would not fit.
- **Wide windows:** past 3.6:1 the painting's sides fade into the page instead of stretching.
- **Not changed:** the loading screen still shows the pixel wordmark and road.

## 0.43.0 — 22 Dec 2026 · zaprta alfa · Every hero card: 15 character cards, all 45 skill cards

Same branch. Game Director: "we want all of the hero cards that have been created for our heroes".

- **Character cards** (PR #80, merged here): a painted front for all nine heroes and six gods, with their skills and
  sourced trivia on the back, on the first meeting, the hero screen and Veščine. Perun's front is the living god under
  an oak instead of the Kyiv idol (decision of 13 Dec). PR #78's two older cards (Krpan, Klepec) are not used.
- **Skill cards:** the six gods' eighteen (PR #76, in the repository but never exported) and Peter Klepec's three
  (PR #81). All 45 skills are painted; ??? now only means "not collected yet". Jurij keeps his approved set; the six later concepts
  in `folk-skill-cards-proposed-heroes.json` are not used (their third Klepec card, Rastoča moč, is not his skill).
- **Readability:** the name on a card's back is dark on the cream; on a phone held upright the back opens taller, so the
  trivia shows, and Veščine keeps the card small above the skills.
- **A god's card** flashes in when the god itself first comes to fight, not only when it joins (13 Dec).
- **Size:** `dist/index.html` is 21.7 MB.

## 0.42.0 — 21 Dec 2026 · zaprta alfa · Codex's folk-art pass: painted cast, winter Ptuj, the Ljubljanica bank, encounter light, the large Lintvern

Branch `feat/folk-art-pass`, on top of `codex/art-redesigns`. Implements `docs/art-workflow/FOLK_ART_HANDOFF.md`, steps
1–5. (0.41.0 is PR #78.) No enemy, reward, route or number of the game changes.

- **Painted sprites** (CONFIRMED by the Game Director, 22 Dec 2026; replaces the decisions of 20 and 25 Nov that heroes
  and enemies stay pixel art). All 15 heroes and gods, the six enemy sheets, the road objects, 25 items, the gods'
  signs, the battle signs and the three Znanje figures. `tools/art_folk_sprites.py` lays Codex's WebP exports over the
  pixel art of the same id (`src/art-folk.js`, `src/folk.js`), so sizes, tints and positions stay.
  `?liki=piksel` shows the pixel art for comparing; to go back for good, make `FOLK` false in `src/folk.js`.
- **Gods who fight the party** now face it (their sheets look right). Their sign stands beside the head on arrival.
- **Shrines:** six carved monuments, twice a hero's height, still, with the second painting after the prayer.
- **Ptuj, variant B:** the winter bank with the wooden bridge. **Ljubljanica, variant B:** the promenade with two views of
  Tromostovje; the second is in view at Povodni mož. The pictures A stay. `tools/art_folk_parallax.py` no longer builds
  these two.
- **Encounter light:** at a stop with a prompt, and in battle, the scenery behind the road darkens and the figures are
  lit; the road and the snow keep their brightness. Off again on departure.
- **Lintvern:** the oversized painting on the right edge, on the road and in the last battle, with his own place for
  name, bars, target and crown, and two for his wyverns. The two poses are laid over each other by measurement
  (`docs/art-benchmarks/lintvern-boss/registration.json`), so he does not jump when he breathes fire.
- **Word bar in two rows** (Game Director, 21 Dec: clear the blank space under the word count, more room for the mesh).
  Attack chips, word count or proposals, and feedback now share one row of a fixed height, so still nothing moves while
  you drag. The mesh takes the room: tiles 62 px on a computer (was 56), and as wide as the panel allows on a phone.
- **Size:** `dist/index.html` grows from 14.9 to 19.0 MB.
- **Not done here:** the six proposed skill cards (step 6, waiting for approval), the four additional heroes
  (`additional-heroes`) and the new villains (`codex/folk-villain-concepts`).
- **Tests:** `encounter.test.js` and `riverbank.test.js` (Codex), `folk-sprites.test.js` (new).

## 0.40.1 — 8 Dec 2026 · zaprta alfa · big trees on the near edge of the road (Ptuj, Peca)

Branch `fix/oak-in-front`. From the Game Director (8 Dec): in Ptuj the heroes walked over the trees instead of past
them. Big trees grow on either edge of the road, at the river bank or on the near edge, and the party always walks
between them: a near tree starts at the very bottom of the scene and is out of focus, so the party stays sharp, as in
Peca's and the other woods' near trees.

- **Cause:** the folk packs' oak (Ptuj and Peca) stood with its roots at 72 % of the canvas, between the road's far edge
  and the bottom of the scene, and was an ordinary background layer (`role: background`, no `front`). So it was drawn
  behind the heroes while its roots lay below their feet: they walked over it. On a wide computer scene the crop put
  its roots at the very bottom, which made it plain.
- **Fix:** both oaks are near-edge trees, like the woods' passing trees (27 Nov):
  - rooted at the scene's bottom edge on any screen (`root`, a new placement option in `src/backgrounds.js`: the tile's
    bottom `root` canvas px under the scene's bottom edge; 24 for the oaks);
  - out of focus (`blur: 5` in `tools/art_folk_parallax.py`, as the spruces; only the two `oak.webp` exports changed);
  - in front of the party while it walks, faded while it stands at a stop, not shown in battle (`front` + `passing`);
  - at the passing trees' speed, 1.35 (was 1.1).
- **Tests** (`tests/parallax.test.js`, every region):
  - each layer painted over the walking lane stands in front of the actors;
  - the trees the party walks past are out of focus, and rooted at or below the scene's bottom edge, on a computer and
    on a phone.
- **Changed look:** the Ptuj and Peca battles no longer show the oak at the left edge, as the woods' battles already
  leave out their passing trees (a still battle must not hide a hero).

## 0.40.0 — 8 Dec 2026 · zaprta alfa · one layout for the road and the battle; the puzzle intro opens under the scene

Branch `feat/stage-layout` (PR #75). *Built as 0.37.0; renumbered 0.40.0 on merge, after #72 (0.37.0), #74 (0.38.0)
and #73 (0.39.0).* From the Game Director's review (8 Dec 2026): "Whenever we are in the fight we have this
smaller view, but when we are moving we get this full screen view. … So we always have the two parts of the screen
separated, the animation part and the interaction part."

**Why the road jumped** (measured on `main`): the road was the scene and two short rows under it, so in a window
taller than that, or in fullscreen, `fitScreen` scaled it up to fill the screen. In fullscreen at 1920 × 1080 the
road's scene was 1606 × 713 px (×1.66) and the battle's 968 × 430 (×1). In a window the region's line sat between the
header and the scene, so the scene also started 22 px lower on the road than in a battle.

**One skeleton** (CONFIRMED direction, IMPLEMENTED)
- The road and the battle are now built the same: the header, the scene (the animation part) and under it the **deck**
  (the interaction part). In a battle the deck holds the word bar, the puzzle with its side panel and the log; on the
  road it holds the new line *Na poti skozi Ptuj*, the region's line (moved here from above the scene), the stop's
  choices and the party.
- The road's deck is as tall as a letter-mesh battle's, so both screens are the same height and `fitScreen` cuts and
  scales them the same: the scene keeps its place, size and scale from the road into a fight and back. Measured with
  `tests/split.test.js` at 1069 × 1132, 1440 × 800, 1280 × 720, fullscreen 1920 × 1080 and on a 390 × 844 phone.
- How: every battle on the letter mesh notes its deck's height whenever it is fitted, with the key legend and without
  it (a short window hides the legend), by layout, *Znanje*, party size and width, and keeps it in the browser
  (`zg-deck`, at most 40 entries). The road takes the nearest noted height. Before the very first battle a typical
  height stands in, so the first fight of a new browser can still move the scene by a few pixels (on a phone 2 px).
- The road matches a battle on its letter mesh. A crossword that needs more room than the mesh is fitted as before, so
  the scene can still give way while it is open.
- On a phone the road is as tall as the screen, like a battle, and its header has the battle's two rows: the region
  and *Izhod*, then *pokrajina n od 10* with the dots.
- The deck's line: *Na poti* and where the road goes, `via` in `data/world.json` (PROPOSED wording): *skozi Ptuj, pod
  Peco, čez Triglav, skozi Bled, skozi Trnovski gozd, čez Piranske soline, pod Predjamskim gradom, čez Ljubljansko
  barje, ob Ljubljanici, na grajski grič*. Three small gold steps tick beside it while the party walks (with reduced
  motion they stay lit).

**The puzzle intro opens in the deck** (IMPLEMENTED)
- *Kako se igra* in a battle (the letter mesh, the zagovor and lock crosswords, Kolo črk, a boss gathering strength) no
  longer covers the screen: it fills the deck, over the puzzle it explains, and the scene stays in view above it. Only
  its text scrolls; *Začni* stays at its foot. The clock waits as before.
- Opened from *Premor*, the pause window steps aside while the intro is in the deck and comes back with *Nazaj*.
- The chest, the rock slide and the darts have no scene yet, so their intro is still a window over the whole screen.

**Open**
- Should the chest, the rock slide and the darts get the skeleton too (the road's scene with the party at the stop
  above, the puzzle in the deck)? Then every intro would open in a deck.
- The road's deck has room to spare on a computer (it is as tall as a battle's puzzle). Leave it calm, or use it, for
  example for the stops still ahead in the region?
- The `via` wording, above.

## 0.39.0 — 8 Dec 2026 · zaprta alfa · first encounters: a hero's card when they join, a skill's card at its first use

Branch `feat/encounter-cards` (PR #73), from the Game Director's request of 8 Dec 2026. Branched from `main` (0.36.0).
*Built as 0.37.0; renumbered 0.39.0 on merge, because the whole-road demo (PR #72) took 0.37.0 and the loading screen
(PR #74) 0.38.0.*

**First encounters** (supersedes 28 Nov: a skill's card when it is learned, the first skill's card on joining)
- The first time a hero comes into the party, the starter as a journey begins or a hero who joins on the road or at a
  shrine, **the hero's card** flashes in over the whole screen: the folk board, the name, who they are and their three
  skills; the story on the back. It reads *Prvo srečanje*. Until Codex's hero cards exist the board is the prototype
  one from the hero screen (`docs/art-workflow/FOLK_HERO_CARDS_SPEC.md`, new: what Codex should paint).
- **A skill's card** is collected the first time the skill fires in a journey battle and flashes in 0.55 s after the
  blow, so the strike is seen first. Learning a skill at a well brings no card any more.
- While a card is up **the whole game holds**: every clock, the enemies' delayed blows and the walk, with the puzzle
  blurred as in a pause. It goes on when the card is closed.
- Each card flashes in **once on a device**; the profile (`zg-dosezki`) keeps the heroes met (`seen.hero`, with room
  for enemies: `seen.foe`). *Ponastavi dosežke* shows them again. Test mode and practice battles show nothing.

**Every card closes from the keyboard and from beside it**
- **Enter**, a **click or tap beside the card**, or ✕ Zapri close any card, in a battle or in a menu. On a computer a
  **Naprej** button with the **Enter key** drawn on it stands under the card's right edge; the key gives a small shake
  every few seconds (it keeps still with *reduced motion*). A phone has no button: *Tapni ob karti, da nadaljuješ.*
- **Space** or a click turns the card over (Enter used to). Esc still closes a card, but it is no longer taught: on a
  computer Esc first leaves full screen.
- A card that is still landing ignores Enter and clicks beside it for 0.7 s, so the Enter that sent a word, or a tap
  meant for a letter, does not throw it away unseen.
- The Android back button waits while a card is on its way.

**Zeleni Jurij's painted skill cards are in the game**
- *Popek*, *Brstenje* and *Jurjevo* (Codex, PR #69, approved) were in the repository but not exported:
  `tools/art_skill_cards.py` now also reads `art/manifests/zeleni-jurij-skill-cards.json`. 24 skill cards in all
  (+177 KB). Peter Klepec and the gods still show ??? in battle.

## 0.38.0 — 8 Dec 2026 · zaprta alfa · a loading screen: the party walks while the page downloads

Branch `feat/loading-screen`, on top of `feat/demo-whole-road` (#72). Game Director (8 Dec 2026): a simple loading
screen in the game's theme, with an animation of the game's own sprites travelling along a simple road.

- **Why:** the game is one page (13 MB for the demo, about 9 MB over the wire) that starts only when it has all
  arrived; on a slow connection the screen stayed dark with nothing to say it was loading.
- **What it shows:** the *Za govor!* wordmark (the title's own, hovering one pixel), a 192 × 80 pixel dusk scene and
  the line *Junaki se odpravljajo na pot …* (PROPOSED copy) over the folk ornament. Kralj Matjaž, Martin Krpan and
  Kurent walk to the right, bobbing like the party on the game's road, past three parallax layers (mountains with snow,
  a spruce ridge, the dirt road with ruts and stones) and a kažipot that passes every 16 s. The scene's edges fade into
  the page.
- **How:** the markup is in `src/index.src.html` and its styles in `src/loader.css`, both in the page's first 200 KB,
  ahead of the word list, the art and the script. The road layers are new (`tools/art_loader.py` → `src/art-loader.json`,
  3.6 KB); the heroes, the kažipot and the wordmark are taken from the game's art by `build.py`, so they stay current.
  Everything moves by `transform` in whole art pixels (2 px, 3 px on a large screen), so it keeps moving while the
  game's script starts. Reduced motion shows the still picture.
- **No flash:** it fades in only after 0.45 s, so a page from the cache, the Android app and the desktop app never show
  it. `src/game.js` takes it away once the menu is drawn (a 0.35 s fade if it was showing); an error while the game
  starts takes it away too, so the page is never left covered.
- Tests: `tests/loader.test.js` (9 checks) serves the demo slowly from a local server.

## 0.37.0 — 8 Dec 2026 · zaprta alfa · the PC demo walks the whole road

Branch `feat/demo-whole-road`. Game Director (8 Dec 2026): unlock the demo to the end of the road.

- **The PC demo goes from Ptuj to Ljubljanski grad** (`data/world.json → demo.last`: `grad`, was `bled`): all ten
  regions, Povodni mož and the Lintvern, and the full game's victory ending, *Ljubljana je rešena!* Heroes, shrines,
  wells and a pact's rival are planned on the whole road, as in the full game, and the region dots are no longer
  greyed out after Bled.
- What stays the demo's own: its browser storage (`zg-demo-…`), test mode hidden (`?razvoj` shows it), `izdaja=demo`
  on statistics and word reports. A won demo journey is sent as `pot-rešena` and counts for the achievements.
- Saves: the demo now has every checkpoint of the full game, so a Knjižni molj journey saves at Trnovski gozd (before,
  it never saved in the demo).
- The menu line is *Demo · pot od Ptuja do Ljubljanskega gradu*; *O igri* says what is on the road (PROPOSED copy).
- The page is 13.0 MB (8.4 MB at Bled; the full build is 14.7 MB): it now carries every region's folk background.
- The cut is kept: `src/journey.js` cuts the demo only when `demo.last` is before the final region, so setting it back
  to `bled` brings back the demo's ending at Bled's signpost (*To je konec trenutne poti, pot do Ljubljane je še
  dolga!*), `demo-konec` and the lighter page. `tests/demo.test.js` checks whichever is set; both were run.

## 0.36.1 — 7 Dec 2026 · zaprta alfa · a boss's charge opens after the word that reached its mark

Branch `fix/charge-word-stops-at-mark` (PR #71), from main after #61–#68 were merged. *Built as 0.35.1; renumbered 0.36.1
on merge, because the computer layout (PR #70) took 0.36.0.*

- **The word that reaches a boss's mark stops there.** A word fires its heroes one after another (and the gods' gifts
  after them); before, the first blow stopped at the mark and started the charge, and the rest of that word's blows ran
  on into the open bar, so a strong word could empty it at once and skip the event with a charge the player never
  saw. Now all of that word's blows stop at the mark and the 30 / 20 / 15 s start after it (`wordBlows`,
  `gather.word` in `src/bosses.js`). Burns and poison still run on during the charge. *PROPOSED, built.*
- **Tests:** `bosses.test.js` checks the rule (28 checks). `desktop.test.js` was flaky on merged main: the Lintvern's
  burns could break the charge before its event, and a strong word could cross 66 % and 33 % at once and queue a
  second breath; both are now pinned in the test.

## 0.36.0 — 6 Dec 2026 · zaprta alfa · the computer layout: a taller scene, mountains on the ground, Kolo črk side by side

Branch `feat/pc-layout`, from the Game Director's review of the PC demo (6 Dec 2026). Numbered to follow #68 (0.35.0);
it is branched from `main` (0.31.0), so it merges on its own in any order.

**A taller scene on a computer** (Game Director: "a few more pixels to the height, something like a hundred")
- The road's and the battle's scene is **430 px** tall on a computer (was 330). A phone keeps its own heights.
- When a battle is taller than the window, the scene now gives way only as far as needed for the rest to read at 85 %
  or more, and the whole screen is scaled to fit (`fitScreen`, `FIT_ZOOM`). Before, the scene always went down to its
  240 px minimum first. Measured, the scene a player sees in a battle on the letter mesh: 1440 × 800: 243 px (215
  before); 1536 × 864: 307 (233); 1920 × 960: 381 (310). A 1280 × 720 window keeps its 240 px minimum, as before.
  The cost: on those windows the mesh is drawn at 85–89 % (90–100 % before), its tiles about 48 px instead of 50–56.

**Mountains on the ground** (Game Director: "the mountains are set too high as they are hovering in air")
- Six far layers of the folk backgrounds ended above the next layer, so the sky showed under them, most of all across
  the wide computer scene. They sit lower now, so a nearer layer hides their base (canvas px): **Bled's Alps +64**
  (the sky showed under them in 97 % of columns), **Triglav's peaks +36** with Zlatorog on them, **Peca +32** and its
  distant hills +30, **Ljubljanski grad's basin hills +70**, **Barje's ridge +20** and meadow +12. Each now shows sky
  under its base in under 1 % of columns.
- `tools/art_folk_parallax.py` has a `sink` option for this, so a new export keeps the change; `data/backgrounds.json`
  and the manifests carry the new places. The masters are unchanged. Ptuj, Trnovski gozd, Predjama and Ljubljanica
  were already grounded; Piran's salt pans show the sky as their reflection and are left as they are.

**Kolo črk on a computer** (Game Director: the keyboard comes first, a mouse must still work)
- The crossword stands **large on the left** (cells sized to the room, up to 54 px; 38 before); on its right a field
  with the word being typed, a **smaller wheel** (196 px, 240 before) and *Razkrij črko* with the count under it. A
  phone keeps the grid over the wheel.
- The keyboard: the empty field says *Tipkaj besedo in pritisni Enter*; letters, Enter, Backspace, Delete (clears the
  word, new on the wheel, as in the mesh), the space bar (shuffles) and **?** (*Razkrij črko*, with its key on the
  button). While a wheel is open the key legend in the side panel lists the wheel's keys.
- The mouse: click the letters and *Pošlji*, or drag across them, as before. ⌫ and *Pošlji* stand in the field while
  there is a word; the count keeps its place.
- A word started right after the last one shows its letters at once (the last word's message gave way only after
  1.3 s), on a phone too.
- Side by side the wheel needs much less height, so the scene stays tall while it is open. The scene a player sees,
  depending on the grid: 1280 × 772 (the desktop app's window): about 307 px (182 before); 1440 × 800: 335–370 (207);
  1920 × 960: the whole 430 (275).

**Merged with #68's numbered hints (7 Dec 2026, Game Director: three columns).** On a computer the wheel's hints
stand down the left, the crossword large in the middle (its cells sized to what is left, the number tabs inside that
room) and the field, wheel and *Razkrij črko* on the right. A phone keeps #68's layout (hints beside or under the grid,
the wheel under it).

**Tests:** `parallax.test.js` (every hill and mountain stands on land in all ten packs; feet measured in the scene's
own pixels when a battle is scaled), `wheel.test.js` (the computer layout side by side, sizes, the field and the key
legend, typing with Backspace, Delete and Enter, the mouse clicking and dragging, the phone layout unchanged),
`backgrounds.test.js` (feet in the scene's own pixels).

## 0.35.0 — 6 Dec 2026 · zaprta alfa · bosses gather strength before their crossword; numbered hints on every crossword and wheel

Branch `feat/boss-charge-and-hints`, from main at 0.31.0. **Game Director, 6 Dec 2026:** "The minigames are quite hard
with the crosswords and the wordscapes." Numbered 0.35.0 because the open PRs #64, #66, #65 and tap-to-heal hold
0.32.0–0.34.0; whichever merges first, the CHANGELOG order and `package.json` may need a touch.

**Bosses gather strength (progression-design §12, combat-system §3a)**
- At the gold mark in the middle of a health bar the boss (a god, Povodni mož, the Lintvern) gathers strength:
  **30 s on Malček, 20 s on Učenjak, 15 s on Knjižni molj**; in Mirni način **6, 4 and 3 words**. It does not strike
  meanwhile, and every blow runs on past the mark to the end of the bar.
- **Empty the bar during the charge and the attack is broken: no crossword** (a gold card, *Napad prekinjen*). The next
  bar is fought to its mark. Otherwise, when the ring is full, the event opens and its words share what is left.
- A **gold ring** with the seconds (words) hangs over the boss in place of its crown; the boss **pulses gold**, faster in
  the last quarter; the mark glows and the open part of the bar is striped.
- The rules are told **once, before the duel** (*Kako se igra: … zbira moč*, the clock stopped) and on a new *Kako
  igrati* slide, *Moč*. In the fight only the ring and the pulse show it.
- Companions still strike during a charge; the Lintvern still enrages only after his second event.

**Numbered hints (progression-design §11.4)**
- Every crossword shows **one numbered list of hints on the left and the grid on the far right**; no *Vodoravno* /
  *Navpično*. Each word gets its own number, in reading order, and a small gold **tab with its number beside the word**
  (left of an across word, above a down word), lit for the current word and green when solved. The hint over the grid
  shows the number alone. A grid too wide to stay readable beside the list goes above it.
- **The letter wheel has hints too** (supersedes "no clues" of 24 Nov): the same list and tabs on every wheel (zagovor,
  Zaseda, the bosses' events). Hints come from the Znanje's own clue banks and from reviewed wheel hints
  (`data/wheel-hints.tsv`, only rows marked *potrjeno*; 289 drafts wait for review); a harder Znanje may also use an
  easier bank's clue. Each Znanje first keeps its band of letter sets (Malček the richest, Knjižni molj the poorest),
  and inside it the wheel prefers words with a hint: today about 93 % of grid words on Malček, 85 % on Učenjak and
  55 % on Knjižni molj have one; the rest read *beseda s kolesa*.
- The crossword and wheel intros say what the numbers mean.

**Tests:** `tests/bosses.test.js` (the charge, its break, Znanje and Mirni način lengths, the intro), the new
`tests/hints.test.js` (numbering, the list, tabs, layout on phone and computer, tabs never sharing a cell), and updated
checks in `tests/desktop.test.js`, `tests/menu.test.js` (seven Kako igrati slides) and `tests/wheel.test.js`.
## 0.34.0 — 6 Dec 2026 · zaprta alfa · healing by tapping, in battle too; the pedlar sells two remedies

Branch `feat/tap-to-heal`, stacked on `feat/battle-formation` (0.33.0). **Game Director, 6 Dec 2026** (progression-design §7).

**Healing by tapping** (`src/journey.js`)
- A remedy picked in *Torba* closes the bag and **hovers as its icon over the scene**, on the road and now **in battle
  too**; the heroes who can be healed glow green, a hero at full health or fallen shakes when tapped.
- **One tap** on a hero picks them (the remedy hovers over their head) and the main button says **Pozdravi**: *Pošlji*
  in battle, the stop's button on the road (with *Pospravi* beside it). **A second tap** on the same hero heals at once.
  ✕, *Pospravi* or Esc put the remedy back; in battle so does tapping a letter. In battle the fight goes on meanwhile.
- On the road the hero cards under the scene can be tapped too.
- The remedies' texts say so: *Tapni junaka, na poti ali v bitki: …*

**Green arrows:** whoever is healed (a hero or an enemy; a remedy, a skill, a god's gift, Živa voda, a well, a new
level) gets green arrows rising from them.

**The pedlar** sells **two remedies, one potion or poison and one relic** (was one remedy and two potions or poisons). On
a phone his picture keeps its shape (a flex row squeezed it) and is twice as big; the rows have a little more room.

**Tests:** `screens.test.js` (the remedy hovers and only the hurt hero glows; a full hero cannot be picked; one tap
picks, a second heals and spends the remedy, arrows rise; in battle Pošlji becomes Pozdravi and back; a letter puts
the remedy back; a skill's heal shows the arrows on the healed hero only); `journey.test.js` (the pedlar's stock).
## 0.33.1 — 6 Dec 2026 · zaprta alfa · the spike trap names its hidden word

Branch `fix/trap-shows-word`. **Game Director, 6 Dec 2026:** a playtester closed every slot of *Past s konicami* with
GOMILA, took the one graze for a wrong word and asked what the right word was.

- A real word that is **not** the hidden one now ends with *Skrita beseda je bila …*, whether it closed every slot (one
  spike still only grazes) or only some. Before, only a non-word and running out of time named it.
- The hidden word itself says so: *… To je skrita beseda: zapre vse reže, le ena konica te oplazi.* One spike still
  grazes the party with any word from every column (unchanged since the trap was built).

**Tests:** `journey.test.js` (the hidden word says so; another six-letter word and a four-letter word name the hidden word).

*Version:* numbered after 0.32.0 (belts) and 0.33.0 (battle formation), which are open at the same time; renumbered if
merged in another order.
## 0.33.0 — 6 Dec 2026 · zaprta alfa · battle formation, and attack cards without text

Branch `feat/battle-formation`. **Game Director, 6 Dec 2026**, from phone screenshots of battles (combat-system §3b, §3c).

**Formation** (`renderParty`, `renderEnemies`)
- Three on a side no longer stand in one long row (on a phone the third hero stood in the first enemy). They stand in
  **two columns with depth: two in front, one behind**; the enemies mirror the heroes. The first in the party (or in the
  battle) stands in front, nearest. One or two on a side stay in a row. The other formation (one in front, two behind)
  is built but not used; choosing places is for later.
- The nearer figure is drawn over the farther ones, and every name and health bar stays over every figure. The far row
  rises less in a short scene. On a phone both sides stand a little lower, so the far row has room.

**Attack cards**
- A painted attack card shows only **the skill's name** on its plate; **the numbers and their badges sit on the
  painting** (−8, ⚔↑ +3, 🛡↑ +4, a heal in green). The word (VIJE), *vsem*, *gori* and the rest are gone from the card; the log
  keeps them.
- Attack cards and the numbers that fly up stay over every name and health bar.

**Tests:** `screens.test.js` (formation on a phone: the two sides do not overlap, two in front and one behind, the near
one lower; a card's plate holds only the name and its figures sit on the painting).

*Version:* numbered after 0.32.0 (belts, PR #64), which is open at the same time.
## 0.32.1 — 7 Dec 2026 · zaprta alfa · belts: fixed heading and buttons, the god's word without scrolling, the gods' skills

*Built as 0.32.0 on `feat/belt-screens` (PR #64); renumbered 0.32.1 on merge, because the PC demo (PR #63) took 0.32.0.*

Branch `feat/belt-screens`. **Game Director, 6 Dec 2026**, from a phone review of the god screens and the hero screen
(progression-design §11.8).

**Belts** (`src/menu.js`, `belts`)
- The hero screens (after a battle, meeting a hero, a freed god, a hero's card from the menu), the shrine, the god's
  arrival, the god's word and both Spopad bogov screens are **one screen tall**: the heading, the way back and the party's
  tabs stay at the top, the buttons stay at the bottom, and only the content between them scrolls. The page never
  scrolls under the status bar again (the tabs used to slide under it), and the buttons keep clear of the navigation bar
  (`--sab` from Capacitor, not `env()`).
- A soft shadow shows on a belt while content is hidden behind it.
- On a phone the party's tabs are one row, the sprite over the name. On a computer the screens no longer shrink to the
  window (`fitScreen`); the middle scrolls instead.

**The god's word and the other god screens** (`src/shrines.js`)
- The god's line **hovers over the god's legs** in the picture, with a tail up to the god. The same for the hero's line
  on the hero screens, the god's answer at the shrine and the rival's taunt (the answer of the god in the party comes
  right under the two gods).
- The dashed notes are **toasts over the bottom belt**: one at a time for three seconds, sliding on to the next, then
  gone; a tap moves on, dots show how many. *Dar ali zaveza?* now stands right under the picture, and on a 390×844 phone
  the god's word fits without scrolling (on 360×640 the choice scrolls; the toasts leave room under it).
- The buttons are the hero screens' full-width footer (*Obdrži dar* / *Povabi ga v družino*, *V boj*, *Pokloni se*).

**Karte veščin without paintings** (`src/achievements.js`)
- A skill whose painting is still to come shows **its name, its stopnja on the journey and what it does**, with its
  number (I, II, III) and *slika še nastaja* on the board. This is every god, Zeleni Jurij and Peter Klepec. Battles and
  *Liki in karte* keep the ??? board. In *Veščine* the row says *brez slik* instead of *0 od 3*.

**Tests:** `flow.test.js` (belts on a phone: the page does not scroll, the heading and the buttons stay in place while
the middle scrolls, the safe areas pad the belts, the god's word fits on 390×844, the toasts go one by one and a tap
moves on); `achievements.test.js` (Zeleni Jurij's skills on his Karte veščin); `journey.test.js`, `rivals.test.js`
(the buttons and notes in their new places).
## 0.32.0 — 6 Dec 2026 · zaprta alfa · the PC demo on GitHub Pages: the road from Ptuj to Bled

Branch `PC-version-prototype`. **Game Director, 6 Dec 2026:** a demo version of the PC game that runs from GitHub Pages,
covering the journey to the Bled region and everything the game has on it, with its link in the README.

**The demo** (`python3 build.py --demo` → `dist-demo/index.html`, **https://dkirbi.github.io/za-govor/**)
- The same game and rules, ending at **Bled's signpost**: *Kažipot kaže naprej: Trnovski gozd. Tu se demo različica igre
  konča.* → *Konec demo različice* opens the ending, headed **To je konec trenutne poti, pot do Ljubljane je še dolga!**
  (Game Director, 6 Dec 2026), with the party, the journey's hardest hits and longest words, what it unlocked, and
  where the full game goes on. The journey is over and its save removed; it does not count as won.
- **A link to the full game** (Steam or other platforms, later) is a slot, `data/world.json → demo.link`: empty for
  now (Game Director: no link yet); set to `{ "url": …, "label": … }` it shows as a button on the ending.
- A demo journey plans its **three heroes** (Ptuj, Peca, Triglav), **two shrines** (among Peca, Triglav and Bled: Bled
  keeps its shrine, since the full game's rule only keeps shrines out of Ljubljanski grad), **wells** (one in each half
  of the demo road) and a **pact's rival** (Triglav or Bled) within its four regions. A god prayed to at Bled still
  comes for the challenge before the signpost.
- The menu says *Demo · pot od Ptuja do Bleda*, the version line starts with `demo`, *O igri* explains the demo, and the
  region dots show the whole road with the six later regions greyed out (*v polni igri*).
- Its own browser storage (`zg-demo-…`), so a demo save, profile or pact never meets the full game's on one site.
- *Preizkusni način* is hidden (`?razvoj` brings it back); only the four folk background packs on its road are built in
  (8.4 MB instead of 14.7 MB).
- Statistics and word reports are marked `izdaja=demo` / `demo`; the end of the demo is the row `demo-konec`.
- The demo's road and texts are data: `data/world.json → demo` (`last`, `span`, `about`, `end`, `done`, `more`, `link`).

**Publishing:** `.github/workflows/pages-demo.yml` builds the demo on every merge (push) to `main`
and force-pushes it to `gh-pages` as one commit. One-time setup: *Settings → Pages → Deploy from a branch → gh-pages /
(root)*.

**macOS test build (.dmg)** (Game Director, 6 Dec 2026: "a .dmg so I can also test it on my mac"): `desktop/` wraps
the built page in an Electron window (Electron 45, electron-builder 26); `.github/workflows/mac-dmg.yml` packs
`…-arm64.dmg` and `…-x64.dmg` on a macOS runner, opens the packed app to check the menu, the dictionary and a journey's
start, and uploads them as the run's artifact (`demo` by default, `full` on demand). Ad-hoc signed: no Apple Developer
ID yet, so the first launch needs *Open Anyway*. A stand-in until the Godot build; the game itself is unchanged.

**The full game is unchanged** for players: the edition switch (`EDITION` in `src/game.js`) is off in `dist/index.html`,
and every demo rule is written so that it does nothing there (`inDemo`, `roadEnd()` in `src/journey.js`).

**Open (Game Director):** Knjižni molj's only checkpoint is Trnovski gozd, so a Knjižni molj journey in the demo is
never saved; a demo-only checkpoint (e.g. after Triglav) would be a new rule. The demo's Slovene texts in
`data/world.json → demo` other than the ending's heading are proposals.

**Tests:** new `tests/demo.test.js` (35 checks on the demo build, the phone layout and the full build); the harness opens
the demo with `openGame({ demo: true })`.
## 0.31.1 — 6 Dec 2026 · zaprta alfa · the clouds drift twice as fast

Branch `feat/faster-clouds`. **Game Director, 6 Dec 2026:** the clouds should move twice as fast, so the background
feels more alive.

- Every background pack's cloud layer drifts at **twice its old rate** (`data/backgrounds.json → drift`): the ten folk
  packs 1.2 → 2.4 canvas px/s (Ljubljanica 1.5 → 3), and the Ptuj review variants too (C 2 → 4, D 0.6 → 1.2,
  E 0.8 → 1.6). On phones (412×915 and 844×390, measured) the folk clouds now cross about 1 CSS px a second instead of 0.5
  (Ljubljanica 1.3 instead of 0.6).
- **Not changed:** how far the clouds move while the party walks (`speed`, their depth against the road), the Drava's
  flow in Ptuj C, reduced motion (the clouds still stand still), and the start screen's clouds (`src/title.css`).
- A patch, not 0.32.0: that number is taken by the PC demo on `PC-version-prototype`, not yet on `main`.

**Tests:** `backgrounds.test.js` expects Ptuj C's clouds at the new rate; `parallax-phone.test.js` reads each pack's
rate from the data, so it checks the new rates as they are.
## Tooling, 6 Dec 2026 (no new version: nothing changes in the game) · word meanings come from the Sheet, without an AI agent

Branch `feat/meanings-sheet-sync`. **Game Director, 6 Dec 2026:** meanings are confirmed by hand in the Sheet and
brought into the game by a script on a schedule, separate from any AI agent (progression-design §11.9,
[docs/meanings-sheet.md](docs/meanings-sheet.md)).

- **The Sheet's *Pomeni* tab** (added 6 Dec): one row per base form players asked about with *Kaj pomeni?*; the
  Game Director writes *Pomen* and sets *Status* (`osnutek` / `potrjeno` / `izloči` / `preskoči`) and *Ključ*.
- **`tools/meanings_sheet.py`:** new requests → rows; `potrjeno` rows → `data/meanings.json`; *V igri* marked
  with the build once a meaning is on main; a Markdown report. Writes only its own columns, and stops
  without writing if the tab was sorted while it ran.
- **`.github/workflows/meanings.yml`:** every Monday 06:23 UTC, after every push to main and by hand. Opens or
  updates a pull request from `auto/pomeni` (rebuilt `dist/index.html` included), starts its test APK, closes it
  when nothing is left to add. Needs a Google service account, a secret, a variable and one repository setting
  (setup in the doc); until then every run skips with a note.
- **Not automated:** `izloči` (needs `deny.json` and the lexicon rebuilt on the Mac), the version number, missing words.

**Tests:** `meanings-sheet.test.js` (new, 28 checks, python3, no browser); the live Google API path was checked
against a stand-in server, the pull request step with a stand-in `gh`, and the workflow with actionlint.

## 0.31.0 — 6 Dec 2026 · zaprta alfa · tapping the last letter again sends the word again, in the mesh and Kolo črk

Branch `feat/tap-last-letter-sends`. **Game Director, 6 Dec 2026** (supersedes the 29–30 Nov rule of 0.28.0 that the last
letter tapped again takes it off; progression-design §11.5). One of the two playtesters expected the last tap to send.

**Letter mesh and Kolo črk**
- A tap on the **last** picked letter **sends the word**, as before 0.28.0. *Pošlji* next to the word still sends too.
- Unchanged from 0.28.0: a tap on the **first** picked letter clears the word (it wins when the word is one letter,
  the playtest case of dragging back to the start), a tap on one in between goes back to it, **⌫** next to the word
  takes the last letter off, and a drag that starts on either letter is still a drag that sends when the finger lifts.
- A word still too short when its last letter is tapped stays and says so (*Beseda mora imeti vsaj 3 črke*); a
  non-word flashes red and clears, as after a drag.
- Kolo črk: a finger that lands on the last letter and slides back a letter takes that letter off and sends nothing
  (any change under the moving finger means it was no tap).
- *Kako igrati* (controls), the mesh's and the wheel's intros and the first battle's tip say so.

**Not changed: the chest.** It never sent on a tap: a tap on a picked letter takes it off with the letters after it,
and the word goes with *Pošlji*. A real word that does not use every letter ends the chest with part of the reward, so a
tap that sent half a word would cost the player (OPEN, for the Game Director).

**Tests:** `phone.test.js` (⌫, the first letter clears, the drag-back case, the last letter again sends, Pošlji sends),
`input.test.js` (a drag from the last letter still extends and sends; a too-short word tapped again stays),
`wheel.test.js` (⌫, the first letter clears, sliding back from the last letter sends nothing, the last letter again
sends, Pošlji sends).

## 0.30.0 — 5 Dec 2026 · zaprta alfa · words are sent with one tap, and reports reach the form again

Branch `feat/tap-to-send-words`. The Game Director asked that sending a word take nothing but choosing it (4–5 Dec 2026).

**Reports did not arrive.** The Google Form *Za govor! Manjkajoče besede* asked for a Google sign-in, so Google turned
away every anonymous row the game sent, from the Android app too, and the game (which cannot read Google's answer) counted
them as sent. The form is now open to anyone with the link and only *Beseda* is required; a test row arrived on 5 Dec.
- **One-time re-send:** every report a device had counted as sent goes out once more on the next start, marked
  `ponovno` in *Podatki* (`src/report.js`, key `zg-reports-resend-1`). Battle statistics already sent cannot be
  recovered (sent rows are not kept).

**Pošlji besede** (pause window and *O igri*)
- **One tap on a chip sends that word** and the chip turns to ✓ in place; *Pošlji izbrane* is gone. The line under
  the title says *Tapni besedo in že je poslana* (*Klikni …* on a computer). The keyboard moves on to the next chip.
- Same as *Kaj pomeni?* on the battle result, which already sent in one tap.

**Tools:** `tools/check_reports.py` leaves out rows whose *Opomba* is `statistika` or `test`.

**Tests:** `tests/report.test.js` (24 checks): one tap sends one row and the chip turns to ✓, the keyboard moves on,
words already sent are not listed again, the one-time re-send (once, marked `ponovno`).
## 0.29.0 — 30 Nov 2026 · zaprta alfa · gift or pact: a beaten god can join the party, and on the next journey their rival comes for Spopad bogov

Branch `feat/god-pact-rivals`, stacked on 0.27.0 (`feat/rebalance-party-of-three`, PR #55). Game Director, 30 Nov 2026:
the player chooses between a god's passive gift and recruiting the god; a recruited god challenges their rival on the
next journey in an epic battle; folk card art for winning those duels; rivals are not unlockables. Full description:
`docs/progression-design.md` §2b.

**Gift or pact** — `src/shrines.js`, `src/game.js` (afterResult)
- After a prayer's challenge is won (and no god travels with the party), the god's word ends with *Dar ali zaveza?*:
  **Obdrži dar** (Enter, as before) or **Povabi ga v družino**. Invited, the god joins at once (a full party picks whom
  to leave on the meeting screen, or *Raje obdrži dar*), the gift goes out, and a pact waits for the next journey
  (`zg-zaveza`). The shrine page explains the choice.
- **The next journey** starts with the chosen starter and the god of the pact. While a pact waits, no god can start
  (one god per party): the start screen says *Zaveza: … gre s teboj in na poti izzove …* and greys the gods.

**Spopad bogov**
- Rivals: Perun–Veles (the reconstructed myth), Svarog–Mokoš and Dažbog–Stribog (the game's own pairs).
- The rival waits at the end of a random region from Triglav to Ljubljansko barje (that region's shrine is taken away)
  and comes if the god of the pact is still in the party: a new duel screen with both gods facing each other, the
  rival's taunt and the party god's answer; everyone healed for a fair fight, Veščine before it. The rival is a god with
  three health bars and three wheel events, ×1.1 health over their shrine numbers and each rival's own factor
  (`RIVAL_BAL`: Veles 0.8 / 0.85, Stribog 0.65 / 0.75, Dažbog 0.55 / 0.8, Perun 0.9, Svarog 1.1, Mokoš 1.05).
- Measured (bot, 300 Malček pact journeys): duels won 54 %, each 32–64 %; a pact's journey is won 48 %, as often as any
  other. Always inviting the god instead of keeping the gift: 53 % of journeys won (keeping the gift: 48 %).
- **Won:** 250 XP, full health, the god stays; the rival is never unlocked. **Lost:** the god of the pact leaves the
  party; the journey goes on with the health the party came with.

**Achievements and cards** — `data/achievements.json`, `src/achievements.js`
- New group **Spopadi**: *Spopad bogov* (bronze, a duel fought) and six gold duel cards, one per side of each pair. The
  Dosežki page shows them under *Karte spopadov bogov* (empty cards until the paintings come); toasts and the journey's
  end list them as *Karta spopada*. *Zlatorogova zapuščina* still counts the 15 story cards only.
- Art request: `docs/art-workflow/RIVAL_DUEL_CARDS_SPEC.md` (six subjects; folklore boundaries).

**Simulator** — `tools/sim/bot.js`: `recruit` (invite the god instead of keeping the gift) and `pact` (a god, or
`random`, for the journey); duels are recorded as `rivals`.

**Tests:** new `tests/rivals.test.js` (the choice, a full party, the pact, the start screen, the duel won and lost, the
cards); `tests/journey.test.js` reads the gift line from the choice.
## 0.28.0 — 29–30 Nov 2026 · zaprta alfa · Veščine at every well and signpost, with the skill cards; tapping a picked letter again takes it off; ⌫ instead of ✕ — in the mesh, Kolo črk and the chest

**Veščine to look at (Game Director, 29 Nov 2026).** The well and the signpost offer *Veščine* every time, not only
with a point to spend: *Veščine · 2 točki* with points, plain *Veščine* without. It is the same screen (hero tabs, the
skills with their stopnje and descriptions), now with the hero's **Karte veščin** under the skills: three cards in a
row, painted when collected and ??? when not, each with its stopnja next to its name; a tap opens the card full screen.
With no point to spend the skills show no *Ni točk* lines. A god's arrival still offers Veščine only with points.
- The hero screen's *Karte veščin* also shows each collected card's stopnja next to its name on a journey.
- Fixed: *0 točke* → *0 točk* (Slovene number forms by the last two digits, `nForm`).

**Letter mesh taps (Game Director, 29 Nov 2026; supersedes "tapping the last letter again sends", progression-design
§11.5).** A tap on the **last** picked letter takes it off; a tap on the **first** picked letter clears the whole
word (also a single letter left after dragging back to the start, the playtest case). A drag that starts on either
still goes on as a drag. A tapped word is sent with *Pošlji*; a dragged word still sends when the finger lifts.
- On phones the **✕ next to the word is now ⌫** and takes the last letter off (✕ means close).
- *Kako igrati* (controls) and the mesh's intro say so.

**Kolo črk and the chest follow (Game Director, 30 Nov 2026).**
- **Kolo črk:** a tap on the last picked letter takes it off, on the first clears the word, on one in between goes back
  to it; a drag from either is still a drag. Tapped letters go out with **Pošlji**: once letters are tapped, **⌫** and
  *Pošlji* take the count's place at the right of the row over the wheel (the row stays one row, so the wheel does not
  move), and the count comes back when the word is sent or cleared. A drag never shows them and still sends when the
  finger lifts. On a computer Enter and Backspace work as before; letters clicked or typed show the two buttons too.
- **Chest:** its ✕ next to the word is now **⌫** (takes the last letter off), so the separate *⌫ Zadnja črka* under the
  letters is gone; *Premešaj* stays. A tap on a picked letter already took it off with the letters after it, so the
  last letter again takes it off and the first clears the word, as in the mesh. Del still clears on a computer.

Tests: `phone.test.js` (last letter off, ⌫, first letter clears, drag back then tap, Pošlji), `input.test.js` (a drag
from the last letter still extends and sends), `journey.test.js` (plain Veščine at the well with no points: stopnje,
three cards, nothing to buy).
`wheel.test.js` (a drag shows no buttons; tapped letters show ⌫ and Pošlji in one row; last letter, ⌫, first letter;
Pošlji sends), `screens.test.js` (the chest's ⌫, no *Zadnja črka*, a picked letter and the first letter tapped again).

## 0.27.0 — 29–30 Nov 2026 · zaprta alfa · balance for a party of three: a gentler road from Trnovski gozd to Barje, gods that follow the road and are about equally strong, tougher Ptuj and Peca on Učenjak and Knjižni molj

Branch `feat/rebalance-party-of-three`. The Game Director asked for a bot check of 0.26.0 and then for the rebalance
it proposed (29 Nov 2026), plus a tester's report that on Učenjak the enemies at Ptuj and Peca fell to two or three
three-letter words. Measured on the built game (`tools/sim`, 300 journeys each at the design pace): journeys won on
Malček **24 % → 48 %**, Učenjak **13 % → 34 %**, Knjižni molj **18 % → 29 %** (balance E as built on 20 Nov:
54 / 39 / 27 %). Full numbers: `docs/progression-design.md` §4e.

**Why:** 0.20.0 cut the party to three heroes, but the enemy curve had been tuned on 20 Nov for four. With four
heroes the same 0.26.0 build won 42 % on Malček instead of 24 %. The road from Trnovski gozd to Ljubljansko barje
ended 69 % of the lost Malček journeys, the two bosses 10 %.

**The road (all Znanje)** — `data/world.json → balance`
- Enemy health by region: Trnovski gozd ×1.6 → **1.25**, Piranske soline 2.05 → **1.55**, Predjamski grad 2.4 →
  **1.75**, Ljubljansko barje 3.05 → **2.2**. Attack: Peca 0.8 → **0.7**, Gozd 1.2 → **1.15**, Piran 1.35 → **1.25**,
  Predjama 1.5 → **1.4**, Barje 1.75 → **1.6**. Ptuj, Triglav, Bled, Ljubljanica and the castle are unchanged.
- **The bosses are untouched** (Game Director, 28 Nov: they stay this hard): Povodni mož, his vile, the Lintvern and
  his wyverns have the same numbers. The difficulty now rises towards the river and the castle (Game Director,
  17 Nov: easier at the start, harder towards the end).

**A health factor by Znanje (`balance.know`, new)** — on top of the shared curve, ordinary enemies only
- **Učenjak:** Ptuj ×1.25, Peca ×1.35, Triglav ×1.1 (the tester's report), then **×0.8** from Bled to Barje.
- **Knjižni molj:** Ptuj ×1.35, Peca ×1.15, then **×1.25–1.38** from Bled to Barje, so Učenjak is won more often than
  Knjižni molj again (at the bot's paces it was not, in the runs of 28 and 29 Nov).
- Supersedes, on Učenjak and Knjižni molj, "Ptuj is the same tutorial on every Znanje" (balance D, 17 Nov). A lost
  battle at Ptuj still never ends a journey. A Peca enemy on Učenjak now takes about 2.5 words (2.1 before), a Ptuj
  enemy 2.9 (2.6).

**Gods** — `GOD_BAL` in `src/shrines.js`
- Health **170 + 60 a region** (was 260 + 26), attack **3 + half the region** (was 5 + a third): 230 / 4 at Peca,
  590 / 7 at Ljubljansko barje. Before, the gods at Peca and Triglav were beaten 4–26 % of the time on Malček and
  Veles at Barje 89 %; a beaten god's gift lasts the journey, so the shrines' luck decided too much.
- **Each god's own factor (`GOD_BAL.gods`, Game Director 30 Nov: the gods should be about equally strong, Veles was
  too weak):** health / attack Veles ×1.3 / 1.5, Stribog ×1.25 / 1.35, Mokoš ×1.2 / 1.1, Perun ×0.86 / 0.88,
  Svarog ×0.78 / 0.82, Dažbog ×0.58 / 0.7. Their specials are unchanged. On Malček every god is now beaten 41–60 %
  of the time (with one curve: Dažbog 11 %, Veles 96 %), 49 % in all (33 % in 0.26.0).

**Tests:** `tests/balance.test.js` checks the new curve, the factors by Znanje on Ptuj, Peca and Barje, the strong
enemy, the gods' health and attack at Peca and Barje, and the gods' own factors (Veles and Dažbog at Trnovski gozd).

## 0.26.0 — 28 Nov 2026 · zaprta alfa · every crossword on Kolo črk; Nastavitve → Križanke: Kolo črk, Klasična križanka or Oboje, for the bosses' events too; Izhod from the pause window leaves at once

Branch `feat/crosswords-wheel-and-pause-exit`: PR #52 (`feat/wheel-everywhere`, written as 0.23.0) and PR #53
(`fix/pause-exit-direct`, written as 0.22.1) in one release, with main's 0.23.0–0.25.0 (PRs #47–#49) merged in;
both earlier PRs were closed in its favour (Game Director, 28 Nov 2026). Since 0.23.0 no enemy uses a lock crossword: Povodni mož's *Vrtinec* and the Lintvern's
*Zmajeva uganka* became the bosses' health-bar events, which are on the wheel anyway. So in play this release puts
the **zagovor** and **Zaseda** on the wheel on every device; the locks' wheel below is built and tested for any enemy
that gets a lock again.

**Every crossword on the wheel (Game Director, 28 Nov 2026: "prioritise the wheels because the crosswords might be
too difficult for some")**
- **Zaseda and the lock crosswords** open on *Kolo črk* like the zagovor, on phones and computers alike. Their
  wheels are as short as their typed crosswords: 4 words from 7 letters (Malček 3–5 letters, Učenjak 3–6, Knjižni molj
  4–6), with the zagovor's picks and shown letters by Znanje. The clocks stay (Zaseda 30 s, the locks 34 s, none in
  calm mode), and so do *Preskoči* and *Predaj se* in the header.
- **A lock's key word is its geslo:** URŠKA and ZMAJ (the old Vrtinec and Zmajeva uganka themes) are always on the wheel, outlined in gold; finding one frees the
  party at once, with the geslo's bonus for its hidden letters. Every other word still hits back.
- The timed wheels explain themselves the first time, with the clock stopped (*Zaklepanje: kolo črk*, *Zaseda: kolo
  črk*); the zagovor's wheel keeps its rules behind **?**. While nothing is being made, the word row says what a
  timed wheel wants (*zlata beseda te reši takoj*, *vsaka beseda je udarec*).

**Nastavitve → Križanke (was *Križanka zagovora*)**
- Three choices for every crossword: **Kolo črk** (the default on every device), **Klasična križanka**, **Oboje** (they
  take turns, the wheel first). The page says it is not a difficulty: Znanje sets that for both forms, and the timers,
  hits and rewards are the same. It applies from the next crossword. A player who chose *Klasična križanka* keeps it
  (`zg-kolo`).
- *PROPOSED, for the Game Director:* the wheel as the default on computers too (until now computers opened the typed
  crossword), and *Oboje* taking turns rather than choosing at random.
- **The bosses' health-bar events (0.23.0) follow the choice too** (Game Director, 28 Nov 2026: "If in settings the
  user selects the crossword, they will get the crossword. But we are putting the circle letter as a default."): on the
  wheel by default, a **typed crossword with clues** under *Klasična križanka*, and under *Oboje* they take their turn.
  The typed event keeps the event's title, the boss strip (health bars, time, next blow, the party) in place of the
  timer bar, no way out, each word's share of the bar and the rest of it when solved. *PROPOSED (built):* it is
  lock-sized (4 everyday words by Znanje, never a geslo); the key word is the ★ word only where a theme or the clue
  banks already have a clue for it (OGENJ, GRAD, KOVAČ, ZEMLJA, MEDVED, SONCE, VETER, BURJA, ZMAJ; no clues were made
  up for POVODNI, MOŽ, STRELA, NEVIHTA, JEKLO, VRETENO, ŽIVINA, ZARJA); in Mirni način the blow comes after every third
  word solved; it explains itself the first time (*Preizkušnja: križanka*).

**Kako igrati**
- A *Kolo* slide before *Križanka* (now *Klasična križanka*, with a line on where to choose it), and the wheel's controls
  for computers (letters, Enter, Backspace, the space bar shuffles, `?` reveals) and phones.

**Tests:** `tests/wheel.test.js` (28 checks) covers Zaseda's and the locks' wheels on every Znanje, the default on a
computer, *Klasična križanka* and *Oboje*, the Vrtinec lock's clock, intro and URŠKA (opened by the test), Zaseda's hit on every enemy and its clock
running out, Zmajeva uganka's *Predaj se*, and the three choices in Nastavitve. `tests/desktop.test.js` plays the
zagovor and Zaseda on the wheel by keyboard (main's Lintvern event check, on the wheel, is kept); `tests/levels.test.js` checks the clues with
*Klasična križanka*; `tests/menu.test.js` counts six slides. `tests/bosses.test.js` (20 checks, 6 new): the event on the
wheel by default, typed under *Klasična križanka* (strip, no way out, the phone keyboard; solved on a computer's keyboard;
Mirni način's blow), *Oboje* taking turns; its "a minute" check now reads the event's length, not the running clock,
which had sometimes ticked to 59 s before it was read.

**Izhod from the pause window leaves at once (was PR #53, 0.22.1)**
- **Fix:** *Izhod* in the pause window opened its question (*Izhod* / *Nazaj na premor*) underneath the pause
  window, so *Nadaljuj* had to be pressed first to reach it. Game Director, 28 Nov 2026: from the pause window
  *Izhod* now goes straight to the start screen. A battle left midway still starts again from its beginning.
- The pause window shows where the game last saved (*»Napredek je shranjen po zadnji zmagi – Peca.«*) under its
  buttons, since the question that used to say it is gone.
- *Izhod* on the road still asks first, as does the Android back button there.
- The question's window is now stacked above the pause window, should it ever be opened from there again.
- Tests: `tests/save.test.js` (27 checks).

## 0.25.0 — 28 Nov 2026 · zaprta alfa · the folk backgrounds for everyone

Branch `feat/folk-backgrounds-default`, stacked on PR #48 (0.24.0). Game Director, 28 Nov 2026: "remove the kakovost
slik → visoka and keep the high fidelity as the default one; we can keep the low fidelity pics in the repo for now".

- **Codex's folk parallax backgrounds are everyone's default**, in all ten regions (variant B of each region's test in
  `data/backgrounds.json`; `bgDefault` in `src/backgrounds.js`). An old stored choice (`zg-fidelity`) is ignored.
- ***Nastavitve → Razvoj → Kakovost slik* is gone.**
- The earlier pixel backgrounds (A, `tools/art_extra.py`) stay in the repository and in the build: `?ozadje=A` still
  previews them, and a region without a pack falls back to them. A/B tests (`live: true`) still work if one is run.
- Ptuj's folk pack now uses the winter redraw as variant B. The summer masters remain in the original parallax study;
  the snowy pixel-art scene and companion pack remain available as A and D previews.
- Tests: `backgrounds.test.js` (41 checks: the folk default, an old stored choice ignored, `?ozadje=A` and `D`, no
  setting in Nastavitve, Krpan's pixel sprite over every background); `achievements.test.js` checks the painted cards
  over both backgrounds.

## 0.24.0 — 28 Nov 2026 · zaprta alfa · achievement toasts on the right, skill cards revealed, cards over the whole screen

Branch `feat/achievement-toasts-cards`, stacked on PR #47 (0.23.0). Game Director, 28 Nov 2026.

- **Toasts:** one at a time, **three seconds** at most, then the next takes **the same place**, so no letters are
  covered; on a **phone at the top, in the middle**, on a computer at the middle of the right side; a **thick border
  all round** in the tier's colour; taps go through. Each shows its medal or the card's painting, the kind, the title
  and the tier or hero; the sentence is the toast's label for screen readers. Other toasts keep the bottom of the
  screen. (The first take the same day was a column of three on the right side.)
- **The end of a journey lists everything it unlocked:** the ending (the Lintvern won) and the new **Pot se je
  končala** after a journey's last lost battle (only when something was unlocked; otherwise the menu, as before).
  Each tile opens its card; the list is kept in the journey's save (`run.got`).
- **Native achievements everywhere, with our images; the platforms' own pop-ups replace ours** (Game Director): the
  toast above stays for players not signed in to Google Play Games or Game Center and in the browser prototype;
  *Dosežki* keeps showing the game's own achievements; the catalogue and its rules carry over to Godot. Recorded in
  `docs/achievements-platforms.md` and `docs/platform-roadmap.md`; icon sizes for Apple, Google and Steam in
  `docs/achievement-art-spec.md` and the Codex backlog.
- **A skill's card is won when the skill is learned at a well or on a signpost** (Game Director: skills are hardly
  looked at in a battle), and a hero's first skill's card when the hero starts or joins a journey; it **flashes in** at
  once — a burst of light, the card spins in, a shine runs over it, the level-up chorus; several come one after another,
  and never during a puzzle. Supersedes 25 Nov ("the first time it fires in a battle").
- **One card over the whole screen** (`cardViewer`): a tap (Space, Enter) turns it over to its back — the skill at each
  stopnja and when it was won; **✕ Zapri** on top or Esc closes it. The hero screen's *Karte veščin*, *Liki in karte*
  and **every achievement in *Dosežki*** open this way, without the effects (an achievement: its medal in front, what
  it asks and how far you are behind). Reduced motion turns the effects off.
- Research: native achievements on Google Play, Apple Game Center and Steam, and what makes achievements work —
  `docs/achievements-platforms.md`.
- Tests: `achievements.test.js` (35 checks) covers one toast at a time for three seconds in the same place, the phone
  position and border, the first skills' cards on starting and joining, a card flashing in as a skill is learned (none
  for raising a known skill), the turned card, an achievement as a card, the journey's record, the ending's list and
  Pot se je končala. `tests/harness.js` switches the reveal off unless a test asks for it
  (`openGame({ reveals: true })`, kept across reloads), as it does with the puzzle intros.

## 0.23.0 — 28 Nov 2026 · zaprta alfa · bosses and mini-bosses in health bars, with timed letter-wheel events

Branch `feat/boss-bars-events`, stacked on PR #46 (`review/folk-backgrounds`, 0.22.0). Game Director, 24 Nov and
28 Nov 2026: "implement bosses and minibosses (gods including) multiple healthbars and minigames"
(`docs/progression-design.md` §12, `docs/combat-system.md` §3a).

- **Health bars:** the gods as challengers and Povodni mož have two, the Lintvern three. The bar under a boss shows one
  segment per bar and a gold mark where each event starts; it drains as one bar, from the right (Game Director, 28 Nov).
- **Events (*Preizkušnja*):** the letter mesh takes a boss to the middle of a bar; there a one-minute event opens on the
  letter wheel (Kolo črk) — *Vrtinec* (POVODNI, MOŽ), *Ognjeni vihar* (ZMAJ, OGENJ, GRAD), a god's third skill (Perun's
  *Nevihta*: STRELA, NEVIHTA …). Its words take the rest of the bar, the last event lands the last blow. Over the wheel:
  the boss's bars, the time, the next blow and the party's health; no ✕, the ? opens the rules.
- While an event lasts the boss **strikes every hero every 15 s** (0.3 × attack; a god with their special), only the
  event's words hurt it and the other enemies wait. **Mirni način:** no clock, a blow every third word sent.
- If the minute runs out, the rest of the bar is fought on the mesh; an event never opens over the zagovor, it waits.
- PROPOSED with the build: the events replace Povodni mož's lock crossword and the Lintvern's *Zmajeva uganka*;
  Povodni mož's third move is now *Poplava*; the Lintvern enrages after his second event, never inside it.
- *Nasprotniki* shows a boss's event among its attacks and how many health bars it has; texts of the Ljubljanica and
  Ljubljanski grad battles and the gallery updated.
- Tests: `tests/bosses.test.js` (new, 15 checks); the desktop walk-through types the Lintvern's second event on the
  wheel; balance and achievement tests mark the Lintvern's events as played where they test other things. The
  simulator's bot plays events on the wheel and can override `BOSS_EVENT` (balance table in §12).

## 0.22.0 — 27 Nov 2026 · zaprta alfa · ten folk parallax backgrounds for review, measured on phones; the phone's tip behind a ? button; a clearer hero picker; phone review fixes; gold from chests, remedies

Branch `review/folk-backgrounds`: PRs #40, #41, #43, #44 and #45 (Codex's four later parallax studies and their runtime
packs) and #42 (0.21.0, below) in one pull request for the Game Director to confirm. Those six PRs are closed in
favour of it.

**Four more folk backgrounds as variant B (preview only)**
- **Piranske soline, Predjamski grad, Ljubljansko barje and Ljubljanski grad** get Codex's folk packs as variant B
  (`?ozadje=B` or *Kakovost slik → Visoka*), like the six regions of 0.19.0. Their tests stay off (`live: false`):
  nobody is assigned a variant, everyone else sees A. All ten regions now have one. About +3.4 MB of WebP in the build.
- **Speeds reviewed (PROPOSED, for the Game Director):** nothing in front of a layer moves slower than it, and things
  that stand on one another move together.
  - Piran: the sea and the salt pans were one picture at 0.50 that slid behind the far shore (0.24) and the house
    (0.32). `tools/art_folk_parallax.py` cuts it along the shore: the sea at 0.20 behind the shore, the pans at 0.50
    in front of it. The house and its shore move together at 0.28; the sun moves with the sky (0.02).
  - Predjama: the Lokva moves with the cliff it falls from (0.38, not 0.42).
  - Barje: the willows and pile dwellings move with their channels (0.46, not 0.38).
  - Ljubljanski grad: the edge trees, behind the lane at its far edge, move with it (1.0, not 1.08).
  - The four packs' clouds drift at −1.2 px/s like the other six (Codex's −0.2 to −0.5 barely moved on a phone).
- **Fix:** on Barje a wedge of dawn sky showed down to the lane where the reed channels repeated (an island with
  tapered ends). Each copy's end now overlaps the next copy's start (`wrap` in the export tool).
- **Fix:** the export tool wrote Windows paths (`docs\art-benchmarks\…`) into four manifests, which broke
  `--check` elsewhere; paths are written with `/` and read either way.

**Measured on phones while the party runs**
- **New `tests/parallax-phone.test.js`:** the ten packs on 360×640, 390×844, 412×915 and 844×390 (a phone on its
  side), with the game itself walking the party at the start, middle and end of each region and every frame read:
  each tiling layer moves by the walked distance × its speed (±1 px rounding); chests, enemies, wells and the signpost
  keep their place on the painted lane; the heroes stay put, run, and keep their feet on the lane, whose top never
  jumps; front layers never cover a foot; no hole behind the layers on the road or in battle; tiles are seamless and
  ground and water bands repeat without a gap; standing still or in battle only the clouds move, at their rate.
- `tests/parallax.test.js` now covers all ten regions and checks that layers standing on one another share a speed.

**The coach tip on a phone is a ? button**
- Game Director, 27 Nov 2026: in a battle on a phone the *Namig* tip no longer covers the sky of the scene. It is a
  round **?** button in the scene's top-left corner. A tap opens the tip as a popover; a tap anywhere outside closes
  it again, and that tap still does what it does there (picks a letter, chooses an enemy). The button toggles it too.
- A new tip (the next one after the first word, and so on) marks the button with a gold dot until it is opened
  (it pulses three times; still under reduced motion).
- The letter grid never moves for it. On a desktop the tip keeps its row under the word bar. *Knjižni molj* has no tips
  and no button, as before.

**Martin Krpan's high-fidelity pack is discarded completely**
- Game Director, 27 Nov 2026: Krpan is pixel art only. On top of 0.21.0 (the pack out of the game), its files leave
  the repository: the pose atlases, the 48 × 48 frames, the sheet and strip, the previews and the asset review.
  `art/manifests/martin-krpan.json` keeps only the mare-lift folk illustration and says where the pack is in Git
  history (`main` at 99c2d99). His painted skill cards are a separate pack and stay.

**Phone review fixes (Game Director, 27 Nov 2026, afternoon)**
- **Whose letters are whose:** a hero's letters in the mesh now take the colour of the hero's **place in the party**,
  not the hero's own colour: **red, green and blue** (a violet fourth for practice battles and old saves of four).
  Erazem and Kralj Matjaž were two reds and Kresnik a pale gold. A **diamond** of the same colour stands under each hero
  in battle, beside the level; the word chips, the proposals' dots, *Junaki in barve*, the skill screen's dots and the
  tutorial figures use it too. The colours stay clear of the mesh's own (the gold hint and šumnik dot, the mint path,
  the teal flood). `SLOT_C` and `ownC` in `src/game.js`.
- **Premor is a game menu:** a tall panel (about 85 % of a phone's height), everything centred, the buttons in one column
  of equal width with *Nadaljuj* first, the sound settings at the foot.
- **No slice floats over the lane:** on seven folk packs the sky and far hills showed between a slice (the forest, the
  lake, the salt pans, the channels, edge trees) and the lane. The export tool grounds those slices (`floor`): the gap
  under their paint is filled with their own floor colour down under the lane's edge. Measured over many scroll
  positions in `tests/parallax.test.js` (from up to 96 % of columns to under 0.5 %).
- **Triglav's floating spruces** are now near trees the party walks past: larger, blurred, their trunks below the frame,
  in front of the party at 1.35; on the road only, never in battle, faded while the party stands at a stop.
- **The locked chest** says one line, *Pred teboj se pojavi zakladna skrinja. Jo znaš odpreti?* (its rules are in its
  *Kako se igra*); Malček's clue stays under it as *Namig: …*. The chest picture was squeezed narrow by the text beside
  it and keeps its square shape now.
- **Skill cards** (*Veščine*) have a full border in the hero's colour around the whole card, dashed while the skill is
  not learned (it was a coloured left edge).
- **The role tags** (*Napadalec*, *Zdravilec* …) show only in the chosen hero's details on *Kdo gre na pot?*, not on the
  cards in the list or in *Dosežki in junaki*.
- **Painted bases and passing trees in every wood (Game Director, evening):** the grounded slices' bases are no
  longer a flat colour but continue each slice's own painting (forest undergrowth, lake water, reeds, tree trunks),
  shaded a little, painted on the finished tile so they wrap the way it repeats. **Peca, Trnovski gozd and Ljubljanski
  grad** get passing trees like Triglav's: Triglav's whole tree clumps, mirrored and graded to each region's light
  (moonlit for Trnovski gozd, sunset for Ljubljanski grad), until Codex paints their own. Export tool options `flip`,
  `tint` and `study`; `tests/parallax.test.js` checks the passing trees in all four regions.
- **Round sun, square castle:** Piranske soline, Predjamski grad and Ljubljansko barje were placed at Codex's preview
  boxes, 1.3 times wider than tall, so the sun, Predjama's castle, the salt worker's house and Barje's pile dwellings
  were stretched. They are 1:1 now, like Trnovski gozd and Ljubljanski grad.
- **Pokloni se** replaces *Pomoli se* on the shrines (*Kdor se tu pokloni …*, *Če se pokloniš …*): a bow before the
  god's idol, shorter and plainer than a prayer. The gods' answers still say *molitev* (OPEN, for the Game Director).
- **For Codex:** `docs/art-workflow/FOLK_PARALLAX_CORRECTIONS_SPEC.md` asks for real bases under seven slices, passing
  trees for three woods, seamless edge trees in Gozd and Grad, and the Ptuj, Peca and Ljubljanica strips repainted at
  their in-game shape. The tool's stand-ins stay until then.
- **New `tests/screens.test.js`** (15 checks): the three letter colours by place and far apart on the colour wheel, the
  diamonds, Premor's column, the skill cards' borders and dots, the chest's line and shape, the remedies (below).
  `tests/parallax.test.js` measures floating slices and the passing trees; the "front layers never cover a foot" rules
  leave passing trees out.

**The Game Director's answers (28 Nov 2026)**
- **Poklon, not molitev:** the gods answer a bow (*»Zagrmelo je. Tvoj poklon je sprejet. …«*); no player-facing
  *molitev* is left on the shrines (*pokloni pred bogovi*).
- **Stribog** shuffled the letter mesh with every blow (gods strike only with their special). He now blows two gusts,
  *Sapica* (0.6× on everyone, the letters stay), between his storms (*Vihar*, 0.75× on everyone and the mesh
  shuffled). The other gods are unchanged.
- **Kolo črk confirmed:** the wheel on phones and the typed crossword on computers, the extra word's weak hit and the
  per-Znanje values.
- **Codex:** the scenes spec has its answers (Ljubljanica along the left bank; the Tromostovje seen from the background
  only; Ljubljanski grad inside the walls, in the courtyard, rewritten as its own scene). New
  `docs/art-workflow/CODEX_ART_BACKLOG.md` lists everything the game still lacks, in order: the three scenes, the
  corrections to seven packs, 24 skill cards (Zeleni Jurij, Peter Klepec, the six gods), five enemy sprites that borrow
  another's (Vešča, Perkmandeljc, Pesjan, Zmajček, Zmajev mladič as the olm), 15 story cards and 60 achievement icons.

**The ending is a victory (Game Director, 27 Nov 2026, evening)**
- *Ljubljana je rešena!* in gold, with confetti in the folk colours. The party stands close up (about 100 px a hero on a
  phone, up to 192 on a computer) and **cheers**: each hero hops in turn over a glow of their colour; a fallen hero gets
  up for it.
- **Tapping a hero** shows the skills they learned, with their stopnja (★), the ones not learned yet, and their **three
  hardest hits** of the journey (damage, skill and word), noted from the battle cards.
- **The longest words** of the journey (letter mesh and crosswords, six at most) replace the list of items.
- At the bottom, centred and one under the other, **Nova pot** (the setup of a new journey, `Enter`) and **Nazaj na
  meni** (`Esc`), like a game's last screen. `Nova pot` used to lead to the start menu.
  `tests/screens.test.js` checks the cheer, the words, a hero's details and the two buttons.

**Dosežki in junaki in three tabs (Game Director, 27 Nov 2026, evening)**
- The page has tabs: **Dosežki** (first), **Junaki** and the new **Nasprotniki**, one shown at a time (← → move between
  them). The way back from a hero's card lands on Junaki.
- **Nasprotniki** uses the same view as Junaki: all eleven enemies in road order, known once beaten on a journey (the
  achievements' counters), *???* before. A chosen enemy shows its sprite (a boss with its crown), its health, how often
  it was beaten, its attacks and the regions where it is met, all from the game's data. `tests/menu.test.js` checks it.

**A crown for the boss (Game Director, 27 Nov 2026, evening)**
- "The word Šef is not fitting": a boss on the road has no caption any more, but a small pixel-art gold crown floats
  over its head, bobbing gently (still with reduced motion). It wears it in battle too, until it falls, and the battle's
  title says *Bitka* like any other. `tests/screens.test.js` checks it.

**Kolo črk: the zagovor on a letter wheel (Game Director, 27 Nov 2026, evening)**
- The zagovor's crossword in the Wordscapes style decided on 24 Nov: a wheel of 7 letters, the grid only shows
  progress, no clues. Drag over the letters and let go (or tap them and the last one again; type and Enter on a
  computer); ⟳ shuffles. The key word of the zagovor (PERUN, KRESNIK, MOKOŠ …) is always on the wheel and in the grid;
  the other words are base forms of everyday words from the same letters.
- **Fewer words on the wheel, harder:** Malček gets the richest of 36 wheels (about 33 words, 30 % of the letters
  shown), Učenjak a middle one (about 18), Knjižni molj the poorest that still fills the grid (about 9, none shown).
  A real word that is not in the grid is an extra word: a weak hit, once. Values PROPOSED.
- Phones open the wheel, computers the typed crossword (PROPOSED); *Nastavitve → Križanka zagovora* switches it on any
  device. The other crosswords stay typed. `src/wheel.js`; `tests/wheel.test.js` (19 checks); the phone and keyword
  tests keep testing the typed crossword.
- **Compact (Game Director, 20:54):** the wheel takes no space for rules. One short row says *Zagovor* and its title,
  with **?** (the wheel's *Kako se igra*, over the puzzle, clock stopped; a gold dot until it has been opened) and **✕**
  (cancel; the power stays). The word bar under the scene is hidden while the wheel is open, and the word being made
  sits between *Razkrij* and the count of words left, in one row over the wheel.

**Mojster veščine (Game Director, 27 Nov 2026, evening)**
- A new silver achievement in *Druščina*: the first time a hero uses a skill at its highest stopnja (3) in a journey
  battle, *Dosežek: Mojster veščine* pops up. Practice battles and test mode do not count, as for every achievement.
  60 achievements now; its icon is listed in `docs/achievement-art-spec.md` for Codex.
- The achievements stay the game's own (in `zg-dosezki`, the same on every platform). Google Play Games and Steam
  achievements can mirror them later (`docs/achievements-design.md`); nothing Android-specific is needed for them.

**Predjamski grad and Ljubljanica (Game Director, 27 Nov 2026, evening)**
- **Predjama's cliff is part of a mountain:** the castle's cliff no longer stands alone on a meadow. A forested karst
  mountain moves and repeats with it: its summit always lies behind the cliff, its slopes run off both ways to a
  valley, and behind them far mountains in the evening haze and the karst ridge. Stand-in made by the export tool from
  Peca's mountain (cropped at its summit and mirrored there, warmed) and Triglav's foothills (hazed), until Codex
  paints Predjama's own. Export tool options `cols`, `haze` and `span`.
- **Ljubljanica has one castle and a bridge with two ends:** the town strip (houses, the Franciscan church, the castle
  on its hill) was joined to its mirror image, so the castle stood twice side by side; it now tiles wall to wall as
  Codex painted it. The bridge was mirrored into an arcade without end and shown 1.86 × too wide: it now stands alone at
  its painted proportions every three view widths, its ends on a stone quay taken from Codex's clean plate, the river in
  front of its piers. Stand-ins until Codex's new Ljubljanica.
- **For Codex:** `docs/art-workflow/FOLK_PARALLAX_SCENES_SPEC.md` recomposes three scenes: Ljubljanica along one river
  bank with the castle as the slowest layer and the Tromostovje once, at the last stop before Povodni mož; Ljubljanski
  grad at the castle's walls instead of a view of the castle; Predjama's own karst mountain. Three open questions for
  the Game Director at its end.
- `tests/parallax.test.js`: Predjama's mountain repeats with the cliff, its summit always behind it and mountain in every
  column; Ljubljanica's one castle per stretch and a bridge standing alone on the quay. `ZG_REGIONS=predjama,…` measures
  only some regions.

**The pedlar, gold and remedies (Game Director, 27 Nov 2026, evening)**
- **The pedlar shows four things at most, each sold once:** one remedy, two potions or poisons and one relic the party
  does not have (it showed six, and potions could be bought again and again). A bought thing says *prodano*.
- **Gold comes from chests:** a whole chest pays 35–50 gold (was 15–25), a chest opened a little up to 40 by its share.
  A won battle pays 1 gold an enemy and 5 a boss (it was 4 + a share of the enemy's XP, about 7–25 a fight: battles
  brought some 500–650 gold a journey, chests about 120). Rock slides pay none (3 a rock). `BATTLE_GOLD`, `BOSS_GOLD`
  in `src/journey.js`, `CHEST_GOLD` in `src/game.js`. Gold reads *1 zlatnik, 2 zlatnika, 3 zlatniki, 5 zlatnikov*.
- **Remedies (new, `kind: "heal"` in `data/world.json`):** *Zeliščni čaj* (15, gives back 40 % health) and *Arnikino
  mazilo* (30, all of it). In *Torba* the player picks a remedy and then the hero, any time outside a battle; only
  heroes who are hurt and standing can be picked, the road's health cards update at once. In a battle the button says
  *po bitki*. The pedlar always has one and chests can hold one. Names, prices and amounts PROPOSED.
- `tests/journey.test.js`: the pedlar's four things and *prodano*, a battle's small gold, a chest's 35 or more.

**Kdo gre na pot? and the hero's card (Game Director, 27 Nov 2026)**
- **The hero picker** has no lead text any more. The chosen hero comes first, above the list, in one row on every
  screen: the sprite takes 40 %, the details 60 %. On a 360 px phone the sprite shrinks a little to fit its column
  instead of being cut.
- **The details:** the name; the hero's **role** with its icon and the health with a heart; who they are (*silak z
  Vrha*); **Napadi** as chips, with no arrows between them; **Posebni učinek** (*Posebni učinki* when there are
  more), which replaces *Največji napad*, in a few plain words with an icon each (*nasprotnik krvavi*, *zdravi
  družino*, *izmik in protinapad* …); and the hero's words as chips, *Njene besede* for the heroines.
- **Roles (PROPOSED, for the Game Director):** *Napadalec*, *Branilec*, *Zdravilec*, *Podpornik* and *Oviralec*, with
  the feminine forms for Lepa Vida, Ajdovska deklica and Mokoš. They come from the combat roles in the character
  specifications and what each kit does today: Krpan, Erazem, Klepec, Kresnik, Perun, Veles and Stribog *napad*;
  Ajda and Svarog *obramba*; Zeleni Jurij and Mokoš *zdravje*; Kralj Matjaž and Dažbog *podpora*; Kurent and Vida
  *ovira*. The role shows only in the chosen hero's details: the cards in the list and in *Dosežki in junaki* show
  just the sprite and the name (their old short description, e.g. *težek udar*, is gone). Data: `ROLES` and
  `PLAYSTYLE` in `src/game.js`.
- **New pixel icons** (`src/effects.js`, drawn like the attack and defence icons): a heart, healing, bleeding, poison,
  fire, an hourglass, an open padlock, a spark, a dodge, a stone, a hit on all, and the role icons (a sword, a shield,
  a banner).
- A hero tapped low in the list scrolls the details back into view at the top.
- **The hero's card** (after a battle, on meeting a hero, in *Dosežki in junaki*): the name was pushed up over the
  painting on phones, because the card had a fixed height and its plate overflowed. The front now sizes to the
  painting and its plate, and shows **only the name and the skills**, the name on the plate under the painting. Who
  the hero is (*vitez iz Predjame · meč, češnje, izmik*) moved to the **back** of the card, above the story.
- **New `tests/picker.test.js`** (24 checks): no lead text, the hero above the list, 40/60 in one row on a desktop
  and at 360 and 412 px with the sprite whole, chips without arrows, effects with icons, the roles and their feminine
  forms, no role on the list's cards, and the card's name on its plate under the painting at all three widths.

## 0.21.0 — 26 Nov 2026 · zaprta alfa · Kakovost slik is about the backgrounds only

Branch `art/krpan-pixel-sprite` (PR #42). Decided by the Game Director on 25 Nov (heroes and enemies use simple pixel
sprites) and 26 Nov (*Visoka* shows only the difference in the backgrounds; the painted skill cards become the default
everywhere, with an empty board and ??? where a card is missing).

**Martin Krpan is pixel art again**
- **Martin Krpan in *Kakovost slik → Visoka*** draws the pixel sprite every other quality already showed (the one in
  `SPRITES`), with the early-handheld lunge for his attacks. Codex's 48 × 48 sheet (idle, the skill sequences,
  running, victory, the kneel) is no longer in the game.
- **His skills are unchanged:** Lipov kij, Kmečka moč (ranks 1–3) and Mesarica keep their damage, targets, bleed and
  ranks (`src/progression.js`).
- **Removed:** the hero-sheet path (`data/hero-art.json`, its part of `build.py`, `spriteEl` / `attackAnim` frames,
  the victory salute, `.spr.hi` in `game.css`) and its two offline tools (`tools/art_hero_pack.py`,
  `tools/art_krpan_salt_throw.py`). Codex's Krpan pack stays in `art/` as archived source art; it is not built in.
  The single-file build is about 30 KB smaller.

**The painted skill cards are the default**
- **In battle a hero's skill shows Codex's painted card in every quality** (*Samodejno*, *Visoka*, *Nizka*). The A/B
  test against the hand-made SVG boards is over: `cardTest` left `data/backgrounds.json`, `?karte=` is gone and the
  tester statistics no longer carry `karte=`.
- **A skill without a painting yet shows an empty board with ???** under its usual caption (name, word, value). Today
  that is Perun, Svarog, Veles, Mokoš, Dažbog, Stribog, Zeleni Jurij and Peter Klepec; Krpan, Kurent, Kresnik, Kralj
  Matjaž, Erazem, Lepa Vida and Ajdovska deklica have all three paintings.
- **The hero screen's *Karte veščin* is on every hero now.** A hero without paintings shows three ??? boards
  (*Veščina 1 · karta še nastaja*); collecting works as in 0.19.0 for the painted ones.
- **Enemies keep their hand-made boards**, gods fought at a shrine included.
- *Liki in karte* plays each hero's skills as the party shows them and lists the painting or ??? under each hero.
- *Nastavitve → Razvoj → Kakovost slik* now says it changes only the backgrounds.

**Tests**
- `tests/backgrounds.test.js`: Krpan draws the same pixel sprite in all three qualities and lunges for every skill.
- `tests/achievements.test.js`: the painting by default and with *Nizka* and *Visoka*; ??? boards for Zeleni Jurij in
  battle cards, on his hero screen and in the gallery; Mora keeps her SVG board; no `karte=` in the statistics. The
  test word now goes through a hero's letters, and the quality check runs in the gallery, which fixes two checks that
  failed now and then when a word hit no hero or the first battle had already ended.

## 0.20.0 — 25 Nov 2026 · zaprta alfa · A party of three, two shrines, three enemies on screen

Branch `feat/party-three-gods-queue` (PR #39). Prepared on 24 Nov as 0.18.0; it merged after 0.19.0 (PR #38), so it
is released as 0.20.0 and there is no 0.18.0. Decided by the Game Director on 24 Nov. Details: `docs/progression-design.md`
§2 and §2a, `docs/combat-system.md` §3. Not balance-tested beyond a short simulator run (below).

- **A party of three at most** (four before). A journey still meets three heroes, so the third meeting asks whom to
  leave. A save with four heroes still loads and keeps them until one leaves.
- **Two shrines a journey** (three before), at random and never in the last region. **Each can be prayed at**, so
  two gifts can stack (one prayer a journey before).
- **The god wants a fair fight.** The party no longer rests before the god comes: the god heals every hero to full,
  the fallen too, and skill points can be spent (*Veščine*) before the battle.
- **Winning:** the god heals everyone again, gives 250 XP and is unlocked; the gift stays **to the end of this
  journey only** (it no longer carries into the next journey; a stored one is forgotten).
- **Losing never ends the journey,** on any Znanje, and uses no second chance: the god leaves, every hero is as
  healthy as they came, and the gift goes out once the next region is behind the party.
- **At most three enemies on screen.** More can wait in line; one steps into a fallen enemy's place after 2.5 s, or
  at once when the last one on screen falls. The Lintvern's enraged wyverns wait in line instead of making five.
- Docs: the wheel-križanka decisions (§11.4) and the bosses' health bars and timed wheel events (§12), not built yet.
- **With 0.19.0:** the achievements already count a full party as three (*Družina ostane skupaj*, the secrets), and
  *Brez božjega daru* counts a gift used from either shrine.

## 0.19.0 — 25 Nov 2026 · zaprta alfa · Folk skill cards, achievements and folk parallax backgrounds

PR #38 (branch `codex/folk-skill-cards`, with `Folk-art-BGs`). It merged before PR #39 (a party of three), which was
prepared as 0.18.0 and came out as 0.20.0. Codex's art only: nothing in this release is drawn by Claude; the PNG masters are unchanged
and the game uses resized WebP copies. Decisions of 25 Nov by the Game Director.

- **Codex's painted skill cards in battle**, as an **A/B test like the backgrounds**: half the testers see the
  paintings on the battle cards (B), half the hand-made boards (A). *Kakovost slik → Visoka* always shows the
  paintings, *Nizka* the boards; `?karte=B` previews them. 21 cards for Krpan, Kurent, Kresnik, Kralj Matjaž, Erazem,
  Lepa Vida and Ajdovska deklica (one 768×512 WebP each, `tools/art_skill_cards.py`).
- **Skill cards are collected**: the first time a skill fires in a real journey battle (not practice, not test mode),
  its card joins the collection and a short toast says *Nova karta: Lipov kij (Martin Krpan)*. On the hero screen
  *Karte veščin* turns to the three cards (painted when collected, ??? otherwise); a tapped card opens full screen.
- **Achievements** (Codex's catalogue, updated for the party of three): 59 in six groups (*Besede, Pošasti, Pot,
  Druščina, Zgodbe, Skrivnost*), bronze, silver and gold, with progress bars (*Povodni mož: 4/10*) and two secrets.
  They count only real journeys, survive new journeys (*Ponastavi dosežke* clears them) and unlock with a short toast,
  never a dialog during a puzzle. Data in `data/achievements.json` (typed rules, for Godot later); icons are a
  placeholder roundel until Codex's pack exists.
- **Story cards**: a hero alive in the party when Lintvern falls earns their story card (15, one per hero, hidden
  while the hero is unknown). The pictures are still to be painted.
- **Folk parallax backgrounds for six regions** (Ptuj, Peca, Triglav, Bled, Trnovski gozd, Ljubljanica) from Codex's
  studies, as variant **B** of each region's background test (not live: preview with `?ozadje=B` or *Visoka*). On Ptuj
  the folk pack is B and the sunset pack moves to **E**. The speeds follow Codex's ratios against the walking lane
  (1.0), measured in a test; layers drawn over the lane move at least as fast as it (oak and spruces 1.1, flowers 1.15,
  near rocks 1.25), the Ljubljanica bridge at least as fast as its river. Layers that are not seamless tile as Codex's
  art joined to its mirror image. The lane follows the actors' feet in battle and never sinks below its painted place.
- **Piranske soline and Predjamski grad** use Codex's redrawn pixel backgrounds; Ljubljansko barje, Trnovski gozd,
  Ljubljanica and Ljubljanski grad have their own pixel backgrounds (`Folk-art-BGs`).
- **Build size:** `dist/index.html` 11.5 MB (4.4 MB in 0.17.0): +3.8 MB of background layers and +1.4 MB of cards
  as WebP, ×4/3 as base64.

## 0.17.0 — 20 Nov 2026 · zaprta alfa · Balance E: own levels, a harder road

Branch `feat/balance-e`. Decided by the Game Director on 20 Nov (the game was too easy: XP got out of hand and the
party went up a level nearly every battle); numbers from simulations of the built game. Details and tables:
`docs/progression-design.md` §4c.

- **Every hero levels on their own again, and more slowly.** A beaten enemy gives each hero standing their own attacks
  + damage on it + its level. Levels at 70 / 180 / 360 / 640 / 1000 / 1500 / 2200 / 3100 XP, **one point of their own**
  a level (balance D: one party level, three shared points). A hero who joins arrives at the level of the party's
  lowest hero, with the points of those levels. The battle log and result say what each hero got.
  **Healing and shields count as XP** (Game Director): one XP per point a hero heals (raising the fallen too), per
  point of shield they give, and per point of a blow Kralj Matjaž's shield or Ajdovska deklica's Varstvo takes off.
- **Skill points are spent only at a well and at the signpost at a region's end**, and only there are the skills shown:
  no Veščine after a battle, at shrines or at the pedlar, no Veščine button on the hero screens during a journey (the
  codex keeps it), and a hero with a point glows only at a well or a signpost.
- **Three battles in every region** from Peca to Ljubljanica (Ptuj keeps four), and **one event per region: a chest or
  a trap, never both** (a chest 60 / 45 / 30 % of the time by Znanje, else a rock slide or spikes; Ptuj's is a chest).
- **Enemies:** softer at Peca, Triglav and Trnovski gozd, steeper from Bled to the castle (health ×3.65 and attack
  ×2.0 at the end; D: ×3.0 and ×1.8). The Lintvern is the toughest enemy on every Znanje: 289 / 320 / 480 health by Znanje (D: 170 / 250 / 313).
- **Povodni mož and his vile** (Game Director): 260 health, hits 16 (221 / 260 / 390 by Znanje), less than the
  Lintvern. The vile beside him hit at ×0.75 and every third move one heals him for 8 % of his health (*Zdravilni
  val*), so they should fall first, as the Lintvern's wyverns should.
- **Skill texts, short** (Game Director, from the phone): stopnja 1 says what a skill does, stopnji 2 and 3 only what
  changes; time in words (*2 sekundi*, *5 sekund*); the dots are explained once; Kurent's texts rewritten (no dance,
  no "naslednji udarec").
- **Skill wording** (Game Director): the enemy is *nasprotnik* in its proper forms (no *cilj*, no *sovražnik* in
  skills), damage *za 4 točke*, delays *kasneje*. Stopnja 1 of every reviewed skill opens with a short line from the
  hero's legend (Pregon zime: *Kurentov ples privabi ostale kurente …*); stopnji 2 and 3 only change the numbers.
- **The god comes at the end of the region** (Game Director): after a prayer the god arrives before that region's
  signpost (the party rests first), not after the dragon. The shrines stand near the start of their regions, right
  after the first battle. Losing is losing a battle (Malček withdraws to the signpost; Učenjak and Knjižni molj end
  the journey); winning unlocks the god and the gift stays for this journey and the next. The god's lines no longer
  mention the castle. The balance bot now fights the god too.
- **Nasprotnik everywhere** (Game Director): the whole game calls the foe *nasprotnik*; the marker over the chosen
  foe reads *▼ izbran*. Only Peter Klepec's legend keeps *sovražniki* (the invaders he held off).
- **New: effect icons** (`src/effects.js`): crossed swords for attack, a shield for defence, green with an arrow up
  for stronger, red with an arrow down for weaker; the arrow is as big as the shield. In skill texts and battle cards, and above the heads of heroes and
  enemies for as long as the effect lasts.
  Knjižni molj: enemy health ×1.5 (D: ×1.25), up to +35 % health and 18 % quicker attacks by the castle (D: +15 / 10 %).
- **Measured** (the bot below, journeys won): Malček **55 %** at a word every 10 s (D: 98 %), Učenjak 49 % at 8 s
  (D: 95 %), Knjižni molj 36 % at 6 s (D: 96 %). In boss battles the bot strikes the helpers first.
- **New: `tools/sim/`**, a balance simulator. A bot plays whole journeys inside `dist/index.html` (headless Chrome)
  on the game's own clock, so every rule runs as built; only the player is a model (pace, word lengths, crosswords,
  chests and traps by chance). `node tools/sim/run.js tools/sim/plan.json`; results go to `tools/sim/out/` (ignored).
- Tester statistics: `raven=` and `tocke=` are now hero by hero (`raven=4/3/3`).
- Saves from 0.13.0–0.16.0 load: every hero keeps their level and the pooled points are shared out; chests and traps
  are planned when the save loads.
- **Art scope (Game Director, 20 Nov):** only the backgrounds are being enriched; the character designs stay as they
  are (`docs/concept-summary.md`, `docs/art-benchmarks/ART_PRODUCTION_BENCHMARK.md` §4).

## 0.16.0 — 20 Nov 2026

Branch `fix/post-34-integration`: the work Codex added at the end of #34, connected and checked.

- **The Ptuj road** (*Visoka*, summer and winter): the original cobbles at half size, on a thinner strip.
  - Stones are about 38 % of their old size (scale 0.5, as chosen on 19 Nov). Codex's redrawn `road-cobbles` were
    rejected on 20 Nov and are removed, with their generator and brief.
  - The road's top follows the characters, on every screen: on the road it reaches up to the heroes' necks, so their
    heads show against the water (about a third less road than before); in battle it starts just above the enemies'
    feet (they stand higher than the heroes), a little lower than before.
  - `tools/art_road_stack.py` makes the taller copy the small road needs from the original tile: more of its own
    cobble rows, joined along the mortar so no straight seam shows, still seamless sideways. Nothing is redrawn.
  - The WebP copies follow (`tools/art_bg_webp.py` now skips `previewOnly` layers and removes WebPs nothing draws).
- **Martin Krpan, Kmečka moč rank 2** (*Visoka*): Krpan throws the salt bags alone, without the mare (Game Director,
  20 Nov). The kneel when he is down is a little smaller than before (crouched).
  - **Fix:** both sat 1 px above the ground line every other frame stands on (an off-by-one in
    `tools/art_krpan_salt_throw.py`). Moved down 1 px; the art is otherwise unchanged.
  - **Fix:** the full-pack previews (`martin-krpan-sprite-preview.png`, `animation-preview.html`) still showed the
    mare; the manifest now points to them again, and the rank-2 previews stay as extra review files.
- **Fix:** `tools/art_hero_pack.py` compared pictures by their alpha channel only (Pillow's `getbbox` on RGBA), so a
  sheet whose colours changed could pass `--check`. It now compares every pixel.
- **Fix:** `dist/index.html` on `main` was built before Codex's last commits, so the game showed neither change.

## 0.15.0 — 17 Nov 2026 · zaprta alfa · Ptuj gets a second background for an A/B test
Branch `feat/ptuj-bg-ab`, with the Codex art pack (#33). Details: `docs/art-benchmarks/ptuj-background/INTEGRATION.md`.
- **Variant B is the Codex pack, *Ptuj — sončni zahod nad Dravo*** (`art/manifests/ptuj.json`): sunset sky,
  clouds, distant hills, the castle hill with Ptuj Castle, the town on the Drava, the river with its
  reflections and a road of big cobbles.
  - The pack leaves placement open, so `data/backgrounds.json` places its layers for the game's scene: a
    1672 × 560 view, the town and river moved up, the castle hill at Codex's 0.6 scale, and the road
    enlarged 1.3× to reach from 58 % of the scene to the bottom.
  - Every hero and enemy stands on the cobbles in battle and on the road. No pixel is changed.
- **Variant A, the snowy Ptuj in use, is unchanged**, and it is what players see: the A/B test is off
  (`live: false`). Turned on, each install keeps A or B (localStorage `zg-ab`). `?ozadje=B` previews B,
  and *Liki in karte → Ozadja* shows it.
- **Variant C, *Ptuj — večer ob Dravi*,** is Claude's pixel-art pack (`tools/art_ptuj_parallax.py`, 10
  layers, 25 KB). It is a preview only (`?ozadje=C`, share 0) and has its own id, so it never touches the
  Codex files.
- **Backgrounds in layers** (`src/backgrounds.js`):
  - Each layer moves at its own rate on the road, from the same centred framing as the battles.
  - The view covers short, wide scenes without side gaps, with the ground kept at the bottom.
  - Large pictures are shrunk smoothly, while pixel art keeps hard edges.
  - A foreground layer stands in front of the actors and under the battle UI.
  - Nothing drifts under reduced motion.
- **`build.py`** reads both manifest formats, takes placement from `data/backgrounds.json`, builds a pack
  in only when all its files are committed, and stops on a layer that contradicts its manifest.
- **Battle statistics name the background variant** (`ozadje-ptuj=A`, or `B(predogled)` for a preview).
  The consent text says so (*različica igre in ozadja*).
- **Size:** the Codex layers grow the single-file build from 2.7 MB to about 9 MB. Runtime-sized
  exports are an open question.
- GPT's reference sheet is committed as a reference only. New test file: `tests/backgrounds.test.js`
  (36 checks).
- **Combined seasonal pack (PR #34)**: sunset (B) and winter (D, the Kurent background, share 0) share one depth
  order. The shared bridge sits after the riverbank wall in both, and the outer-bank trees, the foreground
  rocks and the separate cloud strips are in. Winter stays a preview until the Game Director assigns it.
- **Fix:** the winter pack drew the bridge behind the sky, because the shared bridge came first in the manifest.
  `build.py` now orders every layer by where its id first appears in the manifest.
- **Fix:** castle hill in both packs was placed above the 560 px view and failed the build. Its y is now 0.
- **Nastavitve → Razvoj → Kakovost slik:** *Samodejno* (the default: the A/B test chooses, as before), *Visoka*
  (the Codex sunset pack, where the test would show A) or *Nizka* (the picture already in the game, variant A,
  where the test would show the sunset pack). Winter has no low picture yet, so it stays on its Codex pack.
  Stored in `zg-fidelity`. Martin Krpan's pictures are not yet part of the setting.
- **Size:** the half-size copies of the Codex layers are removed, with `tools/art_ptuj_lowfi.py`. They were not
  the low tier. The single-file build is 18 MB, down from 21.8 MB.
- **Readable labels in the scene (19 Nov, Game Director):** the HP numbers, rank tags and enemy names under the
  heroes and enemies have a 1 px dark outline. On snow (winter Ptuj and the picture already in the game) the grey
  numbers were almost invisible. Only labels on the scene change; the same numbers on dark panels stay as they were.
- **The Ptuj layers ship as WebP (19 Nov, Game Director):** the single-file build is **4.0 MB, down from 18.5 MB**.
  `tools/art_bg_webp.py` writes a quality-90 WebP of every layer into `webp/` next to its PNG export (11.5 MB of
  PNG becomes 0.9 MB for both seasons). Alpha stays exact, the road tile still joins without a seam, and side by
  side on a phone the scenes look the same. The PNG exports stay as the lossless masters for a PC build.
  - A pack opts in with `"webp": {"quality": 90}` in `data/backgrounds.json`. Each `webp/index.json` records which
    PNG a WebP was made from; when a PNG changes, `build.py` embeds that PNG instead and says to rerun the tool
    (`--check` lists stale ones). `build.py` still needs only the Python standard library.

- **Martin Krpan follows *Kakovost slik* too** (Codex pack `codex/martin-krpan-sprite-assets`, merged into this branch).
  - *Visoka* draws his Codex sprites; *Samodejno* and *Nizka* keep the sprite already in the game.
  - Every state has its own row in one 192 × 432 sheet (`martin-krpan-sheet.png/.json`, embedded by `build.py`):
    idle, Lipov kij, Kmečka moč R1 / R2 / R3, Mesarica, and the approved running, victory and downed poses.
  - **Running** loops while the party walks the road. **Victory** (a raised bare fist) plays once when the last
    enemy falls, before *Zmaga!*. **Downed** holds the kneel, greyed like every fallen hero, in battle, on the road
    and on his hero screen. Reduced motion shows each state's first frame.
  - **Fix:** the first export of running, victory and downed fitted every frame to 44 px on its own. Krpan grew
    by about a quarter when he ran or cheered, the run lost its bob, and the kneel stood taller than idle. They are
    re-exported from the same atlases at the pack's scale. The poses are unchanged.
- **Hero sprites are data, ready for the rest of the roster:** `data/hero-art.json` names each hero's pack and
  which sequence the game plays for idle, running, victory, down and each skill rank. `tools/art_hero_pack.py`
  exports frames from the source atlases, packs the sheet, writes the review previews and validates a pack
  (`--check`). It replaces `tools/art_krpan_sheet.py` and Codex's two Krpan exporters (`.ps1` and `.py`). The
  convention for the next heroes is `docs/art-benchmarks/hero-sprites/README.md`; for the next regions,
  `docs/art-benchmarks/region-backgrounds/README.md`.
- **Removed as redundant** (17.5 MB): byte-identical copies (`previews/…/ptuj/assembled.*` = `sunset-assembled.*`;
  the mare-lift export = its source), the PNG twins of the JPG previews, two old previews in
  `art/source/environments/ptuj/`, the three Krpan-only tools and `docs/collaboration/GITHUB_WRITE_PERMISSION_TEST.md`.
- **Krpan's skills are now the reviewed ones** (a reviewed hero, like Kurent or Kresnik; `src/progression.js`),
  replacing Zamah, Kobilica and Lipov kij:
  - **Lipov kij** 10 / 16 / 20.
  - **Kmečka moč** (Game Director, 18 Nov): rank 1 two punches of 8, rank 2 the sacks for 20 at one enemy, rank 3 the
    boulder for 22 split between up to two enemies.
  - **Mesarica** 10 / 14 / 20 and a bleed of 2 a second for 2 / 3 / 4 s, as in the specification. A bleed and a burn
    share the enemy's one damage-over-time slot.
  - Balance impact is untested: Krpan is the main starting hero and his old attacks (7 / 18 / 38, the last one
    stunning) are gone.

## 0.14.0 — 17 Nov 2026 · zaprta alfa · Znanje cards fold their details
- **Nova pot:** each Znanje card shows its figure, name and one line. What losing and a fallen hero
  mean is folded behind **Podrobnosti** beside the *Znanje* heading; it opens all three cards at once
  (they can be compared and the row keeps one height) and picks none. *Skrij podrobnosti* folds them
  again. The toggle sits outside the cards, so it never changes the chosen Znanje.
- `tests/menu.test.js`: folded by default, one toggle opens all three, Enter on it stays on Nova pot.

## 0.13.0 — 17 Nov 2026 · zaprta alfa · balance D: the party levels together, a difficulty curve, a new Lintvern
Branch `feat/balance-d`, from the balance simulations of 16–17 Nov (version D of four compared). The working
balance until monsters and gods are reviewed. Saves from 0.12.0 still load. Details: `docs/progression-design.md` §4b.
- **The party levels together.** Experience from every beaten enemy (all heroes' attacks + damage + its level)
  goes to the party; each level puts **three skill points in a shared pool** that any hero can spend, and
  heals the heroes standing. New levels at 45 / 110 / 220 / 360 / 540 / 760 / 1020 / 1350 XP. A hero who
  joins arrives at the party's level. Points can now also be spent on the hero screen **right after a
  battle** (*Veščine · N točke*). A saved journey keeps its best hero's XP and pools every unspent point.
- **Skills fire together** for the five reviewed heroes: two of their letters fire skills 1 and 2, three fire
  all three, each at its own rank. Learning a skill never makes a word weaker any more.
- **Ptuj has four battles** (1, 1, 2 and 2 enemies), so the party reaches Peca at level 3 with six points.
  **Ptuj is the same on every Znanje, and losing there never ends the journey.**
- **Enemies follow a curve:** more health and attack region by region (Peca a little easier than before,
  about ×3 health by the castle), **a third enemy from Bled** with three or more heroes, **strong enemies**
  (*Silni / Silna …*, marked on the road) in about two battles in five from Trnovski gozd, never two
  Pesjani at once. **Knjižni molj** grows a little stronger and quicker towards the end.
- **Znanje:** on **Učenjak** the fallen get up with half health when a region ends; on **Malček** the
  last battle can always be tried once more.
- **Bosses:** **Povodni mož** 240 health, hits 12, with two vodne vile. **The Lintvern** has three attacks:
  *Kremplji* (a scratch), *Topot* (hits everyone and knocks heroes out of the letter mesh for 6 s) and
  *Ognjeni dih* at two thirds and one third of his health: a long breath (shorter on harder Znanje) that
  nothing can stop, then fire and burns on every hero and **ten scorched letters** that slowly cool and
  burn whoever uses them. Delays move him half as far; stuns and *Okamnitev* do nothing. **Zmajčki**
  (wyverns) fight beside him, one per hero beyond the first, and more come when he enrages.
- **The zagovor's level bonus is halved** (×1.4 at level 9, was ×1.8).
- **Battle statistics for testers, only with consent:** *Nova pot* asks once, *Nastavitve* has the switch.
  One row per journey battle (result, region, enemies, Znanje, pace, device, version, words, seconds per
  word on the mesh, party level, heroes, health) goes to the word-report form. No words and nothing
  personal; it needs declaring in the stores' privacy forms.
- Fix: on phones the Znanje cards no longer squeeze what losing means into the picture's column.
- Includes the Kurent and Kresnik rebalance (merged #19 went in without it) and the 0.11.0 Malček retreat at
  full health and region-end heal (both were missing from `main`).
- New test: `tests/balance.test.js`; `tests/progression.test.js` updated for party XP and combo firing.

## 0.12.0 — 16 Nov 2026 · zaprta alfa · reviewed heroes: own skill ranks and XP from the fight
Branch `feat/reviewed-hero-progression`. A testing pass for the five heroes with a reviewed character
specification: **Ajdovska deklica, Erazem Predjamski, Kralj Matjaž, Kresnik and Kurent**. Everyone else is
unchanged. No new animations or art.
- **Their own skills, rank by rank.** Each of the three skills has its own rank 1–3 values from the
  specification (for example Kurent's *Ježevka* 4 / 7 / 10 with a 1.5 / 2.5 / 3.5 s delay, Matjaž's *Meč*
  6 / 12 / 18). The generic stopnja bonuses (+20 / +40 %, longer effects, an extra effect) no longer apply
  to them. Skill points work as before: learn skill 2, then 3, and raise each to rank 3.
- **New and renamed skills:** Kurent *Ježevka → Zvonci → Pregon zime*, Kresnik *Ognjeni meč → Kresna strela →
  Kresna moč*, Erazem *Zamah z mečem → Češnje → Skrivni rov* (*Trdnjava v skali* is gone), Ajdovska deklica
  *Metanje skal → Varstvo popotnikov → Okamnitev*. *Zvonci*, *Ognjeni meč* and *Kresna moč* are working names.
- **XP from the fight:** a beaten enemy gives these heroes one XP per attack on it, one per point of damage
  dealt to it, plus its level (the region's number). The battle log and the result show the parts.
- **Health per level:** Ajdovska deklica grows a little more (+10 % a level, a test value); Kurent at least +1.
- **Kurent and Kresnik rebalanced** after simulating the road: Kresnik's sword hit too hard for a new
  hero (now 5 / 7 / 9 with a shorter burn), Kurent's delays no longer add up (they nearly froze enemies), and
  their skills 2 and 3 now deal damage too: *Zvonci* hit and weaken the enemy's next blow, *Pregon zime* hits
  every enemy, *Kresna moč* is a flame on every enemy before it gives wounds back. Skill 1 at rank 3 is lower.
- *Veščine* describes every rank of their skills.
- Values the specifications leave open are placeholders, listed in `docs/progression-design.md` §4a.
- New test: `tests/progression.test.js` (starts with Kurent against one škrat: 2 attacks + 8 damage + level 1 = 11 XP).

## 0.11.0 — 16 Nov 2026 · zaprta alfa · one difficulty, starter words, chests and wells by chance
Branch `0.11.0-alpha-fixes`, after testing 0.10.0 (#16).
- **Znanje is the one difficulty.** *Težavnost* is no longer a choice of its own on *Nova pot*:
  Malček plays with the Lahka rules (one second chance per journey, see below; the fallen get up
  after a win; weaker enemies), Učenjak with Srednja (a lost battle ends the journey), Knjižni molj with
  Težka (stronger enemies; a hero still down after a battle leaves). Each Znanje card says so.
  A saved journey keeps going on its Znanje; the separate setting is forgotten.
- **Starter words.** While the help lasts, a battle's letter mesh opens with whole words laid in
  rows, readable from the left or the right: Malček four (5, 4, 4 and 3 letters) for the first
  half of the road, Učenjak three (4, 3, 3) for the first quarter, Knjižni molj two three-letter
  words in the first region only. About half are words of the region in any of their forms. The
  battle log and (on Malček and Učenjak) the coach tip point them out; *Premešaj* lets them go.
- **A new level heals the hero fully** (and still adds health and a skill point), and **finishing a
  region heals every hero still standing to full** (the fallen stay down, as at a well).
- **Malček gets one second chance per journey:** the first lost battle brings the party back with
  full health (no longer a third), the enemies still waiting; a second lost battle ends the journey.
- **Chests and wells by chance, in every region.** Every region now has a place for a chest and
  for a well, including new chests at the start of Ljubljanica and Ljubljanski grad. When a
  journey starts, each place stays with a chance set by Znanje (chests 60 / 45 / 30 %, wells
  75 / 55 / 40 % on Malček / Učenjak / Knjižni molj; `data/world.json → chance`). A journey always
  keeps at least one chest, and a well in each half of the road.

## 0.10.0 — 16 Nov 2026 · zaprta alfa · alpha fixes (playtest round 3)
Branch `0.9.0-alpha-fixes`, stacked on 0.9.0 (#12). From the third playtest (two testers on phones)
and the decisions of 16 Nov.
- **The journey is saved at checkpoints**, by *Znanje*: Malček every quarter of the road (Peca,
  Trnovski gozd, Predjamski grad), Učenjak every third (Triglav, Piranske soline), Knjižni molj
  once, at the half (Trnovski gozd). The result of a checkpoint battle says *Shranjeno*; after
  closing the page, *Nadaljuj pot* continues from there. A new, finished or lost journey removes
  the save; a save from an older build is dropped with a message. **This resets nothing saved
  before: there were no saves.**
- **Izhod** replaces *Meni* on the road and is in the pause window of journey battles. It asks
  first and says where the game last saved (*Napredek je shranjen po zadnji zmagi – Peca.*);
  leaving mid-battle starts that battle again.
- **Words:** *Pošlji* sits next to the word on phones too (for tapped letters); a dragged word
  still sends itself. A non-word flashes red and clears. Proposals stand still while dragging
  and show only the shortest version of a word (DELA, not DELATI or DELALA). *Namig* lasts until
  its word is played.
- **Three-letter words count on every level.** **Knjižni molj has no hints at all**: no
  *Namig*, no *Razkrij črko*, no chest clue (the buttons are gone).
- **Chests** take the words of their region (`data/words.json`, a first list to review) and never
  repeat a word on one journey; the clue shows on Malček, on some chests on Učenjak, never on
  Knjižni molj; ✕ and *Pošlji* sit next to the word. **Rock slides** take their region's words,
  fall slower (22 s) and say the letters may stand anywhere. Rock slides now also on the cliff of
  Predjamski grad and the castle hill of Ljubljanski grad; 114 chest words in all.
- **Kaj pomeni?** A word found for the first time with no meaning yet can be asked about in one
  tap (battle result, chest, rock slide, spikes). **Pošlji besede** (pause, *O igri*) is chips
  only: missing words and new words, picked and sent together. Both go to the same Google Form
  (the *Opomba* field carries the kind, *Kje* the region). `data/meanings.json` holds the
  meanings written so far (none yet).
- **Flow:** hero screens keep the way on in view (a full-width footer, sticky on phones); every
  stop names its puzzle; after a signpost the party walks on by itself; an ambush says
  *Zaseda!* before its crossword; *Kako igrati* ends with a button back to the menu.
- **O igri:** *Avtor* (developed by Oygn Productions, Davor Kirbiš, a passion project made to
  promote the Slovene language and folklore), a *Navdih* that names no other game, the sources
  folded behind ©. The README keeps the full credit to Words for Evil.
- **Copy:** no more "tap" (*pritisni*, *pritiskaj*), the dual on hero boards (*2 črki*), which
  words count (no names), *Upravljanje* for phone, tablet and computer.

## 0.9.0 — 16 Nov 2026 · zaprta alfa · skill expansion and fixes
- **Skills and stopnje.** Experience comes only from beaten enemies. Levels go to 9; every
  level brings a skill point. Each hero has three skills (one, two or three of their letters
  in a word, so longer words fire the stronger skills). **Skill 1 is known from the start.** A
  point learns skill 2 (then 3) or raises a known skill to **stopnja 2 and 3**: +20 % / +40 %
  power, effects that last 1.5× / 2× as long, and one extra effect at each stopnja (critical
  hits, healing, hitting every enemy, shields, stuns, fire, weakening). Points are spent in
  *Veščine* at wells, shrines and pedlars.
- **A hero with a point to spend glows:** a ring of light rises from the head (seen in the
  party on the road, in battle and on the hero screens), and a short synthesised heavenly
  chorus sings when the point arrives.
- **Hero screens:** a *Veščine* button with the three skills, their stopnje and the XP to the
  next level; the card shows known skills filled and the rest outlined (a star per stopnja
  above 1). Tapping the hero still plays the skills they know, but the game no longer tells
  the player (no *tapni junaka*). The notice (unlocked, room in the party) is at the top, and
  the skill pills are larger.
- **Heroes per journey:** three (always Ptuj, plus two random regions), each place favouring
  its own legend. **Only a hero who joins is unlocked**; greeting one is not enough.
- **Shrines of challenge (*Svetišče*).** Six shrines, each of one god and each with its own
  look; a journey passes three of them. The gods are shown only by their signs (lightning,
  anvil, spindle, sun, wind, horns). Pray at one shrine per journey: the god answers and lends
  a gift for the rest of the journey (with every third skill fired). When the journey ends,
  as the ending screen is left, the god comes for a hard challenge using only their special
  (Perun: a chain of lightning, first hero hit hardest). Winning: the god speaks, raises the
  fallen, gives everyone 250 XP, is unlocked (never joins by themselves), and the gift lasts
  the whole next journey. A party god meets their godly version at their own shrine right
  away; they do not strike it, and winning gives them a skill point at once and everyone
  250 XP. The old three-battle blessing and cursed-god trial are gone.
- **Difficulty (*Težavnost*) on *Nova pot*:** *Lahka* (enemies ×0.85; a lost battle is a
  withdrawal and the journey goes on; the fallen get up after a won battle), *Srednja* (a lost
  battle ends the journey; the fallen stay down until raised) and *Težka* (enemies ×1.25; a
  hero still down when a battle ends leaves the party). Pace moved under its own heading,
  *Tempo*. *Poskusi znova* after a lost battle is left only to practice battles and the test
  mode.
- **Wells no longer raise the fallen**; they heal those still standing.
- **Spikes only hurt** (merged from #11, *Past s konicami*): every letter of a real word
  closes a slot, the other spikes hit the heroes one by one (each hit shown on its hero),
  even a full word lets one graze, nothing carries into the next battle. While waiting the
  wall warns *Konice se sprožijo – pripravi se na umik!*; the intro is shorter and *Začni*
  stays in view.
- **Fix:** the word bar no longer grows with long words or many attacking heroes, so the letter
  grid never moves under a finger (letters shrink, chips use the tile initials on one line).
- Chests and rock slides pay gold (and items) but no XP.

## 0.8.0 — 12 Nov 2026 · zaprta alfa
- **No top bar.** On pages under the menu, *← Nazaj na …* is the header and stays at the
  top while the page scrolls. In battles and events, *Premor* sits at the right end of the
  puzzle's header.
- **Nastavitve** in the main menu: sound on/off and volume, plus fullscreen on a computer.
  The same sound controls are in the pause window.
- **Phone or desktop layout is decided by the device.** The *Mobilni prikaz* switch is gone:
  turning it off on a phone broke the game, and a stored choice is now ignored. For
  development, `?prikaz=telefon` or `?prikaz=namizje` in the address forces one.
- **Version** at the bottom of the start screen and on *O igri*; missing-word reports
  include it. Android builds take their version from `package.json`.
- **Fix:** a hero card opened from *Dosežki in junaki* had two ways back. Only the link at
  the top is left (the same in the developer gallery).

## 0.7.0 — 12 Nov 2026 · #9 (with #8)
- *Za govor!* title scene: pixel wordmark over an animated dusk landscape with Triglav.
- New start menu: *Nadaljuj pot*, *Nova pot*, *Dosežki in junaki*, *Kako igrati*, *O igri*,
  each page with *← Nazaj na glavni meni*; difficulty is chosen only on *Nova pot*.
- Word list rebuilt from Sloleks 3.1, Franček and the Thesaurus of Modern Slovene (#8).

## 0.6.0 — 12 Nov 2026 · #7
- Missing base forms accepted (*jasa*, *loj*, *runa*).
- *Prijavi manjkajočo besedo*: players report rejected words to a Google Form.

## 0.5.0 — 12 Nov 2026 · #6
- *Words for Evil* credited inside the game: start screen, *Zasluge* and the ending.

## 0.4.0 — 12 Nov 2026 · #5 (with #4)
- Android: an in-game Slovene keyboard, no *Pošlji* in the letter mesh on phones, the back
  button pauses, and GitHub Actions builds a test APK.

## 0.3.0 — 12 Nov 2026 · #3
- The journey across Slovenia to Ljubljana castle, darts, new rules for heroes, healing and
  items, and the fixes from playtest round 2 (puzzle intros, pause, quieter attacks, fit to screen).

## 0.2.0 — 11 Nov 2026 · #2
- Knowledge levels *Malček*, *Učenjak* and *Knjižni molj*.

## 0.1.0 — 11 Nov 2026 · #1
- First browser prototype: letter-mesh battles, crosswords with a hidden keyword, a timed chest
  and a rock slide, desktop and phone layouts, build and tests.

The merge commits on `main` for the tags: v0.1.0 `8a6048b`, v0.2.0 `eaefb1c`, v0.3.0 `b0e8d54`,
v0.4.0 `b89cc9a`, v0.5.0 `3d3c2e3`, v0.6.0 `0dd709b`, v0.7.0 `db1009a`.
