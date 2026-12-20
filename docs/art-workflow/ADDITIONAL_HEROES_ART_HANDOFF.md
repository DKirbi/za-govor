# Four additional heroes · handoff for Claude

[Review the painted line-up](../art-benchmarks/folk-additional-heroes/README.md) · [Compare the two poses](../art-benchmarks/folk-additional-heroes/preview.html) · [Full folk art handoff](https://github.com/DKirbi/za-govor/blob/codex/art-redesigns/docs/art-workflow/FOLK_ART_HANDOFF.md)

The playable hero changes in `582f4d1` and the painted replacement in `a8c87db` belong together. The roster keys are `crtomir`, `bogomila`, `kekec` and `lambergar`. Keep the logical frame at 48 and retain the original baselines. The left frame is idle and the right frame is used during attacks. The 480 × 240 WebP sheets contain two 240-pixel frames and use smooth scaling.

When porting, keep the painted loader in `tools/art_extra.py`, preserve newer generator changes on the destination branch, then regenerate with `python tools/art_extra.py` and `python build.py`. Check recruitment, party display, the first skill, return to idle, and alignment with existing heroes on desktop and phone. Use the additional-heroes loader in the [monument handoff](https://github.com/DKirbi/za-govor/tree/codex/art-redesigns/docs/art-benchmarks/folk-monuments) if integrating the statues.

The branch history includes earlier villain research. The [seven proposed villains](../art-benchmarks/folk-villain-concepts/README.md) remain separate from the playable roster. Their encounter placement and difficulty are open for later review.
