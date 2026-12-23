# Za govor! · Card collection

Open [index.html](index.html) for Martin Krpan or [the roster](index.html#roster) for all 15 heroes. Any roster key can be used as the fragment, such as `#vida`. Add a skill number to open its portrait directly, for example [Kmečka moč](index.html#krpan2), [Prebujenje](index.html#matjaz3), or [Nevihta](index.html#perun3). The prototype has no storage or game dependencies at runtime. Reload to restore all cards.

- **Junaki** opens the roster. Select a portrait to see the hero's level-nine stats and three skills.
- Select a skill row or thumbnail, swipe, or press the arrow keys to browse. Drag slowly to move the highlight. Tap the card, press F or use **Obrni karto** for the reverse.
- **V boj** opens the practice field. Each fully upgraded skill reveals a full-screen portrait when played.
- **Ponovi odklepanje** below the roster opens the [skill progression demo](index.html#levels) for the selected hero. Tap the green diamond to review requirements over the card. A level-nine hero begins with one learned skill and eight available points. Learning a skill requires the previous skill. Learning a skill and reaching rank two each cost one point. Rank three costs two points and unlocks the card. The default gallery shows the full collection across journeys. Other heroes keep their cards.

[Skill sprites](../../../../exports/ui/cards/skills) and [rank sprites](../../../../exports/ui/cards/levels) are separate transparent SVG files used by the preview and inlined in the standalone builds.

## Opponents and items

Select **Nasprotniki** for [13 opponents](index.html#foes) or **Predmeti** for [25 shop and chest items](index.html#items). Each entry opens a swipeable portrait deck. Tap the painting to flip it. For direct links, use the entry ID, for example [Jaga baba](index.html#card-jaga-baba) or [Krpanova sol](index.html#card-krpanova-sol).

- Opponent fronts show the named moves and their effects. Reverses give folklore and encounter context. Villain stats and skill ranks are intentionally unspecified. The two newer spirits from the design pass are included independently of the battle engine.
- Filter relics, potions, poisons and remedies on the item shelf. Item fronts show prices and effects. The backs explain activation and availability. This collection does not sell items or spend gold.
- [Artwork inventory](../../../../manifests/opponents-and-items.json) · [All opponent and item fronts](catalog.jpg). The item list matches `data/world.json`. Check the preview with `node check.cjs` in this directory.

## Foil overlays

[foil.js](foil.js) stores two hand-traced SVG paths per skill. The key combines the roster key and skill position, matching the art manifest. The focal path follows the main subject. The inlay follows details such as embroidered hems, hair, brooches or reflected light. Both share the full uncropped painting's 320 × 480 coordinates. The first two arguments of each plate locate its glint inside the focal path. The second salt sack has an additional reflection point.

[cards.js](cards.js) sweeps a tinted reflection across those fixed shapes. The local light follows the pointer, and the same paths appear in the training reveal. Reduced motion keeps a static tint. Replacement paintings need a fresh tracing. The [comparison](foil.jpg) shows three different focal shapes.

## Review and handoff

The [contact sheet](all-skills.jpg) compares all 45 fronts at 320 × 480. The [manifest](../../../../manifests/signature-cards.json) lists the separate source paintings, exports, references and generation prompts. The original boulder study remains archived. The preview uses two salt sacks for Krpan’s Kmečka moč.

The names follow `data/hero-cards.json`. The preview uses rank-three copy based on character briefs and game skills. Confirm the final balance against the running game before production. The practice field demonstrates presentation and timing. It does not simulate combat or change the player's save. Artwork awaits Game Director approval.

Run `python3 build.py martin-krpan.html zbirka-kart.html` in this directory to create portable copies that open on Krpan and the roster respectively. Each includes the paintings, practice sprites, styles and scripts.
