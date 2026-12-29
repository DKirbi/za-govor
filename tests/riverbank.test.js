// The Ljubljanica riverbank (art/manifests/ljubljanica-bank.json) and the six shrine monuments. From Codex's handoff
// (docs/art-benchmarks/ljubljanica-bank/riverbank.test.js), with two heroes of this branch.
const {openGame, sleep, runner} = require('./harness');
const {check,run} = runner('Ljubljanica promenade and monuments');
run(async () => {
  for (const phone of [false,true]) {
    const {browser,page,errors} = await openGame({phone,width:1280,height:800});
    const layout = phone ? 'phone' : 'desktop';
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    for (const id of ['chest','perun','svarog','mokos','dazbog','stribog','veles']) {
      await page.evaluate(id=>{
        const Z=window.__ZG;
        Z.S.testMode=true;
        Z.S.mode='calm';
        Z.setBgForce('B');
        Z.newRun('krpan');
        Z.joinHero('kurent');
        Z.enterRegion(8);
        const R=Z.S.run;
        R.stops=[{x:0,kind:id==='chest'?'chest':'god',done:false,passed:false,god:id}];
        R.x=0; R.prompt=null; R.walking=false;
        Z.go('travel');
      },id);
      await sleep(190);
      const q=await page.evaluate(()=>{
        const el=s=>document.querySelector(s), scene=el('.scene'), sc=scene.getBoundingClientRect();
        const lane=el('[data-layer="promenade"]'), obj=el('.tv-obj .spr').getBoundingClientRect();
        const wall=parseFloat(lane.style.backgroundPositionY)*sc.width/scene.clientWidth;
        return {wallClearance:obj.bottom-sc.y-wall, label:el('.tv-obj .cap').getBoundingClientRect().top-sc.y,
          right:sc.right-obj.right, ratio:obj.height/el('.party .spr').getBoundingClientRect().height,
          filter:getComputedStyle(lane).filter};
      });
      check(q.wallClearance>10 && q.label>=0 && q.right>=0 && q.filter==='none' &&
        (id==='chest' ? q.ratio<1 : q.ratio>(phone?1.95:1.35) && q.ratio<2.01), layout+' '+id, JSON.stringify(q));
    }
    // Sample the painted spans where they cross the wall as well as both ends of each deck.
    const geometry=await page.evaluate(async ()=>{
      const layers=window.__ZG.BGX.packs['ljubljanica-ljudska'].layers;
      const idx=id=>layers.findIndex(l=>l.id===id);
      const b=layers[idx('bridge')], wall=layers[idx('parapet')], lane=layers[idx('promenade')];
      const image=new Image();
      image.src=b.src; await image.decode();
      const ctx=new OffscreenCanvas(b.w,b.h).getContext('2d');
      ctx.drawImage(image,0,0);
      const spans=(start,y)=>{
        const row=ctx.getImageData(start,y,454,1).data, runs=[];
        for(let x=0;x<454;x++){
          if(row[x*4+3]<160) continue;
          if(!x||row[x*4-1]<160) runs.push([x,x]);
          else runs[runs.length-1][1]=x;
        }
        return runs.filter(([a,b])=>b-a>3);
      };
      return {order:['river','glints','parapet','bridge','promenade'].map(idx),
        speeds:[wall.speed,b.speed,lane.speed],baseline:b.y+b.h-lane.y,
        views:[0,1610].map(start=>({
          far:spans(start,12),near:spans(start,b.h-3),
          intact:Array.from({length:lane.y-wall.y},(_,dy)=>spans(start,wall.y-b.y+dy).length).every(n=>n===3)
        }))};
    });
    check(geometry.order.every((v,i,a)=>v>=0&&(!i||v>a[i-1])) &&
      geometry.speeds[0]===geometry.speeds[1] && geometry.speeds[2]===1 && !geometry.baseline,
      layout+' wall sits behind the crossing and the paving reaches the road',JSON.stringify(geometry));
    check(geometry.views.every(v=>v.intact && v.far.length===3 && v.near.length===3 &&
      v.near.every(([a,b],i)=>b-a>1.5*(v.far[i][1]-v.far[i][0]))),
      layout+' all three mouths break through the wall and widen towards the player',JSON.stringify(geometry.views));
    for (const long of [false,true]) {
      await page.evaluate(long=>{
        const Z=window.__ZG, R=Z.S.run;
        R.heroAt=R.wellAt=long?[8]:[];
        Z.enterRegion(8);
        R.x=R.stops.find(s=>s.kind==='boss').x;
        R.walking=false; R.prompt=null;
        Z.go('travel');
      },long);
      await sleep(300);
      const position=await page.evaluate(()=>{
        const layer=document.querySelector('[data-layer="bridge"]');
        const w=parseFloat(layer.style.backgroundSize), left=parseFloat(layer.style.backgroundPositionX);
        const centre=((left+1837*w/3600)%w+w)%w;
        return centre/layer.clientWidth;
      });
      check(position>.3 && position<.7, layout+(long?' long':' short')+' route shows the reverse crossing',String(position));
    }
    check(!errors.length,layout+' browser errors',errors.join(' | '));
    await browser.close();
  }
});
