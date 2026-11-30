# Spopad bogov — duel card art spec

**Status:** Requested by the Game Director (30 Nov 2026): folk card art for battling and winning against a rival god. Six slots exist in the game (`data/achievements.json`, group *Spopadi*, `card: "ally-rival"`) and show as empty cards until the paintings arrive. No image has been made yet.

## What the cards are

A god beaten at a shrine can be invited into the party instead of keeping their gift. On the next journey that god challenges their rival in *Spopad bogov*, an epic battle at the end of a region (`src/shrines.js`, `docs/progression-design.md` §2b). Winning the duel unlocks that duel's card. The rival is never unlocked by it.

There are three rival pairs and six duels, because the side matters. The card shows the god from the party winning.

| Achievement id | Card key | Title in game | Winner (god in the party) | Beaten rival | Required single-scene subject |
|---|---|---|---|---|---|
| `spopad-perun-veles` | `perun-veles` | Strela v korenine | Perun | Veles | Perun's lightning strikes Veles's serpent among oak roots; the oak stands. |
| `spopad-veles-perun` | `veles-perun` | Kača pod hrastom | Veles | Perun | Veles, coiled with his serpent, holds the oak's roots; the storm breaks overhead without reaching him. |
| `spopad-svarog-mokos` | `svarog-mokos` | Ogenj nad zemljo | Svarog | Mokoš | Svarog's forge fire rises over the earth; Mokoš's spindle and spring hold back. |
| `spopad-mokos-svarog` | `mokos-svarog` | Nit okoli kladiva | Mokoš | Svarog | Mokoš's thread winds around Svarog's hammer and holds it still. |
| `spopad-dazbog-stribog` | `dazbog-stribog` | Sonce nad viharjem | Dažbog | Stribog | Dažbog's sun breaks through Stribog's storm clouds. |
| `spopad-stribog-dazbog` | `stribog-dazbog` | Veter zagrne sonce | Stribog | Dažbog | Stribog's winds draw clouds across Dažbog's sun disk. |

## Visual reference

Use the folk skill cards (`FOLK_SKILL_CARDS_SPEC.md`) as the style reference: hand-painted *panjska končnica* character, flat colour areas, clear silhouettes, readable at battle-card size. Keep each god's established game cues: the signs above them (strela, nakovalo, vreteno, sonce, veter, rogovi), their colours and their sprites' costumes. Two figures per card; the winner is larger or higher in the composition, and the beaten rival is still dignified (a god is never humiliated).

## Folklore and design boundaries

- **Perun and Veles** are the thunder god and his adversary from below in the reconstructed Slavic myth (Ivanov and Toporov's "basic myth"). Motifs that fit that reconstruction: the oak, the lightning, the serpent, roots, water and cattle. Present the card as the game's scene, not as a quoted myth.
- **Svarog–Mokoš** and **Dažbog–Stribog** are the game's own pairings (Game Director, 30 Nov 2026), not attested rivalries. Use each god's own attributes and do not invent a myth for their feud.
- No text inside the images; the game adds the title.

## Delivery

One image per card key, the same size and format as the folk skill cards (WebP in the build). Name the files by card key, for example `perun-veles.webp`. The game keeps a slot for each and shows ??? until a painting is in place.
