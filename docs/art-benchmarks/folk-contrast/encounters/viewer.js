'use strict';
const byId = id => document.getElementById(id);
const display = byId('display'), region = byId('where'), kind = byId('what');
const folk = Object.keys(regions).filter(k => regions[k].letter === 'B');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const W = 996, H = 470;
let stop = 580, bankView = 0;
const assets = '../../../../art/exports/characters/';
const partyArt = ['crtomir','bogomila','kekec'];
let scene, objects, layers, background, scale, x = 0, mode = 'ready', last, frame, time = 0;
const thumbnails = new Map();
const el = (cls, parent) => {
  const box = document.createElement('div');
  box.className = cls;
  if (parent) parent.append(box);
  return box;
};
function sprite(id, parent) {
  const hero = partyArt.includes(id);
  const foe = ['skrat','mora'].includes(id);
  const type = hero ? 'hero' : foe ? 'foe' : 'obj';
  const small = ['skrinja','kazipot'].includes(id) ? ' small' : '';
  const monument = id.startsWith('svetisce-');
  const wrap = el(type+' spr'+small+(monument?' monument':''), parent);
  const path = hero ? assets+id+'/folk-art/gameplay/idle-attack.webp' :
    monument ? '../../../../art/exports/objects/folk-monuments/'+id+'.webp' : 'cast/'+id+'.webp';
  const sheet = el('sp', wrap);
  sheet.style.backgroundImage = 'url('+path+')';
  if (monument && byId('blessed').checked) sheet.style.backgroundPosition='100% 0';
  if (id==='kekec') sheet.style.transform='scaleX(-1)';
}
function size() {
  scene.style.transform = 'scale('+(display.clientWidth/W)+')';
}
function mount(next = mode) {
  cancelAnimationFrame(frame);
  background = regions[region.value];
  const flat = byId('flat').checked;
  scale = Math.max(H/background.h, W/background.w);
  const battle = next === 'battle';
  byId('route').hidden = flat || region.value!=='ljubljanica-bank';
  if (byId('route').hidden) { stop=580; bankView=0; x=Math.min(x,stop); }
  byId('prayer').hidden = battle || !kind.value.startsWith('svetisce-');
  scene = el('scene '+(battle?'battle':'travel'));
  scene.setAttribute('role','img');
  scene.setAttribute('aria-label',background.title+' · '+(battle?'Battle':kind.selectedOptions[0].text));
  if (flat) scene.style.background = 'url(cast/'+background.key+'.png) center bottom / auto 100% repeat-x';
  const pack = flat ? null : {layers:background.layers.map(l=>({id:l[0],stand:l[11]}))};
  layers = flat ? [] : background.layers.map(([id,path,w,h,,,,,tile,front,passing,stand])=>{
    const layer = el('pbg-l'+(front?' front':'')+(passing?' passing':''),scene);
    layer.dataset.layer=id;
    layer.style.backgroundImage='url('+path+')';
    layer.style.backgroundRepeat=stand!=null?'repeat':tile?'repeat-x':'no-repeat';
    layer.style.backgroundSize=Math.round(w*scale)+'px '+Math.round(h*scale)+'px';
    return layer;
  });
  el('pbg-dim',scene);
  const party = el('party',scene);
  sprite('crtomir',party);sprite('bogomila',party);
  if (battle) {
    const enemies = el('enemies', scene);
    sprite('skrat',enemies);sprite('mora',enemies);
    objects=[];
  } else {
    const target = el('tv-obj',scene);
    sprite(kind.value,target);
    objects=[{x:stop,el:target}];
  }
  prepareEncounter(scene,background.key,battle?'battle':'travel',pack,layers);
  display.replaceChildren(scene);
  size();
  state(next);
}
function position() {
  const battle = mode==='battle';
  const camera = bankView*1610*scale/.35 + (battle?0:x-stop);
  const centre = (W-background.w*scale)/2;
  let offset = (H-background.h*scale)*background.focus;
  const bank = background.layers.find(l=>l[0]==='promenade');
  if (bank) offset=Math.min(offset,H*(battle?.8:.85)-(bank[5]+bank[11])*scale);
  if (byId('flat').checked) scene.style.backgroundPositionX='calc(50% - '+(camera*.35)+'px)';
  layers.forEach((element,i)=>{
    const [, ,w,h,left,top,speed,drift,tile, , ,stand,root]=background.layers[i];
    const px=centre+left*scale-(tile?camera*speed+time*drift*scale:0);
    let y=offset+top*scale;
    if (stand!=null) {
      y=Math.min(y,H*(battle?.8:.85)-stand*scale);
      element.style.clipPath='inset('+Math.max(0,Math.round(y))+'px 0 0)';
    }
    if (root!=null) y=H-(h-root)*scale;
    element.style.backgroundPosition=Math.round(px)+'px '+Math.round(y)+'px';
  });
  if (objects[0]) objects[0].el.style.left=(W*.67+stop-x)+'px';
  byId('range').value=Math.round(1000*x/stop);
}
function state(next) {
  cancelAnimationFrame(frame);
  mode=next;
  const walking=mode==='moving'||mode==='leaving', battle=mode==='battle', at=mode==='stop';
  if (at || battle) x=stop;
  if (mode==='ready') { x=0; time=0; }
  scene.classList.toggle('walking',walking);
  if (!battle) syncEncounter(scene,{prompt:at, walking, x},objects);
  byId('walk').textContent=mode==='leaving'?'Restart':walking?'Pause':at||battle?'Continue':mode==='paused'?'Resume':'Walk to stop';
  byId('step').setAttribute('aria-pressed',at);
  byId('fight').setAttribute('aria-pressed',battle);
  byId('status').textContent=({ready:'Open road',moving:'Travelling',leaving:'Leaving',paused:'Paused on the road',stop:'At the stop',battle:'Battle'})[mode];
  byId('range').disabled=mode==='leaving';
  position();
  if (walking) {last=performance.now();frame=requestAnimationFrame(tick);}
}
function tick(now) {
  const dt=Math.min(.09,(now-last)/1000);
  last=now;
  x+=240*dt;
  if (!reduced.matches) time+=dt;
  if (mode==='moving' && x>=stop) return state('stop');
  if (mode==='leaving' && x>=stop+W*.86) return state('ready');
  position();
  frame=requestAnimationFrame(tick);
}
function jump(next) {
  if (next==='battle'||mode==='battle') mount(next);
  else state(next);
}
function select(key) {
  region.value=key;
  stop=580; bankView=0;
  for(const [id,b] of thumbnails)b.setAttribute('aria-pressed',key===id);
  time=0;
  mount(mode==='stop'||mode==='battle'?mode:'ready');
}
function riverbank(end, walk) {
  bankView = end;
  stop = walk ? 1610*scale/.35 : 580;
  x = 0;
  time = 0;
  mount(walk ? 'moving' : 'stop');
}
byId('square').onclick=()=>riverbank(0,false);
byId('castle').onclick=()=>riverbank(1,false);
byId('crossing').onclick=()=>riverbank(1,true);
byId('walk').onclick=()=>{
  if (mode==='leaving') return state('ready');
  jump(mode==='moving'?'paused':mode==='stop'||mode==='battle'?'leaving':'moving');
};
byId('range').oninput=e=>{
  x=stop*e.target.value/1000;
  jump(x===stop?'stop':x?'paused':'ready');
};
byId('step').onclick=()=>jump('stop');
byId('fight').onclick=()=>jump('battle');
byId('reset').onclick=()=>jump('ready');
byId('off').onchange=e=>{
  display.classList.toggle('bypass',e.target.checked);
  display.classList.toggle('simple',e.target.checked||byId('simple').checked);
};
byId('simple').onchange=()=>byId('off').onchange({target:byId('off')});
byId('flat').onchange=()=>mount();
region.onchange=()=>select(region.value);
byId('blessed').onchange=()=>mount();
kind.onchange=()=>mount(mode==='battle'?'stop':mode);
byId('next').onclick=()=>select(folk[(folk.indexOf(region.value)+1)%folk.length]);
for(const id of [...folk,'ljubljanica-ljudska','bridge','ptuj-vecer','ptuj-zima','ptuj'])region.append(new Option(regions[id].title,id));
for(const id of folk){
  const button=document.createElement('button'), thumb=new Image();
  thumb.src='thumbs/'+regions[id].key+'.jpg';
  thumb.alt='';
  button.append(thumb,regions[id].title);
  button.onclick=()=>{select(id);window.scrollTo(0,0);};
  thumbnails.set(id,button);
  byId('grid').append(button);
}
select(regions[location.hash.slice(1)]?location.hash.slice(1):'ljubljanica-bank');
new ResizeObserver(size).observe(display);
