'use strict';
// Part 2 is a separate 30-skill programme. Missing cards use a still from the performance.
const company=[
  ['martin-krpan','Martin Krpan',[
    ['lipov-kij','Lipov kij','Limewood club',1.45,[.32,.56],[.56]],
    ['kmecka-moc','Kmečka moč','Two punches',1.7,[.45,.82],[.45]],
    ['mesarica','Mesarica','Sword cut',1.62,[.28,.61],[.61]]]],
  ['kralj-matjaz','Kralj Matjaž',[
    ['mec','Meč','Royal sword',1.64,[.31,.57,.91],[.57]],
    ['kraljeva-vojska','Kraljeva vojska','Rally the army',2.24,[.32,.67,.91,1.19],[]],
    ['prebujenje','Prebujenje','Awakening',2.64,[.32,.72,1.21,1.62],[1.62]]]],
  ['erazem-predjamski','Erazem',[
    ['mec','Zamah z mečem','Side cut',1.47,[.27,.55],[.55]],
    ['cesnje','Češnje','Cherries',1.95,[.27,.81,1.23],[.81]],
    ['skrivni-rov','Skrivni rov','Tunnel counter',2.55,[.32,.89,1.32,1.69],[1.69]]]],
  ['ajdovska-deklica','Ajdovska deklica',[
    ['metanje-skal','Metanje skal','Falling rock',1.97,[.41,.94,1.06,1.18],[.94,1.06,1.18]],
    ['varstvo-popotnikov','Varstvo popotnikov','Interception',2.31,[.38,.79,1.14],[]],
    ['okamnitev','Okamnitev','Turn to stone',2.29,[.32,.78,1.02],[]]]],
  ['peter-klepec','Peter Klepec',[
    ['pastirska-palica','Pastirska palica','Shepherd’s staff',1.79,[.35,.78],[.78]],
    ['izruvano-drevo','Izruvano drevo','Uprooted tree',1.95,[.34,.86],[.86]],
    ['rastoca-moc','Vilin dar','Growing strength',2.14,[.36,.71,1.07],[1.07]]]],
  ['urska','Urška',[
    [null,'Plesni korak','Dance step',1.57,[.21,.53,.78],[.78]],
    [null,'Zasuk','Turning guard',1.94,[.27,.65,.95],[.81]],
    [null,'Vodni ples','Party dodge',2.26,[.3,.57,.96,1.31],[]]]],
  ['crtomir','Črtomir',[
    [null,'Odpor','Stand firm',1.56,[.26,.59],[.59]],
    [null,'Odločni govor','Call to arms',2.18,[.3,.62,.94,1.27],[]],
    [null,'Preboj','Breakthrough',1.86,[.29,.62,1.04],[.62]]]],
  ['bogomila','Bogomila',[
    [null,'Voda Savice','Healing stream',1.75,[.3,.59,.96],[]],
    [null,'Živin dar','Protective wreath',2.1,[.28,.64,1.02,1.29],[]],
    [null,'Zaobljuba','Cleansing vow',2.49,[.3,.57,.89,1.26,1.65],[]]]],
  ['kekec','Kekec',[
    [null,'Vesela pesem','Shepherd’s pipe',1.82,[.24,.49,.73,1.06],[.77]],
    [null,'Gorska spretnost','Mountain steps',2.05,[.32,.72,1.14],[]],
    [null,'Kekčeva ukana','False trail',2.4,[.23,.52,.79,1.21,1.5],[]]]],
  ['lambergar','Lambergar',[
    [null,'Viteški udarec','Knight’s strike',1.58,[.32,.6],[.6]],
    [null,'Trdni oklep','Stalwart armour',1.97,[.31,.6,.98],[.6]],
    [null,'Viteški izziv','Knight’s challenge',2.09,[.25,.62,.94,1.33],[.94]]]]
];
if(part2)for(const [id,,skills] of company)for(const row of skills)if(row[0])row[0]=id+'-'+row[0];
const feats=[
  ['Two punches',1.7,[.45,.82],[.45]],
  ['Salt sacks',1.96,[.34,.76,.95],[.95]],
  ['Great boulder',2.28,[.38,.67,1.17],[1.17,1.26]]
];
let strength=1;
const studyCards={};
function selectRank(n){
  strength=n;
  moves[1]=['Kmečka moč',...feats[n-1]];
  choose(1);
}
function showRanks(n){
  $('ranks').hidden=n!==1;
  for(const [i,b] of [...$('ranks').children].entries())b.setAttribute('aria-pressed',i+1===strength);
}
function prepareSecond(){
  emptyHand();
  document.body.classList.add('second');
  feats.forEach(([label],i)=>{
    const b=document.createElement('button');
    b.textContent=(i+1)+' · '+label;
    b.onclick=()=>{setCycle(false);selectRank(i+1)};
    $('ranks').append(b);
  });
  const snapshots=[.55,1.11,1.07,.59,1.05,.74,.72,1.1,1.45,.57,.83,1.81,.6,1.04,.91];
  snapshots.forEach((t,i)=>{
    const n=i+15;
    draw(n,t);
    const card=studyCards[n]=document.createElement('canvas');
    card.width=340;card.height=226;
    card.getContext('2d').drawImage(canvas,0,0,692,460,0,0,340,226);
    card.title='Study frame · '+moves[n][0];
  });
}
function secondScene(m,t){
  const scene=[strongman,king,castle,giant,shepherd,dancerScene,leader,priestess,pipe,knight][Math.floor(m/3)];
  for(let i=0;i<3;i++){
    const [id,x,y]=foes[i];
    const hit=m===1&&strength===1&&i===0&&t>=.82?.82:moves[m][4][i];
    const age=t-(hit??Infinity);
    const flinch=go(age,0,.1)-go(age,.14,.41);
    const warn=({8:.5,10:.64,12:.1,17:.65})[m];
    const attack=i===0&&warn!==undefined?windowed(t,warn,warn+.56,.15):0;
    const checked=m===25||m===26?windowed(t,.7+i*.22,moves[m][2]-.1,.22):0;
    const stone=m===11&&i<2?windowed(t,.69+i*.24,2.13,.14):0;
    actor(id,x+15*flinch-attack*13,y,170,attack>.5,.16*flinch-.15*attack-.16*checked,flinch*5);
    if(flinch>0)prop('kick',x+47,y-157-16*flinch,.99,.47,flinch);
    if(stone){
      prop('stone',x,y-38,1.05,0,stone);
      prop('faceplate',x,y-(i?111:96),.84,0,stone);
    }
  }
  scene(m,t,actorKeys[Math.floor(m/3)]);
}
const tall=198,ground=391;
function player(id,x=196,act=false,angle=0,hop=0,a=1){
  actor(id,x,ground,tall,act,angle,hop,a);
}
function guard(t,start,end,x=165,type='crest',size=.74){
  const u=windowed(t,start,end,.24);
  prop(type,x,373-61*u,size,0,u);
}
function incoming(t,hit,x){
  impact('fangs',t,hit,['hero',x,ground],true);
}
function leaves(t,start,x,y,n=5){
  for(let j=0;j<n;j++){
    const f=phase(t,start+.04*j,start+.04*j+.63);
    prop(j%2?'leaf':'russet',x+100*Math.sin(j*3.1+1)*f,y-78*arch(f)+50*f,1,j+f*3,windowed(f,0,1,.15));
  }
}
// Use a single static empty hand for Krpan's non-club cues. No weapon
// is attached to the actor. Preserve all of the original hat and boots.
function emptyHand(){
  const still=art.unarmed=document.createElement('canvas');
  still.width=still.height=240;
  const c=still.getContext('2d');
  c.clip(new Path2D('M0 0H167V89L198 94V117L165 122L164 168H240V240H0Z'));
  c.drawImage(art['martin-krpan'],0,0);
}
function strongman(m,t,id){
  const hit=moves[m][4][0];
  if(m===0){
    planted(id,t,hit);
    impact('club',t,hit);
    sign('dust',547,392,t-hit,.58,1.25);
  }else if(m===2){
    planted('unarmed',t,hit,190,tall,false);
    impact('sword',t,hit);
    for(let i=0;i<2;i++){
      place(566,326+8*i,-.44,1,windowed(t,.71+i*.06,1.27,.14));
      g.fillStyle=red;g.fill(new Path2D('M-34 0Q-5 -14 32 -2Q-8 -5 -34 0'));g.restore();
    }
  }else if(strength===1){
    const beats=moves[m][3];
    const push=beats.reduce((lean,beat)=>lean+.062*windowed(t,beat-.13,beat+.16,.12),0);
    player('unarmed',190,false,push);
    for(const beat of beats)impact('fist',t,beat);
  }else{
    const boulder=strength===3,release=boulder?.67:.4;
    planted('unarmed',t,release,190,tall,false);
    if(boulder){
      const f=phase(t,.67,1.17);
      prop('stone',274+340*f,292-106*go(t,.1,.54)-103*arch(f)+157*f,1.29,f*1.89,windowed(t,.1,1.51,.18));
      for(const x of [560,690])sign('dust',x,395,t-1.17,.71,1.3);
    }else{
      for(let j=0;j<2;j++){
        const f=phase(t,.4+j*.13,.87+j*.13);
        prop('salt',268+31*j+(266-5*j)*f,278+j*18-161*arch(f)+58*f,.83,.31-j*.53+f*1.85,windowed(t,.1+j*.05,1.14+j*.13,.11));
      }
      sign('dust',552,390,t-.94,.57,1.26);
    }
  }
}
function king(m,t,id){
  if(m===3){
    const hit=moves[m][4][0];
    planted(id,t,hit);
    impact('sword',t,hit);
    guard(t,.75,1.51,297,'round');
  }else if(m===4){
    for(let i=0;i<2;i++){
      const u=windowed(t,.32+i*.24,2.08,.32);
      prop('standard',97+247*i,311-82*u,.88,.07*sin(8*t+i),u,i===1);
    }
    player(id,221,false,-.055*arch(phase(t,0,1.5)));
    sign('rays',220,181,t-.34,1.36);
  }else{
    const up=go(t,.72,1.28);
    prop('trunk',210,316-63*up,.78+.61*up,0,windowed(t,.05,2.45,.32));
    if(up>.55)leaves(t,1.09,205,149);
    player('crtomir',39+62*up,false,1.43*(1-up));
    player(id,298,t>1.36&&t<1.89);
    sign('heart',96,189,t-1.09,1.18,1.06);
    guard(t,1.26,2.42,163);
    fly('sun',t,1.23,1.68,310,222,564,302,59,.55,2);
  }
}
function castle(m,t,id){
  if(m===6){
    const hit=moves[m][4][0];
    planted(id,t,hit);
    impact('sword',t,hit);
  }else if(m===7){
    player('kralj-matjaz',98,false,.16*(1-go(t,.77,1.19)));
    player(id,286,t>.19&&t<.69);
    fly('cherries',t,.24,.87,346,224,568,318,107,1.06,1);
    fly('leaf',t,.81,1.31,548,291,107,229,107,1.54,2);
    sign('heart',101,185,t-1.17,.7);
  }else{
    const hide=windowed(t,.23,1.45,.33);
    prop('arch',197,455-133*hide,1.18,0,hide);
    const hit=moves[m][4][0];
    planted(id,t,hit,196,tall,true,1-hide);
    incoming(t,.91,196);
    impact('sword',t,hit);
  }
}
function giant(m,t,id){
  if(m===9){
    player(id,187,t>.16&&t<.45,-.1*arch(phase(t,0,.5)));
    const f=phase(t,.42,.94);
    prop('stone',266+305*f,230-142*arch(f)+97*f,.53+.4*f,f*2,windowed(t,.38,1.14,.11));
    for(let i=0;i<3;i++){
      const [,x,y]=foes[i];
      sign('dust',x,y,t-.92-i*.12,.59);
      if(i)fly('stone',t,.93,1.13+i*.08,558,321,x,y-54,83,.36,i*2);
    }
  }else if(m===10){
    const u=windowed(t,.43,1.96,.41);
    prop('arch',138,391-134*u,1.39,0,u);
    player('kekec',130);
    player(id,341,false,-.08*arch(phase(t,1.11,1.52)));
    incoming(t,1.14,376);
    prop('rays',397,275,1,1.26,windowed(t,1.07,1.39,.12));
  }else{
    player(id,183,false,.11*arch(phase(t,.12,1.17)));
    for(let i=0;i<2;i++){
      fly('stone',t,.25+i*.12,.8+i*.24,245,305,foes[i][1],339,32,.4,1.8);
      sign('dust',foes[i][1],386,t-.76-i*.24,.67);
    }
  }
}
function shepherd(m,t,id){
  const hit=moves[m][4][0];
  planted(id,t,hit,190,tall,false);
  if(m===12)incoming(t,.35,234);
  if(m===13)leaves(t,hit,566,325);
  if(m===14){
    const k=go(t,hit,hit+.38);
    for(const side of [-1,1]){
      place(566+side*64*k,361+12*k,side*k*.62,1,windowed(t,.49,1.83,.21));
      g.beginPath();g.rect(side<0?-50:0,-56,50,112);g.clip();prop('stump',0,0);g.restore();
    }
    sign('rays',205,181,t-1.32,.79,1.14);
  }
  impact('club',t,hit);
}
function dancerScene(m,t,id){
  const end=moves[m][2],dance=windowed(t,.08,end-.14,.22);
  const twist=sin(t*8)*dance,dodge=m===17?windowed(t,.77,1.57,.23):0;
  if(m!==15)player('bogomila',109-33*dodge,false,-.21*dodge,23*dodge);
  const x=(m===15?197:308)+24*twist-54*dodge;
  player(id,x,dance>.38,.13*twist-.18*dodge,Math.abs(sin(t*7))*dance*19+25*dodge);
  if(m===15){
    for(let i=0;i<3;i++)prop('foot',201+i*52,388-i%2*22,.59,1.3,windowed(t,.24+i*.13,.68+i*.14,.12));
    fly('silk',t,.33,.84,264,362,545,328,61,.64,.65,-.25);
  }else if(m===16){
    prop('silk',x,339+twist*14,.95,.18*twist,dance);
    fly('silk',t,.25,.85,321,320,558,304,76,.73,.76,-.22);
    fly('silk',t,.57,1.1,324,303,116,302,53,.81,-.6);
    for(const xx of [133,342])guard(t,.91,1.86,xx);
  }else{
    for(const xx of [115,322]){
      prop('silk',xx,381,1.1,.07*twist,dance);
      prop('foam',xx+53,371, .82,.13*twist,dance);
    }
    incoming(t,1.12,406);
  }
}
function leader(m,t,id){
  if(m===19){
    for(const [i,xx] of [85,372].entries()){
      prop('standard',xx,306-82*go(t,.47+i*.26,.91+i*.26),.64,.09*sin(t*9),windowed(t,.49+i*.28,1.95,.28));
    }
    player(id,220,t>.21&&t<1.57);
    sign('rays',258,219,t-.23,.57,.72);
  }else{
    const hit=moves[m][4][0];
    planted(id,t,hit);
    impact(m===18?'sword':'round',t,hit);
    if(m===20)guard(t,.96,1.77,269,'round',1.06);
  }
}
function priestess(m,t,id){
  const end=moves[m][2],up=go(t,.62,1.1);
  player('crtomir',105,false,.3*(1-up));
  player(id,297,t>.18&&t<end-.37,-.045*up);
  for(let i=0;i<4;i++)fly('bead',t,.23+i*.11,.78+i*.11,354,240,102,294,111,.58,-1.23);
    sign('heart',102,183,t-.68,.83);
  if(m===22){
    fly('sprig',t,.44,1.01,360,240,106,291,149,1.03,-.6);
    prop('wreath',106,303,1.19,.12*sin(t*5),windowed(t,.88,1.92,.24));
  }
  if(m===23){
    for(const xx of [112,300]){
      const clear=go(t,.6,1.19);
      prop('stone',xx-27,345-155*clear,.48,-clear*2,windowed(t,.06,1.14,.18));
      sign('sprig',xx,391,t-1.03,1.04,.93);
      guard(t,1.23,2.38,xx+49,'wreath',.9);
    }
    prop('rainbow',209,193-88*up,1.12,0,windowed(t,.91,2.23,.33));
  }
}
function pipe(m,t,id){
  if(m===24){
    const u=windowed(t,.04,1.58,.22);
    player(id,202,u>.57,.04*sin(t*12),8*Math.abs(sin(t*9))*u);
    for(const [j,key] of ['carmine','indigo','ochre','pair'].entries()){
      const start=moves[m][3][j];
      fly(key,t,start,start+.56,254,262,560,286,80+j%2*64,1.08,.6,-.33);
    }
  }else if(m===25){
    for(let i=0;i<3;i++)prop('stone',108+127*i,390,.58,0,windowed(t,.02,1.93,.19));
    const a=phase(t,.26,.73),b=phase(t,.73,1.18),returning=go(t,1.26,1.88);
    player(id,108+127*(a+b)-254*returning,t>.24&&t<1.34,.14*sin(t*8),24*windowed(t,.02,1.93,.19)+71*(arch(a)+arch(b))+48*arch(returning));
    for(let i=0;i<3;i++)prop('kick',foes[i][1],216,.91,.2,windowed(t,.61+i*.25,1.22+i*.25,.15));
  }else{
    const hide=windowed(t,.41,1.74,.22);
    player(id,174+34*sin(4*t),false,.08*sin(t*5),0,1-hide);
    prop('trunk',175,352-76*hide,1.07,0,windowed(t,.13,2.11,.24));
    for(let i=0;i<9;i++){
      const out=i<5;
      prop('foot',out?221+i*51:425-(i-4)*46,out?365-8*(i%2):321-8*(i%2),.64,out?1.52:-1.55,windowed(t,.18+i*.16,1.2+i*.14,.14));
    }
    sign('pair',147,220,t-1.67,.67);
  }
}
function knight(m,t,id){
  const hit=moves[m][4][0];
  planted(id,t,hit,190,tall,m!==28);
  impact(m===28?'crest':'sword',t,hit);
  if(m===28)guard(t,.93,1.85,271,'crest',1.17);
  if(m===29){
    const challenge=windowed(t,.12,.87,.18);
    prop('standard',88,256-78*challenge,.98,-.1,challenge);
    sign('rays',256,190,t-.17,.59,.79);
    prop('kick',564,239,1.25,0,windowed(t,1.29,1.86,.13));
  }
}
function secondSound(m,i,now,envelope){
  const tune=m>=15&&m<=17||m>=21&&m<=26||[4,5,7,19].includes(m);
  const iron=[2,3,6,8,18,20,27,28,29].includes(m);
  const notes=m===24?[587,740,880,1175]:m===19||m===4?[196,247,294,392]:
    m>=21&&m<=23?[523,659,784,988,1047]:[392,494,587,784,880];
  const base=tune?notes[i]:iron?245+i*44:105-i*7;
  const ratios=iron?[1,2.72,4.23]:[1,2,3];
  ratios.forEach((v,j)=>{
    const osc=audio.createOscillator();osc.frequency.value=base*v;
    osc.frequency.setValueAtTime(base*v*(tune?.977:1.04),now);
    osc.frequency.exponentialRampToValueAtTime(base*v*(iron||tune?1:.42),now+.09);
    envelope(osc,(iron?.24:tune?.22:.38)/(1+1.6*j),tune?.56:iron?.47:.31,tune?.023:.003);
  });
  if(tune)return;
  const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*.21),audio.sampleRate);
  const ch=buf.getChannelData(0);let v=0;
  for(let k=0;k<ch.length;k++)ch[k]=v=.53*v+.47*(Math.random()*2-1);
  const src=audio.createBufferSource();src.buffer=buf;envelope(src,.46,.21);
}
