// Za govor! — desktop test build: an Electron window around the one-page game (dist-demo/index.html or dist/index.html,
// copied to app/index.html by prepare.js). For testing on macOS (.dmg) until the Godot build exists; see README →
// "Desktop test build (macOS .dmg)". The game itself is unchanged: it runs from file:// exactly as in the tests.
const { app, BrowserWindow, shell } = require('electron');
const path = require('path');

const SMOKE = process.env.ZG_SMOKE === '1';   // CI: open the game, check it, quit with 0 or 1

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 640,
    backgroundColor: '#121318',               // the game's own background (capacitor.config.json)
    title: app.getName(),
    show: SMOKE,                              // shown once the first frame is ready (no white flash)
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.once('ready-to-show', () => win.show());
  // links leave the game for the default browser (credits, the store link on the demo's ending)
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:\/\//.test(url)) shell.openExternal(url); } });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  if (SMOKE) smokeTest(win);
}

// The CI check of a packaged app: the menu is there, the dictionary answers, a journey starts, nothing logs an error.
function smokeTest(win) {
  const errors = [];
  win.webContents.on('console-message', (e) => { if (e.level === 'error') errors.push(e.message); });
  const fail = msg => { console.error('SMOKE FAIL:', msg); app.exit(1); };
  setTimeout(() => fail('timeout'), 60000);
  win.webContents.once('did-finish-load', async () => {
    try {
      await new Promise(r => setTimeout(r, 2500));
      const r = await win.webContents.executeJavaScript(`(() => {
        const Z = window.__ZG; if (!Z) return { ok: false, why: 'no game' };
        const menu = !!document.querySelector('.mm-version'), demo = !!document.querySelector('.mm-demo');
        const words = ['beseda', 'čarovnica', 'žaba', 'šola'].every(w => Z.WORDS.has(w)) && !Z.WORDS.has('qqqq');
        Z.S.tutOn = false; Z.newRun('krpan'); Z.go('travel');
        return { ok: menu && words && Z.S.screen === 'travel', menu, demo, words, version: Z.BUILD.version, screen: Z.S.screen };
      })()`);
      console.log('SMOKE', JSON.stringify(r), errors.length ? 'errors: ' + errors.join(' | ') : 'no console errors');
      if (!r.ok || errors.length) return fail(JSON.stringify(r));
      app.exit(0);
    } catch (e) { fail(e.message); }
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());   // a game: closing the window quits, also on macOS
