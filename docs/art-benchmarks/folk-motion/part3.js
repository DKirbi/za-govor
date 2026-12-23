'use strict';
// Each row holds one action. Outcomes have their own playback slots so the
// automatic cycle, crossword, timeline and offline reel share the same order.
const opponents=[
 ['skrat','Škrat',[
  ['bite','Ugriz','Bite',1.33,.58,[.26,.56]]]],
 ['mora','Mora',[
  ['veil','Dušenje','Night veil',1.69,.84,[.21,.81]],
  ['song','Uspavanka','Lullaby',2.45,1.43,[.19,.53,.88,1.31]]]],
 ['volkodlak','Volkodlak',[
  ['teeth','Zobje','Fangs',1.56,.67,[.29,.65]],
  ['howl','Hrani se s ponovitvijo','Repeated word',2.04,1.16,[.28,.6,.98]]]],
 ['vila','Vodna vila',[
  ['wave','Val','River wave',1.67,.88,[.26,.83]],
  ['flood','Poplava','Flood',2.15,1.26,[.28,.64,1.04]],
  ['heal','Zdravilni val','Heal the boss',2.13,1.35,[.29,.68,1.19]]]],
 ['vesca','Vešča',[
  ['curse','Urok','Hooked spell',1.73,.85,[.2,.82]],
  ['gaze','Zli pogled','Evil eye',2.18,1.26,[.19,.65,1.06]]]],
 ['perkmandeljc','Perkmandeljc',[
  ['pick','Kramp','Pick strike',1.55,.65,[.25,.62],['Hit','Shield block']],
  ['rockfall','Zasutje','Cave-in',2.12,1.15,[.25,.62,.86,1.07]]]],
 ['pesjan','Pesjan',[
  ['bite','Ugriz','Low bite',1.42,.58,[.27,.56]],
  ['hunt','Lov','Hunt',1.98,1.06,[.23,.53,1.03]]]],
 ['zmajcek','Zmajček',[
  ['bite','Ugriz','Wyvern bite',1.46,.66,[.24,.63]],
  ['sparks','Iskre','Ember burst',1.94,.97,[.27,.56,.95]]]],
 ['mladic','Zmajev mladič',[
  ['bite','Ugriz','Young dragon',1.4,.59,[.23,.57]],
  ['dust','Jamski prah','Cave dust',2.14,1.15,[.24,.67,1.02]]]],
 ['povodni','Povodni mož',[
  ['embrace','Objem vode','Water embrace',1.92,.97,[.25,.56,.94]],
  ['flood','Poplava','Rising river',2.28,1.34,[.27,.68,1.13]],
  ['whirl','Vrtinec','Whirlpool event',2.88,1.57,[.2,.62,1.03,1.57],['Event hit','Interrupted']]]],
 ['lintvern','Lintvern',[
  ['claws','Kremplji','Claw strike',1.67,.74,[.24,.71],['Hit','Intercepted']],
  ['stomp','Topot','Ground stomp',2.25,1.14,[.27,.66,1.03],['Stomp','Resists stone']],
  ['breath','Ognjeni dih','Fire breath',3.56,2.1,[.19,.63,1.06,1.4,1.84,2.17],['Burn','Party dodge']],
  ['firestorm','Ognjeni vihar','Firestorm event',2.86,1.62,[.24,.58,1.13,1.58],['Event hit','Interrupted']],
  ['rally','Okrepitve','Enrage & summon',2.58,1.61,[.21,.59,1.04,1.43]]]],
 ['perun','Perun',[['chain','Nevihta','Chain lightning',2.34,1.07,[.24,.78,1.01,1.24]]]],
 ['svarog','Svarog',[['forge','Nebeška kovačnica','Heated iron',2.41,1.14,[.41,.84,1.09]]]],
 ['mokos','Mokoš',[['drain','Materina roka','Life drain',2.65,1.54,[.26,.64,.98,1.39,1.82]]]],
 ['dazbog','Dažbog',[['chariot','Sončni voz','Growing sun',2.69,1.31,[.23,.6,1.02,1.54]]]],
 ['stribog','Stribog',[
  ['breeze','Sapica','Gentle gust',1.71,.89,[.23,.68]],
  ['tempest','Vihar','Storm front',2.38,1.18,[.27,.85,1.23]]]],
 ['veles','Veles',[['root','Korenine sveta','Binding roots',2.43,1.38,[.35,.72,.96,1.2]]]]
];
const scenes=[];
for(const [group,[id,name,skills]] of opponents.entries()){
  for(const [key,title,caption,len,focus,sounds,variants=['']] of skills){
    variants.forEach((variant,v)=>scenes.push({group,id,name,key,title,caption,len,focus,sounds,variant,v}));
  }
}
const thirdArt={
 skrat:'art',mora:'art',volkodlak:'art',kurent:'art',perun:'art',stribog:'art',
 lintvern:'part3-art',vila:'part3-art',povodni:'part3-art',
 svarog:'part1-art',mokos:'part1-art',dazbog:'part1-art',veles:'part1-art',
 'ajdovska-deklica':'part2-art',lambergar:'part2-art',kekec:'part2-art'
};
const regional={
 vesca:['mora','hue-rotate(70deg) saturate(1.5)'],
 perkmandeljc:['skrat','hue-rotate(200deg) saturate(.8) brightness(.9)'],
 pesjan:['volkodlak','sepia(.7) saturate(1.6) hue-rotate(-12deg)'],
 zmajcek:['lintvern','hue-rotate(-28deg) saturate(1.7) brightness(.92)'],
 mladic:['lintvern','saturate(.35) brightness(1.5) sepia(.25)']
};
const thirdIndex=(id,key)=>scenes.findIndex(s=>s.id===id&&(!key||s.key===key));
const thirdTab=group=>group<9?0:group<11?1:2;
function prepareThird(){
  document.body.classList.add('third');
  for(const [id,[base,filter]] of Object.entries(regional)){
    const c=art[id]=document.createElement('canvas'),ctx=c.getContext('2d');
    c.width=art[base].width;c.height=art[base].height;
    ctx.filter=filter;ctx.drawImage(art[base],0,0);sheets[id]=sheets[base];
  }
  const tabs=document.createElement('nav');
  tabs.id='troupes';tabs.setAttribute('aria-label','Cast');
  ['Enemies','Bosses','Challengers'].forEach((label,i)=>{
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=()=>{setCycle(false);choose(scenes.findIndex(s=>thirdTab(s.group)===i))};
    tabs.append(b);
  });
  document.querySelector('.row').after(tabs);
  scenes.forEach((s,n)=>{
    if(s.v)return;
    const moment=({claws:.86,stomp:1.26,hunt:.71,forge:.88,wave:.64,howl:.8,gaze:.86,curse:.59,veil:.61,embrace:.78,drain:1.87,sparks:.79})[s.key]??s.focus;
    draw(n,moment);
    const card=studyCards[n]=document.createElement('canvas');
    card.width=340;card.height=224;
    // Crop the sides of each still to leave a painted thumbnail without bars.
    const ctx=card.getContext('2d');
    ctx.drawImage(canvas,s.key==='heal'||s.key==='rally'||s.key==='howl'?300:line.includes(s.key)&&s.key!=='breath'?43:166,0,698,460,0,0,340,224);
  });
}
function thirdButtons(n){
  const scene=scenes[n],tab=thirdTab(scene.group);
  [...$('troupes').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  actorKeys.forEach((id,i)=>{$(id).hidden=thirdTab(i)!==tab});
  const all=scenes.map((s,i)=>({...s,i})).filter(s=>s.group===scene.group);
  const base=all.filter(s=>!s.v);
  $('skills').classList.toggle('many',base.length>3);
  $('skills').style.setProperty('--columns',Math.min(3,base.length));
  $('skills').replaceChildren(...base.map(s=>{
    const b=document.createElement('button');
    b.className='skill';b.setAttribute('aria-pressed',s.key===scene.key);
    b.append(studyCards[s.i]);
    b.insertAdjacentHTML('beforeend','<b>'+s.title+'</b><small>'+s.caption+'</small>');
    b.onclick=()=>{setCycle(false);choose(s.i)};
    return b;
  }));
  $('ranks').hidden=!scene.variant;
  $('ranks').replaceChildren(...all.filter(s=>s.key===scene.key&&s.variant).map(s=>{
    const b=document.createElement('button');b.textContent=s.variant;
    b.setAttribute('aria-pressed',s.i===n);
    b.onclick=()=>{setCycle(false);choose(s.i)};
    return b;
  }));
  if(!testing)$('hint').textContent=({
    breath:'The warning is shortened for review. A dodge leaves no burn.',
    firestorm:'One event pulse. Interrupt the charge to prevent the falling embers.',
    whirl:'One event pulse. Interrupt the charge to prevent the surge.',
    rally:'At half health Lintvern calls in a wyvern. This example has one open slot.',
    stomp:'Lintvern resists petrification. Stars mark the temporarily stunned hero.',
    breeze:'In battle Stribog takes two separate Sapica turns before Vihar.',
    heal:'The escort sends water back to the wounded river boss.',
    howl:'Repeating a word strengthens Volkodlak without a second bite.'
  })[scene.key]||'Choose a move to replay it. Cycle all includes every alternate outcome.';
}
// The two bosses have 320 px frames. The challengers face left in this cast.
function opponent(id,x,size,active,angle=0,lift=0,alpha=1){
  const sheet=art[id],w=sheet.width/2;
  place(x,393,0,1,alpha);
  g.fillStyle='#452e2945';g.beginPath();g.ellipse(0,0,size*.32,9,0,0,PI*2);g.fill();
  g.translate(0,-lift);g.rotate(angle);
  if(['perun','svarog','mokos','dazbog','stribog','veles'].includes(id))g.scale(-1,1);
  g.drawImage(sheet,active?w:0,0,w,sheet.height,-size/2,-size*.98,size,size);
  g.restore();
}
const line=['hunt','sparks','stomp','breath','firestorm','whirl','chain','forge','drain','chariot','breeze','tempest','root'];
function thirdScene(m,t){
  const s=scenes[m],{id,key:k,v,group,len}=s;
  const event=k==='whirl'||k==='firestorm';
  const size=({lintvern:345,povodni:268,mladic:223,zmajcek:190,skrat:182,perkmandeljc:185})[id]??(group>=11?242:207);
  const x=id==='lintvern'?810:group>=9?798:758;
  const charge=windowed(t,.06,len-.29,.26);
  const release=({breath:1.39,stomp:.86,whirl:1.29,firestorm:1.29,claws:.71,hunt:1.03,teeth:.65,pick:.62})[k]??(k==='bite'?s.sounds[1]:.36);
  const speak=!['bite','teeth','howl','hunt','dust','claws','stomp','rally','firestorm'].includes(k);
  const pose=speak&&t>(k==='pick'?.24:release-.05)&&t<(k==='breath'?2.39:event&&v?1.26:len-.58);
  const lean=windowed(t,release-.16,release+.29,.15);
  const blocked=v&&k==='pick',redirect=v&&k==='claws',dodge=v&&k==='breath',cancel=v&&event;
  const hits=({
    bite:[s.sounds[1]],teeth:[.65],veil:[.81],wave:[.83],curse:[.82],pick:[.62],
    hunt:[1.03,1.03],sparks:[.95,.95],embrace:[.94],whirl:[1.57,1.57],claws:[.71],
    stomp:[1.03,1.11],breath:[1.84,2.17],firestorm:[1.58,1.58],
    chain:[.78,1.01],forge:[.84,1.09],drain:[.64,.98],chariot:[1.02,1.02],
    breeze:[.68,.96],tempest:[.85,1.18],root:[.72,.96]
  })[k]||[];
  const party=line.includes(k)?[['lambergar',344,391],['kekec',142,391]]:
    redirect?[['ajdovska-deklica',361,391],['kekec',155,391]]:
    [[k==='song'||k==='gaze'?'kekec':'lambergar',262,391]];
  if(k==='stomp'&&v)party[0][0]='ajdovska-deklica';
  const challenger=group>=11;
  if(challenger)challenge(s,t,party,false);
  if(redirect)prop('arch',155,280,1.2,0,windowed(t,.05,1.54,.21));
  if(k==='rally')opponent('zmajcek',513+110*(1-go(t,.88,1.55)),185,false,0,90*(1-go(t,.88,1.55)),go(t,.85,1.35));
  if(k==='heal')opponent('povodni',514,245,false,-.13*(1-go(t,.94,1.35)));
  const stomp=k==='stomp'?go(t,.26,.72)-go(t,.72,.92):0;
  opponent(id,x,size,pose,(k==='howl'?.17:.055)*charge-.11*lean-.09*stomp,stomp*18);
  for(const [i,[who,px,py]] of party.entries()){
    const age=t-(hits[i]??Infinity);
    const flinch=blocked||cancel||dodge?0:go(age,0,.1)-go(age,.15,.41);
    const asleep=k==='song'||k==='gaze'?go(t,s.focus-.26,s.focus+.07):0;
    const avoid=dodge?windowed(t,1.49+i*.28,2.54+i*.19,.22):0;
    const bow=k==='stomp'&&i===0?windowed(t,1.12,2.12,.15):0;
    actor(who,px-46*avoid,py,198,k==='stomp'&&v&&i===0&&t<.42,
      -.13*flinch+.25*asleep-.2*avoid+.19*bow,5*flinch+52*avoid);
    if(flinch>0)prop('kick',px-46,211-11*flinch,1,-.28,flinch,true);
    if(avoid)prop('silk',px-30,362,1,-.13,avoid);
  }
  if(challenger)return challenge(s,t,party,true);
  if(event)return bossEvent(s,t,party);
  if(id==='lintvern')return dragon(s,t,party);
  const target=party[0],px=target[1],hit=hits[0];
  switch(k){
    case 'bite':case 'teeth':case 'hunt':
      if(k==='hunt')for(let j=0;j<2;j++)sign('paw',591-j*125,382,t-.16-.29*j,.58,.58);
      if(k==='teeth')sign('moon',761,168,t-.12,.94,.71);
      if(k==='bite'&&id==='zmajcek')sign('spark',708,235,t-.09,.52,.57);
      if(k==='bite'&&id==='mladic')sign('dust',704,352,t-.1,.64,.65);
      party.forEach((p,i)=>impact('fangs',t,hits[i],id==='pesjan'?[p[0],p[1],p[2]+26]:p,true));
      break;
    case 'pick':
      if(blocked)prop('crest',354,310,1.25,0,windowed(t,.14,1.3,.2));
      impact('club',t,hit,blocked?['shield',394,391]:target,true);
      if(blocked)sign('spark',379,257,t-.62,.47,.74);
      break;
    case 'howl':
      sign('moon',651,147,t-.09,1.77,1.06);
      for(let j=0;j<3;j++)fly('vibration',t,.28+.24*j,.87+.24*j,698,248,603,158,24,.8,-.52,2.9);
      sign('crestFire',758,188,t-.76,1.23,.77);
      break;
    case 'veil':case 'curse':
      fly(k==='veil'?'veil':'hex',t,.19,hit+.07,694,285,px,298,80,1.02,-.36,.16);
      if(k==='veil')prop('veil',px,313,.98,.15,windowed(t,.75,1.45,.17));
      else sign('hex',px,302,t-.74,.74,.72);
      break;
    case 'song':case 'gaze':
      if(k==='song'){
        sign('moon',491,168,t-.12,1.88);
        for(let j=0;j<3;j++)fly(['indigo','pair','carmine'][j],t,.18+.33*j,1.01+.32*j,725,238,px+24,246,92-j*17,1.13,-.61,.3);
      }else{
        sign('eye',701,211,t-.09,.94,.82);
        fly('eye',t,.49,1.18,685,190,px+19,178,41,.85);
      }
      sign('lid',px+31,190,t-s.focus+.12,1,.96);
      break;
    case 'wave':case 'embrace':case 'heal':case 'flood':
      riverScene(s,t,px);break;
    case 'sparks':
      for(let j=0;j<5;j++)fly('spark',t,.22+.08*j,1.05,711,284,party[j%2][1]+23*cos(j*3),311+18*sin(j*4),112-j*14,.58+.13*(j%3),2);
      for(const [,xx] of party)sign('spark',xx,320,t-.9,.53,1.05);
      break;
    case 'rockfall':case 'dust':
      for(let j=0;j<4;j++){
        const start=.23+.17*j,xx=450-j*107;
        fly(k==='dust'?'dust':'stone',t,start,start+.57,k==='dust'?698:xx+21,k==='dust'?244:95,xx,392,k==='dust'?98:0,k==='dust'?.85:.47,k==='dust'?.43:1.87);
        prop('stone',xx,399,.48,-.17+j*.18,windowed(t,start+.46,len-.04,.16));
        sign('dust',xx,390,t-start-.48,.55,.72);
      }
  }
}
function riverScene(s,t,px){
  const {key:k,len}=s;
  if(k==='heal'){
    for(let i=0;i<3;i++)fly('bead',t,.22+.18*i,.96+.18*i,683,266,517,305,147-i*22,.82,.59,-.34);
    sign('heart',515,149,t-1.08,.98);
    sign('foam',509,398,t-.86,.93,1.19);
  }else if(k==='flood'){
    const a=windowed(t,.28,len-.06,.37);
    for(let j=0;j<7;j++)prop('river',1133-222*j-127*go(t,.21,1.64),490-56*a+5*sin(7*t),1,0,a);
    for(let i=0;i<2;i++){
      const f=phase(t,.18+.37*i,1.48+.38*i);
      prop('wave',698-811*f,359-35*arch(f),.89,-.06,windowed(f,0,1,.17),true);
    }
  }else{
    const embrace=k==='embrace',f=go(t,.22,embrace?.94:.83);
    prop('wave',685-(685-px-28)*f,320-27*arch(f),.95,-.16*(1-f),windowed(t,.23,1.32,.19),true);
    if(embrace)prop('wave',px-113+73*f,320,.94,0,windowed(t,.62,1.41,.2));
    sign('foam',px,338,t-.76,.77,1.04);
  }
}

function dragon(s,t,party){
  const {key:k,v}=s;
  if(k==='claws'){
    const f=go(t,.47,.77);
    if(v)sign('crest',257,328,t-.11,.96,.78);
    prop('talons',party[0][1]+62-68*f,231+84*f,1.26,.21,windowed(t,.45,1.3,.16));
  }else if(k==='stomp'){
    if(v){
      fly('stone',t,.02,.47,379,291,762,269,68,.49,1.7);
      for(const side of [-1,1])fly('stone',t,.4,.87,753,261,741+62*side,396,21,.29,side*1.5);
    }
    for(let i=0;i<3;i++)prop('crack',598-i*210,395,1,0,windowed(t,.83+i*.087,1.96,.14));
    sign('dust',740,400,t-.82,.81,1.2);
    for(const side of [-1,1])prop('spark',344+side*36*cos(t*6),183+side*14*sin(t*6),.54,t*3,windowed(t,1.12,2.1,.15));
  }else if(k==='breath'){
    // Keep the flame in the printed attack pose for the release only.
    for(let i=0;i<3;i++){
      const u=phase(t,.08+i*.32,.75+i*.32);
      prop('curl',510+204*u,154+14*i-42*arch(u),.94-.66*u,.5*u,windowed(u,0,1,.18));
    }
    prop('blaze',731,186,.67*go(t,.21,1.22),-.35,windowed(t,.22,1.45,.12));
    prop('breath',570,275,.85,-.32,windowed(t,1.39,2.38,.14));
    for(let j=0;j<4;j++){
      const f=phase(t,1.41+.135*j,2.34+.135*j);
      prop('breath',639-750*f,271+(v?118:65)*go(f,0,.62)+8*sin(7*f+j),.65+(v?.18:.34)*go(f,0,.39),-.29*(1-f),windowed(f,0,1,.17));
    }
    if(!v)party.forEach(([,x],i)=>sign('blaze',x+44,373,t-2.17-.22*i,1.02,.72));
  }else{
    sign('crestFire',808,122,t-.09,2.32,1.04);
    for(let j=0;j<3;j++)fly('vibration',t,.27+.22*j,.84+.22*j,707,165,544,115,22,.95,.56,2.78);
    sign('dust',524,402,t-1.42,.59,.78);
  }
}
function bossEvent(s,t,party){
  const fire=s.key==='firestorm',interrupted=s.v===1;
  const grow=go(t,.04,1.26),fade=1-go(t,interrupted?1.14:1.55,interrupted?1.42:2.31);
  const x=578-182*grow;
  if(fire){
    for(let j=0;j<6;j++){
      const a=go(t,.1+j*.14,.38+j*.14)*fade;
      prop('blaze',627-103*j,126-26*sin(j*1.9+t*3),.82*a,-.23,a);
    }
  }else prop('riverWheel',x,153,1.22*grow,t*3.1,fade);
  if(interrupted){
    fly('pair',t,.53,1.17,183,243,x,140,51,.93,.54);
    for(const dir of [-1,1])fly(fire?'spark':'bead',t,1.11,1.75,x,151,x+139*dir,267,52,.73,dir*2.9);
    return;
  }
  for(const [,xx] of party){
    if(fire)fly('blaze',t,1.25,1.79,xx+53,124,xx-17,369,0,.91,.33,-.1);
    else fly('foam',t,1.16,1.83,x,164,xx,367,32,1.05,-.56,.36);
    sign(fire?'spark':'foam',xx,370,t-1.53,.81,.94);
  }
}
function challenge(s,t,party,front){
  const {key:k,len}=s,show=windowed(t,.04,len-.13,.26);
  if(k==='chariot'){
    const u=go(t,.1,1.78),xx=731-510*u,yy=119-31*arch(u);
    if(!front){
      prop('pony',xx-136,yy+9+5*sin(17*t),.83,.07,show,true);
      prop('cart',xx-36,yy+25,.82,.05,show,true);
      prop('wheel',xx+15,yy+48,.55,-5*t,show);
      prop('sun',xx,yy,.83+.27*u,-t,show);
    }else{
      for(const [,tx] of party)ray(xx,yy+32,tx,297,.68,windowed(t,.83,1.53,.21));
      sign('sun',796,149,t-1.46,1.13,.57);
    }
    return;
  }
  if(k==='chain'){
    const row=party.map(([,xx],i)=>[xx,.78+.23*i]);
    row.forEach(([xx,hit],i)=>{
      if(!front)cloud(xx,t,.12*i,1.84+.11*i,1.09);
      else prop('bolt',xx+10,110+80*go(t,hit-.16,hit),1.27-.32*i,.04,windowed(t,hit-.16,hit+.49,.1));
    });
    if(front)prop('fork',246,181,.74,.05,windowed(t,.85,1.51,.13));
    return;
  }
  if(k==='tempest'||k==='breeze'){
    const big=k==='tempest';
    if(!front){
      if(big)prop('wave',706-794*phase(t,.19,1.81),326,1.22,0,show,true);
      return;
    }
    for(let j=0;j<(big?2:1);j++){
      const f=phase(t,.18+.38*j,(big?1.66:1.26)+.33*j);
      const xx=692-787*f,yy=259-63*arch(f)+j*61,a=windowed(f,0,1,.16);
      prop(big?'gust':'curl',xx,yy,big?1.24:1.01,.22*cos(f*6),a,true);
      for(let i=0;i<3;i++)prop(i===1?'russet':'leaf',xx+83*cos(i*2+f*7),yy+61*sin(i*2+f*7),1,i+f*6,a);
    }
    return;
  }
  if(!front)return;
  if(k==='forge'){
    prop('anvil',653,382,.97,0,show);
    prop('iron',654,335,.94,0,windowed(t,.14,.53,.09));
    sign('rays',650,318,t-.38,.54);
    impact('club',t,.84,party[0],true);
    for(let j=0;j<3;j++)fly('iron',t,.51+.11*j,1.14+.15*j,657,327,154+82*j,403,83,.68,-2.14);
    for(let j=0;j<3;j++)prop('iron',154+82*j,403,.68,0,windowed(t,1.04+.15*j,2.28,.19));
  }else if(k==='drain'){
    party.forEach(([,xx],i)=>{
      const start=.53+.34*i;
      prop('foam',xx,340,.78,0,windowed(t,start-.08,start+.32,.1));
      for(let j=0;j<2;j++)fly('bead',t,start+.14*j,start+.98+.14*j,xx,302,734,218,108-j*31,1-j*.25,.56,-.41);
    });
    sign('heart',794,143,t-1.58,1.05,1.06);
  }else if(k==='root'){
    for(let j=0;j<5;j++){
      const f=windowed(t,.18+j*.19,2.25,.23);
      prop('roots',656-j*137,417-50*f,.95,0,f,j%2);
    }
    for(const [,xx] of party)prop('serpent',xx,343,.81,-.12,windowed(t,1.02,2.13,.22),true);
  }
}
function thirdSound(s,i,now,envelope){
  const {key:k,v}=s;
  if(v&&['whirl','firestorm'].includes(k)&&i>=3)return;
  // Keep the original Part 1 voices for the four returning skill families.
  if(s.group>=11&&!['chain','breeze','tempest'].includes(k)){
    return partSound(({forge:11,drain:14,chariot:20,root:17})[k],i,now,envelope);
  }
  const water=['whirl','flood','heal','wave','embrace'].includes(k);
  const song=['song','gaze','howl','breeze'].includes(k);
  const base=water?[330,494,659,392][i]:song?[659,587,494,392][i]:k==='pick'?174:100;
  for(const n of [1,2,3]){
    const osc=audio.createOscillator();
    osc.type=song||water?'sine':'triangle';
    osc.frequency.setValueAtTime(base*n,now);
    osc.frequency.exponentialRampToValueAtTime(base*n*(song?.94:water?1.14:.41),now+.18);
    envelope(osc,.31/n,song?.79:water?.45:.31,song?.055:.007);
  }
  if(song)return;
  const len=k==='breath'||k==='firestorm'||k==='tempest'?.52:water?.29:.18;
  const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate);
  const data=buf.getChannelData(0);let r=0;
  for(let n=0;n<data.length;n++)data[n]=r=.73*r+.27*(2*Math.random()-1);
  const src=audio.createBufferSource();src.buffer=buf;envelope(src,.49,len,.016);
}
