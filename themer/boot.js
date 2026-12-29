// Runs first in the themer's copy of the game: nothing is saved or sent, and the game's clock can stand still while you look.
(() => {
  const m = new Map([['zg-noreveal', '1'], ['zg-tutorials', '0'], ['zg-stats-ok', '0'], ['zg-sound', '0']]);
  const store = { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; } };
  try { Object.defineProperty(window, 'localStorage', { value: store, configurable: true }); } catch (e) { /* the page's own store stays */ }
  const far = u => /^https?:/.test(String(u)) && !String(u).startsWith(location.origin), get = window.fetch;
  window.fetch = (u, o) => far(u?.url || u) ? Promise.reject(new Error('off')) : get(u, o);
  navigator.sendBeacon = () => true;

  let still = false, since = 0, lost = 0; const wait = [], now = performance.now.bind(performance), day = Date.now;
  const run = (f, a) => { if (still) wait.push(() => f(...a)); else f(...a); };
  const raf = window.requestAnimationFrame.bind(window), after = window.setTimeout.bind(window), every = window.setInterval.bind(window);
  performance.now = () => (still ? since : now()) - lost;
  Date.now = () => Math.round(day() - lost - (still ? now() - since : 0));
  window.requestAnimationFrame = f => raf(() => run(f, [performance.now()]));
  window.setTimeout = (f, ms, ...a) => after(typeof f === 'function' ? () => run(f, a) : f, ms);
  window.setInterval = (f, ms, ...a) => every(() => { if (!still) f(...a); }, ms);
  window.__clock = { stop() { if (!still) { still = true; since = now(); } }, go() { if (still) { still = false; lost += now() - since; for (const f of wait.splice(0)) f(); } }, after };
})();
