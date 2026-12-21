// ============================================================ painted sprites (Codex's folk art)
// FOLK_ART (src/art-folk.js, from tools/art_folk_sprites.py) holds paintings under the same ids as the pixel art. They
// are laid over SPRITES, ICONS and ART here, before anything is drawn; every size, position and tint stays as it was.
// ?liki=piksel in the address keeps the pixel art for this visit, for comparing the two.
const FOLK = (() => { try { return new URLSearchParams(location.search).get('liki') !== 'piksel'; } catch (e) { return true; } })();
if (FOLK) {
  Object.assign(SPRITES, FOLK_ART.sprites); Object.assign(ICONS, FOLK_ART.icons); Object.assign(ART, FOLK_ART.art);
  document.documentElement.classList.add('folk');   // smooth scaling instead of hard pixels (src/game.css)
}
const folkSign = key => FOLK ? FOLK_ART.signs[key] || null : null;   // attack, defence, roles and effects (src/effects.js)
