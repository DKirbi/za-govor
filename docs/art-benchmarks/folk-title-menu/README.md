# Menu redesign

Folk-art title-screen preview for **Za govor!**. Open [index.html](index.html) locally to see the motion. Move the pointer across the painting for a slight shift in the clouds and reflections. Click or tap the lake for a ripple.

![Desktop preview of the painted title scene and main menu](title-screen.webp)

The painting keeps the dusk landscape, linden, kozolec, lake and central fire. Three small travellers sit in its glow. The wordmark uses Georgia Bold and keeps the heart under the exclamation mark. The folded ribbon reads **Besedna igra slovenskih pripovedk**. The six menu labels are shown with a saved journey so the longest state is available for review. The gold diamonds appear on hover and keyboard focus.

## Artwork

| File | Dimensions and format | Use |
| --- | --- | --- |
| [landscape.webp](landscape.webp) | 2170 × 725, opaque WebP | Folk-painted dusk scene with the travellers and fire base. Clouds and lake motion sample the painting in place. |
| [fire-frames.webp](fire-frames.webp) | 2172 × 724, transparent WebP | Four horizontal flame poses with a shared baseline. Render a single pose above the logs at a time. |
| [title-screen.webp](title-screen.webp) | 1280 × 900, opaque WebP | Desktop screenshot of the preview for review. |

## Implementation handoff

- Use the existing `titleStage()` entry point and the real `menuItems()` data when integrating. The saved region, conditional **Nadaljuj pot**, version line and page navigation come from the game.
- The source painting, ambient canvas, flame and embers, and wordmark/ribbon render in that order. Keep the three silhouettes, fire and Triglav peak inside the phone crop. Keep the menu in its existing dark field.
- Use the shared 24-second phase for the idle motion. Cloud positions and lake reflections cross the loop boundary continuously. Keep the loop clock across title screen renders. Playback with reduced motion shows the still painting and flame. Pointer motion and tap ripples are optional decoration.
- Verify the crop and ripple on a touch device, and check the existing title and menu tests when integrating.

The standalone preview was checked at 1280 × 900 and 390 × 844. The rendered cloud, star, lake and ribbon regions matched at the 24-second loop boundary.
