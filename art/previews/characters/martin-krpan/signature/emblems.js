// Tiny painted emblems. Share these between the hero list, foil seal, reverse and training buttons.
const emblems = (() => {
  const shape = (d,fill='none') => `<path d="${d}" fill="${fill}"/>`;
  const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const gold = '#ffbd39', red = '#c74224', leaf = '#87a93c', blue = '#60b2cf', iron = '#aec4c8', wood = '#b36b32', cream = '#fff3c2';
  const rays = shape('M20 2V7M20 33V38M2 20H7M33 20H38M7 7L11 11M29 29L33 33M7 33L11 29M29 11L33 7');
  const blade = shape('M10 26 29 4 37 2 35 11 15 30Z',iron)+shape('M14 25 32 7')+shape('M3 34 12 23 16 28 6 38ZM6 20 9 18 23 31 20 34Z',gold);
  const fire = shape('M18 37Q-1 35 10 12Q11 19 14 18Q24 10 21 2Q29 5 28 19L33 14Q41 35 18 37Z',red)+shape('M20 36Q10 35 19 23L20 27L25 20Q31 32 20 36Z',gold);
  const cloud = shape('M8 22C-1 22 0 11 9 11C10 0 24 0 27 9C40 6 42 23 32 22Z',iron);
  const bolt = shape('M22 2 6 23H18L13 38 34 15H23L29 2Z',gold);
  const wave = shape('M2 32Q8 31 14 16Q20 1 36 11Q28 9 29 20Q29 30 38 31Q19 37 2 32Z',blue)+shape('M10 31Q23 29 22 17M20 13L23 10');
  const gust = shape('M3 14H24C34 13 32 2 25 4Q21 5 21 9M6 20H31C38 20 38 11 34 11M2 26H21Q31 26 29 32Q27 38 20 34');
  const drop = shape('M20 2Q44 35 20 37Q-4 35 20 2Z',blue)+shape('M13 24q-1 6 5 7');
  const petals = Array.from({length:6},(_,n)=>`<ellipse cx="20" cy="10" rx="6" ry="8" transform="rotate(${n*60} 20 20)" fill="${cream}"/>`).join('');
  return {
    salt: shape('M15 12 10 4Q20 0 30 4L25 12C40 29 36 37 20 37S0 27 15 12Z',cream)+shape('M12 12H28M17 3 19 11M24 4 22 11')+shape('M6 24Q22 21 34 24L35 28Q21 25 5 28Z',red),
    bud: shape('M4 36 22 20M14 26Q-1 29 4 13Q14 15 14 26M15 27Q26 20 33 31Q21 37 15 27M18 23Q12 10 35 3Q36 23 18 23Z',leaf)+shape('M17 24 28 12'),
    sprigbud: shape('M20 37V16M20 29Q3 32 3 14Q20 15 20 29M20 22Q20 4 37 5Q37 22 20 22',leaf)+shape('M6 37Q18 32 34 37',wood),
    blossom: petals+dot(20,20,7,gold),
    staff: shape('M3 35 23 11 29 16 7 38Z',wood)+shape('M14 13 17 10 16 6 22 6 25 1 28 5 35 4 34 9 39 13 35 17 35 23 29 22 26 27 21 23 15 24 17 18Z',wood)+shape('M21 13l1 2M26 8l1 2M29 17l1 2'),
    bell: dot(20,7,5,wood)+dot(20,32,5,wood)+shape('M4 30Q9 23 9 16C10 4 30 4 31 16Q31 24 36 30Z',gold)+shape('M8 25H32M16 14l-2 6'),
    snow: '<g stroke="#397a98" stroke-width="3">'+[0,60,120].map(a=>`<path transform="rotate(${a} 20 20)" d="M20 2V38M15 6 20 11 25 6M15 34 20 29 25 34"/>`).join('')+'</g>'+dot(20,20,4,cream),
    sword: blade, firesword: fire+blade, flame: fire,
    banner: shape('M9 37V5M10 6Q18 0 25 6L37 7 31 14 35 24Q17 17 10 23Z',red)+shape('M18 9 23 16 18 20 13 14Z',gold)+dot(9,4,3,gold),
    cherries: shape('M10 25Q20 17 22 4L29 28M22 6Q32 17 37 10Q32 1 22 6',leaf)+dot(11,26,8,red)+dot(28,29,8,red)+shape('M7 24l2-2M25 27l2-2'),
    arch: shape('M4 35V19C4-2 36-2 36 19V35Z',wood)+shape('M12 35V19C12 8 28 8 28 19V35Z','#392629')+shape('M4 23H12M28 23H36M20 4V10M8 11 13 15M32 11 27 15'),
    crook: shape('M5 36 19 10C29-11 47 12 31 19L28 15C39 9 27 4 23 13L9 38Z',wood),
    tree: shape('M12 38 17 26V12H23L24 27 34 37 21 32Z',wood)+shape('M13 22C0 24 0 9 9 9C12-2 27 1 29 9C42 10 38 25 27 22L20 24Z',leaf),
    fairy: shape('M20 2 24 15 37 19 24 23 20 38 16 23 3 19 16 15Z',gold)+dot(8,7,3,cream)+dot(31,32,3,cream),
    love: shape('M20 35C-17 10 12-4 20 12C29-4 57 10 20 35Z',red),
    wave, song: shape('M11 28V10L34 4V25H31V12L14 17V28Z',wood)+dot(9,30,6,red)+dot(28,27,6,red),
    shield: shape('M20 2 35 8Q36 30 20 38Q4 30 5 8Z',gold)+shape('M20 8 29 12Q29 25 20 31Q11 25 11 12Z',red),
    peak: shape('M1 34 16 4 25 19 29 13 39 34Z',iron)+shape('M8 20 16 4 24 18 17 15 14 20Z',cream),
    coin: dot(20,20,17,gold)+dot(20,20,12,cream)+shape('M13 20 20 11 27 20 20 29Z',gold),
    bolt, axe: shape('M4 36 23 5 28 9 9 38Z',wood)+shape('M19 11 24 3Q27 8 36 7Q41 21 26 26Q26 17 19 11Z',iron),
    storm: cloud+'<g transform="translate(6 12) scale(.7)">'+bolt+'</g>',
    hammer: shape('M3 35 22 10 29 15 8 38Z',wood)+shape('M12 11 20 1 38 15 31 25Z',iron)+shape('M27 21 34 12'),
    anvil: shape('M2 8H38Q34 16 26 18L25 26 34 31V35H9V31L15 26V20Q5 19 2 8Z',iron)+shape('M7 13H34M15 26H25'),
    drop, spring: wave+'<g transform="translate(0 -1) scale(.52)">'+drop+'</g>',
    thread: dot(20,20,15,cream)+shape('M6 17 19 6M7 23 25 7M10 29 29 9M15 33 21 26M14 15 32 31M18 10 35 25M30 30Q32 39 39 35'),
    ray:rays+dot(20,20,10,gold),dawn:rays+dot(20,20,9,gold)+shape('M2 22H38V29H2ZM8 34H32',red),
    wheel:dot(20,20,17,gold)+dot(20,20,13,cream)+shape('M20 7V33M7 20H33M11 11 29 29M29 11 11 29')+dot(20,20,4,red),
    wind:'<g stroke="#397a98" stroke-width="3">'+gust+'</g>',
    horn:shape('M3 32Q22 26 20 7L36 13Q32 35 4 37Z',gold)+shape('M17 6 37 14 39 9 18 2ZM7 30 10 37M18 21 28 28',wood),
    gale:wave+'<g transform="translate(0 -1) scale(.62)">'+gust+'</g>',
    snake:shape('M4 34C41 42 36 19 18 21Q8 14 21 13L27 17 38 11 27 4 21 7C-2 8 5 31 21 27Q33 31 4 34Z',leaf)+dot(27,10,1,wood),
    paw:[ [6,17],[15,9],[25,9],[34,17] ].map(([x,y])=>dot(x,y,4,wood)).join('')+shape('M7 30Q20 4 33 30Q35 40 20 34Q4 40 7 30Z',wood),
    roots:shape('M13 4H26L24 16 37 26 28 24 34 36 21 25 20 38 15 25 5 35 10 22 2 24 15 14Z',wood)
  };
})();
