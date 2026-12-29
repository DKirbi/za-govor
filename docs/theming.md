# Themes: from the themer to the game

The themer is a page that runs the real game and changes its design tokens live:
**https://dkirbi.github.io/za-govor/themer/** (published with the demo after every merge to `main`).

## Make a theme and send it

1. Start from a look or a demo theme and change it: sliders for whole groups, *Element* for the thing you tap in the game,
   *Tokens* and *Shape* for everything else. *Play* lets the game run in your theme.
2. *WCAG* shows what is hard to read. *Fix all* repairs it by moving lightness only.
3. *Publish* → **Create pull request**. The themer makes a branch `theme/<name>-<date>`, adds one JSON file and opens the
   pull request. Sending the theme again updates the same pull request.
4. The **Theme** workflow (it watches every branch `theme/…`) checks the file, builds the game with it on that branch and writes the result as a comment.
5. Merge. The demo and the themer are republished, and players find the theme in *Nastavitve → Zaslon*.

*Publish* asks what you are making:

| | The file | After the merge |
| --- | --- | --- |
| **A new theme** | `themes/<name>.tokens.json` stays in the repository | One more choice in *Nastavitve → Zaslon* |
| **Change Temni or Svetli prikaz** | `themes/temno.tokens.json` or `themes/svetlo.tokens.json`; the workflow writes it into `src/tokens.css` and removes the file | The design system itself has the new values, for every player |

To take a theme out of the game, delete its file and run `python3 build.py`. Players who wore it get its look back.

## The GitHub token

The page needs a token to act for you. *Make one on GitHub* opens the form filled in. You only choose
*Repository access → Only select repositories → za-govor*. It can write contents and pull requests there, nothing else, and
expires after 90 days.

- It stays in the browser tab, or in the browser if you tick *Remember it*. It is sent only to `api.github.com`.
- The page runs only its own scripts and may talk only to GitHub (a Content-Security-Policy, written by `tools/theme.py site`).
- Without a token: *Download* the JSON, add it to `themes/` on a branch called `theme/<name>` and open the pull request by hand. The workflow does the same work.
- To cancel it: GitHub → Settings → Developer settings → Fine-grained tokens.

The themer on claude.ai may not talk to GitHub. Its *Go on in the GitHub themer* opens this page with your theme in it.

## What stops a merge

`themes/wcag.json` holds the rules, one list for the themer and for the workflow. Required are the WCAG 2.2 criteria of
levels A and AA that a theme decides. A new theme must pass all of them. New values for a look may keep a fault the look
already has, but may not make it worse. Level AAA and colour blindness are recommendations. The whole standard, with what a theme
cannot decide, is in [accessibility.md](accessibility.md).

A theme that does not pass is sent as a draft, and its check stays red.

## Files

| File | What it is |
| --- | --- |
| `src/tokens.css` | Every token with its value for both looks |
| `themes/*.tokens.json` | The themes, in the format of the Design Tokens Community Group, with the themer's own recipe under `$extensions` |
| `themes/wcag.json` | The WCAG rules: pairs of tokens, sizes, limits |
| `tools/theme.py` | Reads and checks a theme, makes its styles for `build.py`, writes a look into `src/tokens.css`, puts the themer page together |
| `themer/` | The page. `play.js` opens the game's screens, `wcag.js` counts, `github.js` sends |
| `.github/workflows/theme.yml` | The check, the build and the comment on a theme's pull request |

By hand:

```
python3 tools/theme.py check themes/lipa.tokens.json     # one theme
python3 tools/theme.py check --looks --all               # Temni and Svetli prikaz today
python3 build.py --demo && python3 tools/theme.py site /tmp/themer dist-demo/index.html && python3 -m http.server -d /tmp/themer
```

## When the game changes

- **A new token** in `src/tokens.css` shows up in the themer by itself. If it is text or a mark, add its pair to `themes/wcag.json`.
- **A new screen**: add it to `SCREENS` in `themer/play.js`.
- `tests/themes.test.js` and `tests/themer.test.js` watch over the rest.

A theme's pull request does not raise the version. Do that by hand when you want it in the changelog.
