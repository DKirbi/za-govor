# Art manifests

Each asset pack should have a manifest documenting:
- asset pack name and status (PROPOSED / IN REVIEW / APPROVED / IMPLEMENTED / SUPERSEDED);
- source and export file paths;
- canvas dimensions, color mode, alpha/transparency and format;
- layer names and render order;
- tileability and intended parallax behavior, where relevant;
- technical processing applied to exports;
- visual approval and implementation status.

A manifest records what exists; it must not imply that a planned or missing file has been delivered.

Current reviewed-skill folk-art concepts are inventoried in [folk-skill-cards.json](./folk-skill-cards.json). Additional concepts for Lepa Vida and Martin Krpan are in [folk-skill-cards-additional.json](./folk-skill-cards-additional.json), with their subjects and lore boundaries in [FOLK_SKILL_CARDS_ADDITIONAL.md](../../docs/art-workflow/FOLK_SKILL_CARDS_ADDITIONAL.md). The original visual specification and Codex handoff are in [FOLK_SKILL_CARDS_SPEC.md](../../docs/art-workflow/FOLK_SKILL_CARDS_SPEC.md) and [CODEX_FOLK_SKILL_CARDS_HANDOFF.md](../../docs/art-workflow/CODEX_FOLK_SKILL_CARDS_HANDOFF.md).

New narrative character-card illustrations are inventoried in [folk-character-cards.json](./folk-character-cards.json); their export index is built by `tools/art_character_cards.py` and inlined by `build.py`. The character roster and next-scene queue are tracked in [folk-art-card-queue.md](../../docs/characters/folk-art-card-queue.md). The first entry is Martin Krpan lifting his salt-laden mare. Character-card art is full-bleed; the game provides the gold frame and shine, while the reverse uses a light, high-contrast reading panel.
