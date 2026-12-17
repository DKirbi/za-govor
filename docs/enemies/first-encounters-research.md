# First encounter art and placement research

**Status:** Three enemy art concepts are ready for review. The locations below are proposals; encounter data and runtime art are not wired yet.

## Proposed appearances

| Enemy | Proposed appearance | Game role | Basis |
|---|---|---|---|
| Jaga baba (Baba Yaga) | Last road battle in Trnovski gozd | Mini-boss | The dark forest is a strong game setting for the Russian tale's forest-dwelling tester. This is a deliberate Slavic folklore crossover, not a claim that Baba Yaga is a Slovenian forest being. |
| Črni psi | First battle in Piranske soline | Common enemy pack | The black-dog motif appears across the Slovenian tale corpus, and an Istrian black-and-white dog story gives this route a regional entry point. The pack is a game encounter. |
| Črni Pes | Last battle in Piranske soline | Boss | A larger named hound gives the region a clear climax after the ordinary pack. The unique boss identity and its relationship to the pack are game fiction, not a documented folk character hierarchy. |

This changes the earlier Barje brainstorm for the dog. The stronger regional anchor is Istria: Monika Kropej records an Istrian belief tale from Kluni in which a black dog is a sorcerer and a white dog is Kresnik, a protector. Piranske soline is a broad regional placement, not the tale's recorded village. The card art uses a mill, stream and night road as story cues; it does not claim to depict the exact location.

The route names and stop order come from [`data/world.json`](../../data/world.json). Trnovski gozd is already described in game as a dark forest where nobody walks at night, while Piranske soline supplies an Istrian setting for the dog material. Placing Jaga baba at the forest's final battle and the dog boss at Piranske soline's final battle creates two separate regional encounters before the existing Predjama and Ljubljanica challenges.

## Folklore findings

### Black dogs

The attached paper by Tanja Kovačič, "How to Know whether a Dog is Dangerous: Myth, Superstition and its Influence on the Human-dog Relationship" (2015), studies dog narratives in the first 40 volumes of *Glasovi* (1988-2012). Among the tales with visible dog descriptions, black and large are recurring traits; Kovačič also notes multiple black-dog characters in some stories and white dogs that may help or defend people. This supports a normal hound encounter followed by a larger boss. The paper's corpus is bounded; it is not a complete catalogue of Slovenian dog lore.

The regional tale Kropej quotes was recorded in 1989 at Kluni in Istria. The black dog is identified in the telling as a sorcerer; the white dog is identified as Kresnik and protects the traveler. The art keeps that distinction visible: the common pack consists of black hounds, while the named boss card includes a small pale dog as a distant protective motif. The game does not make the pale dog a battle enemy.

The paper and tale do not establish that one named Črni Pes commands other dogs. Calling the common hounds his pack is the game's story link. The boss's scale and amber eye are visual choices, not claims from the sources.

### Jaga baba

The art follows one tale, "Vasilisa the Fair," in W. R. S. Ralston's 1916 translation of Aleksandr Afanasyev's Russian folk-tale collection. In that tale Baba Yaga threatens Vasilisa, sets her difficult tasks, rides in a mortar propelled by a pestle and sweeps away her tracks with a broom. She also gives Vasilisa fire, so the tale does not reduce her to a simple monster. A mini-boss encounter can emphasize her dangerous tester role while the placement in Trnovski gozd remains an explicit game crossover.

### Witcher reference

The Witcher Barghest was the original brainstorming touchpoint for a spectral hound. The black-dog design now takes its identity and narrative basis from Slovenian and Istrian sources. The Witcher reference is for broad mood only; no Barghest character art or distinctive game design is copied.

## Art files

Jaga baba and Črni psi use transparent 96 x 48 sheets with two 48 x 48 frames (idle, attack). The named boss, Črni Pes, uses a 128 x 64 sheet with two 64 x 64 frames; its tall silhouette reads near hero height and stands clearly above the common hounds. This is a deliberate one-off boss scale exception to the usual 48 x 48 enemy frame. All face left, toward the party. Each card front is a separate 1536 x 1024 full-bleed concept with no text or UI.

| Enemy | Sprite | First-encounter card |
|---|---|---|
| Jaga baba | [`sprite-sheet.png`](../../art/source/enemies/jaga-baba/sprite-sheet.png) | [`first-encounter-card-concept.png`](../../art/source/enemies/jaga-baba/folk-art/first-encounter-card-concept.png) |
| Črni psi | [`sprite-sheet.png`](../../art/source/enemies/crni-psi/sprite-sheet.png) | [`first-pack-encounter-card-concept.png`](../../art/source/enemies/crni-psi/folk-art/first-pack-encounter-card-concept.png) |
| Črni Pes | [`sprite-sheet.png`](../../art/source/enemies/crni-pes/sprite-sheet.png) | [`first-boss-encounter-card-concept.png`](../../art/source/enemies/crni-pes/folk-art/first-boss-encounter-card-concept.png) |

The masters are concept art pending visual and encounter review. The repository art workflow keeps source art separate from runtime exports and wiring; these files have not been added to the live enemy roster.

Research, proposed encounters and English/Slovenian card-back trivia for four more folklore concepts are in [`additional-folklore-villains.md`](./additional-folklore-villains.md).

## Sources

- Kovačič, Tanja. 2015. "How to Know whether a Dog is Dangerous: Myth, Superstition and its Influence on the Human-dog Relationship." *Ars & Humanitas* 9(1): 227-243. [DOI: 10.4312/ars.9.1.227-243](https://doi.org/10.4312/ars.9.1.227-243).
- Kropej, Monika. 2010. "From Tradition to Contemporary Belief Tales: The 'Changing Life' of Some Slovenian Supernatural Beings from the Annual Cycle." *Studia Mythologica Slavica* XIII: 171-185. [Article PDF](https://ojs.zrc-sazu.si/sms/article/download/1646/1391/4336#page=5).
- Afanasyev, Aleksandr. "Vasilisa the Fair," translated by W. R. S. Ralston in *Russian Folk-Tales* (1916). [Wikisource text](https://en.wikisource.org/wiki/Russian_Folk-Tales_(Magnus_1916)/Vasil%C3%ADsa_the_Fair).
- [Barghest, Witcher Wiki](https://witcher.fandom.com/wiki/Barghest) (community-maintained game reference; mood inspiration only).
