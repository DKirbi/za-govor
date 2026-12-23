'use strict';
// Flat ornaments on the same double-resolution, dry-grain stock as Part 1.
if(part3){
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
