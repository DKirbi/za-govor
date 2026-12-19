# Starting heroes in the folk landscapes

[Open the three-hero preview](preview.html) in a browser. Choose **Use skills** for the three action poses or select one hero to display both frames together. **Compare** places the original sprite immediately to the left of the painting for each pose. The ten locations use the game's painted parallax layers. Pan the landscape to check the outlines against different colours.

![Martin Krpan, Zeleni Jurij and Kurent standing on the grass at Bled](starting-heroes.png)

| Hero | Second pose | Artwork | Frame placement |
| --- | --- | --- | --- |
| [Martin Krpan](preview.html#krpan) | Lipov kij | [PNG](../../../art/source/characters/martin-krpan/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/martin-krpan/folk-art/gameplay/idle-attack.webp) | [Krpan manifest](../../../art/manifests/martin-krpan-folk-gameplay.json) |
| [Zeleni Jurij](preview.html#jurij) | Popek | [PNG](../../../art/source/characters/zeleni-jurij/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/zeleni-jurij/folk-art/gameplay/idle-attack.webp) | [Jurij manifest](../../../art/manifests/zeleni-jurij-folk-gameplay.json) |
| [Kurent](preview.html#kurent) | Ježevka | [PNG](../../../art/source/characters/kurent/folk-art/gameplay/idle-attack.png) · [WebP](../../../art/exports/characters/kurent/folk-art/gameplay/idle-attack.webp) | [Kurent manifest](../../../art/manifests/kurent-folk-gameplay.json) |

## Zeleni Jurij and Kurent

Jurij raises an opening birch bud above his open palm for the healing gesture. Kurent steps forward and swings his ježevka, with the three bells visible below the sleeve. The strip order follows the game, with idle on the left and the skill pose on the right.

| [Zeleni Jurij in Trnovski gozd](jurij-gozd.png) | [Kurent at Ptuj](kurent-ptuj.png) |
| --- | --- |
| ![Jurij holds a birch branch upright and lifts it to cast Popek](jurij-gozd.png) | ![Kurent holding and swinging the ježevka](kurent-ptuj.png) |

## Size and game checks

The reference is [main at 7ef8378](https://github.com/DKirbi/za-govor/commit/7ef8378c52492fe2c3ab729fd13c3f1c038de07a). Both poses in the [Jurij](jurij-main.png) and [Kurent](kurent-main.png) pixel sheets occupy 47 rows of each 48 × 48 frame. The painted frames preserve that height. At half opacity or greater, each figure spans rows 1 through 235 of a 240 × 240 square. That gives 235 ÷ 5 = 47 logical pixels, with the soles on the same row as [Krpan](../martin-krpan-folk/README.md). The widths follow the poses. The approved Krpan strip is unchanged.

The review used a temporary copy of the main build with the three sprite URLs and image smoothing overridden in the browser. The journey and battle layouts kept the existing 48 px phone and 96 px desktop frames. Both skills switched frames and returned to idle. The game still ships its original sprites.

| [Desktop · Popek](desktop-jurij.png) | [Phone · Ježevka](phone-kurent.png) |
| --- | --- |
| ![Jurij casting Popek between Kurent and Krpan](desktop-jurij.png) | ![Kurent swinging his stick beside Jurij and Krpan](phone-kurent.png) |

## Generation record

Both transparent masters were created with the built-in ImageGen tool. The references below are in input order. The manifests describe the subsequent frame packing and WebP export.

<details>
<summary>Zeleni Jurij · final prompt</summary>

[Krpan style reference](../../../art/source/characters/martin-krpan/folk-art/gameplay/idle-attack.png) · [Popek](../../../art/source/characters/zeleni-jurij/folk-art/skills/popek/skill-card-concept-v2.png) · [Brstenje](../../../art/source/characters/zeleni-jurij/folk-art/skills/brstenje/skill-card-concept-v2.png) · [Original sprite](jurij-main.png)

```text
Repaint the spring hero Zeleni Jurij from images 2, 3 and 4 as a transparent two-pose gameplay sprite strip matching the existing Martin Krpan strip in image 1. This is the next character in the SAME Slovenian folk-art game.
Image 1 is the definitive painting style, full-body scale, two-cell format and linework reference ONLY. Replace Krpan entirely with Jurij. Image 2 (Popek) sets Jurij's face, hair, wreath and birch bud. Image 3 (Brstenje) sets his complete costume and footwear. Image 4 is his tiny old pixel sprite, showing approximate size and gesture.
Exactly TWO separate full-length depictions of the SAME Zeleni Jurij on one wide 2:1 TRANSPARENT canvas. One pose centered per square half with a wide clear gutter. Both look toward viewer's RIGHT in three-quarter profile. Entire leaf crown, twig, arms and shoes within each cell. Both from leaf crown to shoes about 89% of canvas height, identical scale, same face, head size and costume and precisely the same ground baseline as one another. Keep Jurij slimmer than Krpan and about four heads tall. Calm, kind and lively, a gentle young man, short chestnut curls, simple dark oval eyes, ruddy cheek and a small smile, a distinctive wreath of pointed birch leaves. His knee-length suit of fresh layered yellow-green and olive birch leaves, big leafy mantle, ivory puffed linen sleeves, knotted ochre cord belt, cream leggings cross-bound with brown straps and brown leather ankle shoes match image 3. Broad simple overlapping leaves in a few clear clumps, readable at tiny size. One single white-bark birch branch with dark dashes and a few green leaves and a prominent golden-green opening bud, identical design in both poses.
LEFT pose idle. Upright relaxed ready stance with shoes apart, free hand resting near waist, gripping a slim white birch branch upright like a staff to the right of his body in the image. Top bud just below his wreath height. Overall width including branch about 68% of standing height.
RIGHT pose using his spring healing power. Keep him at full standing height, step a little forward, eyes following the opening bud. One arm lifts the same branch out and diagonally up to the right, the other hand opening palm up beneath the raised branch in a graceful presenting gesture. Clear space between face and bud. Tip below the top of the wreath. Maintain a compact shape about 73% as wide as tall. No floating effects.
Like the first image, hand-painted panjske končnice with warm dark umber confident contours, opaque flat tempera blocks, delicate dry brush marks and subtle wood grain in the paint, minimal interior lines. Bold silhouette at 48 pixels. No Krpan, no hat, no moustache or sack, no horse, no other figure, no landscape, no border, no ground or shadows, no white edging, no text, no glow, no checkerboard, no pixelation. Genuine transparent alpha background.
```

</details>

<details>
<summary>Kurent · final prompt</summary>

[Krpan style reference](../../../art/source/characters/martin-krpan/folk-art/gameplay/idle-attack.png) · [Ježevka](../../../art/source/characters/kurent/folk-art/skills/jezevka/skill-card-concept.png) · [Zvonci](../../../art/source/characters/kurent/folk-art/skills/zvonci/skill-card-concept.png) · [Original sprite](kurent-main.png)

```text
Repaint the masked Slovenian winter figure Kurent from images 2, 3 and 4 for the SAME folk-painted game as the finished Martin Krpan strip in image 1. Create a separate two-pose matching transparent gameplay strip of Kurent only.
Image 1 is the definitive style, full-body scale, two-cell format and linework reference ONLY. Replace Krpan entirely with Kurent. Image 2 (Ježevka) defines the actual costume, boots, club, pose direction and dynamic forward strike. Image 3 (Zvonci) defines the mask, the red tongue with two white diamonds and three bells. Image 4 is the old tiny pixel sprite for pose and scale.
One horizontal 2:1 TRANSPARENT canvas, two equal square halves. EXACTLY TWO separated full-body depictions of the SAME Kurent, one pose centered in each half with a wide clear transparent gutter. Both look toward viewer's RIGHT in legible three-quarter profile. Entire body, horns, feather tips, ribbons, club and both feet safely within each half. Scale from highest feather or horn to boots about 89% of canvas height for EACH. IDENTICAL size and costume in both cells, boot soles at precisely same baseline. Sturdy human proportions inside a very distinct round-shouldered costume.
Show a man completely concealed in a traditional Slovenian Kurent costume as in the two painted cards. Voluminous pale warm cream sheepskin fleece down to his knees, big sleeves with simplified pointed shaggy tufts and a few honey-colored brushstrokes. A deep reddish leather MASK with ivory rimmed round black eyeholes, long ochre nose and straw-yellow moustache. Prominent long flat red tongue edged in cream, decorated with TWO cream diamonds down the middle. Compact headdress with curved horns, group of dark brown upright feathers, small flower fastening and several bright red, blue and yellow ribbons streaming to the left behind the head. THREE large brass cowbells showing across the dark waist belt. Red-and-black striped stockings and dark brown boots. In each pose one short wooden ježevka stick with a spiny oval ochre hedgehog-hide tip, like image 2. Make the same headdress, mask and bells unmistakable in both frames.
LEFT idle. Stands upright, boots planted apart, arms lowered, gripping the wooden handle of the ježevka upright at his side on the viewer's right. Make the face, dangling red tongue and bells clearly visible. Width including club about 74% of total height.
RIGHT action. Feet braced in a lively slightly wider stance, stride toward the right. Swing the same short ježevka with one arm reaching forward and upward to the right as in image 2. Keep the spiny end at eye height or just above it with a gap between mask and club. The bright ribbons stream back. Keep the red tongue and bells readable. Limit overall width to about 88% of height with no crop. No detached action marks.
Use the same confident dark warm brown brush contours, flat tempera color blocks, delicate dry brush texture and subtle wood grain as image 1. Simplify feather and fleece detail into bold clusters that read at 48 pixels. Traditional panjske končnice folk painting. No Krpan, no other people, no landscape, no ground or shadows, no white sticker edge, no text, no frame, no symbols outside figure, no checkerboard, no pixelation. Genuine transparent alpha background.
```

</details>
