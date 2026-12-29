// One column, one keyboard, one look (Game Director, 23 Dec 2026):
// - "make sure that we have a width of the screen determined and then follow it": on a whole journey, Svetišče and the
//   events included, every screen's column has the same left edge and width, in a window, a short window and fullscreen;
// - inside a battle nothing moves when a crossword opens or closes, and a new hero changes no height;
// - the letters of the mesh are large; Enter is the picture of the return key;
// - notifications stand above the buttons at the bottom, never on them;
// - Svetli prikaz (Nastavitve): sepia, remembered, dark keycaps; texts readable (contrast);
// - Piranske soline: no see-through slits between the pans.
const fs = require('fs'), path = require('path');
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('One column, keycaps, notifications, the light mode');

const col = page => page.evaluate(() => { const r = [...document.querySelectorAll('#screen > *')].map(e => e.getBoundingClientRect()).filter(r => r.width > 5);
  const l = Math.min(...r.map(x => x.left)), w = Math.max(...r.map(x => x.right)) - l; return { s: window.__ZG.S.screen, l: Math.round(l), w: Math.round(w), mid: Math.abs(l + w / 2 - innerWidth / 2) }; });
const box = page => page.evaluate(() => { const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round).join(','); }; return `${r('.split > .scene')} | ${r('.split > .deck')}`; });
const full = async page => { await page.evaluate(() => { const b = document.createElement('button'); b.id = 'fs-test'; b.style.cssText = 'position:fixed;left:0;top:0;width:4px;height:4px;z-index:999';
  b.onclick = () => document.documentElement.requestFullscreen().then(() => b.remove()); document.body.append(b); }); await page.click('#fs-test'); await sleep(400); };
const fight = page => page.evaluate(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.enemies && !s.done)); });

async function journey(page) {
  const out = [], step = async (f, arg) => { await page.evaluate(f, arg); await sleep(150); out.push(await col(page)); };
  for (const s of ['newrun', 'pick', 'howto', 'about', 'settings', 'heroes']) await step(s => window.__ZG.go(s), s);
  await step(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.joinHero('ajda'); Z.go('travel'); });
  await fight(page); await sleep(300); out.push(await col(page));
  await step(() => { const Z = window.__ZG; Z.S.run.gifts = []; Z.S.run.prayers = []; Z.go('shrine', { stop: { kind: 'god', god: 'perun', x: 1 } }); });
  await page.keyboard.press('Enter'); await sleep(150); out.push(await col(page));   // Pokloni se
  await page.keyboard.press('Enter'); await sleep(150); out.push(await col(page));   // back on the road
  await step(() => window.__ZG.go('godcome', { god: 'perun' }));
  await step(() => window.__ZG.go('train', { sel: 0, next: () => {} }));
  await step(() => window.__ZG.go('hero', { kind: 'meet', ids: ['kurent'], next: () => {} }));
  for (const s of ['chest', 'trap', 'darts']) await step(s => window.__ZG.go(s, { id: s, title: s, stop: null }), s);
  for (const s of ['ending', 'journeyend']) await step(s => window.__ZG.go(s), s);
  return out;
}

run(async () => {
  const ctx = await openGame({ width: 1920, height: 1080 });
  const { page, errors, shot } = ctx;
  for (const [w, hgt, fs] of [[1920, 1080], [1440, 800], [1050, 1098], [1920, 1080, true]]) {
    await page.setViewport({ width: w, height: hgt }); if (fs) await full(page);
    const seq = await journey(page), at = new Set(seq.map(x => `${x.l}+${x.w}`));
    check(at.size === 1 && seq.every(x => x.mid <= 1) && new Set(seq.map(x => x.s)).size >= 16, `${fs ? 'fullscreen ' : ''}${w}×${hgt}: one column on all ${seq.length} screens of a journey, in the middle`, [...at].join(' / ') + (at.size > 1 ? ' ' + seq.map(x => `${x.s} ${x.l}+${x.w}`).join(', ') : ''));
    if (fs) { await page.evaluate(() => document.exitFullscreen()); await sleep(300); }
  }

  // inside a battle: a crossword takes the mesh's place, a new hero joins
  await page.setViewport({ width: 1920, height: 1080 });
  await page.evaluate(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.go('travel'); }); await fight(page); await sleep(300);
  const seq = [await box(page)];
  await page.evaluate(() => { const Z = window.__ZG; Z.go('travel'); Z.joinHero('ajda'); Z.joinHero('matjaz'); Z.go('travel'); }); await sleep(300); seq.push(await box(page));
  await fight(page); await sleep(300); seq.push(await box(page));
  const tile = await page.evaluate(() => { const t = document.querySelector('.mesh .tile'), c = getComputedStyle(t); return { size: t.offsetWidth, font: parseFloat(c.fontSize), over: document.documentElement.scrollHeight - innerHeight }; });
  await shot('column-battle');
  for (const p of ['kolo', 'klasika']) { await page.evaluate(p => { const Z = window.__ZG; Z.setWheelPref(p); Z.openCrossword('lock'); }, p); await sleep(300); seq.push(await box(page)); await page.evaluate(() => window.__ZG.closeCrossword()); await sleep(200); }
  seq.push(await box(page));
  const num = s => s.split(/[ |,]+/).map(Number), still = seq.every(s => num(s).every((v, i) => Math.abs(v - num(seq[0])[i]) <= 1));
  check(still, 'the scene and the deck stand still: one hero or three, the road, the mesh, Kolo črk, a crossword', [...new Set(seq)].join('  /  '));
  check(tile.size >= 74 && tile.font >= 40 && tile.over <= 2, 'the letters fill the panel, and nothing scrolls', JSON.stringify(tile));

  // a short window: smaller letters, no key legend, and the scene keeps its room
  await page.setViewport({ width: 1440, height: 800 }); await page.evaluate(() => { const Z = window.__ZG; Z.go('travel'); }); await fight(page); await sleep(300);
  const short = [await box(page)], sm = await page.evaluate(() => ({ zoom: window.__ZG.ZOOM, scene: document.querySelector('.split > .scene').getBoundingClientRect().height, font: parseFloat(getComputedStyle(document.querySelector('.mesh .tile')).fontSize), over: document.documentElement.scrollHeight - innerHeight }));
  for (let i = 0; i < 4; i++) { await page.evaluate(i => { const Z = window.__ZG; Z.setWheelPref(i ? 'klasika' : 'kolo'); Z.openCrossword(i % 2 ? 'finisher' : 'lock'); }, i); await sleep(250); short.push(await box(page)); await page.evaluate(() => window.__ZG.closeCrossword()); await sleep(150); }
  check(short.every(s => num(s).every((v, i) => Math.abs(v - num(short[0])[i]) <= 1)) && sm.zoom >= .84 && sm.scene >= 235 && sm.font >= 34 && sm.over <= 2, '1440×800: the same stillness, a scene of 235 px or more and larger letters than before (27 px)', JSON.stringify(sm) + ' ' + [...new Set(short)].join('  /  '));
  await page.setViewport({ width: 1920, height: 1080 }); await page.evaluate(() => window.__ZG.go('travel')); await fight(page); await sleep(200);

  // keycaps
  const key = await page.evaluate(() => { const k = document.querySelector('.send kbd'), c = getComputedStyle(k); return { svg: !!k.querySelector('svg path'), name: k.textContent, bg: c.backgroundColor }; });
  check(key.svg && key.name === 'Enter' && key.bg === 'rgb(247, 239, 220)', 'Enter is the return key\'s picture on a light keycap, still named for screen readers', JSON.stringify(key));

  // notifications
  const clear = sel => page.evaluate(sel => { const t = document.querySelector(sel).getBoundingClientRect(); const hit = [...document.querySelectorAll('button')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.left < t.right && b.right > t.left && b.top < t.bottom && b.bottom > t.top);
    return { over: hit.length, top: Math.round(t.top), bottom: Math.round(t.bottom) }; }, sel);
  for (const phone of [false, true]) {
    if (phone) { await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await page.evaluate(() => window.__ZG.setLayout(true)); }
    const T = {};
    for (const s of ['travel', 'shrine', 'godcome', 'newrun']) {
      await page.evaluate(s => { const Z = window.__ZG; Z.go(s, s === 'shrine' ? { stop: { kind: 'god', god: 'veles', x: 1 } } : { god: 'perun' }); Z.toast('Ptuj je za vami: junaki so spet polno zdravi (+12 zdravja).'); }, s); await sleep(120);
      T[s] = await clear('.toast'); if (s === 'godcome') { await sleep(500); T.belt = await clear('.belt-toasts'); T.mid = await page.evaluate(() => document.querySelector('.hm-mid').getBoundingClientRect().bottom <= document.querySelector('.belt-toasts').getBoundingClientRect().top); }
    }
    check(Object.values(T).every(t => t === true || t.over === 0), `${phone ? 'a phone' : 'a computer'}: notifications cover no button, and those of a god's screen have their own row above the buttons`, JSON.stringify(T));
    if (!phone) { const before = await page.evaluate(() => { window.__ZG.go('godcome', { god: 'perun' }); return document.querySelector('.hm-foot .btn').getBoundingClientRect().top; }); await sleep(3900);
      check(await page.evaluate(b => document.querySelector('.belt-toasts').classList.contains('done') && document.querySelector('.hm-foot .btn').getBoundingClientRect().top === b, before), 'when the last one is gone, nothing moves'); }
  }
  await page.evaluate(() => window.__ZG.setLayout(false)); await page.setViewport({ width: 1200, height: 1100 });

  // Svetli prikaz
  await page.evaluate(() => window.__ZG.go('settings')); await sleep(100);
  await page.evaluate(() => document.querySelector('.set-videz[value="svetlo"]').click()); await sleep(100);
  await page.reload(); await page.waitForFunction(() => !!window.__ZG); await page.evaluate(() => { window.__ZG.S.tutOn = false; });
  const look = await page.evaluate(() => { const Z = window.__ZG; Z.go('settings'); const c = getComputedStyle(document.body); const on = document.querySelector('.set-videz:checked').value;
    Z.newRun('krpan'); Z.go('travel'); const k = getComputedStyle(document.querySelector('kbd')); return { on, bg: c.backgroundColor, ink: c.color, key: k.backgroundColor, keyInk: k.color, btn: getComputedStyle(document.querySelector('.btn.primary')).backgroundColor }; });
  check(look.on === 'svetlo' && look.bg === 'rgb(232, 217, 186)' && look.key === 'rgb(58, 46, 34)' && look.btn === 'rgb(221, 166, 52)', 'Svetli prikaz: sepia, gold buttons, dark keycaps, remembered after a reload', JSON.stringify(look));
  await fight(page); await sleep(300); await shot('column-light');
  const lum = c => { const f = c.match(/[\d.]+/g).slice(0, 3).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const tk = await page.evaluate(() => { const probe = document.body.appendChild(document.createElement('i')), get = v => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
    const o = Object.fromEntries(['--bg', '--bg2', '--panel', '--panel2', '--ink', '--dim', '--faint', '--gold-ink', '--good-ink', '--danger'].map(v => [v, get(v)])); probe.remove(); return o; });
  const low = []; for (const f of ['--ink', '--dim', '--faint', '--gold-ink', '--good-ink', '--danger']) for (const b of ['--bg', '--bg2', '--panel', '--panel2']) { const r = ratio(tk[f], tk[b]); if (r < 4.5) low.push(`${f} on ${b} ${r.toFixed(1)}`); }
  check(!low.length, 'every text colour of the light mode reads on every ground of it (4.5 : 1)', low.join(', '));
  // the crossword and the letter wheel: an outline on the crossword's own cells only, gold on the cell you are on and on the main word
  const cells = await page.evaluate(() => { const Z = window.__ZG, sh = e => e ? getComputedStyle(e).boxShadow : null, all = q => [...new Set([...document.querySelectorAll(q)].map(sh))];
    const look = pref => { Z.setWheelPref(pref); Z.go('battle', Z.NODES[2]); Z.openCrossword('finisher', 'perun');
      const o = { voids: document.querySelectorAll('.cwgrid .cell.void').length, empty: all('.cwgrid .cell.void'), plain: all('.cwgrid .cell:not(.void):not(.cur):not(.main)'), cur: sh(document.querySelector('.cwgrid .cell.cur')), main: all('.cwgrid .cell.main:not(.ok)') };
      Z.closeCrossword(); return o; };
    const o = { cross: look('klasika'), wheel: look('kolo') }; Z.setWheelPref('kolo'); return o; });
  const thin = 'rgb(178, 150, 92) 0px 0px 0px 1px inset', gold = 'rgb(221, 166, 52) 0px 0px 0px ';
  check([cells.cross, cells.wheel].every(c => c.voids > 0 && c.empty.join() === 'none' && c.plain.join() === thin) && cells.cross.cur === gold + '3px' && cells.wheel.main.join() === gold + '2px inset',
    'Svetli prikaz: no boxes around the space between the words, gold on the current cell and the main word', JSON.stringify(cells));
  // a fight in the light look: the numbers over the heads keep their own colours, and a phone's ? has no bar behind it
  const nums = await page.evaluate(() => { const o = {}, Z = window.__ZG; Z.go('battle', Z.NODES[2]);
    for (const look of ['temno', 'svetlo']) { Z.setLook(look); o[look] = ['dmg', 'crit', 'heal', 'burn', 'info'].map(c => { const e = document.createElement('div'); e.className = 'float ' + c; document.querySelector('.scene').append(e); const v = getComputedStyle(e).color; e.remove(); return v; }).join(); }
    Z.setLayout(true); Z.go('battle', Z.NODES[2]); const tip = document.querySelector('.scene > .coach-tip'); o.tip = tip && getComputedStyle(tip).backgroundColor; Z.setLayout(false); return o; });
  check(nums.temno === nums.svetlo && new Set(nums.svetlo.split('rgb')).size > 4, 'Svetli prikaz: damage red, healing green, a critical hit gold, as in the dark one', JSON.stringify(nums));
  check(nums.tip === 'rgba(0, 0, 0, 0)', 'Svetli prikaz on a phone: nothing is painted behind the ? over the scene', String(nums.tip));
  await page.evaluate(() => window.__ZG.setLook('temno'));
  check(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === 'rgb(18, 19, 24)', 'and back to the dark one');

  // the salt pans: the water has no hole between its first and its last row
  const src = 'data:image/webp;base64,' + fs.readFileSync(path.resolve(__dirname, '../art/exports/environments/piran-ljudska/water.webp')).toString('base64');
  const holes = await page.evaluate(async src => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 230) n++; return n; }, src);
  check(holes === 0, 'Piranske soline: no sky shows through the pans\' water', `${holes} see-through px`);

  check(errors.length === 0, 'no page or console errors', errors.join(' | '));
  return ctx;
});
