'use strict';
// Extra cast for the first full programme. Leave the original nine-study link intact.
const part3=window.packedArt?!!window.packedArt.lintvern:new URLSearchParams(location.search).get('part')==='3';
const part1=!part3&&(window.packedArt?!!window.packedArt.svarog:new URLSearchParams(location.search).get('part')==='1');
// Card, move, English caption, seconds, sounds and damage reactions.
const programme=[
  ['svarog','Svarog',[
    ['kladivo','Kladivo','Hammer strike',1.45,[.34,.66],[.66]],
    ['kovani-scit','Kovani ščit','Forged shield',1.95,[.34,.69,1.02],[.69]],
    ['nebeska-kovacnica','Nebeška kovačnica','Celestial forge',2.45,[.48,.89,1.25],[.89]]]],
  ['mokos','Mokoš',[
    ['kapljica','Kapljica','Healing drop',1.73,[.28,.72,1.15],[.72]],
    ['vir','Vir','Spring water',2.12,[.24,.53,.85,1.25],[.85]],
    ['materina-roka','Materina roka','Thread of life',2.65,[.34,.75,1.13,1.55,1.9],[.75]]]],
  ['veles','Veles',[
    ['kacji-pik','Kačji pik','Serpent bite',1.54,[.29,.65],[.65]],
    ['medvedja-sapa','Medvedja šapa','Bear paw',1.72,[.27,.67],[.67]],
    ['korenine-sveta','Korenine sveta','World roots',2.42,[.34,.82,1.1,1.38],[.82,1.1,1.38]]]],
  ['dazbog','Dažbog',[
    ['zarek','Žarek','Sunbeam',1.43,[.28,.64],[.64]],
    ['jutranja-zarja','Jutranja zarja','Daybreak',2.17,[.3,.73,.96,1.32],[.96]],
    ['soncni-voz','Sončni voz','Sun chariot',2.61,[.32,.68,1.12,1.46,1.78],[1.12]]]],
  ['kresnik','Kresnik',[
    ['ognjeni-mec','Ognjeni meč','Fire sword',1.54,[.27,.53],[.53]],
    ['kresna-strela','Kresna strela','Chained fire',1.85,[.28,.7,1.02],[.7,1.02]],
    ['kresna-moc','Kresna moč','Renewal by fire',2.45,[.48,.69,.9,1.52,1.8],[.48,.69,.9]]]],
  ['zeleni-jurij','Zeleni Jurij',[
    ['popek','Popek','First bud',1.75,[.25,.67,1.04],[.67]],
    ['brstenje','Brstenje','Birch in bloom',2.15,[.25,.54,.79,1.05,1.37],[.79]],
    ['jurjevo','Jurjevo','Spring procession',2.76,[.27,.62,.91,1.25,1.6,1.94],[.91]]]],
  ['lepa-vida','Lepa Vida',[
    ['hrepenenje','Hrepenenje','Longing',1.73,[.27,.63],[.87]],
    ['morska-pena','Morska pena','Sea foam',2.08,[.21,.56,.89],[.89]],
    ['pesem-z-obale','Pesem z obale','Song from shore',2.64,[.22,.58,.94,1.32,1.64],[.94]]]]
];
if(part1||part3)paintProgramme();
function paintProgramme(){
  const sun='#ed9522',iron='#615049',olive='#8b992b',aqua='#60acbf';
  const circle=(p,x,y,r,color,edge=ink,width=3)=>p('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 1 '+r*2+' 0a'+r+' '+r+' 0 1 1 -'+r*2+' 0',color,edge,width);
  function radial(c,n,draw){
    for(let i=0;i<n;i++){c.save();c.rotate(i*2*Math.PI/n);draw(i);c.restore()}
  }
  for(const name of ['shield','wheel','sun']){
    paint(name,144,144,(p,s,c)=>{
      c.translate(72,72);
      if(name==='shield'){
        circle(p,0,0,66,'#956742');circle(p,0,0,55,iron);
        radial(c,14,()=>circle(p,0,60,2.7,'#f3bf78',ink,1));
      }
      if(name==='wheel'){
        circle(p,0,0,65,red);circle(p,0,0,56,gold);circle(p,0,0,48,'#81351d');
        radial(c,10,()=>p('M-3 10L-5 47H5L3 10Z',sun,ink,2));
        circle(p,0,0,16,gold);circle(p,0,0,6,red);return;
      }
      if(name==='shield')c.scale(.7,.7);
      radial(c,10,()=>p('M-10 -28Q-18 -44 -8 -55Q-6 -44 1 -46Q10 -49 5 -67Q22 -55 10 -30Z',sun,'#612f12',2.6));
      circle(p,0,0,34,gold);circle(p,0,0,26,'#ffb62b','#df7620',2);
      s('M-21 -10Q-13 -23 3 -23',cream,4);
    });
  }
  paint('anvil',163,85,(p,s)=>{
    p('M7 6H157Q144 29 112 32L108 51L132 75H35L56 52L49 35L14 27Z',iron);
    p('M7 6H157L151 16H11Z','#93715e');s('M54 68L67 55L63 37L97 37','#c09270',4);
    p('M29 73H139V81H29Z','#815030');
  });
  paint('iron',88,38,(p,s)=>{
    p('M3 9L75 4L85 28L13 34Z','#df5021');p('M13 16L74 10L81 24L16 29Z',gold,null);
    s('M17 20L66 15',cream,4);
  });
  paint('rays',100,55,(p,s)=>{
    for(let i=0;i<5;i++){
      const a=i*.57-1.14,x=Math.sin(a),y=Math.cos(a);
      p('M'+(50+12*x-3*y)+' '+(54-12*y-3*x)+' L'+(50+48*x)+' '+(54-48*y)+' L'+(50+12*x+3*y)+' '+(54-12*y+3*x)+'Z',gold,ink,2);
    }
  });
  paint('beam',300,76,(p,s)=>{
    p('M5 38L291 4L295 70Z','#ffdf72','#c88521',2.5);
    p('M5 38L291 24L293 53Z','#ffefae',null);
  });
  paint('cart',240,104,(p,s)=>{
    p('M8 9Q32 37 108 33Q134 41 156 7Q158 49 139 60L229 34L234 42L127 80H42Z',red);
    s('M15 19Q86 61 146 28M88 73L135 67',gold,6);
    s('M119 51Q124 62 136 48M152 19L230 25',cream,3.8);
  });
  paint('pony',149,131,(p,s)=>{
    p('M36 58Q14 39 5 61Q18 57 8 85Q25 89 36 61 M77 52Q79 13 113 12L96 42Z','#dda564');
    p('M35 64L57 89L28 114L38 120L72 94L72 73L91 70L114 96L111 114L126 113L129 93L103 62Z','#bc8b5a');
    p('M37 50Q47 42 79 48Q94 39 103 20L102 5L114 13L123 6L122 19L144 39Q147 52 132 49L114 41L105 63L135 66L143 89L131 90L123 78L88 82L58 78L42 95L16 98L11 87L31 82Q21 61 37 50Z','#ffefcc');
    s('M100 25L115 35L133 28M89 46L107 55M75 48L74 78','#9b321f',5);
    circle(p,118,26,2,ink);circle(p,99,51,6,gold);
    s('M13 89L16 95M33 114L38 117M115 113L122 113M135 89L140 88',ink,6);
  });
  for(const [id,col] of [['bead',aqua],['venom','#92aa30']]){
    paint(id,42,58,(p,s)=>{
      p('M21 3C18 17 4 25 4 37A17 17 0 1 0 38 37C38 24 26 17 21 3Z',col);
      s('M17 25Q9 35 15 42','#fff2c9',4);
    });
  }
  paint('spring',170,111,(p,s)=>{
    p('M6 97Q9 61 36 67Q50 12 96 16Q145 7 162 89Z','#b69266');
    p('M86 89Q102 17 153 38L164 92Z','#d4b481');
    p('M34 91Q45 57 18 73Q25 45 63 58L70 93Z','#e5c498');
    p('M104 39Q81 13 69 83C-15 80 4 110 89 106Q173 104 126 86L91 82Q88 46 104 39Z','#408299');
    s('M94 41Q79 53 80 84M71 88Q37 90 61 96Q96 100 117 93','#cce9d9',5);
  });
  paint('rainbow',360,149,(p,s)=>{
    for(let i=0;i<5;i++){
      const r=177-i*12;
      p('M'+(180-r)+' 146Q180 '+(-139+24*i)+' '+(180+r)+' 146L'+(168+r)+' 146Q180 '+(-115+24*i)+' '+(192-r)+' 146Z',[red,sun,'#ffdb67','#79883b','#5b8b9b'][i],null);
    }
  });
  paint('dawn',372,146,(p,s,c)=>{
    for(let i=0;i<4;i++){
      const top=5+23*i;
      p('M3 141Q105 '+top+' 213 '+top+'Q312 '+top+' 369 141Z',['#ce7062','#f08d53','#f5ae56','#fbc860'][i],null);
    }
    circle(p,201,112,29,'#ffe287',null);
    p('M3 143L65 95L119 115L193 89L247 119L297 100L369 143Z',blue,ink,2);
    p('M131 112L193 89L243 118L204 103L211 114L191 100L176 110L179 103Z',cream,null);
    s('M24 142Q127 116 171 142T349 142','#727736',5);
  });
  paint('thread',221,88,(p,s)=>{
    const d='M6 12C21 106 88 104 107 49S193 -8 214 47';
    s(d,ink,10);s(d,cream,6);
  });
  paint('heart',56,52,(p,s)=>{
    p('M28 49Q-9 24 8 8Q18 0 28 13Q39 -1 49 11Q60 28 28 49Z',red);
    s('M12 20Q12 11 19 13',cream,3);
  });
  paint('paw',109,107,(p,s,c)=>{
    p('M53 40C32 40 30 63 14 73Q3 100 33 97Q56 90 76 98Q112 102 95 71C78 56 74 40 53 40Z','#914520');
    s('M26 85Q33 74 47 62','#da8b42',5);
    for(let i=0;i<4;i++){
      c.save();c.translate(16+25*i,i===0||i===3?39:23);c.rotate((i-1.5)*.24);
      p('M-8 -3Q0 -32 7 -3Z',cream,ink,2);
      p('M-9 0Q-4 -14 5 -9Q17 5 3 14Q-7 19 -9 0Z','#b66630');c.restore();
    }
  });
  paint('serpent',205,72,(p,s)=>{
    p('M3 40C41 51 39 -5 82 23S126 28 147 16Q168 3 187 26Q184 34 162 31C126 39 114 75 78 45S43 57 3 40Z',olive);
    s('M35 42Q55 23 72 35T105 50Q127 47 148 31','#f3cd55',4);
    circle(p,168,18,3,ink);
    s('M181 30L193 34L201 31M193 34L200 41',red,3);
  });
  paint('roots',200,96,(p,s)=>{
    p('M4 83Q25 50 53 51Q77 50 81 20L74 3L97 25L116 6L111 35Q143 35 158 15L151 42Q176 48 195 78L165 62L176 87L136 56L112 58Q98 66 109 88L87 62L63 69L42 89L46 71Z','#996038');
    s('M23 70Q74 58 89 45L85 71M114 43Q153 46 173 62M98 37L107 21','#e7ad6e',4);
  });
  paint('blaze',79,110,(p,s)=>{
    p('M41 106C3 105 -5 70 17 40Q13 61 28 61Q51 38 25 5Q64 15 56 52Q72 44 66 27Q93 73 59 99Z','#ce3515');
    p('M41 101Q16 91 19 65L34 73Q54 59 45 29Q68 48 57 75L68 62Q66 96 41 101Z','#ff9620',null);
    p('M37 96Q28 85 43 68Q60 89 37 96Z','#fff2a1',null);
  });
  paint('fireline',164,48,(p,s)=>{
    const d='M8 25Q20 4 34 25T61 25T89 25T116 25T155 25';
    s(d,ink,17);s(d,'#d94615',14);s(d,'#ffca28',7);
  });
  paint('branch',196,96,(p,s)=>{
    const d='M6 87Q75 43 187 35M65 56L78 15M110 46L151 80M129 43L158 9M44 69L42 36';
    s(d,ink,8);s(d,'#e2c38d',4);
    s('M27 73l3 5M85 47l3 6M117 40l3 5M144 32l-5 -3',ink,2);
  });
  paint('bud',46,74,(p,s)=>{
    p('M19 69Q18 50 28 33Q43 51 19 69 M18 62Q-4 58 5 40L20 52Z',olive);
    p('M23 45Q1 23 25 4Q51 26 23 45Z',gold);s('M24 13Q12 25 22 37',cream,4);
  });
  paint('foam',127,68,(p,s)=>{
    p('M5 58Q40 52 45 32Q53 2 88 8C130 14 127 61 90 52Q74 44 87 36Q88 48 102 40C112 27 91 19 80 34Q68 69 5 58Z','#5197a4');
    p('M26 51Q41 35 38 26Q41 15 56 15Q65 0 80 7Q97 0 107 12Q123 14 119 35Q107 40 98 29Q85 24 79 35Q71 28 64 42Q48 38 26 51Z','#ffedcd',blue);
    circle(p,27,24,6,cream,blue);circle(p,15,37,4,cream,blue);
  });
  paint('gull',68,35,(p,s)=>{
    p('M3 10Q19 3 34 20Q46 1 65 6Q43 10 34 31Q25 16 3 10Z',cream,blue,2);
  });
}

// Held drawings cross the space between cast members. Keep travel separate from hits.
function fly(id,t,start,end,x,y,tx,ty,height,size=1,spin=0,angle=0){
  const u=phase(t,start,end);
  if(u===0||u===1)return;
  prop(id,x+(tx-x)*u,y+(ty-y)*u-height*arch(u),size,angle+spin*u,windowed(u,0,1,.1));
}
function pivot(m,t,id,x=184,angle=.06){
  const pose=go(t,.06,.26)-go(t,moves[m][2]-.56,moves[m][2]-.22);
  actor(id,x+pose*8,390,212,pose>.53,pose*angle);
}
function friend(t,revive,who='perun'){
  const up=go(t,1.08,1.61);
  const tilt=revive?1.41*(1-up):.27*(1-go(t,.65,1.04));
  actor(who,revive?40+62*up:102,391,212,false,tilt);
}
function sign(id,x,y,age,duration=1,k=1){
  const alpha=windowed(age,0,duration,.13);
  prop(id,x,y-28*go(age,0,duration),k*(.74+.26*go(age,0,.15)),.1*sin(age*7),alpha);
}
function forge(m,t){
  const hit=moves[m][4][0],strike=m===11?.48:.34;
  if(m===9){
    planted('svarog',t,hit,183,214);
    impact('club',t,hit);
    sign('shield',296,321,t-hit-.05,.72,.64);
    return;
  }
  const down=go(t,strike-.12,strike)-go(t,strike+.23,strike+.45);
  const hot=windowed(t,.08,strike+.76,.17);
  if(m===11){
    cloud(380,t,.04,2.1,1.1,true);
    for(let i=0;i<5;i++)prop('rays',338+i*36,119+18*sin(i),.34,0,windowed(t,.19+i*.04,1.67,.2));
  }
  actor('svarog',181,390,214,down>.54,down*.02-(1-down)*.065*hot);
  prop('anvil',272,419-35*hot,1,0,hot);
  prop('iron',268,346,.86,0,windowed(t,.11,strike+.16,.09));
  prop('rays',286,318,.9,.32,windowed(t,strike-.03,strike+.3,.07));
  fly(m===11?'sun':'iron',t,strike,hit,285,340,564,314,77,m===11?.68:.8,PI*1.35);
  const a=windowed(t,strike+.06,moves[m][2]-.04,.24),r=go(t,strike+.06,strike+.63);
  prop('shield',289+47*r,358-r*73,[.59,.88,1.17][m-9]*(.46+.54*r),-.55*(1-r),a);
  if(m===11){
    prop('sun',353,290-138*r,.61,.8*r,a);
    for(const s of [-1,1])prop('shield',339+s*75*r,359-r*38,.51,s*.19,a);
  }
}
function water(m,t,front){
  const third=m===14,hit=moves[m][4][0],end=moves[m][2];
  if(!front){
    if(third)prop('rainbow',285,218-117*go(t,.23,1.15),1.42,0,windowed(t,.2,2.48,.35));
    friend(t,third);
    return;
  }
  pivot(m,t,'mokos',302,-.04);
  fly('bead',t,.23,hit,353,231,556,309,62,.93,1);
  prop('foam',554,327,.63,-.18,windowed(t,hit-.05,hit+.38,.12));
  if(m===12)fly('bead',t,hit,1.22,554,302,88,284,163,1.02,-.64);
  if(m===13){
    const show=windowed(t,.19,1.95,.28);
    prop('spring',401,424-64*show,1,0,show);
    for(let j=0;j<4;j++)fly('bead',t,.41+j*.16,1.06+j*.16,399,341,88,282,172,.55+j*.06,-1);
  }
  if(third){
    const sew=windowed(t,.6,1.84,.22);
    prop('thread',194,307-99*sew,1.12,-.14,sew);
    fly('rays',t,.64,1.36,308,232,99,231,39,.63,1.3);
    for(let j=0;j<3;j++)sign('sprig',52+j*50,405,t-1.42-j*.12,.72,.72);
  }
  sign('heart',102,179,t-(third?1.27:.89),third?1.12:.8,.94);
}
function wild(m,t,front){
  if(!front){
    if(m===17)for(let i=0;i<3;i++){
      const u=windowed(t,.25+i*.26,2.22,.25);
      prop('roots',550+151*i,414-63*u,1.19,i*.07,u,i===1);
    }
    return;
  }
  pivot(m,t,'veles');
  if(m===15)fly('serpent',t,.2,.77,271,211,545,302,31,1,.32,-.06);
  if(m===16){
    const down=go(t,.43,.67),a=windowed(t,.13,1.12,.18);
    prop('paw',347+179*go(t,.15,.65),149+184*down,1.12,-.57+.66*down,a);
    prop('rays',594,251,1,.45,windowed(t,.62,.99,.09));
  }
  if(m===17){
    for(let i=0;i<4;i++){
      const u=windowed(t,.16+i*.18,1.65+i*.12,.22);
      prop('roots',337+i*125,397-15*u,.82,.04,u,i%2);
    }
    for(let i=0;i<3;i++){
      const [,x,y]=foes[i],u=windowed(t,.64+i*.28,2.18,.19);
      prop('serpent',x,y+5-43*u,.83,-.12,u,i===1);
    }
  }
  moves[m][4].forEach((hit,i)=>sign('venom',foes[i][1]+34,foes[i][2]-160,t-hit,.78,.85));
}
function ray(x,y,tx,ty,w,alpha){
  if(!alpha)return;
  place(x,y,Math.atan2(ty-y,tx-x),1,alpha);
  g.drawImage(props.beam,0,-38*w,Math.hypot(tx-x,ty-y),76*w);
  g.restore();
}
function sunshine(m,t,front){
  const hit=moves[m][4][0],u=go(t,.12,hit);
  const x=m===18?466:m===19?401:45+t*367;
  const y=m===18?104:m===19?240-126*u:111-29*sin(PI*t/2.6);
  const a=windowed(t,.02,moves[m][2]-.12,.31);
  if(!front){
    if(m===19){
      prop('dawn',401,y+45,1.22,0,a);
    }
    prop('sun',x,y,m===18?.79:1.04,t*.64,a);
    if(m===20){
      const step=sin(t*16);
      prop('pony',x+151,y+26-step*6,.94,.06,a);
      prop('cart',x+46,y+22,.91,.03,a);
      prop('wheel',x-11,y+49,.61,t*5,a);
      prop('cloud',x+45,y+121,1.36,0,a);
    }
    return;
  }
  pivot(m,t,'dazbog');
  if(m===18)fly('sun',t,.14,.53,253,278,x,y,39,.4,1.2);
  ray(x,y+21,529,277,m===18?.68:.92,windowed(t,hit-.22,hit+.35,.155));
  if(m!==18){
    fly('sun',t,hit,hit+.53,x,y,174,152,45,.51,1.42);
    sign('sun',178,151,t-hit-.4,.78,.44);
  }
}
function bonfire(m,t){
  if(m===21){
    const hit=moves[m][4][0];
    planted('kresnik',t,hit,186,217);
    impact('sword',t,hit);
  }else{
    pivot(m,t,'kresnik');
    if(m===22){
      for(const [x,y,tx,ty,start,end] of [[253,350,566,325,.24,.71],[566,325,718,281,.71,1.03]]){
        const f=phase(t,start,end);
        prop('fireline',x+(tx-x)*f,y+(ty-y)*f-60*arch(f),1,-.8+1.54*f,windowed(f,0,1,.21));
      }
    }else{
      // Show one later wound and the response. The restoring flame faces the hero.
      impact('fangs',t,1.52,['kresnik',188,391],true);
      prop('rays',213,270,.84,.27,windowed(t,1.45,1.74,.06));
      sign('heart',205,277,t-1.68,.74,1.15);
    }
  }
  moves[m][4].forEach((hit,i)=>{
    const [,x,y]=foes[i],a=windowed(t,hit-.07,hit+.79,.14);
    prop('blaze',x+26,y-28-15*a,.85+.05*sin(18*t),.1*sin(t*12),a);
  });
}
function springtime(m,t,front){
  const hit=moves[m][4][0],last=moves[m][2];
  if(!front){
    friend(t,m===26,'kurent');
    return;
  }
  pivot(m,t,'zeleni-jurij',300,-.055);
  fly('leaf',t,.2,hit,392,208,572,314,33,1.52,3.8);
  if(m===24){
    fly('bud',t,.24,1,378,230,93,307,137,.96,-.95,.72);
    sign('sprig',89,301,t-.86,.83);
  }else{
    const b=windowed(t,.14,last-.08,.32);
    prop('branch',444,166-42*b,1.23,-.27*b,b);
    for(let j=0;j<8;j++){
      const f=go(t,.26+j*.109,.5+j*.109);
      const [x,y]=[[347,146],[373,112],[413,140],[456,170],[439,130],[458,84],[491,122],[521,104]][j];
      prop('leaf',x+40,y-25,1.03*f,j%2?-.61:1.2,b);
    }
    for(let i=0;i<(m===26?8:3);i++)sign('sprig',32+i*55,413,t-.65-i*.115,1.09,.75+i%2*.25);
    for(let i=0;i<3;i++)fly('leaf',t,.4+.16*i,1.04+.16*i,436,108,91,285,58,1,3+i);
  }
  sign('heart',102,179,t-(m===26?1.36:.78),.81,.88);
}
function aria(m,t){
  const last=moves[m][2];
  pivot(m,t,'lepa-vida',188,-.065);
  const u=windowed(t,.19,last-.35,.18);
  prop('rays',252,224,.55,1.43,u);
  if(m===28){
    const f=phase(t,.22,1.16);
    prop('foam',237+380*f,361-18*sin(f*PI),1.25,-.06,windowed(f,0,1,.16));
  }
  if(m===29)for(let j=0;j<3;j++)fly('gull',t,.2+j*.24,1.82+j*.22,260,197,958,135+22*j,91-j*16,.85,.39,-.23);
  for(let i=0;i<(m===29?5:m===28?3:2);i++){
    const start=moves[m][3][i],end=Math.min(last-.04,start+.66+.12*i);
    const f=phase(t,start,end),idx=m===29?Math.min(2,i):0;
    const [,x,y]=foes[idx];
    const px=222+(x-222)*f,py=220+(y-313)*f-74*arch(f)+18*sin(PI*3*f+i);
    prop(['indigo','pair','carmine','ochre','indigo'][i],px,py,1.02,.16*sin(7*f),windowed(f,0,1,.13));
  }
}
function partScene(m,t,front){
  const perform=[forge,water,wild,sunshine,bonfire,springtime,aria][Math.floor(m/3)-3];
  if(front||perform===water||perform===wild||perform===sunshine||perform===springtime)perform(m,t,front);
}
function partSound(m,i,now,envelope){
  const group=Math.floor(m/3)-3;
  const pitches=[
    [205,142,392],[523,659,784,880,1046],[147,73,98,82],[330,415,494,659,830],
    [165,98,147,98,440],[587,740,880,740,988,1175],[392,494,440,523,659]
  ];
  const base=pitches[group][i],soft=[1,3,5,6].includes(group);
  const ratios=group===0?[1,2.74,4.16,6.12]:[1,2,3];
  ratios.forEach((ratio,n)=>{
    const osc=audio.createOscillator(),freq=base*ratio;
    osc.type=group===2?'triangle':'sine';
    osc.frequency.setValueAtTime(freq*(soft?.965:1.1),now);
    osc.frequency.exponentialRampToValueAtTime(freq*(soft||group===0?1:.53),now+(soft?.085:.19));
    if(group===6){
      const lfo=audio.createOscillator(),v=audio.createGain();v.gain.value=freq*.008;
      lfo.frequency.value=5;lfo.connect(v);v.connect(osc.frequency);lfo.start(now);lfo.stop(now+.92);
    }
    envelope(osc,(soft?.25:.35)/(1+n*1.35),[.47,.65,.36,.67,.29,.49,.9][group],group===6?.084:soft?.021:.003);
  });
  if(!soft){
    const len=group===4?.41:.18,buf=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate);
    const data=buf.getChannelData(0);let smooth=0;
    for(let j=0;j<data.length;j++)data[j]=smooth=.64*smooth+.36*(Math.random()*2-1);
    const src=audio.createBufferSource();src.buffer=buf;envelope(src,.46,len);
  }
}
