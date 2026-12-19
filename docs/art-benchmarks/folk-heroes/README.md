# Six heroes in the folk landscapes

[Open the interactive preview](preview.html) to see Kresnik, Kralj Matjaž, Erazem Predjamski, Peter Klepec, Lepa Vida and Ajdovska deklica. Choose **Use skills** for their action poses. **Compare** places each original on the left of its painting. Selecting an individual hero shows both poses and links to the full painting.

![The six heroes at Bled, with the island church and castle behind them](six-heroes.png)

[See the six skill poses](six-skills.png) · [View the full party of nine](all-heroes.png) · [Open all nine in the preview](preview.html#all) · [Starting heroes](../folk-starters/README.md)

## Artwork

Heights give the visible rows in the original 48 × 48 frame, idle first and skill second. The painted exports preserve both values.

| Hero | Skill pose | Idle / skill | Files |
| --- | --- | --- | --- |
| [Kresnik](preview.html#kresnik) | Ognjeni meč | 47 / 47 px | [Original](kresnik-main.png) · [PNG](../../../art/source/characters/kresnik/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/kresnik/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/kresnik-folk-gameplay.json) |
| [Kralj Matjaž](preview.html#matjaz) | Meč | 47 / 47 px | [Original](matjaz-main.png) · [PNG](../../../art/source/characters/kralj-matjaz/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/kralj-matjaz/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/kralj-matjaz-folk-gameplay.json) |
| [Erazem Predjamski](preview.html#erazem) | Zamah z mečem | 47 / 47 px | [Original](erazem-main.png) · [PNG](../../../art/source/characters/erazem-predjamski/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/erazem-predjamski/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/erazem-predjamski-folk-gameplay.json) |
| [Peter Klepec](preview.html#klepec) | Izruvano drevo | 47 / 47 px | [Original](klepec-main.png) · [PNG](../../../art/source/characters/peter-klepec/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/peter-klepec/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/peter-klepec-folk-gameplay.json) |
| [Lepa Vida](preview.html#vida) | Morska pena | 45 / 46 px | [Original](vida-main.png) · [PNG](../../../art/source/characters/lepa-vida/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/lepa-vida/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/lepa-vida-folk-gameplay.json) |
| [Ajdovska deklica](preview.html#ajda) | Metanje skal | 48 / 48 px | [Original](ajda-main.png) · [PNG](../../../art/source/characters/ajdovska-deklica/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/ajdovska-deklica/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/ajdovska-deklica-folk-gameplay.json) |

| [Kresnik, Matjaž and Erazem at Predjamski grad](preview.html#swords) | [Peter, Vida and Ajdovska deklica at the salt pans](preview.html#legends) |
| --- | --- |
| ![Flaming sword, crown and red shield in front of the castle](swords.png) | ![Peter swings his tree, Vida sings and Ajdovska deklica lifts a boulder](legends-attack.png) |

Krpan and Jurij supplied the painted outlines, grain and proportions. Kresnik’s flaming blade echoes the torch on his old sprite. Matjaž rests both hands on the pommel. Erazem keeps the plumed helmet and shield from the game, with his face taken from the skill cards. Peter’s straw hat and sash follow the two local card concepts, which were absent from the main branch. Vida’s embroidered linen gives way to sea foam when she sings. The stone on Ajdovska deklica’s arm and hem stays on the same side in both poses.

## Size and game checks

The reference sprites come from [main at 7ef8378](https://github.com/DKirbi/za-govor/commit/7ef8378c52492fe2c3ab729fd13c3f1c038de07a). Each transparent WebP contains two 240 × 240 squares, idle then skill. The artwork is scaled uniformly within each square. Width follows the gesture. At half opacity or greater, each figure fills five times its original height. Downscaling the strips in Chrome reproduced the original top and bottom rows at 48 px and twice those extents at 96 px.

The preview uses all ten painted landscapes. **Frame** sets the preferred square size. On narrow screens the whole group scales down together and the caption reports the displayed size.

In a temporary copy of the main build, the browser substituted the six WebP backgrounds with smooth rendering. Travel and battle retained the original positions and 96 px desktop and 48 px phone frames. All six heroes switched to the right frame on attack and returned to idle on both layouts. The shipped game still uses its pixel sprites.

| [Desktop · Erazem](desktop-erazem-skill.png) | [Phone · Peter](phone-klepec-skill.png) |
| --- | --- |
| ![Erazem raises his sword beside Matjaž and Kresnik](desktop-erazem-skill.png) | ![Peter swings his tree beside Vida and Ajdovska deklica](phone-klepec-skill.png) |

[ImageGen prompts and references](PROMPTS.md)
