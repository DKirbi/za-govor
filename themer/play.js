// Runs last in the themer's copy of the game: opens any screen of the real game, dresses it in the theme, and says which
// tokens draw what you tap. The themer page (themer.js) talks to window.__PLAY.
(() => {
  const Z = window.__ZG, root = document.documentElement, clock = window.__clock;
  const party = () => { Z.S.mode = 'calm'; Z.S.testMode = true; Z.setWheelPref('kolo'); Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'mokos']); Z.S.heroes.forEach((h, i) => { h.hp = Math.round(h.maxHp * [.9, .45, .75][i]); });
    Z.S.gold = 64; if (Z.S.run) Z.S.run.gold = 64; for (const i of ['zeliscni-caj', 'krpanova-sol', 'ziva-voda']) try { Z.giveItem(i); } catch (e) { /* an item that is gone */ } };
  const type = w => { for (const c of w) document.dispatchEvent(new KeyboardEvent('keydown', { key: c, bubbles: true })); };
  const fight = (enemies, bg = 'gozd') => { const n = Z.NODES.find(n => n.id === bg) || Z.NODES[2]; Z.go('battle', { ...n, challenge: null, battle: { ...n.battle, enemies, tips: [], ambush: null } });
    Z.B.enemies.forEach((e, i) => { e.hp = Math.round(e.maxHp * [.8, .5, 1][i]); e.charge = Math.min(.99, e.calmStep * [1, 3, 2][i]); }); Z.setLayout(Z.S.mobile); };
  const tab = id => { Z.go('heroes'); document.querySelector('#' + id)?.click(); };
  // name: [group, title, how to get there, ms until it is worth looking at]
  const SCREENS = {
    battle: ['Fights and puzzles', 'Battle', () => { party(); fight(['skrat', 'volkodlak', 'vila']); const w = [...Z.allWords().keys()].find(w => w.length >= 5 && !/[čšž]/.test(w)); if (w) type(w); }],
    boss: ['Fights and puzzles', 'Boss event', () => { party(); fight(['vila', 'povodni'], 'reka'); const e = Z.B.enemies.find(x => x.key === 'povodni'); Z.B.enemies.forEach(x => { x.charge = -99; }); Z.openBossEvent(e); }],
    wheel: ['Fights and puzzles', 'Letter wheel', () => { party(); fight(['mora']); Z.openCrossword('finisher', 'perun'); }],
    crossword: ['Fights and puzzles', 'Crossword', () => { party(); Z.setWheelPref('klasika'); fight(['mora']); Z.openCrossword('finisher', 'perun'); }],
    chest: ['Fights and puzzles', 'Locked chest', () => { party(); Z.go('chest', { id: 'skrinja', stop: null }); }],
    darts: ['Fights and puzzles', 'Dart trap', () => { party(); Z.go('darts', { id: 'puscice' }); }],
    rocks: ['Fights and puzzles', 'Rock slide', () => { party(); Z.go('trap', Z.NODES[3]); }, 6600],
    intro: ['Fights and puzzles', 'Puzzle intro', () => { party(); fight(['mora']); Z.showTut('mesh', true); }],
    pause: ['Fights and puzzles', 'Pause', () => { party(); fight(['mora', 'volkodlak']); Z.setPause(true); }],
    travel: ['On the road', 'Road', () => { party(); Z.go('travel'); }],
    shop: ['On the road', 'Shop', () => { party(); Z.go('travel'); Z.openShop({ kind: 'shop', x: 1, stock: Z.WORLD.items.slice(0, 4).map((it, i) => ({ id: it.id, price: it.price || [12, 20, 35, 48][i], sold: i === 2 })) }); }],
    bag: ['On the road', 'Bag', () => { party(); Z.go('travel'); Z.openBag(); }],
    shrine: ['On the road', 'Shrine', () => { party(); Z.S.run.gifts = []; Z.S.run.prayers = []; Z.go('shrine', { stop: { kind: 'god', god: 'perun', x: 1 } }); }],
    god: ['On the road', 'A god arrives', () => { party(); Z.go('godcome', { god: 'perun' }); }],
    ending: ['On the road', 'Journey won', () => { party(); Z.go('ending'); }],
    journeyend: ['On the road', 'Journey lost', () => { party(); Z.go('journeyend', { got: (Z.ACH?.achievements || []).filter((a, i) => i % 9 === 0).slice(0, 4).map(a => ({ a: a.id })), region: 'Ptuj' }); }],
    pick: ['Heroes and cards', 'Choose a hero', () => Z.go('pick')],
    skills: ['Heroes and cards', 'Skills', () => { party(); Z.S.heroes[0].sk = [2, 1, 0]; Z.S.heroes[0].pts = 2; Z.go('train', { back: () => {} }); }],
    herocard: ['Heroes and cards', 'Hero card', () => { party(); Z.openHeroCard('krpan'); }],
    signcard: ['Heroes and cards', 'Skill card', () => { party(); Z.openSignCard('krpan', 1); }],
    foecard: ['Heroes and cards', 'Opponent card', () => { party(); Z.openFoeCard('volkodlak'); }],
    itemcard: ['Heroes and cards', 'Item card', () => { party(); Z.openItemCard('krpanova-sol'); }],
    collection: ['Heroes and cards', 'Collection', () => tab('tab-nasprotniki')],
    achievements: ['Heroes and cards', 'Achievements', () => tab('tab-dosezki')],
    title: ['Menu', 'Title', () => Z.go('title')],
    newrun: ['Menu', 'New journey', () => Z.go('newrun')],
    settings: ['Menu', 'Settings', () => Z.go('settings')],
    howto: ['Menu', 'How to play', () => Z.go('howto')],
  };

  // the theme
  const style = document.createElement('style'); document.head.append(style);
  function dress(base, vars) {
    if (base === 'svetlo') root.dataset.videz = 'svetlo'; else delete root.dataset.videz;
    const own = Object.entries(vars);
    if (own.length) root.dataset.tema = 'nova'; else delete root.dataset.tema;
    style.textContent = own.length ? `:root:root[data-tema]{${own.map(([k, v]) => `--${k}:${v}`).join(';')}}` : '';
  }

  // which tokens draw an element
  const box = document.createElement('div'); box.hidden = true;
  box.style.cssText = 'position:absolute;z-index:99999;pointer-events:none;outline:3px solid #ff2fb3;outline-offset:2px;border-radius:4px';
  let rules = null, playing = false;
  const flat = list => [...list].flatMap(r => r.selectorText ? [r] : r.cssRules && !/^@(-webkit-)?keyframes/.test(r.cssText.slice(0, 20)) && (!r.media || matchMedia(r.media.mediaText).matches) ? flat(r.cssRules) : []);
  function tokensOf(el) {
    rules = rules || [...document.styleSheets].filter(s => s.ownerNode !== style).flatMap(s => flat(s.cssRules)).filter(r => !/^:root/.test(r.selectorText) && /var\(--/.test(r.style.cssText));
    const got = new Set();
    for (const r of rules) {
      const sel = r.selectorText.replace(/::?(before|after|placeholder|marker)/g, '');
      if (/:hover|:active/.test(sel)) continue;
      let hit = false; try { hit = el.matches(sel); } catch (e) { /* a selector without its pseudo-element may be empty */ }
      if (hit) for (const m of r.style.cssText.matchAll(/var\(--([\w-]+)/g)) got.add(m[1]);
    }
    for (const n of [el, ...el.querySelectorAll(':scope > svg *')]) for (const a of ['style', 'fill', 'stroke']) for (const m of (n.getAttribute(a) || '').matchAll(/var\(--([\w-]+)/g)) got.add(m[1]);
    return [...got];
  }
  function pick(target) {
    let el = target.closest('svg') ? target.closest('svg').parentElement : target, shown = el; const found = [], chain = [], known = AB.known;
    for (let n = 0; el && el !== document.body && n < 5; n++, el = el.parentElement) {
      const t = tokensOf(el).filter(x => known[x]);
      if (t.length && !chain.length) shown = el;
      if (t.length) chain.push(el);
      for (const x of t) if (!found.includes(x)) found.push(x);
      if (found.filter(x => known[x] === 'color').length >= 2) break;
    }
    const r = shown.getBoundingClientRect(); document.body.append(box);
    const host = box.offsetParent ? box.offsetParent.getBoundingClientRect() : { left: -scrollX, top: -scrollY }, z = box.offsetWidth ? box.getBoundingClientRect().width / box.offsetWidth : +getComputedStyle(root).zoom || 1;
    box.hidden = false; Object.assign(box.style, { left: (r.left - host.left) / z + 'px', top: (r.top - host.top) / z + 'px', width: r.width / z + 'px', height: r.height / z + 'px' });
    AB.onpick?.({ cls: [...shown.classList].slice(0, 4), near: chain.flatMap(x => [...x.classList]), text: (shown.textContent || '').trim().slice(0, 40), tokens: found });
  }
  const stopIt = e => { if (playing) return; e.preventDefault(); e.stopPropagation(); if (e.type === 'click') pick(e.target); };
  for (const t of ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'submit', 'keydown']) addEventListener(t, e => { if (e.isTrusted || t === 'click' && !AB.busy) stopIt(e); }, { capture: true, passive: false });

  let turn = 0;
  const AB = window.__PLAY = {
    screens: Object.fromEntries(Object.entries(SCREENS).map(([k, [group, name]]) => [k, { group, name }])), known: {}, onpick: null, dress, busy: false,
    /** opens a screen and holds it still; false when the game must be loaded anew first */
    show(name, phone) {
      const mine = ++turn; clock.go(); AB.busy = true; playing = false; box.hidden = true; rules = null;
      try {
        document.querySelectorAll('.overlay, .cardview, .ach-stack, .toast').forEach(e => e.remove());
        Z.S.tutOn = false; Z.S.revealOff = true; Z.S.bagEl = null; Z.S.overlayKey = null; Z.setPause?.(false); Z.S.mobile = !!phone; Z.go('title'); Z.setLayout(!!phone); SCREENS[name][2](); Z.fitScreen?.(); scrollTo(0, 0);
      } catch (e) { console.error(e); AB.busy = false; return false; }
      clock.after(() => { if (mine === turn) { AB.busy = false; clock.stop(); } }, SCREENS[name][3] || 1100);
      return true;
    },
    /** true: the game runs and takes your taps. false: it stands still and a tap picks */
    play(on) { playing = !!on; box.hidden = true; if (on) clock.go(); else clock.stop(); },
  };
  parent.postMessage({ type: 'zg-ready' }, location.origin === 'null' ? '*' : location.origin);
})();
