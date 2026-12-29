// Colour maths: hex <-> OKLCH, kept inside sRGB, and WCAG contrast.
const lin = v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
const gam = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function toLch(h) {
  const [r, g, b] = rgb(h).map(lin);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s, a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, q = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [L, Math.hypot(a, q), (Math.atan2(q, a) * 180 / Math.PI + 360) % 360];
}
function raw(L, C, H) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
}
function toHex(L, C, H) {
  L = Math.min(1, Math.max(0, L));
  const fits = c => raw(L, c, H).every(v => v >= -.0005 && v <= 1.0005);
  if (!fits(C)) { let lo = 0, hi = C; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; if (fits(mid)) lo = mid; else hi = mid; } C = lo; }
  return '#' + raw(L, C, H).map(v => Math.round(Math.min(1, Math.max(0, gam(Math.min(1, Math.max(0, v))))) * 255).toString(16).padStart(2, '0')).join('');
}
const lum = h => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
// moves a colour's lightness, away from the ground, until it reaches the wanted contrast; null when it cannot
function reach(fg, bg, min) {
  const [L, C, H] = toLch(fg), up = lum(fg) === lum(bg) ? lum(bg) < .18 : lum(fg) > lum(bg);
  for (const dir of up ? [1, -1] : [-1, 1]) for (let d = 0; d <= 1; d += .005) { const v = L + dir * d; if (v < 0 || v > 1) break; const h = toHex(v, C, H); if (contrast(h, bg) >= min + .03) return h; }
  return null;
}
