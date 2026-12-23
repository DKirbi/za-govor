// ============================================================ the painted props of the battle animations (Codex, PR #87)
// Flat shapes with a dark outline and a little fixed grain, as cut from a painted board: weapons, clouds, notes, flames.
// Taken over from docs/art-benchmarks/folk-motion (props.js, part1.js, part2-art.js, part3-art.js), where they are drawn
// and explained; pieces only heroes who are not in the game use stay there. Each prop is painted once, the first time a
// scene needs it (stageProp), at twice its size. src/stage.js moves them.
const STAGE_PROPS = (() => {
const defs = {}, done = {};
const ink='#4c2b1d', cream='#ffe6b6', gold='#ffc634', red='#b93419', blue='#48647a';
const paint = (name, w, h, draw) => { defs[name] = { w, h, draw }; };
function sheet(name) {
  if (done[name]) return done[name];
  const { w, h, draw } = defs[name], c0 = document.createElement('canvas'), c = c0.getContext('2d');
  c0.width = w * 2; c0.height = h * 2; c.scale(2, 2); c.lineJoin = c.lineCap = 'round';
  const path = (d, color, edge = ink, weight = 2.8) => { const p = new Path2D(d);
    if (color) { c.fillStyle = color; c.fill(p); } if (edge) { c.strokeStyle = edge; c.lineWidth = weight; c.stroke(p); } };
  draw(path, (d, color, width) => path(d, null, color, width), c);
  c.globalCompositeOperation = 'source-atop';   // a sparse, fixed dry-brush grain
  let seed = 23; const roll = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < w * h * .125; i++) { c.fillStyle = i % 2 ? '#66350819' : '#fff3c723'; c.fillRect(roll() * w, roll() * h, roll() * 6 + .6, .3 + roll() * .8); }
  return done[name] = c0;
}
for(const [id,color,light] of [['carmine',red,'#f78140'],['ochre','#e9a226',cream],['indigo','#345977','#92cbd1']]){
  paint(id,48,59,(p,s)=>{
    const d='M25 42Q21 39 15 41C2 45 4 57 16 55Q30 53 30 43L30 20Q42 22 41 34C50 19 35 15 31 5L25 5Z';
    s(d,'#fbe4b7',7);p(d,color);
    s('M11 49Q13 45 18 45 M28 10L28 17',light,2.4);
  });
}
paint('pair',65,60,(p,s)=>{
  const d='M20 43C7 40 0 52 9 56Q24 59 26 45L26 23L52 16L52 36C41 33 33 45 41 49Q57 52 58 38L58 5L20 14Z';
  s(d,cream,7);p(d,red);s('M24 17L54 10 M10 50L14 47 M42 43L46 40','#ff9943',2);
});
paint('vibration',52,66,(p,s)=>{
  for(let i=0;i<3;i++){
    const x=6+13*i,y=17-6*i;
    const d='M'+x+' '+y+' Q'+(x+17+i*4)+' 33 '+x+' '+(66-y);
    s(d,'#562b1f',8);s(d,[gold,'#f17921',red][i],5);
  }
});
paint('kick',48,22,(p,s)=>{
  s('M4 20Q16 3 35 14 M12 9Q29 -3 45 9',ink,3.8);
});
// The same two cutouts serve both sides of the stage. Grip at (16, 44).
paint('sword',155,64,(p,s)=>{
  p('M27 37Q100 43 149 5Q126 54 28 56Z','#a0b7bc',ink,4);
  s('M41 49Q100 49 134 24','#fff5d0',5);
  p('M5 38L29 37L29 52L4 53Z','#995427');
  p('M25 25L33 24L36 59L26 60Z',gold);
  p('M4 35L12 37L12 53L4 56Z',gold);
});
paint('club',155,64,(p,s)=>{
  p('M5 37Q54 36 111 19Q141 10 148 23Q154 37 144 54Q138 62 110 56Q69 48 6 52Z','#c77a2c',ink,4);
  p('M6 38Q84 36 137 19Q123 26 126 32L7 43Z','#ffcb63',null);
  p('M131 27Q145 11 147 32Q142 62 132 51Q125 43 131 27Z','#eda94a');
  s('M137 31L135 42M55 43Q87 40 95 36M105 44L119 46','#965029',3);
  s('M26 37L29 50M34 36L37 50',ink,3);
  p('M105 25L114 34L106 42L99 35Z',gold,ink,2);
});
paint('sweep',128,119,(p,s)=>{
  p('M6 4Q111 31 119 112Q94 46 6 4Z','#fff2c4',ink,3);
  s('M76 11Q109 31 120 62',cream,5);
  s('M76 11Q109 31 120 62',ink,2);
});
paint('fangs',92,60,(p,s)=>{
  p('M4 7Q48 18 88 7L74 51L63 21Q45 26 29 21L18 51Z',cream,ink,4);
  s('M7 6Q43 17 85 6',red,5);
});
paint('bolt',74,136,(p,s)=>{
  p('M44 3H69L42 52L69 43L7 132L31 66L7 74Z',gold,'#633818',3);
  s('M48 9L17 63L31 58 M38 72L24 99','#ffeba2',3);
});
paint('fork',292,180,(p,s)=>{
  p('M142 3H174L145 44L169 37L150 61L183 91L222 99L237 126L258 130L285 174L251 144L228 138L213 110L179 106L144 78L121 120L97 128L82 155L90 119L109 112L128 75L85 86L65 105L36 111L6 149L27 98L60 90L78 73L133 60L113 65Z',gold,'#65401b',3);
  s('M148 9L125 56L145 48 M119 69L83 79L64 98 M174 91L185 99L217 105','#ffed9d',3);
});
paint('thunder',128,63,(p,s)=>{
  p('M4 25L62 4L58 19L122 6L53 37L55 22Z',cream);
  p('M29 52L74 33L72 45L113 37L64 60L65 47Z',gold);
});
for(const storm of [true,false]){
  paint(storm?'storm':'cloud',236,84,(p,s)=>{
    p('M4 74Q9 55 31 56Q44 27 71 38Q82 6 120 6Q148 7 162 33Q198 23 207 52Q225 52 233 74Q128 80 4 74Z',storm?'#314b60':'#edb974','#4b3730');
    p('M6 69Q18 47 39 59Q53 32 79 46Q93 10 126 12Q151 15 160 42Q190 28 204 58Q218 56 229 69Q168 60 146 69Q106 56 81 67Q31 60 6 69Z',storm?'#617d8b':'#f9d9a3',null);
    s('M52 51Q65 38 84 53Q91 32 106 26 M161 47Q183 33 196 55',storm?'#8aa2a6':'#fff0c6',4);
  });
}
paint('rain',180,107,(p,s)=>{
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=21+34*i+8*(j%2),y=4+j*35+i%2*4;
    s('M'+x+' '+y+'l-10 21','#385570',5);
    s('M'+x+' '+y+'l-10 21','#b2cfdb',2.4);
  }
});
paint('gust',216,98,(p,s)=>{
  p('M4 62C68 61 85 1 152 6Q195 7 210 45C178 14 147 17 111 33C66 55 43 70 4 62Z',cream,blue,3);
  p('M6 66C85 77 103 16 166 32C204 42 204 90 172 92C142 95 137 61 158 57Q176 54 175 70Q167 61 161 70C161 83 185 80 181 62C171 21 91 82 6 66Z',cream,blue,3);
  p('M18 72C84 83 102 55 146 54Q125 61 119 74Q79 94 18 72Z',cream,blue,2.6);
  s('M99 35Q138 7 175 18 M91 57Q145 29 173 44','#fff4d6',3);
});
paint('curl',112,81,(p,s)=>{
  p('M4 44C50 44 44 3 80 5C109 6 112 39 89 43C67 47 64 24 78 22Q89 22 87 30Q84 26 80 30C79 38 102 31 91 21C70 3 60 46 37 44C68 36 94 55 78 71C63 86 43 66 57 59Q64 56 65 64C77 58 60 48 36 52Z',cream,blue,3);
});
paint('wave',195,128,(p,s)=>{
  p('M3 121C48 96 24 27 97 10Q139 1 176 44Q136 30 125 64Q113 101 190 120Z','#365d74',ink);
  p('M13 109Q37 91 40 63Q60 5 113 12Q66 17 57 68Q47 107 13 109 M38 118Q86 97 79 61Q80 27 121 32Q89 38 96 71Q100 108 38 118 M91 119Q127 100 112 80Q99 41 135 44Q115 51 129 78Q140 102 177 117Z','#6994a6',null);
  p('M24 81C44 2 139 -31 187 55Q172 52 164 60Q154 43 138 52Q129 38 110 46Q97 31 82 45Q71 39 59 58Q50 53 44 74Z',cream,blue,3);
  s('M76 22Q118 0 150 28','#fff8dc',5);
});
for(const [id,color] of [['leaf','#a4a228'],['russet','#c45122']]){
  paint(id,35,23,(p,s)=>{
    p('M3 20Q6 1 31 3Q28 21 3 20Z',color,ink,2.3);s('M4 20L22 9',ink,1.8);
  });
}
paint('snowman',89,113,(p,s,c)=>{
  p('M24 64Q7 46 19 23Q44 1 62 25Q76 40 59 60Q91 75 78 104Q41 116 9 104Q-2 80 24 64Z','#ffefd1','#594431');
  p('M23 27Q14 55 44 60L32 62Q3 86 33 106L10 101Q3 83 26 64Q11 46 23 27Z','#91aab5',null);
  for(const [x,y] of [[37,35],[53,35],[43,73],[43,89]]){c.fillStyle=ink;c.beginPath();c.arc(x,y,3.8,0,Math.PI*2);c.fill()}
  p('M47 42L83 49L45 51Z','#d46425');s('M31 53Q42 60 50 55',ink,2);
  p('M16 19L26 15L25 5L53 4L56 13L69 13L69 17L16 23Z','#634333');
});
paint('snow',140,28,(p,s)=>{
  p('M3 19Q12 10 39 11Q53 2 76 9Q93 2 107 12Q131 10 137 19Q120 28 80 22Q44 29 3 19Z','#a0bac4','#52677c',2);
  p('M7 18Q27 8 39 13Q49 4 77 11Q97 5 105 13Q124 12 132 18Q113 14 92 19Q70 15 45 21Z','#fff0d3',null);
});
paint('sprig',72,52,(p,s)=>{
  p('M33 47Q27 22 5 21Q8 42 33 47 M37 47Q38 25 68 20Q63 43 37 47','#818927',ink,2.2);
  s('M36 46L34 16',ink,4);
  p('M35 11Q43 -6 47 10Q64 9 49 23Q51 38 35 27Q21 40 21 23Q6 11 22 11Q23 -5 35 11Z',red);
  p('M28 17A7 7 0 1 1 42 17A7 7 0 1 1 28 17',gold);
});
{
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
{
  const crimson='#b63521', dark='#2a4967';
  const dot=(p,x,y,r,col,edge=ink,w=2)=>p('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 1 '+r*2+' 0a'+r+' '+r+' 0 1 1 -'+r*2+' 0',col,edge,w);

  paint('salt',86,105,(p,s)=>{
    p('M26 25L15 9L35 11L43 4L54 12L70 8L59 26C98 68 83 99 51 100Q-26 104 26 25Z','#d6ae77',ink,4);
    s('M24 24L60 23M23 30L58 29',ink,4);s('M28 40Q7 71 26 83',cream,6);
    p('M29 70L44 46L60 70Z',cream);s('M51 65L56 61M54 82L58 83','#946038',3);
  });
  paint('stone',129,102,(p,s)=>{
    p('M4 63L21 23L73 6L109 22L125 63L104 90L40 98L12 87Z','#837572',ink,4);
    p('M11 61L26 27L71 10L98 22L79 48L42 45L25 69Z','#cdbca7',null);
    p('M40 95L73 77L119 62L102 87Z','#574c4a',null);
    s('M100 23L86 46L93 60L70 72M20 70L45 48L65 50','#625352',3);
  });
  paint('dust',121,44,(p,s)=>{
    p('M4 37Q9 23 25 29Q24 6 48 14Q67 -5 82 24Q107 12 117 38Z','#c39865');
    s('M27 25Q32 17 42 21M53 16Q69 6 76 25',cream,4);
  });
  paint('standard',92,161,(p,s)=>{
    p('M11 150V12H81L64 43L84 77H11Z',crimson,ink,4);
    s('M11 156V7',ink,9);s('M11 155V8','#b77536',4);
    dot(p,11,8,6,gold);
    p('M27 54L23 34L34 43L43 26L52 43L63 34L58 54Z',gold);
    s('M28 61H57',cream,4);
  });
  paint('crest',100,116,(p,s,c)=>{
    p('M5 17Q50 -6 95 17Q97 80 51 111Q2 77 5 17Z',gold,ink,4);
    p('M14 23Q50 5 86 23Q86 73 51 100Q13 67 14 23Z',dark);
    c.translate(50,49);
    for(let i=0;i<6;i++){p('M0 0Q-16 -14 0 -29Q16 -14 0 0Z',gold,ink,1.7);c.rotate(Math.PI/3)}
    dot(p,0,0,7,'#ef9722');
  });
  paint('round',98,98,(p,s)=>{
    dot(p,49,49,46,'#843721',ink,4);dot(p,49,49,39,'#793621',gold,3);
    s('M49 13V85M13 49H85',gold,5);dot(p,49,49,12,gold);
  });
  paint('cherries',80,84,(p,s)=>{
    s('M18 56Q51 46 49 6Q66 32 59 59',ink,6);
    p('M49 8Q18 2 7 20Q31 32 49 8Z','#858627');
    for(const [x,y] of [[56,62],[24,56]]){
      dot(p,x,y,17,'#ad251b',ink,3);s('M'+(x-10)+' '+(y-2)+'q2 -8 10 -8','#ff9f61',4);
    }
  });
  paint('arch',194,170,(p,s)=>{
    p('M4 163L9 92L31 34L74 10L126 5L167 43L189 163Z','#7c7368',ink,4);
    p('M36 162L47 73L86 44L119 49L145 85L157 162Z','#37262a');
    p('M18 77L37 39L78 16L114 13L91 33L60 38Z','#d4b992',null);
    s('M11 120L42 114M13 74L44 84M74 12L86 43M163 48L137 74M179 106L154 115',ink,4);
    s('M13 160H182','#584635',6);
  });
  paint('faceplate',95,121,(p,s)=>{
    p('M7 49L22 14L60 5L85 27L89 81L58 116L31 112L18 90Z','#94877a',ink,4);
    p('M12 44L27 17L60 10L79 28L48 23L34 34L31 58Z','#d8caba',null);
    s('M21 49L41 58L64 46M30 80L42 83L40 59M35 94L56 90M68 8L54 26L68 36L59 45',ink,4);
  });
  paint('trunk',182,201,(p,s)=>{
    p('M18 178L67 155L80 108L75 60L103 49L102 100L119 157L162 183L112 175L130 195L88 175L51 195L66 169Z','#a45a24',ink,4);
    s('M80 159L93 108L89 49M111 165L99 148','#e7a94c',5);
    p('M80 80Q49 112 34 85Q2 89 9 58Q-2 29 44 31Q38 6 74 15Q100 -10 125 20Q166 8 155 46Q189 54 167 78Q151 112 125 89Q90 111 80 80Z','#747425',ink,4);
    s('M22 51Q31 36 52 43Q66 18 84 33M112 40Q138 23 147 51M45 73Q62 57 74 64','#b9ac3a',7);
  });
  paint('stump',93,100,(p,s)=>{
    p('M20 25L82 26L76 65L89 91L42 85L5 96L16 65Z','#9a522a',ink,4);
    p('M16 24Q19 -7 77 13Q106 34 48 41Q15 41 16 24Z','#e7aa59');
    s('M29 24Q47 11 67 22Q71 32 42 31M44 46L36 75M59 50L63 70',ink,3);
  });
  paint('fist',53,46,(p,s)=>{
    p('M5 31L4 13L16 6Q22 1 27 6Q35 1 39 8Q46 6 46 14Q54 18 47 27L39 37L24 42L11 37Z','#e8994e',ink,3.8);
    s('M26 7L30 15M38 9L40 17M45 15L46 21M11 25Q18 15 31 22L36 26L26 31L20 30',ink,2.4);
    s('M10 15L17 11','#ffca81',3);
  });
}
{
  const plum='#583552',violet='#976283',sea='#2f758d',pale='#9cd5c9';
  paint('moon',102,101,(p,s)=>{
    p('M70 6C11 4 25 86 95 59C78 116 5 103 5 52Q10 -3 70 6Z',gold);
    s('M17 35Q8 61 34 78',cream,5);
    p('M73 11L78 25L92 29L79 33L73 46L68 33L54 29L68 25Z',cream);
  });
  paint('eye',108,69,(p,s)=>{
    p('M4 35Q49 -26 104 35Q49 93 4 35Z',cream,plum,5);
    p('M32 34A22 22 0 1 1 76 34A22 22 0 1 1 32 34Z',gold);
    p('M54 15Q37 36 54 54Q71 36 54 15Z',plum);
    s('M46 29L51 25',cream,5);
  });
  paint('lid',98,54,(p,s)=>{
    const d='M6 9Q47 59 92 9M24 26L14 38M40 33L36 48M57 33L62 48M73 26L84 38';
    s(d,cream,12);s(d,plum,6);
  });
  paint('veil',138,96,(p,s)=>{
    p('M5 22Q27 -3 58 14T132 6L120 52Q97 87 69 70T9 91Q26 54 5 22Z',plum);
    s('M16 24Q30 11 57 25T118 26M20 74Q42 47 68 60T114 49',violet,5);
    p('M57 41L67 31L82 44L71 53Z',cream);
  });
  paint('hex',134,85,(p,s)=>{
    p('M129 7C93 10 92 73 46 69C3 67 -8 19 29 9C67 -2 69 45 39 40Q56 28 36 24C9 28 32 79 74 34Q98 2 129 7Z',plum,cream,4);
    s('M21 21Q2 47 32 58M51 62Q78 60 91 33',violet,5);
    p('M84 8L89 18L100 20L88 24L84 32L79 24L69 19L80 17Z',gold);
  });
  paint('riverWheel',182,182,(p,s,c)=>{
    c.translate(91,91);
    p('M-80 0A80 80 0 1 1 80 0A80 80 0 1 1 -80 0Z',sea,ink,4);
    for(let i=0;i<4;i++){
      p('M-8 -8Q-28 -49 22 -69Q47 -80 47 -88Q54 -57 16 -45Q-5 -38 -8 -8Z',pale,blue);
      s('M-15 -28Q-7 -61 19 -68',cream,6);c.rotate(Math.PI/2);
    }
    p('M-12 0L0 -12L12 0L0 12Z',gold);
  });
  paint('river',224,61,(p,s)=>{
    p('M0 17Q28 -3 56 17T112 17T168 17T224 17V60H0Z',sea,blue);
    s('M0 17Q28 -3 56 17T112 17T168 17T224 17',cream,6);
    s('M0 34Q28 14 56 34T112 34T168 34T224 34',pale,4);
  });
  paint('talons',130,113,(p,s,c)=>{
    for(let i=0;i<3;i++){
      p('M8 4Q13 54 58 89Q16 74 5 32Z',red,ink,3);
      s('M12 32Q19 56 41 75',cream,3);c.translate(32,9);
    }
  });
  paint('crack',224,43,(p,s)=>{
    const d='M4 18L59 24L38 8L92 22L113 15L142 24L129 39L173 19L218 16';
    s(d,ink,8);s(d,'#d49150',3);
  });
  paint('spark',59,66,(p,s)=>{
    p('M30 3L38 23L56 30L39 39L29 62L20 39L3 31L21 23Z',gold);
    p('M29 15L36 31L29 46L22 31Z',cream,null);
  });
  paint('breath',241,114,(p,s)=>{
    p('M236 53C178 67 178 -3 73 6Q111 10 119 35Q77 12 30 24L66 42Q28 31 4 53Q38 48 52 65L21 83Q76 105 111 80L75 109Q135 106 156 82Q184 57 236 69Z',red,ink,4);
    p('M216 61Q180 56 140 39L150 54Q110 29 72 33L104 49Q60 39 32 55Q79 55 60 76Q85 79 132 64L108 85Q166 61 216 61Z','#ff9620',null);
    p('M183 60Q129 65 88 55L108 64L65 64Q132 78 183 60Z','#fff2ab',null);
    s('M37 78Q59 91 101 78M102 15Q137 21 148 34',gold,4);
  });
  paint('crestFire',123,73,(p,s)=>{
    p('M20 67L5 14L43 39L60 4L79 39L118 14L104 67Z',red);
    s('M23 55L31 49L45 57L60 39L76 56L91 49L102 55',gold,6);
  });
}
return { defs, sheet };
})();
