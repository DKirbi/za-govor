// ============================================================ phone specifics ("Mobilni prikaz")
// Everything a phone or tablet needs beyond the layout: an in-game Slovene keyboard, so
// crosswords and the rock slide never depend on the system keyboard (it covers half the
// screen, autocorrects, hides Č Š Ž behind a long press and behaves differently on every
// phone — and it is the weak spot of every game-engine export to Android), plus
// haptics and a pause when the app goes to the background.

// ------------------------------------------------------------ Vibriranje (haptics)
// Game Director, 28 Nov 2026: a correct word that sets off a skill gives a short buzz of medium strength, a defeated
// enemy a stronger one that is still short, and Nastavitve → Vibriranje turns every buzz off (the keys' taps too).
//   tap   a key of the in-game keyboard: 8 ms (as before)
//   cast  a correct word that fires a skill: a hero's skill on the letter mesh, a word of the zagovor (crossword or
//         Kolo črk) and the zagovor itself. Družina's strikes are no skill and stay still: a mesh word with none of
//         the heroes' letters, Zaseda, a counterattack, a boss's event, Kolo črk's extra word.
//   kill  an enemy defeated, with its death sound (0,28 s after the blow); several at once buzz once
// The Android app uses Capacitor's Haptics plugin, which sets the strength (Android 8+): MEDIUM is 43 ms at 180/255,
// HEAVY 60 ms at 255. navigator.vibrate (a phone browser, or an app built without the plugin) knows only length, so
// there a cast is shorter (30 ms) than a kill (60 ms); so does a phone whose vibrator has no amplitude control.
// A buzz never cuts a stronger one short.
const VIBRA_KEY = 'zg-vibra';
let VIBRA_ON = (() => { try { return localStorage.getItem(VIBRA_KEY) !== '0'; } catch (e) { return true; } })();
const HAPTIC = { tap: { rank: 0, ms: 8 }, cast: { rank: 1, ms: 43, web: 30, style: 'MEDIUM' }, kill: { rank: 2, ms: 60, style: 'HEAVY' } };
const KILL_BUZZ_MS = 280;   // with sfx('dead', { delay: .28 }) in damageEnemy (src/game.js)
let HAPTIC_NOW = { until: 0, rank: -1 };
const nativeHaptics = () => { const C = window.Capacitor, P = C && C.Plugins && C.Plugins.Haptics; return P && typeof P.impact === 'function' ? P : null; };
const canVibrate = () => !!(nativeHaptics() || navigator.vibrate);
function haptic(kind) {
  const k = HAPTIC[kind];
  if (!k || !VIBRA_ON || !S.mobile || document.hidden) return false;
  const t = performance.now();
  if (t < HAPTIC_NOW.until && k.rank <= HAPTIC_NOW.rank) return false;   // one as strong or stronger is still buzzing
  const N = nativeHaptics();
  try {
    if (N) { const p = k.style ? N.impact({ style: k.style }) : N.vibrate({ duration: k.ms }); if (p && p.catch) p.catch(() => {}); }
    // the browser refuses (and complains) before the player has touched the page
    else if (navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) navigator.vibrate(k.web || k.ms);
    else return false;
  } catch (e) { return false; }
  HAPTIC_NOW = { until: t + k.ms + 20, rank: k.rank };
  return true;
}
function setVibra(on) {
  VIBRA_ON = !!on; try { localStorage.setItem(VIBRA_KEY, VIBRA_ON ? '1' : '0'); } catch (e) { /* no storage: the choice lasts this visit */ }
  if (VIBRA_ON) haptic('cast');   // turned on, it says so the way it will in battle
}
// Nastavitve, on a phone that can vibrate
function vibraControl() {
  return h('label', { class: 'toggle' },
    h('input', { type: 'checkbox', class: 'set-vibra', checked: VIBRA_ON, onchange: e => setVibra(e.target.checked) }),
    h('span', {}, 'Vibriranje telefona', h('small', {}, 'Kratek sunek, ko beseda sproži veščino, močnejši, ko premagaš nasprotnika, in rahel ob tipkah tipkovnice v\u00a0igri.')));
}

// The 25 letters of the Slovene alphabet in their QWERTZ places; Š, Ž and Č are plain keys.
const VK_ROWS = ['ertzuiopšž', 'asdfghjklč', 'cvbnm'];
// onChar(letter), onBack(); extra = { label, fn } adds one wide action key (next word, …)
function vkbd({ onChar, onBack, extra }) {
  const key = (label, fn, cls, aria) => h('button', { class: 'vkey' + (cls ? ' ' + cls : ''), type: 'button', 'aria-label': aria,
    onpointerdown: e => e.preventDefault(),   // keys never take focus from the puzzle
    onclick: e => { e.preventDefault(); if (held()) return; haptic('tap'); fn(); } }, label);
  return h('div', { class: 'vkbd', role: 'group', 'aria-label': 'Slovenska tipkovnica' },
    VK_ROWS.map((row, r) => h('div', { class: 'vrow' },
      [...row].map(ch => key(ch, () => onChar(ch), '', 'črka ' + ch.toUpperCase())),
      r === 2 ? key('⌫', onBack, 'wide back', 'Briši črko') : null,
      r === 2 && extra ? key(extra.label, extra.fn, 'wide primary') : null)));
}
const cwKeyboard = () => vkbd({
  onChar: ch => { if (B && B.cw) cwType(ch); },
  onBack: () => { if (B && B.cw) cwBackspace(); },
  extra: { label: 'Naprej ▸', fn: () => { if (B && B.cw) cwNext(); } } });
const TRAP_MAX = 12;
const trapKeyboard = () => vkbd({
  onChar: ch => { const f = UI.trapInput; if (f && f.value.length < TRAP_MAX) f.value += ch; },
  onBack: () => { const f = UI.trapInput; if (f) f.value = f.value.slice(0, -1); } });

// A phone app that goes to the background (call, notification, home button) pauses itself.
document.addEventListener('visibilitychange', () => { if (document.hidden && !held()) setPause(true); });

// The Android app's back button (android/app/src/main/java/.../MainActivity.java) asks the game
// what to do. It answers 'exit' only on the start screen; everywhere else back pauses a running
// puzzle, resumes from the pause, closes an open panel or steps back (to Nova pot from the hero
// choice, to Dosežki in junaki from a hero card, otherwise to the start screen).
window.zgBack = () => {
  try {
    if (S.exitEl) { S.overlayKey(new KeyboardEvent('keydown', { key: 'Escape' })); return 'ok'; }
    if (G.tut) { closeTut(); return 'ok'; }
    if (G.paused) { setPause(false); return 'ok'; }
    if (S.overlayKey) { S.overlayKey(new KeyboardEvent('keydown', { key: 'Escape' })); return 'ok'; }
    if (pausable()) { setPause(true); return 'ok'; }
    if (S.screen === 'title') return 'exit';
    if (S.ev && S.ev.done && (S.screen === 'chest' || S.screen === 'trap' || S.screen === 'darts')) { finishEvent(); return 'ok'; }
    if (S.screen === 'pick') { go('newrun'); return 'ok'; }                  // the hero choice is a step of Nova pot
    if (S.screen === 'gallery') { go('heroes'); return 'ok'; }
    if (S.screen === 'hero' && S.heroArg && S.heroArg.kind === 'codex') { S.heroArg.next(); return 'ok'; }
    if (S.screen === 'result' || S.screen === 'hero' || S.screen === 'godcome') return 'ok';   // these move on with their own button
    if (S.screen === 'shrine') { shrineKey(new KeyboardEvent('keydown', { key: 'Escape' })); return 'ok'; }
    if (S.screen === 'godword') { S.godArg.next(); return 'ok'; }
    if (S.screen === 'ending') { leaveEnding(); return 'ok'; }
    if (S.screen === 'travel' && S.run) { askExit(); return 'ok'; }   // leaving the road asks first and says where it saved
    go('title');
    return 'ok';
  } catch (err) { console.error(err); return 'ok'; }
};
