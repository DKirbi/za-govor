'use strict';
// Paint each prop once on a transparent sheet. During a performance only its
// position, angle, scale and opacity change. Coordinates are local to the prop.
const props = {};
const ink='#4c2b1d', cream='#ffe6b6', gold='#ffc634', red='#b93419', blue='#48647a';
function paint(name,w,h,draw){
  const sheet=document.createElement('canvas');
  sheet.width=w*2;sheet.height=h*2;
  const c=sheet.getContext('2d');c.scale(2,2);
  c.lineJoin='round';c.lineCap='round';
  function path(d,color,edge=ink,weight=2.8){
    const p=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(p)}
    if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p)}
  }
  const stroke=(d,color,width)=>path(d,null,color,width);
  draw(path,stroke,c);
  // A sparse, fixed dry-brush grain, clipped to the cut paper.
  c.globalCompositeOperation='source-atop';
  let seed=23;
  function roll(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<w*h*.125;i++){
    c.fillStyle=i%2?'#66350819':'#fff3c723';
    c.fillRect(roll()*w,roll()*h,roll()*6+.6,.3+roll()*.8);
  }
  props[name]=sheet;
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
