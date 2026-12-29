// WCAG 2.2 for a theme: the rules of themes/wcag.json, counted the same way as tools/theme.py does (tests/themes.test.js
// compares the two). A row: { rule, sc, level, must, what, value, need, ok, pair | token, eyes }.
const lay = (top, ground) => { const a = top.length > 7 ? parseInt(top.slice(7), 16) / 255 : 1, c = rgb(top), g = rgb(ground); return '#' + c.map((x, i) => Math.round((x * a + g[i] * (1 - a)) * 255).toString(16).padStart(2, '0')).join(''); };
const flat = grounds => grounds.slice(0, -1).reduceRight((base, g) => lay(g, base), grounds[grounds.length - 1].slice(0, 7));
const ratio = (fg, grounds) => { const base = flat(grounds); return contrast(lay(fg, base), base); };
// how a colour looks with full protanopia, deuteranopia and tritanopia (Machado, Oliveira and Fernandes, 2009)
const CVD = { protanopia: [[.152286, 1.052583, -.204868], [.114503, .786281, .099216], [-.003882, -.048116, 1.051998]],
  deuteranopia: [[.367322, .860646, -.227968], [.280085, .672501, .047413], [-.01182, .04294, .968881]],
  tritanopia: [[1.255528, -.076749, -.178779], [-.078411, .930809, .147602], [.004733, .691367, .3039]] };
const by = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
const seen = (h, kind) => { const l = rgb(h).map(lin); return (kind ? by(CVD[kind], l) : l).map(v => Math.min(1, Math.max(0, v))); };
const lab = v => by([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]],
  by([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]], v).map(Math.cbrt));
const apart = (a, b, kind) => { const x = lab(seen(a, kind)), y = lab(seen(b, kind)); return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

/** colour(name) and number(name) answer for the theme; look is 'temno' or 'svetlo' */
function audit(look, colour, number) {
  const col = n => { const [t, share] = n.split('@'); return share ? colour(t).slice(0, 7) + Math.round(share * 2.55).toString(16).padStart(2, '0') : colour(t); }, out = [];
  for (const r of WCAG.rules) {
    const add = (what, value, need, more) => out.push({ rule: r.id, sc: r.sc, level: r.level, must: r.must, what, value, need, ok: value >= r.min, ...more });
    if (r.kind === 'contrast') { for (const p of r.pairs) { const pair = p.slice(0, -1); if (!pair.some(n => (WCAG.only[n] || look) !== look)) add(p[p.length - 1], ratio(col(pair[0]), pair.slice(1).map(col)), r.min + ':1', { pair, min: r.min }); } }
    else if (r.kind === 'apart') for (const [a, b, what] of r.pairs) { let v = 1e9, eyes = null; for (const k of [null, ...Object.keys(CVD)]) { const d = apart(col(a), col(b), k); if (d < v) [v, eyes] = [d, k]; } add(what, v, String(r.min), { pair: [a, b], eyes }); }
    else for (const [token, px, what] of r.tokens) add(what, number(token) * px, r.min + ' px', { token, px, min: r.min });
  }
  return out;
}
/** each row with `was` (the look it starts from fails it too) and `stops` (it keeps the theme out of the game) */
function judge(target, rows, before) {
  rows.forEach((r, i) => { r.was = !before[i].ok; r.stops = r.must && !r.ok && !(target === 'look' && r.was && r.value >= before[i].value - .005); });
  return rows;
}
const shown = r => r.need.endsWith(':1') ? (Math.floor(r.value * 10) / 10).toFixed(1) + ':1' : Math.round(r.value) + (r.need.endsWith('px') ? ' px' : '');
