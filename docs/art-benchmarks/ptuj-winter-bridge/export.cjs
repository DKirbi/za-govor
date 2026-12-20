// Run from the repository root with the usual test dependencies and CHROME_PATH.
// Size and pack existing paintings. No game configuration or existing assets are changed.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const puppeteer = require('puppeteer-core');
const {chromePath} = require('../../../tests/harness');
const folder = 'docs/art-benchmarks/ptuj-winter-bridge';
const pack = 'ptuj-winter-bridge';
const dir = 'art/exports/environments/' + pack;
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const format = data => JSON.stringify(data, null, 2) + '\n';
const cfg = read('data/backgrounds.json');
const winter = read(cfg.packs['ptuj-ljudska'].manifest);
const tune = {manifest: 'art/manifests/' + pack + '.json', name: 'Ptuj — leseni most', hideRoad: true,
  view: {width: 996, height: 560}, focusY: 0.22, layers: {}};
const man = {pack: tune.name, version: '0.1.0', status: 'review', canvas: tune.view,
  madeBy: folder + '/export.cjs', layers: []};

// An unbroken shoreline, followed by one crossing in each cycle. Every landmark uses
// the same tile width, so rounding on small screens cannot accumulate phase errors.
const period = 2760;
const bank = 0.36;
const plan = [
  // id, source, first source row, end row, width, height, x, y, speed, tuning
  ['sky', 'dawn', 0, 887, 1080, 292, -42, -24, .02],
  ['clouds', 'winter-clouds', 190, 526, 995, 115, -12, 9, .03, {drift: -2.4}],
  ['hills', 'ridge', 365, 724, 1170, 146, -60, 106, .16],
  ['drava', 'drava', 0, 724, 940, 147, -82, 240, .30],
  ['glints', null, 0, 0, 0, 0, -230, 251, .33, {drift: 4}],
  ['castle', 'castle', 56, 668, 556, 153, 85, 68, bank],
  ['woods', 'winter-woods', 166, 540, 986, 136, -865, 106, bank],
  ['houses', 'outskirts', 196, 520, 1060, 122, 879, 123, bank],
  ['town', 'old-town', 60, 637, 836, 181, 82, 65, bank],
  ['bridge', 'timber-bridge', 103, 766, 408, 186, 361, 202, bank],
  ['road', 'snow-road', 220, 724, 1116, 250, -90, 321, 1, {stand: 40, riseOnly: true}],
  ['oak', null, 0, 0, 0, 0, -1230, -10, 1.35, {front: true, passing: true, root: 24}]
];

async function encode({data, w, h, start, end, period, lane, flip, isolated}) {
  const img = new Image();
  img.src = 'data:image/png;base64,' + data;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = period || (isolated ? w : w * 2);
  canvas.height = lane ? h + 190 : h;
  const g = canvas.getContext('2d');
  g.imageSmoothingQuality = 'high';
  const copy = () => g.drawImage(img, 0, start, img.width, end - start, 0, 0, w, h);
  g.save();
  if (flip) { g.translate(w, 0); g.scale(-1, 1); }
  copy();
  g.restore();
  if (!period && !isolated) {
    // Match the exact end columns at both joins of a continuous texture.
    g.save();
    g.translate(2 * w, 0);
    g.scale(-1, 1);
    copy();
    g.restore();
  }
  if (lane) {
    // The game can lift the lane to the feet of the highest actor in battle.
    g.translate(0, 2 * h);
    g.scale(1, -1);
    g.drawImage(canvas, 0, 0);
  }
  const url = canvas.toDataURL('image/webp', .92);
  if (!url.startsWith('data:image/webp;')) throw Error('WebP encoder required');
  return {width: canvas.width, height: canvas.height, bytes: url.split(',')[1]};
}

async function build() {
  fs.mkdirSync(dir, {recursive:true});
  const browser = await puppeteer.launch({executablePath:chromePath(), headless:true, pipe:true,
    args:['--disable-background-networking','--no-default-browser-check','--disable-sync','--disable-extensions']});
  try {
    const page = await browser.newPage();
    for (const [id, name, start, end, w, h, x, y, speed, more] of plan) {
      const order = man.layers.length + 1;
      tune.layers[id] = {x, y, speed, ...more};
      if (!name) {
        const original = winter.layers.find(L => L.id === id);
        if (!original) throw Error('Missing shared layer ' + id);
        man.layers.push({...original, order, x, y});
        continue;
      }
      const source = folder + '/layers/' + name + '.png';
      const raw = fs.readFileSync(source);
      const file = dir + '/' + id + '.webp';
      const result = await page.evaluate(encode, {data:raw.toString('base64'), w,h,start,end,
        period:speed === bank ? period : 0, lane:id === 'road', flip:id === 'bridge', isolated:id === 'clouds'});
      fs.writeFileSync(file, Buffer.from(result.bytes, 'base64'));
      man.layers.push({id,order,file,width:result.width,height:result.height,x,y,
        alpha: !['sky','drava'].includes(id), tileX:true, role:'background', source,
        sourceSha1:crypto.createHash('sha1').update(raw).digest('hex')});
    }
  } finally { await browser.close(); }
  fs.writeFileSync(tune.manifest, format(man));
  fs.writeFileSync(path.join(folder, 'background.json'), format(tune));
  // Local file previews cannot fetch JSON. Supply only the drawing parameters.
  const scenes = {bridge:tune};
  for (const [key, test] of Object.entries(cfg.tests)) scenes[key] = cfg.packs[test.variants.B];
  const lines = ['// Generated by export.cjs for offline viewing.', 'const scenes = {'];
  for (const [key, scene] of Object.entries(scenes)) {
    const layers = read(scene.manifest).layers;
    lines.push('  ' + key + ': [');
    for (const L of layers) {
      const T = scene.layers[L.id], k = T.scale || 1;
      if (key !== 'bridge' && T.passing) continue;
      lines.push('    ' + JSON.stringify([L.id,L.file.replace('art/exports/environments/', ''),
        L.width*k,L.height*k,T.x ?? L.x,T.y ?? L.y,T.speed,T.drift || 0,T.passing || false,L.tileX]) + ',');
    }
    lines.push('  ],');
  }
  lines.push('};','');
  fs.writeFileSync(path.join(folder, 'scenes.js'), lines.join('\n'));
  console.log(man.layers.length, 'layers,', man.layers.reduce((n,L)=>n+fs.statSync(L.file).size,0), 'bytes');
}
build().catch(e=>{console.error(e);process.exitCode=1;});
