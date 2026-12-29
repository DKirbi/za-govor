# Word meanings from the Sheet (*Kaj pomeni?* → the game)

How the meanings players ask for get into `data/meanings.json` with no AI agent involved:
the Game Director reviews them in a Google Sheet, and a GitHub Actions workflow does the rest.
The design is in [progression-design §11.9](progression-design.md#119-word-meanings-collected-from-players--kaj-pomeni--built-v0100).

```
player taps Kaj pomeni? ──► Google Form ──► "Form Responses 1" (raw, never edited)
                                                  │
           every Monday, after every push to main, or the Run workflow button
                                                  ▼
                             tools/meanings_sheet.py (in .github/workflows/meanings.yml)
                             1. new requests  → a row in "Pomeni" (Status: osnutek)
                             2. rows potrjeno → data/meanings.json
                                                  │  only if the file changed
                                                  ▼
                       pull request from auto/pomeni + its test APK (Actions tab)
                                                  │  merged by the Game Director
                                                  ▼
                        main ──► next run marks "V igri" in the Sheet with the build
```

Nothing reaches the game until the pull request is merged. A status in the Sheet only marks a row.

**The tab *Statistika*** (29 Dec 2026) shows the play statistics that share the form (*Opomba* `statistika`, `src/stats.js`), one column per
key of *Podatki*. One formula in A2 fills it from "Form Responses 1", so nothing is typed there; the workflow never touches it. A new key
needs its name in the header row and the formula's range (`E1:AN1`) widened. To delete a player's rows, delete them in "Form Responses 1"
by their `igralec`.

Two tabs are filled from *Statistika*: **Besede**, one row per word played with its letters, seconds and what helped (never the word), and
**Hitrost**, the count and median seconds by word length and Znanje on the letter mesh, words found alone and words with help apart. The
yellow cells on *Hitrost* filter by pace, player and version. Rows from before 0.54.0 have no times per word, so they do not show there.

## One-time setup

1. **A Google service account** (the workflow's own Google identity).
   1. [console.cloud.google.com](https://console.cloud.google.com): create a project, e.g. *za-govor*.
   2. *APIs & Services → Library*: enable the **Google Sheets API**.
   3. *IAM & Admin → Service accounts → Create service account*, e.g. `pomeni-bot`. No roles needed.
   4. Open it → *Keys → Add key → Create new key → JSON*. A `.json` file downloads. Keep it private:
      it is the account's password. (Workspace organisations may block key creation by policy; personal
      Google accounts are not affected.)
2. **Share the Sheet** *Za Govor manjkajoce besede* with the service account's e-mail
   (`pomeni-bot@<project>.iam.gserviceaccount.com`, in the key's `client_email`) as **Editor**.
   Untick *Notify people*.
3. **GitHub** (the repository → *Settings*):
   - *Secrets and variables → Actions → **Secrets** → New repository secret*:
     `GOOGLE_SERVICE_ACCOUNT` = the whole contents of the `.json` key file.
   - *Secrets and variables → Actions → **Variables** → New repository variable*:
     `MEANINGS_SHEET_ID` = the Sheet's id, the part of its address between `/d/` and `/edit`.
     It is kept out of the code because the repository is public.
   - *Actions → General → Workflow permissions*: tick **Allow GitHub Actions to create and approve
     pull requests**. Without it the workflow pushes its branch but cannot open the pull request.
4. **Try it:** *Actions → Pomeni (word meanings) → Run workflow*. The run's summary page shows the
   report. Delete the downloaded key file from your computer once the secret is saved.
   The *Run workflow* button only exists once this workflow is on `main`. If steps 1–3 are done before
   the pull request that adds it is merged, the merge itself starts the first run.

Until steps 1–3 are done, every run says *Pomeni is not set up yet* and does nothing (it does not fail).
Use a personal Google account for steps 1–2, not a work one: a company's Google Cloud organisation
usually forbids service-account keys, and the project would belong to the company. The Sheets API is
free and needs no billing account; don't add one.

## The review: the *Pomeni* tab

| Column | Who writes it | What it is |
| --- | --- | --- |
| Osnovna oblika | workflow | the base form (lemma) from `data/lexicon.bin` |
| Oblike | workflow (by hand on an *oblika* row) | the forms players asked about |
| Prijave | workflow | how many times (a report re-sent with `ponovno` counts once) |
| Kje | workflow | region · puzzle where it was played |
| **Pomen** | **Game Director** | the meaning, one line |
| Znakov | formula | its length; red above 60 |
| **Status** | **Game Director** | `osnutek` (waiting), `potrjeno` (into the game), `izloči` (should not be a word), `preskoči` (needs no meaning) |
| **Ključ** | **Game Director** | `osnovna oblika`: the meaning shows for every form; `oblika`: only for the forms in *Oblike* |
| Opomba | anyone | notes |
| V igri | workflow | the first build with this meaning, e.g. `v0.31.0+ca866be` |

**Steps:**
1. Filter *Status* to `osnutek`, sort by *Prijave* (most asked first).
2. Write the meaning in *Pomen*:
   - lowercase start, no full stop; the game shows `SNEG — padavina iz …`
   - the base form's meaning; a second one after `; tudi`
   - your own words: Fran.si can be consulted but not copied (eSSKJ is CC BY-NC-ND)
   - 60 characters or fewer (two lines of the result chip on a phone)
   - a meaning that only fits one form (*bero* = *berejo*) needs Ključ `oblika`, or it shows next to every form of the word (*berem*, *brala* …)
3. Set *Status*. Leave `osnutek` if unsure.
4. Wait for Monday or press *Run workflow*. Merge the pull request after checking its test APK.

**Don't:** edit *Form Responses 1*; delete rows in *Pomeni* (change the Status instead, or the word comes back as a new row); rename either tab or the column headers (the run stops); edit *Osnovna oblika*, *Prijave*, *Kje* or *V igri* (the next run overwrites them; the Sheet warns). On an `oblika` row you may trim *Oblike* to the forms the meaning fits.

**Taking a meaning out:** set its Status back to `osnutek` (or `preskoči`). The next pull request removes it and the report says so under *Taken out of the game*. *V igri* empties once main no longer has it.

## What a run reports

- **The pull request** (and its notification e-mail): the meanings going in, changed or taken out.
- **The run's summary** (*Actions* → the run): the same, plus new rows waiting for a meaning, rows left out
  because they break a rule (empty *Pomen*, two lines, a key the game does not know or another row already
  has), warnings (too long, a full stop), rows marked `izloči`, and words asked about that the game does not know.
- **The Sheet:** new rows, recounted *Prijave*, and *V igri* once a pull request is merged.

## Not automated

- **`izloči`:** listed in the report only. Removing a word means adding its base form to `data/deny.json`
  and rebuilding `data/lexicon.bin` on the Mac (`tools/build_lexicon.py` needs the Sloleks zips).
- **The version number and CHANGELOG:** the bot's pull requests change neither; the meanings ship with the
  next version.
- **Missing words (`manjka`):** still `tools/check_reports.py` and `data/allow.json`.

## When something goes wrong

| The run says | Do |
| --- | --- |
| *Google Sheets refused … (403). Share the Sheet with …* | share the Sheet with that e-mail as Editor |
| *The Google Sheets API is not enabled …* | setup step 1.2, then wait a few minutes |
| *The GOOGLE_SERVICE_ACCOUNT secret is not a service-account key* | the secret was pasted incompletely: update it with the whole `.json` file |
| *Google turned the key down* | the key was deleted or disabled: make a new JSON key (step 1.4) and update the secret |
| *no such spreadsheet (404)* | check the `MEANINGS_SHEET_ID` variable |
| *Service account key creation is disabled* (in Google Cloud, at step 1.4) | the account belongs to an organisation that forbids keys: use a personal Google account |
| *Pomeni changed while this ran* | the tab was sorted or a row added mid-run; nothing was written; run it again |
| *missing column(s) …* | a header in *Pomeni* was renamed; rename it back |
| *GitHub would not let this workflow open a pull request* | setup step 3, the last tick |

GitHub pauses scheduled workflows in a public repository after 60 days without activity; any push or a
manual run wakes it.

## Running it yourself

```sh
pip install google-auth requests
export MEANINGS_SHEET_ID=…  GOOGLE_SERVICE_ACCOUNT="$(cat key.json)"
python3 tools/meanings_sheet.py --dry-run          # what a run would do; writes nothing
python3 tools/meanings_sheet.py --fixture DIR      # offline, with DIR/responses.csv and DIR/pomeni.csv
```

`tests/meanings-sheet.test.js` runs it offline on the Sheet as it was on 6 Dec 2026 (`tests/data/meanings-sheet/`).
