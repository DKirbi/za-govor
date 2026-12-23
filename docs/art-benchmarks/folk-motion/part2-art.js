'use strict';
const part2=window.packedArt?!!window.packedArt['martin-krpan']:new URLSearchParams(location.search).get('part')==='2';
if(part2){
  paintProgramme();
}
if(part2||part3)paintSecond();
function paintSecond(){
  const flesh='#f3af66', linen='#fce1af', crimson='#b63521', lake='#387299', dark='#2a4967';
  const dot=(p,x,y,r,col,edge=ink,w=2)=>p('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 1 '+r*2+' 0a'+r+' '+r+' 0 1 1 -'+r*2+' 0',col,edge,w);
  // A new painted two-pose dancer. Two logical 120 px panels at 2x.
  paint('urska',240,120,(p,s,c)=>{
    c.scale(.5,.5);
    for(const dance of [false,true]){
      c.save();if(dance)c.translate(240,0);
      const hand=(x,y,r)=>{
        c.save();c.translate(x,y);c.rotate(r);
        p('M-3 -7L12 -9L19 -15Q25 -15 21 -7Q40 -11 37 -5Q42 -2 35 1Q36 5 25 7L0 8Z',flesh,ink,3.8);
        s('M26 -3L36 -5M26 2L34 0',ink,1.9);c.restore();
      };
      // Shoes and crossed steps
      p('M86 180L110 183L103 218L120 227Q127 236 114 236L75 236L78 216Z','#fff2c9',ink,4);
      p('M77 217L98 225L104 217Q125 225 120 234L75 235Z','#863723',ink,4);
      c.save();if(dance){c.translate(143,187);c.rotate(-.97);c.translate(-143,-187)}
      p('M127 183L152 185L155 214L181 225Q188 235 175 235L136 235Z',linen,ink,4);
      p('M134 217L154 223L160 216Q190 224 181 234L135 235Z','#96351e',ink,4);c.restore();
      p('M94 61Q45 57 51 98Q55 113 31 130Q67 132 72 109Q76 86 99 84Z',crimson,ink,4);
      p('M86 58Q39 77 63 88Q77 94 79 75Q67 96 87 101Q106 98 102 73Z',red,ink,4);
      p('M119 76L109 45L137 53L132 75L154 96L144 131L96 127L85 86Z',flesh,ink,4);
      p('M112 17Q149 9 150 41L156 50L150 53Q151 73 131 68Q113 65 105 53Q95 37 112 17Z',flesh,ink,4);
      p('M138 22Q123 39 104 42L101 54Q85 71 74 50Q64 32 85 28Q93 4 120 7Q148 7 151 29Z','#64381e',ink,4);
      s('M87 36Q76 47 90 52M95 30Q107 9 131 17M98 39Q117 31 122 22','#a55b26',4);
      dot(p,90,59,12,crimson);dot(p,92,58,5,gold);
      p('M111 45Q96 33 100 48Q103 60 111 53',flesh,ink,3);dot(p,106,56,4,gold);
      s('M130 36Q136 32 142 36M136 57Q141 60 146 55',ink,3.2);
      if(dance)s('M132 44Q137 50 142 43',ink,3);
      else dot(p,138,43,2.7,ink);
      dot(p,126,51,5,'#df7841',null);
      // White linen and red lacing
      p('M86 77L105 67Q119 80 136 70L155 86L146 129L93 128Z',linen,ink,4);
      p('M95 80L121 99L144 79L151 95L143 127L97 127Z',dark,ink,4);
      p('M113 91L134 91L129 125L113 125Z',crimson);
      s('M115 96L131 104L115 110L129 118M131 96L115 104L129 110L115 118',cream,2.7);
      if(dance){
        hand(189,65,-.42);p('M145 83Q155 68 174 72L183 60L197 76L184 92Q160 109 146 106Z',linen,ink,4);
        s('M178 69L188 81',crimson,4);
      }else{
        hand(163,137,1.4);p('M144 82Q167 80 166 106L175 135L152 143L140 107Z',linen,ink,4);
      }
      const left=dance?13:47,right=dance?200:180;
      p('M96 121L142 122Q165 160 '+right+' 194Q124 232 '+left+' 190Q66 155 96 121Z',lake,ink,5);
      p('M103 125L67 196L43 187Z M130 127L163 199L146 205Z',dark,null);
      s('M'+(left+12)+' 185Q114 220 '+(right-10)+' 188',cream,5);
      s('M'+(left+20)+' 177Q110 208 '+(right-16)+' 180','#92cbd5',3);
      p('M114 126L141 126L154 185Q124 197 87 184Z',linen,ink,3);
      s('M96 177Q126 188 150 178M122 171L126 145',crimson,3.6);
      p('M124 162Q112 150 110 157Q113 166 124 162Q142 163 137 153Z',lake,null);
      dot(p,126,144,6,crimson);dot(p,126,144,2,gold,null);
      p('M93 118L144 118L146 129L88 128Z',crimson,ink,3);
      if(dance){
        hand(60,102,2.93);p('M103 75Q84 62 68 85L48 92L58 115L91 109Q115 89 103 75Z',linen,ink,4);
        s('M64 90L72 110',crimson,4);
      }else{
        p('M101 75Q72 64 69 102Q68 130 106 133L113 109L96 104Z',linen,ink,4);
        hand(105,119,.18);s('M97 108L91 126',crimson,4);
      }
      c.restore();
    }
  });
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
  paint('silk',198,76,(p,s)=>{
    p('M4 47Q35 8 93 37Q174 72 188 22Q193 10 170 6Q209 3 190 44Q169 86 88 58Q34 34 4 47Z','#468aa7',dark,3);
    s('M33 35Q69 32 94 48T175 54','#aadddc',5);
  });
  paint('foot',32,55,(p,s)=>{
    p('M9 34Q-3 15 10 5Q36 -3 25 28L20 34Z M10 39H23L21 50L11 51Z','#763b23',cream,2);
  });
  paint('wreath',106,113,(p,s,c)=>{
    s('M53 102Q-19 48 46 10M53 102Q125 48 60 10','#596125',7);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=52+36*Math.sin(a),y=51+39*Math.cos(a);
      c.save();c.translate(x,y);
      for(let j=0;j<5;j++){dot(p,0,-6,5,cream,ink,1.2);c.rotate(2*Math.PI/5)}
      dot(p,0,0,4,gold,ink,1);c.restore();
    }
  });
}
