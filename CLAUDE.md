# Za govor! game rules

## Torba and Krošnjar

Keep the game UI in Slovene. Edit the sources and rebuild the single-file game with `python build.py`. The inventory lives in [src/inventory.js](src/inventory.js). [src/journey.js](src/journey.js) owns road encounters and the travel HUD. [src/game.js](src/game.js) handles combat and settles rewards.

### Capacity and permanent purchases

Krošnjar sells the next tier in order. Each price is an additional payment. All four tiers have an unlimited card pocket.

| Tier | Pack | Cost in coins | Napoji | Oprema, columns × rows | Example fit |
| --- | --- | ---: | ---: | --- | --- |
| 1 | Lahka torbica | Starter | 2 | 2 × 1 | Velesov rog |
| 2 | Popotna torba | 300 | 6 | 2 × 2 | Perunova sekira |
| 3 | Planinski nahrbtnik | 600 | 8 | 4 × 2 | Stribogova piščal |
| 4 | Odpravni nahrbtnik | 1,000 | 10 | 6 × 2 | All shapes, more combinations |

- `PACKS`, `S.run.pack` and CSS classes use indices 0 to 3. The art manifest uses tiers 1 to 4. Use the same order everywhere. Show only the next **Razširi** offer and hide it at the last tier.
- A new local profile starts with 20 coins. Each journey starts with the banked purse and tier and an empty inventory. The browser stores gold and tier under `zg-torba`. These purchases survive new journeys and defeats on that profile. There is no server sync.
- On victory, bank the current balance including coins earned in battle. On defeat, including retreats and lost challenges, keep `floor(gold / 2)` once per defeat. Route this through `settleBattleGold`. Practice battles have no journey. Test mode starts with 200 coins and must leave the regular purse untouched.
- [src/save.js](src/save.js) stores the journey under `zg-save`. The party, contents, item coordinates, wearers and stock belong to the journey. When restoring a checkpoint use the current profile balance and tier, even if the snapshot is older. Keep battle checkpoints separate from banking after each win.
- After buying, selling or upgrading, `finishTrade` reconciles slots, banks the balance, saves a shop checkpoint and refreshes the HUD and bag. Also save after reordering or changing wearers at the shop. Never replay a sale by reloading a checkpoint. Preserve the test-mode guards.

### Beseda na jeziku and the two painted items

This branch builds on [PR #110](https://github.com/DKirbi/za-govor/pull/110). Keep [src/goldstart.js](src/goldstart.js) as the single source of the golden frames. The frame marks the opening letters of a valid word, with a starting dot and an open end pointing to the next letter. Preserve the two-frame cap and the keyboard controls **1** for Premešaj and **2** for Torba.

| Znanje | Letters | How the frame appears |
| --- | ---: | --- |
| Malček | 3 | Free at the start of every battle. Returns after 12 seconds without a word. |
| Učenjak | 2 | From Praprotno seme or Zlata nit. |
| Knjižni molj | 2 | Only from Praprotno seme. Its eligibility roll is 25% here. |

- **Praprotno seme** (`praprotno-seme`) is a potion. It costs 35 coins, sells for 17 and fills one Napoji cell per copy. It automatically consumes one copy per available frame at battle start. Each lasts three battles including the current battle. Two active seeds produce two frames. With the spool, one seed completes the pair and a spare waits in the bag. Preserve `R.seme`, including on battle restart, and update the live grid via `removePotion`. Convert an old equipment copy before restoring the gear mesh. Retire the earlier extra-hint and healing proposals.
- **Zlata nit** (`zlata-nit`) is special equipment. It costs 120 coins and sells for 96. It fills a 2×2 square, first available in Popotna torba. Only Krošnjar on Učenjak can sell it. Preserve its 34% eligibility roll and shop-only flag even in fallback paths. It grants a two-letter start every battle while carried. Keep this price fixed when the proposed Svetinja prices change. At present it is twice the next highest equipment price of 60.
- **Oster jezik** is available for future use. **Bojanova medica** is a possible future potion. Neither belongs in the item pool yet.
- The [art manifest](art/manifests/beseda-na-jeziku.json) records the prompts for the two transparent icons and two collection paintings. The icon exports are 80×80 RGBA WebPs in [the gameplay pack](art/manifests/folk-objects-gameplay.json). The 600×400 paintings appear above the grid and in the card viewer. Keep [the collection index](art/exports/collection-cards.json) aligned with the 26 items and 13 opponents. Check with `python tools/art_folk_sprites.py --check` and `python tools/art_collection_cards.py --check` before rebuilding.
- Run `node tests/goldstart.test.js` and `node tests/merchant.test.js`. For the two-item fixture start with 155 coins, buy both items, verify a full 2×2 mesh and one occupied potion cell, then enter battle. Expect two frames, an empty potion cell and two remaining seed battles.

### Claude implementation task · personal equipment and Svetinja

The following balance changes are pending. The bag, trade, art and golden frames are already implemented. Change eight items to apply only to the wearer, keep four sacred items party-wide and preserve Zlata nit as the separate shop-only item described above. Use **Svetinja** for the highest rarity in Slovene, **svetinje** in the plural. Reserve that label for the four party items below. A god's name in an item's title does not determine its rarity. For example, Perunova sekira remains personal.

Keep the existing IDs, internal `kind: "relic"` and `R.relics` for compatibility with saves, art and achievements. Add explicit scope and rarity fields to [data/world.json](data/world.json). Read these fields in combat, loot, Torba, Krošnjar and [collection cards](src/collection.js). Update the Slovene effect text. Derive resale through `salePrice`. The sell column below gives the expected results.

| Osebna oprema | Rarity | Shape | Buy | Sell | Effect on the wearer |
| --- | --- | --- | ---: | ---: | --- |
| Krpanova sol | Navadna | 2×1 | 30 | 24 | Use the gentler `REPEAT_SOL` penalty for this hero's repeated words. |
| Idrijska čipka | Navadna | 2×1 | 35 | 28 | Deal an extra 25% damage with words containing Č, Š or Ž. |
| Kurentov zvonec | Navadna | 2×1 | 45 | 36 | Evade the first incoming enemy hit each battle. Remove the old enemy attack delay. |
| Dažbogov kolut | Redka | 2×2 | 50 | 40 | Deal 25% more damage with words of at least six letters. |
| Svarogovo kladivo | Redka | 2×2 | 55 | 44 | Begin each battle with 8 personal shield points. |
| Zlatorogova roža | Redka | 2×1 | 55 | 44 | Once per journey, survive a lethal hit with 1 HP. |
| Perunova sekira | Redka | 2×2 | 60 | 48 | Deal 15% more attack damage. |
| Kamen Alatir | Redka | 2×1 | 60 | 48 | Increase maximum HP by 20%. |

| Svetinja | Shape | Buy | Sell | Effect on the party |
| --- | --- | ---: | ---: | --- |
| Belokranjska pisanica | 2×1 | 100 | 80 | Give 50% more time for chests, rock slides and darts. |
| Mokošino vreteno | 4×1 | 140 | 112 | Charge the shared Zagovor meter 30% faster. |
| Stribogova piščal | 4×1 | 160 | 128 | Slow enemy attacks by 15%. Keep real-time and calm modes consistent. |
| Velesov rog | 2×1 | 180 | 144 | Increase gold rewards by 50% through `gainGold`. Exclude sales, banking, refunds and starting gold. |

#### Ownership and combat

- Allow several personal items per hero within the bag's capacity. Default each new personal item to the first hero. **Nosi** changes the wearer between battles. Show the wearer's two-letter `ini` on the item. Keep Torba usable and the clock running in battle, with reassignment disabled. A fallen hero keeps their assignment but loses active personal effects until revived.
- Activate a Svetinja automatically while carried. Show a small golden flower and **Aktivno za vso družino** in place of wearer controls. It stays active when a hero falls. Keep the flower separate from the replaceable card-pocket embroidery.
- Save personal assignments by hero ID in `R.wearers`. On load or party changes, remove stale assignments for sacred items and assign orphaned personal items to a remaining hero. Preserve gear positions, spent charges, collection cards and sold stock. All gear belongs to one journey. The banked purse, pack tier and collection persist.
- Keep `has(id)` for ownership. Add a wearer check using the acting or targeted hero's ID. In `resolveWord` and the attack paths in [src/game.js](src/game.js) and [src/progression.js](src/progression.js), apply personal modifiers per hero. A shared word may trigger several heroes. Keep the ordinary repeat penalty on the shared meter, the usual Č/Š/Ž bonus on other heroes, and personal damage bonuses off shared blows and healing.
- Resolve the bell and hammer separately for each hero hit, including area attacks. Protect only their wearer. Keep the hammer shield separate from `B.shield`. Reset the bell and personal shield at battle start. A lethal hit saved by the rose leaves exactly 1 HP. Check both `woundHero` and `burnHero`. Keep `R.rozaUsed` spent across transfers, sales, reacquisition and reloads for the journey.
- Recalculate Alatir's bonus on acquisition, transfer, level change, sale and load. Repeated transfers must never generate healing, revive a fallen hero or leave the previous wearer with increased maximum HP.

#### Rarity, loot and presentation

- Apply the **60% Navadna / 30% Redka / 10% Svetinja** distribution only when rolling equipment. On boss equipment rolls raise the Svetinja chance to **20%**. Split the remaining weight between eligible personal tiers in the same 2 to 1 ratio. Keep consumables and the shop-only Zlata nit out of these equipment rolls. Pass the reward source to `randomItem` so boss odds cannot leak into chests.
- Filter out owned gear and check fit before selecting a reward. Roll the rarity first, then choose from eligible items in that tier. If a personal tier is empty, prefer another eligible personal item. Keep the sacred chance capped. If no suitable equipment fits, use the existing consumable fallback or return no item. Never delete or displace existing gear.
- In [src/journey.js](src/journey.js), replace the four-item shop cap. Offer two remedies, one potion or poison, and one unowned personal item sized for the pack when available. On Učenjak, an eligible Zlata nit takes that fourth place if the pack can hold a square. Independently roll **15%** for a fifth offer, an eligible Svetinja. This bonus offer never replaces the fourth offer. Keep the pack upgrade separate. Generate the stock once per stop and validate free cells again at purchase.
- Use aged bronze with plain parchment for **Navadna**, silver with engraved trim for **Redka**, and an ornamental gold frame with subtle shimmer for **Svetinja**. Add reusable tokens in [src/inventory-tokens.css](src/inventory-tokens.css). Show the rarity in text as well as color in previews, shop offers and collection cards. Respect reduced motion and preserve drag, selection and blocked-placement feedback.

### Encounter and item interactions

- Walking up to Krošnjar opens Torba alongside the wares. Closing the bag closes both panels. **Poglej robo** or the bag button reopens them until **Pojdi mimo**. Keep the same stock through reopening, upgrades and reloads. Each offer sells once.
- Tap an offer's picture or name to inspect it for free. **Kupi** works from the row or preview. Validate gold, stock, ownership and available space again on purchase. Each equipment ID is unique. Multiple copies of a consumable each take one slot. Select the new copy after purchase.
- Torba opens from the road with **T** and in a journey battle with **2**. The combat clock keeps running while inspecting items or browsing cards. Close the overlay when combat ends. Respect reduced motion. Leave empty compartments as grids with no empty-state text.
- Tapping an owned object shows its painting, effects and controls above the grid. Keep the grid interactive. **Uporabi** starts targeting for a remedy.
- **Prodaj** appears for owned items at Krošnjar. Pay 80% of any equipment price or 50% of a consumable's price, rounded down. Use `salePrice` directly so the horn's reward multiplier cannot inflate sales. Clear the correct copy or the entire equipment footprint and wearer. Remove its bonus immediately, including recalculating HP through `updateAlatir`. A sale leaves earned collection cards intact.

### Layout and movement

Treat **Oprema** as a single mesh. Equipment has a fixed orientation and occupies every square of its rectangle. Count used squares in Oprema and count each object once on the HUD. Use [data/world.json](data/world.json) for item IDs, prices, effects and `shape: [width, height]`.

- `R.bag` holds quantities and `R.pockets` holds the ordered individual copies. `R.relics` holds unique equipment IDs. `R.gearSlots` repeats the ID in every occupied cell in row order. Draw one object at its top-left cell. `R.wearers` maps personal equipment IDs to hero IDs.
- Use `itemFits` and `giveItem` for acquisitions. Check the actual free rectangle. Four scattered cells cannot take an axe. Keep the old row and column when upgrading via `R.gearWidth`. Preserve holes and handle older saves with surplus items in **Zunaj torbe** so players can inspect or sell them.
- Use pointer events for mouse and touch. Drag from any occupied square and keep that square under the pointer. Draw a ghost under the pointer and a blurred preview over the destination. Mark blocked placements in red. Consumables swap within their grid. Gear can swap only when both full footprints fit. Validate on a copy before changing the layout. Cancel cleanly on pointer cancellation or release outside the compartment. Tapping the item and an empty destination also works.

### Art layers and theme controls

The overhead bag should read as a pack laid on the ground, with the main flap folded back, a dark lining and brighter dividers. Smaller bags take less screen space. Keep the cells comparable in size. The starter has a single centered cloth side pocket. The leather packs carry the sewn card pocket high on the side. Only the two largest have the lower utility pocket. Place the purse directly under the card pocket.

1. **Exterior and embroidery.** Keep the four closed paintings free of the small card logo. `packExterior()` puts a separate `.pack-emblem` above the image in the travel and battle HUD, opening animation and upgrade offer. Replace [card-emblem.svg](art/source/ui/torba/card-emblem.svg) to change the stacked cards and flower. Preserve a transparent 56 × 40 viewBox. The alpha mask takes its thread and highlight colors from CSS. Keep the design legible at small sizes, with simple stitching for cloth. The large flower on the premium bag is separate decoration.
2. **Overhead artwork.** [art/manifests/torba.json](art/manifests/torba.json) records provenance, crops, export sizes and assignments. The three RGBA sheets in `art/source/ui/torba/` are `exteriors.png`, `interiors.png` and `interiors-cards.png`. Read the four designs in normal reading order. Export the recorded crops to `art/exports/ui/torba/` as transparent WebPs at quality 92. Align each 600 × 609 overhead pair exactly. Use `inside` for the shut sleeve and `cards` for its open state. Keep item art, paper edges, grid, counts and labels out of the paintings. Keep rejected renders out of the build.
3. **Lining and grid.** [src/inventory-tokens.css](src/inventory-tokens.css) contains the theme values. [src/inventory.css](src/inventory.css) applies them. `.pack-body` holds the painted shell. `.pack-fabric` adds a replaceable, masked CSS background over the well. `.pack-compartments` contains live buttons and `.gear-cell` dividers. The decorative layers must remain transparent to pointer events. Keep slot counts and equipment footprints in the game data.
4. **Build.** `build.py` embeds the exported sprites, original SVG mask, pocket audio and both stylesheets. A logo or CSS change only needs a rebuild. A new painted sheet also needs new WebP exports and updated manifest bounds. Painted item icons, coins and the two-frame Krošnjar are the default. Use `?liki=piksel` for an explicit art comparison.

| Change | Scope and tokens |
| --- | --- |
| Move or recolor embroidery | `.pack-exterior.tier-N` with `--mark-x`, `--mark-y`, `--mark-w`, `--mark-color`, `--mark-light`, `--mark-opacity` |
| Change lining material | `.pack-lining.tier-N` with `--fabric` for a CSS color, gradient or embedded texture, `--fabric-opacity`, `--fabric-inset`, `--fabric-radius` |
| Align art, well and sleeve | `--pack-width`, `--left`, `--right`, `--well-top`, `--well-bottom`, `--head`, `--pouch-center`, `--hinge`, `--paper` |
| Size and restyle both grids | `--pack-potion-cell`, `--pack-gear-cell`, `--pack-gap`, `--pack-radius`, `--pack-line`, `--pack-divider`, `--pack-border`, `--pack-mesh`, `--pack-empty`, `--pack-filled` |
| Style focus and drag | `--pack-highlight`, `--pack-selected`, `--pack-glow`, `--pack-allowed`, `--pack-blocked`, `--pack-drop-blur`, `--pack-drop-opacity`. Set `--pack-ghost-size` on `.pack-overlay` because the cursor follows the pointer outside the grid. |

### Card pocket and viewer

- Keep the side pocket shut until tapped. Its flap folds inward. The sleeve widens with the count and only paper edges appear from above. Derive the number from `collectedCount(collectedPacks())`. The visual fill saturates, the collection has no capacity limit. Play `card-pocket.mp3` on opening, respecting sound and volume settings.
- Render full-size cards in the `.pack-cards` dialog over the blurred bag and merchant. Closing the viewer restores the bag, selection and shop. Escape closes a source first, then the viewer, then the bag. Avoid queuing a combat hold behind the bag for a first-encounter reveal.
- Build the left vertical selector from all characters with earned cards in `zg-dosezki`, including heroes outside the party. Use the horizontal `cardDeck` from [src/cards.js](src/cards.js), [src/cards.css](src/cards.css) and [src/foil.js](src/foil.js). Preserve each deck's current card when switching characters. Support swiping, thumbnails, arrow keys and flipping. Up and down change decks. Left and right change cards.
- Include earned hero portraits, signature cards, earlier skill paintings, stories grouped by hero and duels grouped by ally. Keep found items and defeated opponents in their own decks. Count each earned card once. Use [data/deck.json](data/deck.json), [src/collection.js](src/collection.js) and the art indexes in the manifest. Remember portraits earned on joining a real journey without triggering an extra reveal. Keep older saved skill paintings accessible. Delayed practice strikes must never grant skill cards in a later journey.

### Verification

Compare the shop against the screenshots from the merchant test. [Inspect Praprotno seme](docs/art-benchmarks/torba/torba-fern.png) before buying. [Select Zlata nit](docs/art-benchmarks/torba/torba-thread.png) after buying both. [Drag equipment](docs/art-benchmarks/torba/torba-merchant-drag.png) to check the placement preview.

Build both editions with `python build.py` and `python build.py --demo`. Run the following from the repository root with Node and Chrome available. Set `CHROME_PATH` if needed.

- `node tests/merchant.test.js` drives a repeatable Triglav visit with a seeded mountain pack, party, goods and purse. Check the pictures in `test-output/torba-merchant-*.png`. The test also moves items on a touch viewport and checks independent logo, lining and grid styling.
- `node tests/inventory.test.js` covers capacity, upgrades, ownership, collection, mobile navigation, battle timing and persistence. Use `node tests/journey.test.js`, `node tests/achievements.test.js` and `node tests/save.test.js` for related journey behavior. `node tests/run-all.js` includes both inventory suites.

#### Acceptance checks for the equipment changes

- Add deterministic tests for the eight personal items and four svetinje, and retain coverage for Zlata nit and Praprotno seme. Use the same word with two active heroes, then swap the wearer between battles. Check the unaffected hero and shared meter. Cover area attacks, burns, falling and revival, single-use effects, repeated Alatir transfers and a checkpoint with old wearer data.
- In `tests/journey.test.js`, replace the four-item maximum assertion. Control the random draws to check both sides of the 10%, 20% and 15% thresholds, unavailable tiers and full packs. Verify that a fifth offer survives closing and reopening the shop, a pack upgrade and a saved reload. Include a phone viewport.
- In `tests/inventory.test.js` and `tests/merchant.test.js`, check personal initials, the automatic flower badge, locked assignments during live combat and selling both categories. Keep drag and touch coverage. The seeded merchant test begins with Velesov rog already in the bag. Its new resale price is 144 coins, up from 32. Update the HUD, saved balance and transaction assertions together when the new prices ship.

| Merchant walkthrough | Current coins | Target coins |
| --- | ---: | ---: |
| Inspect Perunova sekira before purchase | 200 | 200 |
| Buy it, assign it to Jurij and check the Ju badge | 140 | 140 |
| Move the horn, reject an overlapping axe, sell the horn and reposition the axe | 172 | 284 |
| Buy a second tea, swap it with a remedy and sell the selected tea | 164 | 276 |
| Buy arnica and mead, reorder the potions, then reload through **Nadaljuj pot** | 109 | 221 |
| Check saved stock, slots and wearer, then sell the equipped axe and clear its four cells | 157 | 269 |
