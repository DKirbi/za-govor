# Languages: the plan (Slovene first, then British English, then more)

Asked for by the Game Director on 22 Dec 2026. Nothing here is built yet. Counts are from `main` at 733def3 (v0.43.0).

**CONFIRMED (Game Director, 22 Dec 2026)**
- A language screen when the game starts, in place of the regular menu. Slovene with the Slovenian flag comes first and is
  marked as the default; British English with the British flag comes second.
- Choosing English goes on through the loading screen if something has to be prepared, then shows the game in English,
  words included.
- Settings can set the language of the interface and the language of the words separately: to learn Slovene, to play Slovene
  words with an English interface, or to play everything in English.
- More languages will come, so the system must be able to grow.
- The hardcoded Slovene texts are moved out first, in a Slovene-only pull request.
- The language screen shows only once, at the very first start. The choice is then kept and changed in *Nastavitve*.
- The learner version (English interface, Slovene words) can be released before the full English game.
- Slovene names and words stay Slovene; nothing gets a major translation. Read as: heroes, creatures, gods, places, *zagovor*
  and the title keep their Slovene form, with a short English explanation where a player needs one. Buttons, instructions and
  descriptions are translated.

Everything below is **PROPOSED** unless it says otherwise.

## 1. Where the texts are today (IMPLEMENTED)

| Where | How much |
| --- | --- |
| Written straight into `src/*.js` | about 1,579 different texts, 10,700 words (a heuristic count, about ±5 %); 246 have values slotted in |
| `data/achievements.json`, `data/world.json` | about 970 and 650 words |
| `data/words.json` | 114 chest words with clues, 130 rock and theme words |
| `data/clues.json` (from `tools/cluebank.py`) | 835 clues |
| `data/wheel-hints.tsv` | 289 hints, all drafts |
| `src/index.src.html` | page title, loading-screen caption, `lang="sl"` |
| Title ribbon | tagline drawn into the picture by `tools/art_title.py` |

There is no language layer. Slovene grammar is in the code too: `zlat`, `ptsWord`, `crk`, `wordsWord`, `nForm` (one, two, three
or four, five and more), the gods' case forms in `src/shrines.js`, feminine forms by `f: true`, the decimal comma (`num`) and
`sl-SI` dates. So is the alphabet: `src/lexicon.js`, `tools/lexicon.py`, the letter bag, the phone keyboard, and Č, Š, Ž as
bonus letters.

## 2. Two settings, not one

| Interface | Words | Who it is for |
| --- | --- | --- |
| Slovene | Slovene | the game as it is (default) |
| English | English | the full English game |
| English | Slovene | learning Slovene |
| Slovene | English | practising English; costs nothing extra, so allowed |

- The language screen sets both at once. *Nastavitve → Jezik* then has **Jezik igre** (interface) and **Jezik besed** (words).
- **What follows the interface:** menus, tutorials, skills, items, stories, achievements, dates and numbers.
- **What follows the words:** the word list, letters and letter bag, in-game keyboard, bonus letters, crossword, wheel, chest
  and rock-slide words, planted starter words.
- **Clues need both.** With an English interface and Slovene words, a Slovene clue is too hard for a learner. An English clue for
  a Slovene answer (*"Baked from flour, eaten every day"* → KRUH) is what teaches. So clues are stored per word language **and**
  clue language, and fall back to the word language where a translation is missing. A third setting (**Jezik namigov**) appears
  only when the two languages differ, for learners who want Slovene clues.
- Word meanings (*Kaj pomeni?*) work the same way.

## 3. The language screen

- Shown on first start, after the loading screen and before the menu. The choice is remembered; later starts go to the menu, and
  the language is changed in *Nastavitve* (CONFIRMED).
- One large button per language: flag, the language's own name, and for Slovene "privzeto". *Slovenščina · privzeto*,
  *English (UK)*. Names always stand beside flags: a flag alone is not readable by a screen reader, and flags mean countries.
- Slovene has the focus, so Enter starts it. Arrow keys, touch and Tab work. Built as a list, so ten languages fit and scroll.
- The browser's language does not change the default.
- The caption of the loading screen is Slovene and comes before the choice. On first start it stays empty.
- **It appears only when two languages are ready.** Until English is ready it is not shown, so the parts can be merged early.
- Existing testers see it once and keep their saved journey.
- Changing the language restarts the page behind the loading screen. No words need rebuilding: every list is prepared at build
  time, and only the chosen one is opened (Slovene takes about 35 ms).

## 4. A system that can grow

One folder per language, one list of languages. The code never asks "is it English?"; it asks the pack.

```
lang/
  index.json                  languages in order: code, own name, flag, ready or not, default
  sl/  ui.json                interface texts by key
       content.json           heroes, enemies, items, regions, achievements, stories
       words/                 the word pack (a language can have an interface without one)
         pack.json            alphabet, vowels, letter bag, keyboard rows, bonus letters, balance numbers
         lexicon.bin          clues.sl.json    clues.en.json    regions.json
  en-GB/  the same
```

- **Texts by key:** `t('menu.continue')`, `t('battle.damage', { n, enemy })`. Whole sentences, never glued from pieces, because word
  order differs. JSON, so the Godot port reads the same files.
- **Plurals:** `Intl.PluralRules` is built into the browser and knows the Slovene dual. It replaces the hand-written helpers. Cases
  and gender are forms stored with the name (`name`, `acc`, `dat`, `f`), used only by the languages that need them.
- **Word list format:** the alphabet moves from the code into the pack. The current format holds 25 letters; it has room for more.
- **Missing text** falls back to Slovene and fails the check, so it cannot reach a release unnoticed.
- **Checks** (`tools/check_lang.py`): missing or unused keys, the same slots in every language, clue answers in the word list, plus a
  test language with texts 35 % longer to find buttons that overflow.

**Adding a language later:** interface only = `ui.json`, `content.json`, a line in `index.json`. With words = also a word list whose
licence allows selling, letters and keyboard, about 1,500 clues, region words and a balance run.

## 5. Things that would go wrong if nobody decided them

1. **Bonus letters.** A word with Č, Š or Ž hits ×1.5, and *Idrijska čipka* strengthens it. English has none of these letters, so
   heroes would hit weaker and the item would do nothing. PROPOSED: each word pack names its bonus letters; for English, J, Q, X and Z.
2. **Achievements tied to Č, Š, Ž.** *Slovenski zaklad* and *Zadnja beseda* cannot be earned with English words. PROPOSED: they
   count only with Slovene words and say so. One shared profile for all languages.
3. **Saved journeys.** PROPOSED: the interface can change at any time; each word language keeps its own saved journey. Today's `zg-save`
   stays the Slovene one, so nobody loses a journey.
4. **Reports.** Missing words and *Kaj pomeni?* go to one form. English words must not land among the Slovene ones in the *Pomeni* tab:
   every report carries its word language and `tools/meanings_sheet.py` reads only Slovene.
5. **Balance.** In a first test an English mesh held about half the words of a Slovene one (104 against 213, median). English needs its
   own numbers from the balance bot.
6. **Learners without Č, Š, Ž on the keyboard.** The mesh can be clicked; typed crosswords need the in-game keyboard on a computer too.
7. **Size.** The page is 22.8 MB. The English word list adds about 0.65 MB, so both can be built in. With many languages the packs
   should become downloads (in Godot).

## 6. Order of work

| # | Branch | What | Done when |
| --- | --- | --- | --- |
| 1 | `slovene-strings` → `main` | `t()`, `lang/sl`, every text and plural out of the code; Slovene only | the game reads exactly as before |
| 2 | `english-localisation` | language list, language screen, *Nastavitve → Jezik*, word packs; English marked not ready | Slovene plays as before; the test language runs through the whole game |
| 3 | `english-localisation` | English interface; English clues for the Slovene words (835 + 114 + 289) | English interface with Slovene words can be played: **the learner version** |
| 4 | `english-localisation` | British word list, letters, keyboard, 1,500 clues, region words | English words can be played |
| 5 | `english-localisation` | English balance, title ribbon, store texts, British reader | English is marked ready |

- **Step 1 is one pull request with a commit per area** (menu and settings, battle, road, shrines, skills, achievements, data). The
  tests check the Slovene texts the player sees, so they guard the move. Added: a comparison of every screen's text before and after.
  No text is improved on the way; mistakes found are listed for the Game Director.
- **While step 1 is open, other branches should not change texts,** or they will conflict. It should start when no large branch is open.
- `english-localisation` waits for step 1, then takes `main` in. Each later step can merge to `main` on its own, because English stays
  hidden until it is ready.
- Step 3 can be released before 4 and 5 (CONFIRMED). It needs no new word list and no balance, and it is closest to what the game is for.

## 7. Open decisions (Game Director)

1. Bonus letters with English words: J, Q, X, Z (PROPOSED), others, or none? Needed only for step 4. With none, *Idrijska čipka*
   needs another effect with English words, and the balance run makes up for the missing ×1.5 hits.
2. Who approves the English clues: the Game Director or a British reader?
