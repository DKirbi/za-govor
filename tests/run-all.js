// Run every test file in its own process and report a combined result.
const { spawnSync } = require('child_process');
const path = require('path');

const files = ['tokens.test.js', 'figures.test.js', 'crossword-generator.test.js', 'levels.test.js', 'keyword.test.js', 'phone.test.js', 'desktop.test.js', 'journey.test.js', 'inventory.test.js', 'equipment.test.js', 'merchant.test.js', 'credits.test.js', 'menu.test.js', 'report.test.js', 'lexicon.test.js', 'title.test.js', 'save.test.js', 'input.test.js', 'words.test.js', 'flow.test.js', 'starters.test.js', 'progression.test.js', 'balance.test.js', 'backgrounds.test.js', 'parallax.test.js', 'parallax-phone.test.js', 'achievements.test.js', 'picker.test.js', 'column.test.js', 'cardfit.test.js', 'screens.test.js', 'split.test.js', 'tutor.test.js', 'goldstart.test.js', 'wheel.test.js', 'bosses.test.js', 'hints.test.js', 'rivals.test.js', 'meanings-sheet.test.js', 'encounter.test.js', 'riverbank.test.js', 'folk-sprites.test.js', 'stage.test.js', 'demo.test.js', 'loader.test.js'];
let failed = 0;
for (const f of files) {
  const r = spawnSync(process.execPath, [path.join(__dirname, f)], { stdio: 'inherit' });
  if (r.status !== 0) failed++;
}
console.log(failed ? `${failed} of ${files.length} test files failed` : `all ${files.length} test files passed`);
process.exit(failed ? 1 : 0);
