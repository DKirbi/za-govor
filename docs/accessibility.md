# Accessibility: WCAG 2.2 in this game

The standard is [WCAG 2.2](https://www.w3.org/TR/WCAG22/). The aim is level **AA**: the 55 criteria of levels A and AA below.

**What this page is not:** a statement that the game meets them. It says what each criterion asks of this game and who checks
it. 5 are checked by the themer and the Theme workflow, at least in part. 41 need a person, 9 do not apply.

## The rules a theme must pass

They are in `themes/wcag.json`, the same for the themer and the workflow ([theming.md](theming.md)).

| Rule | Asks | Criterion | |
| --- | --- | --- | --- |
| Text | 4.5:1. Every word and number needs 4.5:1 against what is behind it. | 1.4.3 (AA) | Required |
| Keyboard focus | 3:1. The ring that shows where the keyboard is needs 3:1 against everything it can lie on. | 2.4.7, 1.4.11 (AA) | Required |
| Bars and marks | 3:1. A shape that carries meaning needs 3:1 against its ground. | 1.4.11 (AA) | Required |
| Size of buttons | 24 px. Anything you tap is at least 24 by 24 px. | 2.5.8 (AA) | Required |
| Text, better | 7:1. 7:1 for the text people read most. | 1.4.6 (AAA) | Recommended |
| Meters and choices | 3:1. 3:1 is better here too. Not required, because a number, a word or a tick says the same. | 1.4.11 (AA) | Recommended |
| Colour blindness | colours that differ for every eye. Colours that mean different things should still differ with red, green or blue colour blindness. A recommendation, because the game never says anything with colour alone. | 1.4.1 (A) | Recommended |
| Size of buttons, better | 44 px. 44 by 44 px is comfortable for a thumb. | 2.5.5 (AAA) | Recommended |

Contrast is counted as WCAG defines it. See-through colours are first laid over what is behind them. The painted scenes are not
checked: names and numbers on them have a dark outline and their own `stage-` tokens. Colour blindness is simulated in full
strength for protanopia, deuteranopia and tritanopia (Machado, Oliveira and Fernandes, 2009); the limit of 8 is this
project's own, as WCAG gives no number for it.

## Known faults of the two looks

Run `python3 tools/theme.py check --looks` for today's list. When this page was written: 5 in Temni prikaz, 9 in Svetli
prikaz. The largest is the gold focus ring on paper (1.4:1 to 1.8:1, 3:1 is needed). In the themer: start from Svetli prikaz,
*Publish → Change Svetli prikaz*, then *WCAG → Fix these too*.

## All criteria of levels A and AA

| Criterion | Level | In this game | Checked |
| --- | --- | --- | --- |
| 1.1.1 Non-text Content | A | Pictures that mean something have a text; figures drawn for looks are hidden from screen readers. | By hand |
| 1.2.1 Audio-only and Video-only (Prerecorded) | A | No recorded speech or video. | Does not apply |
| 1.2.2 Captions (Prerecorded) | A | No video. | Does not apply |
| 1.2.3 Audio Description or Media Alternative (Prerecorded) | A | No video. | Does not apply |
| 1.2.4 Captions (Live) | AA | Nothing is live. | Does not apply |
| 1.2.5 Audio Description (Prerecorded) | AA | No video. | Does not apply |
| 1.3.1 Info and Relationships | A | Headings, lists, groups of choices and labels are marked as such, also in the letter mesh and the crossword. | By hand |
| 1.3.2 Meaningful Sequence | A | A screen reader meets things in the order they make sense. | By hand |
| 1.3.3 Sensory Characteristics | A | Instructions never say only "the green one" or "on the right". | By hand |
| 1.3.4 Orientation | AA | The game works upright and on its side. | By hand |
| 1.3.5 Identify Input Purpose | AA | Applies only to fields about the player, such as the nickname. | By hand |
| 1.4.1 Use of Color | A | Colour is never the only sign: hero letters carry initials, results carry words. The themer warns when two meanings look alike to a colour-blind player. | **Themer and workflow**, rest by hand |
| 1.4.2 Audio Control | A | Sounds are short and can be switched off in Nastavitve. | By hand |
| 1.4.3 Contrast (Minimum) | AA | 4.5:1 for text, 3:1 for large text. The rules ask 4.5:1 everywhere. | **Themer and workflow** |
| 1.4.4 Resize Text | AA | Text at 200 % in the browser loses nothing. A theme's Text size must not hide this. | By hand |
| 1.4.5 Images of Text | AA | Text is text. The wordmark is a logo, which is allowed. | By hand |
| 1.4.10 Reflow | AA | At 320 px wide nothing scrolls sideways. | By hand |
| 1.4.11 Non-text Contrast | AA | 3:1 for focus rings, health bars, keycaps and marks that carry meaning. | **Themer and workflow** |
| 1.4.12 Text Spacing | AA | Wider line, letter and word spacing breaks nothing. | By hand |
| 1.4.13 Content on Hover or Focus | AA | What appears on hover can be dismissed, reached and stays. | By hand |
| 2.1.1 Keyboard | A | Everything works without a mouse. | By hand |
| 2.1.2 No Keyboard Trap | A | Focus can leave every window and field. | By hand |
| 2.1.4 Character Key Shortcuts | A | Single keys act only inside a puzzle, not while typing in a field. | By hand |
| 2.2.1 Timing Adjustable | A | Mirni način has no clock in fights. Look at every timed puzzle. | By hand |
| 2.2.2 Pause, Stop, Hide | A | Premor stops the game. Moving backgrounds longer than 5 seconds need a way to stop. | By hand |
| 2.3.1 Three Flashes or Below Threshold | A | No flash of a hit or a card repeats more than three times a second. | By hand |
| 2.4.1 Bypass Blocks | A | Focus starts at the content of a screen. | By hand |
| 2.4.2 Page Titled | A | The page has a title. | By hand |
| 2.4.3 Focus Order | A | Focus follows the order of the task; a window takes it and gives it back. | By hand |
| 2.4.4 Link Purpose (In Context) | A | A link says where it goes. | By hand |
| 2.4.5 Multiple Ways | AA | One application, not a set of pages. | Does not apply |
| 2.4.6 Headings and Labels | AA | Headings and labels say what follows. | By hand |
| 2.4.7 Focus Visible | AA | The themer checks the ring's contrast. That every control has a ring is checked by hand. | **Themer and workflow**, rest by hand |
| 2.4.11 Focus Not Obscured (Minimum) | AA | Bars that stay in place never cover what has focus. | By hand |
| 2.5.1 Pointer Gestures | A | Dragging over letters can be done by tapping them. | By hand |
| 2.5.2 Pointer Cancellation | A | Things happen on release, so a slip can be taken back. | By hand |
| 2.5.3 Label in Name | A | The name a screen reader says holds the words on the button. | By hand |
| 2.5.4 Motion Actuation | A | Nothing is done by shaking or tilting. | Does not apply |
| 2.5.7 Dragging Movements | AA | Every drag has a tap that does the same. | By hand |
| 2.5.8 Target Size (Minimum) | AA | 24 by 24 px. The themer checks Button height; small marks inside a screen are checked by hand. | **Themer and workflow**, rest by hand |
| 3.1.1 Language of Page | A | The page says it is Slovenian (`lang="sl"`). | By hand |
| 3.1.2 Language of Parts | AA | Foreign passages say their language. | By hand |
| 3.2.1 On Focus | A | Focus alone changes nothing. | By hand |
| 3.2.2 On Input | A | A choice changes the setting, not the screen. | By hand |
| 3.2.3 Consistent Navigation | AA | Back, pause and close are in the same place. | By hand |
| 3.2.4 Consistent Identification | AA | The same thing has the same name and icon. | By hand |
| 3.2.6 Consistent Help | A | Kako igrati and the ? are where they were. | By hand |
| 3.3.1 Error Identification | A | A refused word says why, in text. | By hand |
| 3.3.2 Labels or Instructions | A | Fields say what to write. | By hand |
| 3.3.3 Error Suggestion | AA | Where a correction is known, it is offered. | By hand |
| 3.3.4 Error Prevention (Legal, Financial, Data) | AA | Deleting progress asks first. | By hand |
| 3.3.7 Redundant Entry | A | Nothing is asked twice. | Does not apply |
| 3.3.8 Accessible Authentication (Minimum) | AA | No sign-in. | Does not apply |
| 4.1.2 Name, Role, Value | A | Own controls (letters, tabs, cards) say what they are and their state. | By hand |
| 4.1.3 Status Messages | AA | Results and toasts are announced without taking focus. | By hand |

Level AAA is not an aim, but two of its criteria are recommendations in the themer: 1.4.6 Contrast (Enhanced) and 2.5.5 Target
Size (Enhanced).
