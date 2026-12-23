// Standalone preview. Each hero starts at level nine with all three cards unlocked.
const pictures = {};
const progress = Object.fromEntries(Object.keys(roster).map(key => [key, [3,3,3]]));
let hero, skills, ranks;

function selectHero(key) {
  hero = { ...roster[key], level: 9, hp: roster[key].maxHp, xp: 1350, attack: 32 };
  ranks = progress[key];
  skills = hero.skills.map((skill,i) => ({...skill, color: ['#143e33','#713022','#14274c'][i]}));
  $('#collection').setAttribute('aria-label',hero.name);
}

const $ = selector => document.querySelector(selector);
const icon = (id, cls = 'icon') => `<svg aria-hidden="true" class="${cls}"><use href="#${id}"/></svg>`;
const title = i => i ? skills[i-1].name : hero.name;
const unlocked = () => [0, ...skills.map((s,i) => i+1).filter(i => ranks[i-1] === 3)];
let current = 0, screen = 'collection', flipped = false;
const deck = $('#deck'), modal = $('#reveal'), upgrade = $('#upgrade');
const announce = message => $('#announcement').textContent = message;
const ornament = text => `<div class="ornament">${icon('sprig','leaf')}${text}${icon('sprig','leaf')}</div>`;
const picture = (i,h=hero) => pictures[h.key+i] ||
  `../../../../exports/characters/${h.slug}/folk-art/signature/${i ? h.skills[i-1].id : 'hero'}.jpg`;
const sprites = {};
const spriteUrl = key => sprites[key] || `../../../../exports/ui/cards/${key}.svg`;
const rankMarks = (i,interactive=false) => `<span class="marks" aria-label="Stopnja ${ranks[i]} od 3">
  ${[1,2,3].map(n => {
    const next = interactive && n === ranks[i]+1;
    const id = n <= ranks[i] ? 'rank-'+n : next ? 'next' : 'empty';
    return `<img alt="" class="${id}" data-level="${n}" src="${spriteUrl('levels/'+id)}">`;
  }).join('')}
</span>`;
const stamp = (i,h=hero) => `<img class="prop" alt="" src="${spriteUrl('skills/'+h.slug+'/'+h.skills[i].id)}">`;
const heading = name => `<h2 style="--title:${Math.min(9.6,151/name.length)}cqw">${name}</h2>`;
const corners = [0,1,2,3].map(n => icon('flower','flower f'+n)).join('');
// Gold vine inlay runs inside the rim.
const filigree = `<svg class="filigree" viewBox="0 0 320 480" aria-hidden="true">
  ${['','translate(320 0) scale(-1 1)','translate(0 480) scale(1 -1)','translate(320 480) scale(-1 -1)'].map(t => `
    <g transform="${t}" fill="currentColor">
      <path d="M22 14Q46 23 72 13Q44 16 22 14M13 21Q26 43 13 78Q17 52 13 21M26 16Q38 28 45 21Q36 18 26 16M17 25Q29 36 21 45Q18 37 17 25"/>
      <path d="M72 14l5-3 5 3-5 3ZM14 78l3 5-3 5-3-5Z"/>
      <path stroke="currentColor" fill="none" stroke-width="1" d="M7 96v132m0 23v133M96 7h51"/>
      <path d="m7 231 3 9-3 9-3-9ZM151 7l9-3v6Z"/>
    </g>`).join('')}
</svg>`;
const autograph = () => hero.key === 'krpan' ? icon('signature','autograph') :
  `<div class="autograph signed" style="--size:${Math.min(9,115/hero.name.length)}cqw">${hero.name}</div>`;

function heroFace() {
  return `<div class="portrait"><img src="${picture(0)}" alt="${hero.name}"></div>
    <div class="nameplate">${ornament(hero.subtitle)}${heading(hero.name)}</div>
    <div class="stats">
      <div><small>Raven</small><b>${icon('crown')}${hero.level}</b></div>
      <div><small>Zdravje</small><b>${icon('heart')}${hero.hp}/${hero.maxHp}</b></div>
      <div><small>Napad</small><b>${icon('swords')}+${hero.attack}%</b></div>
      <div><small>Izkušnje</small><b>${icon('star')}${hero.xp}</b></div>
    </div>
    ${ornament('Veščine')}
    <div class="skills">${skills.map((s,i) => `<button data-index="${i+1}" aria-label="${s.name}, ${ranks[i]===3 ? 'odpri karto' : 'pogoji za stopnjo '+(ranks[i]+1)}">
      ${stamp(i)}<strong>${s.name}</strong>
      ${rankMarks(i,true)}${icon('arrow')}
      </button>`).join('')}</div>`;
}

// The foil sits in exactly the same coordinate system as the full-bleed painting.
// The light moves. The silhouettes stay registered to the underlying ink.
const alloys = {
  gold:   ['#ffb222','#ffde6e','#fff6c1'],
  silver: ['#86c6ff','#deedff','#b3f6ff'],
  pearl:  ['#ffd498','#fff4d5','#aed8ff'],
  leaf:   ['#8ddb47','#def876','#ffe285'],
  fire:   ['#ff5b12','#ffad26','#ffeb7b'],
  aqua:   ['#449dff','#78f7ff','#f0f8ff'],
  rose:   ['#ff707c','#ffc29b','#ffd881']
};

function foil(key) {
  const {face,inlay,x,y,tint} = foilPlates[key];
  const [shadow,mid,edge] = alloys[tint];
  const stops = [
    [0,shadow,0], [.2,shadow,.25], [.39,mid,.62], [.46,edge,.96],
    [.49,'#fff',1], [.53,'#fffde5',.97], [.56,edge,.56],
    [.63,mid,.22], [.72,edge,.47], [1,shadow,0]
  ].map(([offset,color,alpha]) =>
    `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('');
  const pins = [[x,y]];
  if (key === 'krpan2') pins.push([274,151]);
  return `<svg class="glow" viewBox="0 0 320 480" aria-hidden="true">
    <defs>
      <linearGradient id="flash-${key}" gradientUnits="userSpaceOnUse" x1="-49" y1="-14" x2="49" y2="14">${stops}</linearGradient>
      <linearGradient id="trim-${key}" gradientUnits="userSpaceOnUse" x1="-64" y1="-19" x2="64" y2="19">${stops}</linearGradient>
      <radialGradient id="spot-${key}" gradientUnits="userSpaceOnUse" r="79" cx="${x}" cy="${y}">
        <stop stop-color="#fff" stop-opacity=".76"/><stop offset=".34" stop-color="${edge}" stop-opacity=".48"/>
        <stop offset="1" stop-color="${mid}" stop-opacity="0"/>
      </radialGradient>
      <path id="face-${key}" d="${face}"/>
      <path id="inlay-${key}" d="${inlay}"/>
    </defs>
    <g class="metal">
      <use href="#face-${key}" fill="${mid}" opacity=".115"/>
      <use href="#inlay-${key}" fill="#ffce6b" opacity=".065"/>
      <use class="focal" href="#face-${key}" fill="url(#flash-${key})"/>
      <use class="detail" href="#inlay-${key}" fill="url(#trim-${key})" opacity=".72"/>
      <g class="tracking" fill="url(#spot-${key})">
        <use href="#face-${key}"/><use href="#inlay-${key}" opacity=".74"/>
      </g>
    </g>
    ${pins.map(([u,v])=>`<g class="pin" transform="translate(${u} ${v})">
      <path class="spark" fill="white" d="M0-15Q1-1 11 0Q1 1 0 15Q-1 1-11 0Q-1-1 0-15"/>
    </g>`).join('')}
  </svg>`;
}

// Measure visible SVG geometry once. A small brooch and a full fork of
// lightning each get the full sweep even when the pointer is near the edge.
const reflections = new WeakMap();
function prepareFoil(svg) {
  const bands = [...svg.querySelectorAll('linearGradient')].map((gradient,i) => {
    const b = svg.querySelector(i ? '.detail' : '.focal').getBBox();
    const slope = i ? 19/64 : 14/49;
    const span = b.width + b.height*slope;
    const origin = b.x + b.y*slope;
    return {gradient,slope,origin,span,scale:Math.min(1.2,Math.max(.38,span/184))};
  });
  const pins = [...svg.querySelectorAll('.pin')].map(node => {
    const {e,f} = node.transform.baseVal.getItem(0).matrix;
    return {node,at:e+f*bands[0].slope};
  });
  const reflection = {bands,pins,spot:svg.querySelector('radialGradient')};
  reflections.set(svg,reflection);
  return reflection;
}

function polish(svg,phase,pointer) {
  const {bands,pins,spot} = reflections.get(svg) || prepareFoil(svg);
  let center;
  bands.forEach(({gradient,origin,span,scale},i) => {
    const t = i ? phase * 1.08 - .115 : phase;
    const offset = origin + span*t;
    gradient.setAttribute('gradientTransform',`translate(${offset} 0) scale(${scale})`);
    if (!i) center = offset;
  });
  if (pointer) {
    spot.setAttribute('cx',pointer.x);
    spot.setAttribute('cy',pointer.y);
  }
  for (const {node,at} of pins) {
    const strength = Math.max(0,1-Math.abs(center-at)/(34*bands[0].scale));
    node.style.opacity = strength;
    node.firstElementChild.setAttribute('transform',`rotate(12) scale(${.4+.66*strength})`);
  }
}

// Only run while a front is on screen. Touch and cursor take immediate
// control of the same sweep seen on the idle card and the training reveal.
let animationFrame, activeFoil;
function startFoil() {
  cancelAnimationFrame(animationFrame);
  activeFoil = null;
  if (reduceMotion.matches) return;
  const svg = modal.open ? modal.querySelector('.glow') :
    screen === 'collection' && !flipped && $('#deck .active .glow');
  if (!svg) return;
  activeFoil = svg;
  const duration = modal.open ? 2100 : 3750;
  let previous, phase = -.32;
  function tick(now) {
    const elapsed = Math.min(64,now-(previous ?? now));
    previous = now;
    phase += elapsed * 1.88 / duration;
    if (phase > 1.56) phase -= 1.88;
    polish(svg,phase);
    animationFrame = requestAnimationFrame(tick);
  }
  animationFrame = requestAnimationFrame(tick);
}

function signatureFace(i) {
  const s = skills[i-1];
  return `<div class="painting">
      <img src="${picture(i)}" alt="${s.name}">
      ${foil(hero.key+i)}
    </div>
    <div class="legend">
      <div class="seal" aria-hidden="true">${stamp(i-1)}</div>
      ${heading(s.name)}
      <p>${s.summary.replace('|','<br>').replace(/\*(.+?)\*/g,'<b>$1</b>')}</p>
    </div>`;
}

function reverse(i) {
  const s = skills[i-1];
  return `<div class="story">
    ${i ? stamp(i-1) : icon('flower','prop')}
    ${ornament(i ? 'Veščina' : hero.subtitle)}
    ${heading(title(i))}
    <p>${i ? s.effect : hero.bio}</p>
    ${ornament('Iz pripovedk')}
    <p>${i ? s.story : hero.lore}</p>
    ${autograph()}
  </div>`;
}

function card(i, frontOnly = false) {
  return `<article class="card ${i ? 'special' : 'hero'}" style="--ink:${i ? skills[i-1].color : '#83291f'}" aria-label="${title(i)}">
    <div class="face front">${i ? signatureFace(i) : heroFace()}${i ? filigree : ''}${corners}<div class="sheen"></div></div>
    ${frontOnly ? '' : '<div class="face rear" inert>'+reverse(i)+corners+'<div class="sheen"></div></div>'}
  </article>`;
}

function turn(back = !flipped) {
  flipped = back;
  startFoil();
  const active = $('#deck .active');
  active.classList.toggle('turned',back);
  active.querySelector('.front').inert = back;
  active.querySelector('.rear').inert = !back;
  $('#turn').innerHTML = icon('flip') + (back ? 'Pokaži sliko' : 'Obrni karto');
  $('#turn').setAttribute('aria-pressed',String(back));
}

// Keep the physical cards mounted as they slide between the front and sides.
function buildDeck() {
  const pages = unlocked();
  deck.innerHTML = pages.map(i => `<div class="slot" data-index="${i}">${card(i)}</div>`).join('');
  $('nav').innerHTML = pages.map(i => `<button aria-label="${title(i)}" title="${title(i)}" data-index="${i}">
    <img alt="" draggable="false" src="${picture(i)}" ${i ? '' : `style="object-position:${({krpan:32,jurij:50,erazem:79,vida:22,ajda:25,kresnik:38,svarog:38,mokos:32,veles:35,dazbog:31,stribog:23})[hero.key] ?? 50}% center"`}></button>`).join('');
  $('#collection').classList.toggle('single',pages.length === 1);
}

function show(i, reward = false) {
  const pages = unlocked(), selected = pages.indexOf(i);
  resetLight();
  if (reward || !deck.childElementCount) buildDeck();
  current = i;
  deck.querySelector('.reward')?.remove();
  deck.querySelectorAll('.slot').forEach((slot,n) => {
    const distance = (n - selected + pages.length) % pages.length;
    const pos = distance === 0 ? 'active' : distance === 1 ? 'right' :
      distance === pages.length-1 ? 'left' : 'behind';
    slot.className = 'slot ' + pos;
    slot.querySelector('.card').inert = pos !== 'active';
    slot.querySelector('.front').inert = false;
    slot.querySelector('.rear').inert = true;
  });
  turn(false);
  $('nav').querySelectorAll('button').forEach((b,n) => b.setAttribute('aria-current',String(n === selected)));
  announce(title(i) + ', karta ' + (selected+1) + ' od ' + pages.length);
  if (reward) {
    deck.insertAdjacentHTML('beforeend','<div class="reward" role="status">✦ Nova karta v zbirki ✦</div>');
  }
}

function move(step) {
  if (shelf !== 'heroes') return browse(position+step);
  const pages = unlocked();
  show(pages[(pages.indexOf(current)+step+pages.length)%pages.length]);
}

function navigate(to) {
  screen = to;
  document.body.dataset.view = to;
  document.body.dataset.shelf = shelf;
  shelfHeader();
  resetLight();
  deck.replaceChildren();
  startFoil();
  document.querySelectorAll('main section').forEach(el => el.hidden = el.id !== to);
  $('h1 span').textContent = {collection:'Zbirka kart',roster:shelves[shelf],training:'Vadišče'}[to];
  $('#back').innerHTML = icon('arrow') + (to === 'collection' ? shelves[shelf] : 'Karte');
  $('#battle').hidden = to === 'training' || shelf !== 'heroes';
  $('#battle').title = hero.name;
  if (to === 'collection') {
    if (shelf==='heroes') {
      $('#collection').setAttribute('aria-label',hero.name);
      show(0);
    } else browse(position);
  }
  if (to === 'roster' && shelf!=='heroes') library();
  else if (to === 'roster') {
    $('#roster').innerHTML = `<div class="grid">${Object.values(roster).map(h =>
      `<button data-hero="${h.key}" aria-pressed="${hero.key === h.key}">
        <img src="${picture(0,h)}" alt="">
        <b>${h.name}</b>
        <span>${h.skills.map((s,i) => `<i class="${progress[h.key][i]===3 ? '' : 'locked'}" title="${s.name}">${stamp(i,h)}</i>`).join('')}</span>
      </button>`).join('')}</div>
      <button id="reset">${icon('flip')}Ponovi odklepanje · ${hero.name}</button>`;
    $('.grid').onclick = e => {
      const button = e.target.closest('[data-hero]');
      if (!button) return;
      selectHero(button.dataset.hero);
      navigate('collection');
    };
    $('#reset').onclick = () => { ranks.splice(0,3,1,0,0); navigate('collection'); };
  }
  if (to === 'training') training();
  window.scrollTo(0,0);
}

$('#back').onclick = () => navigate(screen === 'collection' ? 'roster' : 'collection');
$('#battle').onclick = () => navigate('training');
$('#turn').onclick = () => turn();
$('.prev').onclick = () => move(-1);
$('.next').onclick = () => move(1);
// Follow rankCost in src/game.js. The first rank of skill one is free.
// Each replay is an independent level-nine preview with eight free points.
const rankCost = rank => rank === 3 ? 2 : 1;
const freePoints = () => 9 - ranks.reduce((sum,n)=>sum+n+(n===3?1:0),0);
function requirements(i) {
  const skill = skills[i], rank = ranks[i], next = rank+1;
  const previous = !rank && i>0;
  const ready = !previous || ranks[i-1]>0;
  const points = freePoints(), cost = rankCost(next);
  const need = previous ? skills[i-1].name + ' · 1. stopnja' : skill.name + ' · '+rank+'. stopnja';
  const condition = (met,label) => `<li class="${met?'met':'missing'}">${met?'✓':'×'} <span>${label}</span></li>`;
  resetLight();
  upgrade.innerHTML = `<form method="dialog">
    ${stamp(i)}${ornament('Pogoji za '+next+'. stopnjo')}
    <h2 id="up-title">${skill.name}</h2>
    <ul>${condition(ready,need)}${condition(points>=cost,cost===2?'2 točki veščin':'1 točka veščin')}</ul>
    <p>Na voljo <b>${points}</b> · ${next===3?'Odkleneš karto veščine.':'Najvišja stopnja je 3.'}</p>
    <div><button value="cancel">Prekliči</button>
    <button class="confirm" value="confirm" ${ready && points>=cost?'':'disabled'}>${rank?'Nadgradi':'Nauči se'}</button></div>
  </form>`;
  upgrade.returnValue = '';
  upgrade.onclose = () => {
    if (upgrade.returnValue !== 'confirm' || !ready || points<cost || ranks[i]!==rank) return;
    ranks[i] = next;
    if (next === 3) {
      show(i+1,true);
      $('#turn').focus({preventScroll:true});
    } else {
      buildDeck();
      show(0);
      $('.active .skills button[data-index="'+(i+1)+'"]').focus({preventScroll:true});
      announce(skill.name + ', stopnja ' + next);
    }
  };
  upgrade.showModal();
}
upgrade.onclick = e => { if (e.target === upgrade) upgrade.close('cancel'); };

$('#collection').onclick = e => {
  if (dragged && e.detail) return;
  const pick = e.target.closest('button[data-index], .slot:not(.active)');
  if (pick) {
    const i = Number(pick.dataset.index);
    if (shelf !== 'heroes') return browse(i);
    if (i && ranks[i-1] < 3) return requirements(i-1);
    show(i);
    if (!pick.closest('nav')) $('#turn').focus({preventScroll:true});
  } else if (e.target.closest('.active .face')) turn();
};

// Measure the stationary deck, so tilt never changes the reference for the next move.
let gesture = null, dragged = false;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0, Math.min(1,n));
function light(e) {
  if (!e.isPrimary || reduceMotion.matches || upgrade.open) return;
  const box = deck.getBoundingClientRect();
  const x = clamp((e.clientX-box.left)/box.width);
  const y = clamp((e.clientY-box.top)/box.height);
  deck.style.setProperty('--tilt-x', (0.5-y)*12+'deg');
  deck.style.setProperty('--tilt-y', (x-0.5)*16+'deg');
  deck.style.setProperty('--light-x', x*100+'%');
  deck.style.setProperty('--light-y', y*100+'%');
  deck.style.setProperty('--sweep', (x*.59 + y*.41)*100+'%');

  if (activeFoil && !modal.open) {
    cancelAnimationFrame(animationFrame);
    // Map deck coordinates into the inset painting (4% sides, 3% top).
    polish(activeFoil, .72*x + .28*y, {
      x:(x-.04)*320/.92, y:(1.5*y-.03)*320/.92
    });
  }
  deck.classList.add('lit');
}

function resetLight() {
  if (!deck.classList.contains('lit')) return;
  deck.classList.remove('lit');
  startFoil();
  deck.style.removeProperty('--tilt-x');
  deck.style.removeProperty('--tilt-y');
}
$('#collection').addEventListener('pointerdown', () => { dragged = false; },true);
deck.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0 || !e.target.closest('.active')) return;
  gesture = {x:e.clientX, y:e.clientY, time:e.timeStamp};
  // Capture on the actual target to keep tap-to-open working on skill rows.
  e.target.setPointerCapture(e.pointerId);
  light(e);
};
deck.onpointermove = e => {
  if (!e.isPrimary) return;
  if (gesture && Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>8) dragged = true;
  if (gesture || e.target.closest('.active')) light(e);
  else resetLight();
};
deck.onpointerleave = () => { if (!gesture) resetLight(); };
deck.onpointercancel = () => { gesture = null; resetLight(); };
deck.onpointerup = e => {
  if (!gesture || !e.isPrimary) return;
  const dx = e.clientX-gesture.x, dy = e.clientY-gesture.y;
  const duration = e.timeStamp-gesture.time;
  gesture = null;
  if (e.pointerType !== 'mouse') resetLight();
  if (Math.abs(dx) > Math.max(48,Math.abs(dy)*1.6) && duration < 420 && Math.abs(dx) > duration*.38) {
    dragged = true;
    move(dx < 0 ? 1 : -1);
  }
};
document.onkeydown = e => {
  if (modal.open || upgrade.open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape') {
    if (screen==='collection' && flipped) turn();
    else if (screen==='collection' && shelf!=='heroes') navigate('roster');
    else if (screen !== 'collection' || current) navigate('collection');
    else navigate('roster');
  } else if (screen === 'collection') {
    if (e.key === 'ArrowLeft') move(-1);
    if (e.key === 'ArrowRight') move(1);
    if (e.key.toLowerCase() === 'f') turn();
  }
};

function training() {
  $('#training').innerHTML = `<button id="fighter">${icon('heart')}${hero.name} · ${hero.hp}/${hero.maxHp}</button>
    <div class="field"><div class="player ${hero.key==='krpan' ? 'krpan' : 'sprite'}"></div><div class="dummy"></div></div>
    <p role="status">Izberi veščino za napad na lutko.</p>
    <div class="attacks">${skills.map((s,i) => `<button>${stamp(i)}${s.name}${rankMarks(i)}</button>`).join('')}</div>`;
  if (hero.key !== 'krpan') $('.player').style.backgroundImage = 'url('+fighters[hero.key]+')';
  $('#fighter').onclick = $('.player').onclick = () => navigate('collection');
  const buttons = [...document.querySelectorAll('.attacks button')];
  buttons.forEach((b,i) => b.onclick = () => {
    const skill = skills[i], max = ranks[i] === 3;
    const sprite = $('.player'), target = $('.dummy'), status = $('#training p');
    buttons.forEach(btn => btn.disabled = true);
    function strike() {
      if (!sprite.isConnected) return;
      sprite.style.setProperty('--row', skill.row || 0);
      sprite.classList.add('attacking');
      setTimeout(() => {
        target.classList.add('hit');
        status.textContent = !skill.damage ? skill.name + (max ? ' · ' + skill.summary.replace('|',' ').replaceAll('*','') : '') :
          skill.name + ' · −' + skill.damage[Number(max)] + (i === 2 ? ' · krvavitev −2/s × ' + (max ? 4 : 3) + ' s' : '');
      },300);
      setTimeout(() => {
        sprite.classList.remove('attacking');
        target.classList.remove('hit');
        buttons.forEach(btn => btn.disabled = false);
      },750);
    }
    if (!max) return strike();
    modal.innerHTML = card(i+1,true) + '<button>Preskoči</button>';
    modal.showModal();
    startFoil();
    const timeout = setTimeout(() => modal.close(),2300);
    modal.onclick = () => modal.close();
    modal.onclose = () => { clearTimeout(timeout); modal.replaceChildren(); startFoil(); strike(); };
  });
}
reduceMotion.addEventListener('change', () => { resetLight(); startFoil(); });
function openLink() {
  const initial = location.hash.slice(1) || 'krpan';
  if (upgrade.open) upgrade.close('cancel');
  if (modal.open) modal.close();
  filter = 'all';
  if (!hero) selectHero('krpan');
  if (initial==='foes' || initial==='items') return openShelf(initial);
  if (initial.startsWith('card-')) {
    const id = initial.slice(5);
    openShelf(opponents.some(e=>e.id===id) ? 'foes' : 'items');
    const index = book.findIndex(e=>e.id===id);
    if (index!==-1) {
      position=index;
      navigate('collection');
    }
    return;
  }
  shelf = 'heroes';
  const directSkill = Object.hasOwn(foilPlates,initial);
  const key = directSkill ? initial.slice(0,-1) : initial;
  selectHero(Object.hasOwn(roster,key) ? key : 'krpan');
  if (initial === 'levels') ranks.splice(0,3,1,0,0);
  navigate(initial === 'roster' ? 'roster' : 'collection');
  const index = Number(initial.slice(-1));
  if (directSkill && unlocked().includes(index)) show(index);
}
window.addEventListener('hashchange', openLink);
openLink();
