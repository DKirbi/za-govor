# Six roadside monuments

[Before prayer](quiet.jpg) · [After prayer](six.jpg) · [Desktop](perun-desktop.png) · [Phone](perun-phone.png) · [Interactive review](../folk-contrast/encounters/preview.html)

Choose a monument from the encounter menu, then **At stop**. Toggle **After prayer** to inspect both frames. Regions in the sheet are staging examples. Shrine placement and prayer rules stay unchanged.

![The six blessed statues beside two heroes for scale](six.jpg)

## Integration for Claude

1. Keep the six transparent WebP pairs in [art/exports/objects/folk-monuments](../../../art/exports/objects/folk-monuments/). Each 768 × 384 strip has two 384 × 384 frames. The left frame is quiet and the right frame is blessed. Both are anchored to the plinth. The second painting can differ slightly in carving details. Use a single state change and avoid looping the two frames.
2. Choose one loader for `tools/art_extra.py`. Use [loader.patch](loader.patch) if the four additional heroes are integrated. Use [loader-main.patch](loader-main.patch) on the original roster at `7ef8378` or on the art branch alone. Apply the chosen loader and [monuments.patch](monuments.patch) for `src/journey.js` after checking them with `git apply --check`. Keep the logical size of 48. Run `python tools/art_extra.py` to regenerate the data and inspect the diff for unrelated work. Keep the WebP smoothing rule. If the branch lacks it, add `.obj.spr .sp[style*="data:image/webp"] { image-rendering: auto; }` to `src/game.css` after the pixel sprite rule. Preserve other heroes and props.
3. Set only the six travelling god statues to twice hero height. The desktop target is 192 CSS pixels versus a 96-pixel hero. The phone target is 96 versus 48. Reserve space above the statue for the deity sign and label and cap its width at the space remaining to the right of the stop. Leave the plinth at the normal object baseline. Remove the NPC bob from stone and wood. Leave combat gods, actors, chests and other object dimensions alone.
4. Keep frame zero on approach. The shrine dialogue in `src/shrines.js` already selects frame one when `arg.prayed` is true. Preserve its own layout. The viewer's prayer checkbox is for review only. The group receives the same encounter lighting and grounding shadow as other active objects.
5. Rebuild with `python build.py`. Visit each deity on desktop and phone, open the dialogue, pray and leave. Verify the sign, silhouette and entire base fit and that the altar stays still. Inspect both frames against a bright region and a dark region.

Built-in ImageGen used the existing folk gods and shrine designs as references. [Original paintings](layers/) · [Prompts](PROMPTS.md) · [Shared export script](../ljubljanica-bank/export.cjs) · [Lighting handoff](../../art-workflow/ENCOUNTER_LIGHTING_HANDOFF.md)
