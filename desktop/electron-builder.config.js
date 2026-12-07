// electron-builder settings for the desktop test build. ZG_EDITION=demo (default) or full.
// The version comes from the repository's package.json (the game's only version source, see CHANGELOG.md).
const edition = process.env.ZG_EDITION === 'full' ? 'full' : 'demo';
const { version } = require('../package.json');

module.exports = {
  appId: edition === 'demo' ? 'com.dkirbi.zagovor.demo' : 'com.dkirbi.zagovor',
  productName: edition === 'demo' ? 'Za govor! Demo' : 'Za govor!',   // own app folder and storage for each edition
  extraMetadata: { version },
  directories: { output: 'dist' },
  files: ['main.js', 'app/index.html'],
  mac: {
    category: 'public.app-category.word-games',
    target: ['dmg'],
    // No Apple Developer ID yet: an ad-hoc signature, so Apple Silicon Macs run it after "Open Anyway"
    // (System Settings → Privacy & Security). Hardened runtime is for notarisation, which needs a Developer ID.
    identity: '-',
    hardenedRuntime: false,
    // the app icon is still open (docs: zagovor-start-menu): Electron's default until one is picked
  },
  dmg: {
    artifactName: `Za-govor-${edition}-\${version}-\${arch}.\${ext}`,
    title: '${productName} ${version}',
  },
};
