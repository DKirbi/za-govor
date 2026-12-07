// Copies the built game page into desktop/app/ before electron-builder packs it.
//   ZG_EDITION=demo (default): ../dist-demo/index.html  (python3 build.py --demo)
//   ZG_EDITION=full:           ../dist/index.html       (python3 build.py)
const fs = require('fs');
const path = require('path');

const edition = process.env.ZG_EDITION || 'demo';
const src = path.resolve(__dirname, '..', edition === 'full' ? 'dist' : 'dist-demo', 'index.html');
if (!fs.existsSync(src)) {
  console.error(`${path.relative(process.cwd(), src)} is missing: run \`python3 build.py${edition === 'full' ? '' : ' --demo'}\` in the repository first.`);
  process.exit(1);
}
const out = path.join(__dirname, 'app');
fs.mkdirSync(out, { recursive: true });
fs.copyFileSync(src, path.join(out, 'index.html'));
console.log(`desktop/app/index.html <- ${path.relative(path.resolve(__dirname, '..'), src)} (${edition}, ${Math.round(fs.statSync(src).size / 1024)} KB)`);
