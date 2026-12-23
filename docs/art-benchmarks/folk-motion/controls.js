'use strict';
const svg = d => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
let move=part3?thirdIndex('lintvern','breath'):part2?0:part1?9:4, time=0, rate=1, sound=false, cycle=false, testing=false, last;
let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let audio, bus;
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const duration=()=>moves[move][2];
function muteTail(){
  if(!audio)return;
  if(bus)bus.gain.setTargetAtTime(0,audio.currentTime,.015);
  bus=audio.createGain();bus.gain.value=.36;bus.connect(audio.destination);
}
function cue(i,when){
  if(!audio||!sound)return;
  const now=when??audio.currentTime;
  const envelope=(src,level,decay,attack=.004)=>{
    const vol=audio.createGain();
    vol.gain.setValueAtTime(0,now);vol.gain.linearRampToValueAtTime(level,now+attack);
    vol.gain.exponentialRampToValueAtTime(.0001,now+decay);
    src.connect(vol);vol.connect(bus);src.start(now);src.stop(now+decay);
  };
  if(part3)return thirdSound(scenes[move],i,now,envelope);
  if(part2)return secondSound(move,i,now,envelope);
  if(move>=9)return partSound(move,i,now,envelope);
  if(move>=6){
    const base=[261.63,196,146.83][move-6]*(i?1.5:1);
    for(const n of [1,2,3]){
      const horn=audio.createOscillator();
      horn.frequency.setValueAtTime(base*n*.95,now);
      horn.frequency.linearRampToValueAtTime(base*n,now+.08);
      envelope(horn,.21/(n*n),.98);
    }
  }else if(move>=4){
    const base=[324,268,355,282,312][i];
    [1,1.52,2.38,3.8,5.23].forEach((ratio,n)=>{
      const osc=audio.createOscillator();osc.frequency.value=base*ratio;
      envelope(osc,.26/(1+n*.55),.66-.08*n);
    });
  }else{
    const hit=audio.createOscillator();
    hit.frequency.setValueAtTime(move===3?176:96,now);
    hit.frequency.exponentialRampToValueAtTime(38,now+.13);
    envelope(hit,.59,move===1?.7:.32);
  }
  const len=move>=6?.78:move===1?.87:move===2?.48:.16;
  const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate);
  const channel=buf.getChannelData(0);
  for(let n=0;n<channel.length;n++)channel[n]=Math.random()*2-1;
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter();src.buffer=buf;
  filter.frequency.setValueAtTime(move<3?3200:move>=6?1050:2300,now);
  filter.frequency.exponentialRampToValueAtTime(move<3?110:590,now+len*.34);
  src.connect(filter);
  const vol=audio.createGain();vol.gain.setValueAtTime(move<3?.38:move>=6?.28:.12,now);
  vol.gain.exponentialRampToValueAtTime(.0001,now+len);
  filter.connect(vol);vol.connect(bus);src.start(now);
}
function showTime(){
  const t=Math.min(time,duration());
  $('seek').value=Math.round(t*1000);
  $('time').innerHTML=t.toFixed(2)+'<span> / '+duration().toFixed(2)+'</span> s';
}
function run(on){
  playing=on;last=performance.now();
  $('play').innerHTML=svg(on?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 3l14 9-14 9z');
  $('play').setAttribute('aria-label',on?'Pause':'Play');
  if(!on)muteTail();
}
function replay(){
  muteTail();time=0;run(true);draw(move,0);showTime();
}
function choose(n,animate=true){
  move=n;
  const group=part3?scenes[n].group:Math.floor(n/3),hero=heroes[group],base=group*3;
  document.body.classList.toggle('bells',group===1);
  actorKeys.forEach((id,i)=>pressed(id,group===i));
  if(part1||part2||part3)$('current').textContent=hero+' · '+moves[n][0];
  if(part2&&!testing)$('hint').textContent=n===14?'Vilin dar uses the proposed Rastoča moč painting.':n>=15?'These previews use frames from the performance while the skill paintings are pending.':'Tap a skill to replay it, or drag the timeline to inspect a pose.';
  if(part2)showRanks(n);
  $('stage').setAttribute('aria-label','Replay '+hero+' · '+moves[n][0]);
  if(part3)thirdButtons(n);
  else $('skills').replaceChildren(...moves.slice(base,base+3).map(([name,desc],i)=>{
    const button=document.createElement('button');
    button.className='skill';button.setAttribute('aria-pressed',base+i===n);
    button.append(art[cards[base+i]]??studyCards[base+i]);
    button.firstChild.alt='';
    button.insertAdjacentHTML('beforeend','<b>'+name+'</b><small>'+desc+'</small>');
    button.onclick=()=>{setCycle(false);choose(base+i);$('skills').children[i].focus({preventScroll:true})};
    return button;
  }));
  $('seek').max=Math.round(duration()*1000);
  if(animate)replay();
  else{time=(moves[n][4][0]??duration()*.5)+.04;draw(n,time);showTime();run(false)}
}
function setCycle(on){cycle=on;pressed('cycle',cycle)}
function tick(now){
  const dt=Math.min(.09,Math.max(0,(now-last)/1000));
  last=now;
  if(playing&&!document.hidden){
    const previous=time;
    time+=dt*rate;
    moves[move][3].forEach((beat,i)=>{if(previous<beat&&time>=beat)cue(i)});
    if(time>=duration()){
      if(testing){time=duration();run(false)}
      else if(time>duration()+.72*rate){
        if(cycle&&part2&&move===1&&strength<3)selectRank(strength+1);
        else if(cycle){
          if(part2&&move===0)selectRank(1);
          else choose((move+1)%moves.length);
        }
        else time=0;
      }
    }
    if(time<previous || previous<duration() && (time>=duration() || Math.floor(time*24)!==Math.floor(previous*24))){
      draw(move,Math.min(time,duration()));
      showTime();
    }
  }
  requestAnimationFrame(tick);
}
function toggle(){if(!playing&&time>=duration())replay();else run(!playing)}
function speaker(){
  pressed('sound',sound);
  $('sound').innerHTML=svg('M3 9h4l6-5v16l-6-5H3z '+(sound?'M16 8q4 4 0 8m3-11q6 7 0 14':'M17 10l5 5m0-5-5 5'));
}
// Complete the missing vertical word one letter at a time.
// Each solved row starts a move from a different performer.
const rows=[['PUST',2,'Carnival season'],['TRIGLAV',0,'Slovenia’s highest peak'],['GROM',1,'Thunder'],['PERUN',1,'The thunder god'],['ZLATO',1,'Gold'],['MASKA',1,'A mask']];
const order=part3?['song','whirl','breath','chain','tempest','root'].map(k=>scenes.findIndex(s=>s.key===k)):part2?[2,7,11,17,23,24]:part1?[10,14,17,20,22,29]:[4,0,6,5,2,7];
let solved=0;
function puzzle(){
  $('grid').replaceChildren();$('letters').replaceChildren();
  rows.forEach(([word,missing],i)=>[...word].forEach((letter,j)=>{
    const box=document.createElement('span');
    box.style.gridArea=(i+1)+' / '+(3+j-missing);
    if(j===missing)box.className=i===solved?'current':'key';
    box.textContent=j!==missing||i<solved?letter:'';
    $('grid').append(box);
  }));
  const done=solved===rows.length;
  $('clue').textContent=done?'STRELA · Lightning':(solved+1)+' / 6 · '+rows[solved][2];
  for(const letter of done?['Play again']:'ELASRT'){
    const button=document.createElement('button');button.textContent=letter;
    if(done)button.className='again';
    button.onclick=()=>{if(done){solved=0;puzzle()}else answer(letter)};
    $('letters').append(button);
  }
}
function answer(key){
  if(solved===rows.length)return;
  if(key===rows[solved][0][rows[solved][1]]){
    choose(order[solved++]);puzzle();
  }else{
    const cell=document.querySelector('.current');
    cell.classList.add('miss');setTimeout(()=>cell.classList.remove('miss'),300);
  }
}
function mode(on){
  testing=on;$('studioPanel').hidden=on;$('test').hidden=!on;
  pressed('cross',on);pressed('studio',!on);
  $('hint').textContent=on?'Fill the gold column with Slovene words. Each correct letter triggers an attack.':'Tap a skill to replay it, or drag the timeline to inspect a pose.';
  if(on){setCycle(false);puzzle();time=0;run(false);draw(move,0);showTime()}
  else if(!playing&&time>=duration())replay();
}
ready.then(()=>{
  if(part3)prepareThird();
  if(part2)prepareSecond();
  if(part1||part2||part3){
    document.body.classList.add('full');
    const title='Folk theatre · Part '+(part3?3:part2?2:1);
    document.title='Za govor! · '+title;
    document.querySelector('.sub').textContent=title;
    const row=document.querySelector('.row'),cast=document.createElement('div');
    cast.id='cast';
    const label=document.createElement('span');label.id='current';
    row.replaceChildren(label,$('cycle'));(part3?$('troupes'):row).after(cast);
    actorKeys.forEach((id,i)=>{
      const b=document.createElement('button');b.id=id;b.className='hero';
      b.innerHTML='<span class="portrait"></span>'+heroes[i];cast.append(b);
    });
  }
  for(const [i,id] of actorKeys.entries()){
    $(id).firstChild.style.backgroundImage='url('+sheets[id]+')';
    if(part3&&regional[id])$(id).firstChild.style.filter=regional[id][1];
    $(id).onclick=()=>{setCycle(false);choose(part3?thirdIndex(id):part1||part2?i*3:[2,4,7][i])};
  }
  $('play').onclick=toggle;
  $('replay').onclick=$('stage').onclick=replay;
  $('seek').oninput=e=>{if(playing)run(false);time=Number(e.target.value)/1000;draw(move,time);showTime()};
  $('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;$('speed').textContent=rate+'×'};
  $('cycle').onclick=()=>{setCycle(!cycle);if(cycle)replay()};
  $('sound').onclick=async()=>{
    try{
      if(!audio)audio=new AudioContext();
      await audio.resume();sound=!sound;muteTail();speaker();
      if(sound&&!testing)replay();
    }catch{ $('sound').disabled=true;$('hint').textContent='Sound is unavailable in this browser.' }
  };
  $('cross').onclick=()=>mode(true);$('studio').onclick=()=>mode(false);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(testing&&/^[a-z]$/i.test(e.key))answer(e.key.toUpperCase());
    else if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}
  });
  speaker();mode(false);choose(move,playing);
  document.body.dataset.ready='true';requestAnimationFrame(tick);
}).catch(err=>{$('hint').textContent='Could not load the scene. '+err.message;console.error(err)});
