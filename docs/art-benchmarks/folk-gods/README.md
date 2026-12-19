# Six gods in the folk landscapes

[Open the interactive preview](preview.html) to see Perun, Svarog, Mokoš, Dažbog, Stribog and Veles. Choose **Use skills** for the action poses. **Compare** places the original sprite to the left of the painting. Pick one god for both poses or one of the three rival pairs to see them face each other.

![Perun, Svarog, Mokoš, Dažbog, Stribog and Veles beneath Triglav](gods-triglav.png)

[All six using their skills](six-skills.png) · [Compare with the original sprites](gods-compare.png) · [The nine heroes](../folk-heroes/README.md)

## Artwork

Each god takes their clothing, face and gesture from the game’s folk skill paintings, with the [hero strips](../folk-heroes/preview.html#all) as the style reference. Perun keeps his storm-blue trousers and Mokoš her green skirt from the original sprites. Stribog blows a curled gust from his horn. Veles keeps the serpent wrapped around his staff as it strikes.

| God | Skill pose | Visible height, idle / skill | Files |
| --- | --- | --- | --- |
| [Perun](preview.html#perun) | Blisk | 45 / 47 px | [Original](perun-main.png) · [PNG](../../../art/source/characters/perun/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/perun/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/perun-folk-gameplay.json) |
| [Svarog](preview.html#svarog) | Kladivo | 47 / 48 px | [Original](svarog-main.png) · [PNG](../../../art/source/characters/svarog/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/svarog/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/svarog-folk-gameplay.json) |
| [Mokoš](preview.html#mokos) | Kapljica | 45 / 46 px | [Original](mokos-main.png) · [PNG](../../../art/source/characters/mokos/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/mokos/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/mokos-folk-gameplay.json) |
| [Dažbog](preview.html#dazbog) | Žarek | 47 / 47 px | [Original](dazbog-main.png) · [PNG](../../../art/source/characters/dazbog/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/dazbog/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/dazbog-folk-gameplay.json) |
| [Stribog](preview.html#stribog) | Burja | 44 / 44 px | [Original](stribog-main.png) · [PNG](../../../art/source/characters/stribog/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/stribog/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/stribog-folk-gameplay.json) |
| [Veles](preview.html#veles) | Kačji pik | 47 / 47 px | [Original](veles-main.png) · [PNG](../../../art/source/characters/veles/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/veles/folk-art/gameplay/idle-attack.webp) · [Placement](../../../art/manifests/veles-folk-gameplay.json) |

[ImageGen prompts and references](PROMPTS.md)

## Rival pairs

| [Perun and Veles](preview.html#perun-veles) | [Svarog and Mokoš](preview.html#svarog-mokos) | [Dažbog and Stribog](preview.html#dazbog-stribog) |
| --- | --- | --- |
| [![Thunder and serpent in Trnovski gozd](perun-veles.png)](perun-veles.png) | [![Hammer and water at Peca](svarog-mokos.png)](svarog-mokos.png) | [![Sun and wind at the salt pans](dazbog-stribog.png)](dazbog-stribog.png) |

## Size and game checks

The reference is [main at 7ef8378](https://github.com/DKirbi/za-govor/commit/7ef8378c52492fe2c3ab729fd13c3f1c038de07a). The two 48 × 48 logical frames are stored at five times resolution in a transparent 480 × 240 WebP. Each pose scales uniformly. Its width follows its gesture. At half opacity or greater, each figure starts and ends on the same rows as its pixel reference at 1×, 2×, 3×, 4× and 5×.

The review used a temporary copy of the main build with the WebP backgrounds and smooth rendering enabled in Chrome. The original sprite boxes and positions stayed the same in all four roles. Each god attacked and returned to idle as both an ally and an opponent. The game still ships its original pixel sprites.

| View | Phone | Desktop |
| --- | ---: | ---: |
| Journey and combat, party | 48 px | 96 px |
| Combat, opposing god | 48 px | 96 px |
| Rival introduction | 96 px | 144 px |
| Single god introduction | 192 px | 240 px |

[Journey with Mokoš, Krpan and Jurij](desktop-mokos-travel.png) · [Rival introduction](desktop-svarog-rivals.png) · [Phone battle with Mokoš and Svarog](phone-mokos-turned.png)

## Preview-only layout adjustments

The existing introduction places the shrine sign over the god’s head, and the battle uses the party’s right-facing strip for the opposing god. The second column shows an optional adjustment. The shrine sign moves left on single introductions. Only the opponent’s painted layer mirrors, so the crown, name and health bar retain their orientation.

| Existing layout with painted strips | Adjusted preview |
| --- | --- |
| ![The horns icon overlaps Veles’s headdress](desktop-veles-arrival.png) | ![The horns icon sits beside Veles](desktop-veles-side-sign.png) |
| ![Veles faces away from the party](desktop-perun-battle.png) | ![Veles faces Perun and the heroes](desktop-perun-turned.png) |

The trial marked the opposing god’s sprite element with `data-god` in the browser. The following styles were applied only to the temporary copy.

```css
.stage > .godspirit .godsign.big {
  left: max(40px, calc(50% - 160px));
}
.foe.spr[data-god] > .sp {
  scale: -1 1;
}
```
