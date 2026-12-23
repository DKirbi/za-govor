'use strict';
const $=id=>document.getElementById(id);
const canvas=$('scene'), g=canvas.getContext('2d');
const heroes=['Perun','Kurent','Stribog'];
const foes=[['skrat',566,387],['mora',719,367],['volkodlak',889,397]];
const cards=['blisk','grom','nevihta','jezevka','zvonci','pregon-zime','sapica','burja','vihar'];
const actorKeys=['perun','kurent','stribog'];
const art={},sheets={};
const added=new Set();
if(part1)for(const [id,name,skills] of programme){
  heroes.push(name);actorKeys.push(id);added.add(id);
  for(const [card] of skills){cards.push(card);added.add(card)}
}
if(part2){
  heroes.length=actorKeys.length=cards.length=0;
  for(const [id,name,skills] of company){
    heroes.push(name);actorKeys.push(id);added.add(id);
    for(const [card] of skills){cards.push(card);if(card)added.add(card)}
  }
}
if(part3){
  actorKeys.length=heroes.length=cards.length=0;
  for(const [id,name] of opponents){actorKeys.push(id);heroes.push(name)}
}
const sources=part3?Object.keys(thirdArt):[...actorKeys,'skrat','mora','volkodlak',...cards];
const ready=Promise.all([...sources,'town'].filter(Boolean).map(id=>{
  if(id==='urska'){
    art[id]=props.urska;sheets[id]=art[id].toDataURL();return;
  }
  const img=art[id]=new Image();
  const folder=part3?thirdArt[id]+'/':added.has(id)?(part2?'part2-art/':'part1-art/'):'art/';
  img.src=sheets[id]=window.packedArt?.[id]??(id==='town'?'../ptuj-winter-bridge/bridge.png':folder+id+'.webp');
  return img.decode();
}));
// Name, caption, duration, sound cues, and the point at which each foe reacts.
const moves=[
  ['Blisk','Golden bolt',1.18,[.46],[.46]],
  ['Grom','Thunderclap',1.55,[.52,.72],[.72]],
  ['Nevihta','Storm front',1.98,[.58,.78,.98],[.58,.78,.98]],
  ['Ježevka','Staff strike',1.29,[.51],[.51]],
  ['Zvonci','Bell dance',2,[.2,.56,.92,1.28,1.64],[.83,1.26,1.68]],
  ['Pregon zime','Winter retreat',2.76,[.43,.88,1.33,1.78,2.2],[1.15,1.66,2.14]],
  ['Sapica','A little breeze',1.65,[.25],[.65,.87,1.12]],
  ['Burja','Rolling gusts',2.02,[.27,.72],[.68,.9,1.16]],
  ['Vihar','Rising waves',2.35,[.29,.89],[.91,1.18,1.48]]
];
if(part1)for(const [, ,skills] of programme)for(const skill of skills)moves.push(skill.slice(1));
if(part2){
  moves.length=0;
  for(const [, ,skills] of company)for(const skill of skills)moves.push(skill.slice(1));
}
if(part3)moves.splice(0,moves.length,...scenes.map(s=>[s.title,s.caption,s.len,s.sounds,[s.focus]]));
const {sin,cos,PI}=Math;
const unit=v=>Math.max(0,Math.min(1,v));
const phase=(v,a,b)=>unit((v-a)/(b-a));
const ease=t=>t*t*(3-2*t);
const go=(t,a,b)=>ease(phase(t,a,b));
const windowed=(t,a,b,fade=.14)=>phase(t,a,a+fade)*(1-phase(t,b-fade,b));
const arch=f=>4*f*(1-f);
function place(x,y,r,scale,opacity=1){
  g.save();g.translate(x,y);g.rotate(r);g.scale(scale,scale);g.globalAlpha*=unit(opacity);
}
function prop(id,x,y,scale=1,r=0,opacity=1,flip=false){
  if(opacity<=0||scale<=0)return;
  const img=props[id];
  place(x,y,r,scale,opacity);if(flip)g.scale(-1,1);
  g.drawImage(img,-img.width/4,-img.height/4,img.width/2,img.height/2);
  g.restore();
}
// The full frame pivots at the feet. No body part is cut out of the painting.
function actor(id,x,y,size,action=false,lean=0,lift=0,opacity=1){
  if(opacity<=0)return;
  place(x,y,0,1,opacity);
  g.fillStyle='#452e2945';g.beginPath();g.ellipse(0,0,size*.35-lift*.45,size*.048,0,0,PI*2);g.fill();
  g.translate(0,-lift);g.rotate(lean);
  g.drawImage(art[id],action?240:0,0,240,240,-size/2,-size*.98,size,size);
  g.restore();
}
function enemy(i,m,t){
  const [id,x,y]=foes[i],age=t-(moves[m][4][i]??Infinity);
  const tilt=go(age,0,.1)-go(age,.14,.38);
  const bow=m>=28&&i<(m===28?1:3)?windowed(t,.94+i*.26,moves[m][2]-.05,.22):0;
  const counter=m===23&&i===0?windowed(t,.98,1.47,.15):0;
  actor(id,x+tilt*11-counter*17,y,170,counter>.5,tilt*(m>=6&&m<9?.23:.15)-bow*.12-counter*.14,tilt*6);
  if(age>0&&age<.29)prop('kick',x+34,y-161-16*tilt,.9,.42,windowed(age,0,.29,.055));
}
function cloud(x,t,start,end,scale,storm=true){
  const appear=go(t,start,start+.35),leave=go(t,end-.3,end);
  prop(storm?'storm':'cloud',x+12*(appear-leave),-60+(appear-leave)*122,scale);
}
function lightning(m,t,front){
  const hit=moves[m][4][0];
  if(!front){
    if(m===0)cloud(587,t,0,1.12,.76,false);
    if(m===1)cloud(582,t,0,1.43,1.36);
    if(m===2)for(let i=0;i<3;i++){
      const x=foes[i][1]-24;
      cloud(x,t,.12*i,1.63+i*.12,1.22-i*.05);
      prop('rain',x-24*t,133+((t+i*.3)*84)%35,1,0,windowed(t,.32+i*.12,1.31+i*.12,.16));
    }
    return;
  }
  const cue=go(t,.06,.22)-go(t,m===2?1.13:hit+.16,m===2?1.48:hit+.4);
  actor('perun',187+12*cue,391,217,cue>.53,-.075*cue);
  if(m===0){
    // A solid gold cutout drops out from under the pale cloud.
    const u=go(t,.28,.46);
    prop('bolt',610-34*u,92+92*u,1.28,.04,windowed(t,.27,.76,.065));
  }else if(m===1){
    for(let i=0;i<2;i++){
      const u=phase(t,.24+i*.2,.75+i*.2);
      prop('thunder',311+224*u,198-59*sin(u*PI)+20*i,1.08,-.08+.38*u,windowed(u,0,1,.18));
    }
    prop('bolt',590,163,1.32,-.05,windowed(t,.64,1.04,.08));
  }else{
    for(let i=0;i<3;i++){
      const age=t-moves[m][4][i];
      const y=80+go(age,-.12,0)*82;
      prop(i===1?'fork':'bolt',foes[i][1]+[6,0,31][i],y,i===1?.93:1.28,i===2?.07:0,windowed(age,-.12,i===1?.35:.28,.08));
    }
  }
}
// Plant the actor. A short preparation and one held pose cue the blow.
// Use only the original idle frame if its painted action would show the wrong tool.
function planted(id,t,hit,x=190,size=198,pose=true,opacity=1){
  const age=t-hit;
  const wind=go(age,-.38,-.22)-go(age,-.22,-.08);
  const push=go(age,-.2,-.04)-go(age,.08,.32);
  actor(id,x,391,size,pose&&age>=-.18&&age<.16,.045*push-.038*wind,0,opacity);
}
// Anchor every melee prop to the recipient's torso. Pass the live target tuple
// and mirror the canvas for attacks from the right, including future Part 3 moves.
function impact(kind,t,hit,[,x,y]=foes[0],mirror=false){
  const frame=Math.round(t*24)-Math.ceil(hit*24-.0001);
  if(frame < -7 || frame > 7)return;
  const blunt=kind==='club';
  const fall=go(frame,blunt?-5:-4,0);
  const stop=go(frame,1,5);
  const alpha=windowed(frame,-7,7,3);
  place(x,y-72,0,1,alpha);
  if(mirror)g.scale(-1,1);
  if(kind==='sword'||blunt){
    // The ink stroke follows the tip around the grip and stops at contact.
    const angle=-1.05+1.55*fall-.11*stop+(blunt?-.22:0);
    place(-81,-19+fall*13,angle,1.04);
    if(frame>=-3&&frame<=3){
      place(0,0,blunt?0:-.24,1);
      prop('sweep',73,-59,1,0,windowed(frame,-3,4,2));
      g.restore();
    }
    prop(kind,61.5,-12);
    g.restore();
  }else{
    // A block, jab, shield bash or bite has a short straight contact.
    const u=go(frame,-4,0)-.36*stop;
    prop(kind,-55+54*u,-27+25*u,kind==='fist'?1.48:1,-.28+.37*u,go(frame,-5,-3));
  }
  g.restore();
}
function staff(t){
  const hit=moves[3][4][0];
  planted('kurent',t,hit,186,211);
  impact('club',t,hit);
}
function dancer(t,beats,x,y,size){
  const stride=beats[1]-beats[0];
  const count=(t-beats[0])/stride;
  const on=go(t,0,.14)*(1-go(t,beats.at(-1),beats.at(-1)+.32));
  const sway=cos(PI*count)*on;
  const hop=sin(PI*count)**2*on*size*.14;
  const angle=sway*.145;
  actor('kurent',x-sway*9,y,size,false,angle,hop);
  const f=count-Math.floor(count);
  const beat=windowed(f,0,.65,.16)*on;
  if(beat<=0)return;
  for(const sign of [-1,1]){
    const distance=size*(.35+.12*f);
    prop('vibration',x+distance*sign,y-hop-size*.31+sign*angle*distance,size/212*(.88+.12*beat),angle,beat,sign<0);
  }
  prop('kick',x-47*sway,y+4,size/255,-sway*.27,beat,sway<0);
}
// Each note is carried along a short arc from waist height to a specific foe.
function melody(m,t){
  const starts=moves[m][3],hits=moves[m][4];
  for(let i=0;i<3;i++){
    const start=starts[i],end=hits[i], [,x,y]=foes[i];
    for(let k=0;k<2;k++){
      const f=phase(t,start+k*.135,end+k*.135);
      if(f<=0||f>=1)continue;
      const u=1-(1-f)**1.17;
      const height=(119+i*24-k*46)*arch(u);
      const px=205+(x-203)*u,py=320+(y-409)*u-height+13*sin(PI*u*4+i);
      prop(['carmine','indigo','pair','ochre','indigo','carmine'][i*2+k],px,py,(k?.84:1.12)*(.6+.4*go(f,0,.18)),.25*sin(f*PI*3+i)-.1,windowed(f,0,1,.12));
    }
  }
}
function winter(t){
  // The snowman slips below the snow line like a sliding stage flat.
  const melt=go(t,.91,1.72),up=go(t,0,.32);
  g.save();g.beginPath();g.rect(345,205,158,183);g.clip();
  prop('snowman',434,453-123*up+122*melt,1.1,-melt*.22);
  prop('sprig',432,420-58*go(t,1.42,2),1.2,0,1-go(t,2.45,2.75));
  g.restore();
  prop('snow',434,388,1-.38*melt,0,windowed(t,0,2.75,.22));
}
function wind(m,t,front){
  if(!front&&m!==8)return;
  const blowing=t>.16&&t<moves[m][2]-.45;
  if(front)actor('stribog',188,392,215,blowing,blowing?.045:0);
  const passes=m===6?1:2;
  for(let i=0;i<passes;i++){
    const f=phase(t,.2+i*.45,m===8?1.78+i*.43:1.36+i*.45);
    const a=windowed(f,0,1,.18);
    if(!a)continue;
    if(!front){
      prop('wave',285+700*f,354-49*arch(f),1.31-i*.29,-.06,a);
      continue;
    }
    const x=296+672*f,y=218+22*sin(f*PI*2-i)-38*i;
    const k=m===6?.92:m===7?1.08:1.24;
    prop(i||m===6?'curl':'gust',x,y,k*(.65+.33*go(f,0,.23)),.26*cos(f*PI*2-i),a);
    for(let j=0;j<4;j++){
      const r=f*PI*2.7+j*1.72;
      prop(j===1?'russet':'leaf',x+54*cos(r)+j*23-63,y+71*sin(r),.85+.22*(j%2),r,a);
    }
  }
}
function draw(m,t){
  // Separate, held exposures give the cast a paper theatre cadence.
  if(t<moves[m][2])t=Math.floor(t*24+.0001)/24;
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(art.town,0,0,996,487,0,0,1000,460);
  g.fillStyle='#36243a32';g.fillRect(0,0,1000,327);
  if(part3)return thirdScene(m,t);
  if(part2)return secondScene(m,t);
  if(m<3)lightning(m,t,false);
  if(m>=9)partScene(m,t,false);
  else if(m>=6)wind(m,t,false);
  for(let i=0;i<3;i++)enemy(i,m,t);
  if(m<3)lightning(m,t,true);
  else if(m===3)staff(t);
  else if(m<=5){
    if(m===5)winter(t);
    dancer(t,moves[m][3],189,393,208);
    melody(m,t);
  }else if(m<9)wind(m,t,true);
  else partScene(m,t,true);
}
