// The same portrait viewer handles the three shelves. Only the hero deck
// participates in upgrades, practice or the signature foil animation.
const shelves = {heroes:'Junaki', foes:'Nasprotniki', items:'Predmeti'};
const kindNames = {relic:'Relikvija',use:'Napoj',poison:'Strup',heal:'Zdravilo'};
const triggers = {passive:'Vso pot',manual:'Po izbiri',start:'Ob začetku bitke',hurt:'Ob poškodbi',fallen:'Ob padcu junaka',locked:'Ob zapori ali spanju'};
let shelf = 'heroes', filter = 'all', book = [], position = 0;
const bookPicture = entry => pictures[entry.id] ||
  `../../../../exports/${entry.moves?'creatures':'items'}/${entry.id}/folk-art/collection.jpg`;
const price = entry => `<span class="cost"><i aria-hidden="true"></i>${entry.price} <span class="sr">zlatnikov</span></span>`;
const isBoss = entry => ['lintvern','povodni'].includes(entry.id);
const category = entry => entry.moves ? (isBoss(entry)?'Šef':'Nasprotnik') : kindNames[entry.kind];

function openShelf(key) {
  shelf = key;
  position = 0;
  navigate('roster');
}
function shelfHeader() {
  $('#shelves').innerHTML = Object.entries(shelves).map(([key,title])=>
    `<button data-shelf="${key}" aria-pressed="${shelf===key}">${title}</button>`).join('');
  $('#shelves').onclick = e => {
    const b=e.target.closest('button');
    if (b) openShelf(b.dataset.shelf);
  };
}

function library() {
  book = shelf==='foes' ? opponents : items.filter(e => filter==='all'||e.kind===filter);
  const filters = {all:'Vsi',relic:'Relikvije',use:'Napoji',poison:'Strupi',heal:'Zdravila'};
  const tabs = shelf==='items' ? `<div class="filters">${Object.entries(filters).map(([key,name]) =>
    `<button data-filter="${key}" aria-pressed="${filter===key}">${name}</button>`).join('')}</div>` : '';
  $('#roster').innerHTML = tabs + `<div class="grid library">${book.map((e,i)=>
    `<button data-entry="${i}" title="${e.name}" class="${e.kind||'opponent'}">
      <img src="${bookPicture(e)}" alt="">
      <b style="font-size:${Math.min(9.2,165/e.name.length)}cqw">${e.name}</b>
      <span class="sub">${e.moves && !isBoss(e) ? e.subtitle : category(e)} ${e.moves?'':price(e)}</span>
    </button>`).join('')}</div>`;
  if (tabs) $('.filters').onclick = e => {
    const button = e.target.closest('button');
    if (!button) return;
    filter=button.dataset.filter;
    position=0;
    library();
    $('.filters [aria-pressed=true]').focus({preventScroll:true});
  };
  $('.library').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    position = Number(b.dataset.entry);
    navigate('collection');
  };
}

function libraryCard(e) {
  const villain = !!e.moves;
  const front = villain
    ? `${ornament('Veščine')}<div class="moves count-${e.moves.length}">${e.moves.map(([name,desc]) =>
       `<div><strong>${name}</strong><span>${desc}</span></div>`).join('')}</div>`
    : `<div class="benefit">${ornament(triggers[e.when])}<p>${e.effect}</p>${price(e)}</div>`;
  const back = villain
    ? `${ornament('Iz pripovedk')}<p>${e.lore}</p>${ornament('V boju')}<p>${e.tactics}</p>`
    : `${ornament('Na poti')}<p>${e.tip}</p>${ornament('Kje najdeš predmet')}<p>V skrinji ali pri krošnjarju za ${e.price} zlatnikov.</p><p>${e.kind==='relic'?'Na poti imaš lahko le en tak predmet.':e.kind==='heal'?'Izberi zdravilo v torbi in tapni ranjenega junaka.':'Uporabi se samodejno. Vsaka uporaba porabi en kos iz torbe.'}</p>`;
  return `<article class="card entry ${e.kind||'opponent'}" aria-label="${e.name}">
    <div class="face front">
      <div class="portrait"><img src="${bookPicture(e)}" alt="${e.name}"></div>
      <div class="nameplate">${ornament(villain?e.subtitle:category(e))}${heading(e.name)}</div>
      <div class="entry-text">${front}</div>${corners}<div class="sheen"></div>
    </div>
    <div class="face rear" inert>
      <div class="story">${icon('flower','prop')}${heading(e.name)}${back}</div>
      ${corners}<div class="sheen"></div>
    </div>
  </article>`;
}

// Mount just three paintings, even on the full item shelf.
function browse(index) {
  resetLight();
  const wrap = n => (n+book.length)%book.length;
  position = wrap(index);
  const active = book[position];
  const visible = book.length < 3 ? book.map((_,i)=>i) : [wrap(position-1),position,wrap(position+1)];
  const center = visible.indexOf(position);
  $('#collection').classList.remove('single');
  $('#collection').setAttribute('aria-label',active.name);
  deck.innerHTML = visible.map((n,k) =>
    `<div class="slot ${['left','active','right'][k-center+1]}" data-index="${n}">${libraryCard(book[n])}</div>`).join('');
  deck.querySelectorAll('.slot:not(.active) article').forEach(el => el.inert=true);
  $('nav').innerHTML = visible.map(n => `<button aria-label="${book[n].name}" title="${book[n].name}" data-index="${n}" aria-current="${n===position}"><img alt="" src="${bookPicture(book[n])}"></button>`).join('');
  turn(false);
  announce(active.name + ', karta '+(position+1)+' od '+book.length);
}
