# Character visibility

**Approved direction · Stronger contrast at encounters.** [Walk through all ten regions](encounters/preview.html) · [Compare the lighting in each region](encounters/all-regions.jpg) · [Implementation handoff for Claude](../../art-workflow/ENCOUNTER_LIGHTING_HANDOFF.md)

**Current rule** — Leave the road and snow untouched. The initial comparisons below include older experiments with brighter lanes.

[Compare the treatments](preview.html) · [Ptuj](snow.png) · [Bled](grass.png) · [CSS for the study](visibility.css)

The game already draws a tinted ellipse beneath heroes, a black ellipse beneath enemies and a dark gradient over the complete landscape. These stills isolate the effect of replacing and adjusting those treatments. The camera, layout, enemy selection and party are held still for each comparison. The four additional heroes use their committed art. The two painted enemies in these captures were borrowed for the test from the earlier [folk art study](https://github.com/DKirbi/za-govor/tree/25695b01588e343c1252c124ebc4e096ce0fd8b3/docs/art-benchmarks/folk-world).

| Treatment | What to look for |
| --- | --- |
| Existing lighting | Where does Črtomir's sword disappear into the roofline? |
| Shadow only | The centre of the oval sits just under the feet. Its edge feathers into the road. |
| Layer lighting | The lane keeps more of its paint colour. A cool gradient recedes into the sky behind the figures. |
| Soft edge | A narrow light edge separates dark hair from trees. A darker lower edge keeps white trim legible against snow. |
| Stronger contrast | The more pronounced shade helps against Ptuj's rows of buildings. In the woods the extra shade is reduced to 35% strength. |

Use **Stronger contrast** when the party reaches an encounter or enters battle in any region. Keep the existing lighting while walking and during ordinary road pauses. The five treatments above remain available for comparison. The [encounter reference](encounters/encounter.css) supersedes the earlier static CSS for implementation.

## Test setup

The review uses the game at `a8c87db` with the [winter bridge pack](../ptuj-winter-bridge/README.md) in a temporary build. The gallery reads screenshots directly and works offline. The CSS is an experiment. To reproduce it, put one empty `i.distance-shade` before the background element whose layer has `stand`. Set `data-look` on the scene to `current`, `shadow`, `depth`, `rim` or `focus`. The forest sets `--shade: .35`. Only the sky-facing side of the road gets the extra shade.

The stills cover two desktop travel scenes, four desktop battles and two 390 × 844 phone battles. No changes were made to stats, touch targets or animations. Before shipping, compose the lighting with existing tint and hit filters, preserve downed and dead states and check frame time on physical phones. The review does not measure continuous filter performance.
