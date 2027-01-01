// Design tokens: every colour, size and font of the interface is in src/tokens.css, so a look can be changed in one place.
// No browser needed: this reads the sources.
const fs = require('fs'), path = require('path');
const { runner } = require('./harness');
const { check, run } = runner('Design tokens');
const src = f => fs.readFileSync(path.resolve(__dirname, '../src', f), 'utf8');
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, '');
const COLOUR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgb|hsl)a?\(/g;
const CSS = ['game.css', 'title.css', 'cards.css', 'loader.css', 'inventory.css'];
// what these draw is artwork (sprites, icons, battle animations, the title's painting), not interface
const ART = ['art-extra.js', 'art-folk.js', 'art-title.js', 'effects.js', 'folk.js', 'stage.js', 'stage-props.js', 'title.js'];
const JS = fs.readdirSync(path.resolve(__dirname, '../src')).filter(f => f.endsWith('.js') && !ART.includes(f));

run(async () => {
  const tokens = src('tokens.css'), names = s => [...bare(s).matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]);
  const root = names(tokens.slice(tokens.indexOf(':root {'), tokens.indexOf("\n:root[data-videz='svetlo']")));
  check(root.length > 400 && new Set(root).size === root.length, 'every token is defined once', `${root.length} tokens`);

  for (const f of CSS) {
    // a mask is a shape, not a colour: its black only says what shows
    const found = bare(src(f)).replace(/(?:-webkit-)?mask-image\s*:[^;}]*/g, '').match(COLOUR) || [];
    check(!found.length, `${f} holds no fixed colour`, found.slice(0, 6).join(' '));
  }
  // the art sprites and data live in game.js too, as data URIs on lines of their own
  const ui = f => src(f).split('\n').filter(l => !/data:image|^\s*\/\//.test(l)).join('\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/href="#[^"]*"|url\(#[^)]*\)|&#\w+;/g, '');
  const inJs = JS.flatMap(f => [...ui(f).matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6})(?![\w-])|\brgba?\(\s*\d/g)].map(m => f + ' ' + m[0]));
  check(!inJs.length, 'the interface scripts hold no fixed colour', inJs.slice(0, 6).join(', '));

  const pack = src('inventory-tokens.css');
  const all = pack + CSS.map(src).join('\n') + JS.map(src).join('\n') + ART.filter(f => !f.startsWith('art-')).map(src).join('\n') + tokens;
  const local = new Set([...names(pack), ...names(CSS.map(src).join('\n')), ...[...all.matchAll(/['"](--[\w-]+)['"]/g)].map(m => m[1]), ...[...all.matchAll(/@property (--[\w-]+)/g)].map(m => m[1]), ...[...all.matchAll(/style="(--[\w-]+)/g)].map(m => m[1])]);
  const used = new Set([...bare(all).matchAll(/var\((--[\w-]+)/g)].map(m => m[1]));
  const known = new Set(root), bareUsed = new Set([...bare(all).matchAll(/var\((--[\w-]+)\)/g)].map(m => m[1])), missing = [...bareUsed].filter(n => !known.has(n) && !local.has(n));
  check(!missing.length, 'every token that is read exists', missing.join(' '));
  const idle = root.filter(n => !used.has(n) && !n.startsWith('--confetti-'));
  check(!idle.length, 'every token is used', idle.join(' '));

  const light = names(tokens.slice(tokens.indexOf(":root[data-videz='svetlo']"), tokens.indexOf('/* Painted scenes, the cards'))).filter(n => !known.has(n));
  check(!light.length, 'Svetli prikaz changes only tokens that exist', light.join(' '));
});
