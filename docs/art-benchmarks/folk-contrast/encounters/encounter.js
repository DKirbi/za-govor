// One element outside the pack's layer list, below the lane and behind every actor.
function prepareEncounter(scene, key, where, pack, els) {
  if (!scene || !key || (where !== 'travel' && where !== 'battle')) return;
  const shade = document.createElement('i');
  shade.className = 'encounter-shade';
  shade.setAttribute('aria-hidden', 'true');
  if (key === 'gozd') scene.style.setProperty('--encounter-strength', '.35');
  const index = pack ? pack.layers.findIndex(l => l.stand != null || l.id === 'road-tile') : -1;
  if (index >= 0) {
    const lane = els[index];
    lane.classList.add('encounter-lane');
    lane.before(shade);
  } else {
    // A flat picture already contains the road. Taper the overlay out above the feet.
    shade.classList.add('flat');
    const dim = scene.querySelector(':scope > .pbg-dim');
    if (dim) dim.before(shade);
    else scene.prepend(shade);
  }
  scene.classList.toggle('encounter', where === 'battle');
}

// Call when the travel panel renders, including restored prompts and in-place updates.
// The current stop can be a well whose 'passed' flag is already set.
function syncEncounter(scene, run, objects) {
  const active = run.prompt && !run.walking
    ? objects.find(o => Math.abs(o.x - run.x) < 1) : null;
  scene.classList.toggle('encounter', !!active);
  for (const o of objects) o.el.classList.toggle('at-stop', o === active);
}
