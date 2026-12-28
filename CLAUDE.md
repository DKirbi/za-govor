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

### Encounter and item interactions

- Walking up to Krošnjar opens Torba alongside the wares. Closing the bag closes both panels. **Poglej robo** or the bag button reopens them until **Pojdi mimo**. Keep the same stock through reopening, upgrades and reloads. A stop offers up to four items, usually two remedies, a potion or poison and one unowned relic sized for the pack. Each offer sells once.
- Tap an offer's picture or name to inspect it for free. **Kupi** works from the row or preview. Validate gold, stock, ownership and available space again on purchase. An already owned relic is unique. Multiple copies of a consumable each take one slot. Select the new copy after purchase.
- Torba opens from the road with **T** and in a journey battle with **3**. The combat clock keeps running while inspecting items or browsing cards. Close the overlay when combat ends. Respect reduced motion. Leave empty compartments as grids with no empty-state text.
- Tapping an owned object shows its painting, effects and controls above the grid. Keep the grid interactive. **Uporabi** starts targeting for a remedy. **Nosi** assigns a hero to a relic. Show that hero's two-letter `ini` on the item. New gear defaults to the first hero. Reassign missing wearers when the party changes. The wearer is the displayed carrier. Existing passive bonuses still use party ownership through `has(id)`.
- **Prodaj** appears for owned items at Krošnjar. Pay 80% of a relic's price or 50% of a consumable's price, rounded down. Use `salePrice` directly so the horn's reward multiplier cannot inflate sales. Clear the correct copy or the entire equipment footprint and wearer. Remove its bonus immediately, including recalculating HP through `updateAlatir`. A sale leaves earned collection cards intact.

### Layout and movement

Treat **Oprema** as a single mesh. Equipment has a fixed orientation and occupies every square of its rectangle. Count used squares in Oprema and count each object once on the HUD. Use [data/world.json](data/world.json) for item IDs, prices, effects and `shape: [width, height]`.

| Fixed shape | Current equipment |
| --- | --- |
| 2 × 1 | Velesov rog, Zlatorogova roža, Kamen Alatir, Kurentov zvonec, Krpanova sol, Idrijska čipka, Praprotno seme, Belokranjska pisanica |
| 2 × 2 | Perunova sekira, Svarogovo kladivo, Dažbogov kolut |
| 4 × 1 | Mokošino vreteno, Stribogova piščal |

- `R.bag` holds quantities and `R.pockets` holds the ordered individual copies. `R.relics` holds unique equipment IDs. `R.gearSlots` repeats the ID in every occupied cell in row order. Draw one object at its top-left cell. `R.wearers` maps equipment ID to hero ID.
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
- Include earned hero portraits, signature cards, earlier skill paintings, stories grouped by hero and duels grouped by ally. Keep found items and defeated opponents in their own decks. Count each earned card once. Use [data/deck.json](data/deck.json), [src/collection.js](src/collection.js) and the art indexes in the manifest. Use an idle portrait when a cover is unavailable. Delayed practice strikes must never grant skill cards in a later journey.

### Verification

Build both editions with `python build.py` and `python build.py --demo`. Run the following from the repository root with Node and Chrome available. Set `CHROME_PATH` if needed.

- `node tests/merchant.test.js` drives a repeatable Triglav visit with a seeded mountain pack, party, goods and purse. Check the pictures in `test-output/torba-merchant-*.png`. The test also moves items on a touch viewport and checks independent logo, lining and grid styling.
- `node tests/inventory.test.js` covers capacity, upgrades, ownership, collection, mobile navigation, battle timing and persistence. Use `node tests/journey.test.js`, `node tests/achievements.test.js` and `node tests/save.test.js` for related journey behavior. `node tests/run-all.js` includes both inventory suites.

| Merchant walkthrough | Expected coins |
| --- | ---: |
| Inspect Perunova sekira before purchase | 200 |
| Buy it, assign it to Jurij and check the Ju badge | 140 |
| Move the horn, reject an overlapping axe, sell the horn and reposition the axe | 172 |
| Buy a second tea, swap it with a remedy and sell the selected tea | 164 |
| Buy arnica and mead, reorder the potions, then reload through **Nadaljuj pot** | 109 |
| Check saved stock, slots and wearer, then sell the equipped axe and clear its four cells | 157 |
