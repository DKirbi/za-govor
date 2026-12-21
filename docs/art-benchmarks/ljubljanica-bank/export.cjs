// Run from the repository root with puppeteer-core and CHROME_PATH.
const fs = require('node:fs');
const path = require('node:path');
const pp = require('puppeteer-core');
const root = path.resolve(__dirname, '../../..');
process.chdir(root);
const bank = 'docs/art-benchmarks/ljubljanica-bank/';
const gods = 'docs/art-benchmarks/folk-monuments/';
const dest = 'art/exports/environments/ljubljanica-bank/';
const shrines = 'art/exports/objects/folk-monuments/';
const previous = 'art/exports/environments/ljubljanica-ljudska/';
const json = (file, obj) => fs.writeFileSync(file, JSON.stringify(obj,null,2)+'\n');
async function main() {
  const b = await pp.launch({executablePath:process.env.CHROME_PATH, headless:true,pipe:true,
    args:['--disable-background-networking','--no-default-browser-check','--disable-sync','--disable-extensions']});
  try {
    const page = await b.newPage();
    const pack = {manifest:'art/manifests/ljubljanica-bank.json',name:'Ljubljanica · Tromostovje',hideRoad:true,
      view:{width:1792,height:560},focusY:.1,layers:{}};
    const manifest = {pack:pack.name, version:'0.2.1',status:'review',canvas:pack.view, madeBy:bank+'export.cjs',layers:[]};
    for (const dir of [dest,shrines]) fs.mkdirSync(dir,{recursive:true});
    async function render(src,file,w,h,mode) {
      const result = await page.evaluate(async (data,w,h,mode,extras)=>{
        const im=new Image();
        im.src='data:image/'+data;
        await im.decode();
        const c=document.createElement('canvas');
        c.width=w; c.height=h;
        const g=c.getContext('2d');
        g.imageSmoothingQuality='high';
        const [extension,castle]=await Promise.all(extras.map(async data=>{
          const i=new Image();i.src="data:image/png;base64,"+data;await i.decode();return i;
        }));
        if (mode==='god') {
          // Register both exposures to the centre of the pedestal, excluding the moving votive flames.
          const buf=document.createElement('canvas');
          const W=buf.width=im.width,H=buf.height=im.height;
          const ctx=buf.getContext('2d');
          ctx.drawImage(im,0,0);
          const pixels=ctx.getImageData(0,0,W,H).data;
          const bounds=[0,1].map(side=>{
            let top=H, bottom=0,left=W,right=0,baseL=W,baseR=0;
            for(let y=0;y<H;y++) for(let x=Math.round(side*W/2);x<Math.round((side+1)*W/2);x++) {
              if(pixels[(y*W+x)*4+3]<128)continue;
              top=Math.min(y,top);bottom=Math.max(y,bottom);
              left=Math.min(x,left);right=Math.max(x,right);
              if(y>H*.91){baseL=Math.min(x,baseL);baseR=Math.max(x,baseR);}
            }
            return {left,right,top,bottom,mid:(baseL+baseR)/2};
          });
          const s=Math.min(...bounds.flatMap(v=>[370/(v.bottom-v.top+1),186/Math.max(v.mid-v.left,v.right-v.mid)]));
          bounds.forEach(({mid,bottom},i)=>{
            const x=Math.round(W*i/2), width=Math.round(W*(i+1)/2)-x;
            g.save();g.beginPath();g.rect(i*h,0,h,h);g.clip();
            g.drawImage(im,x,0,width,H,i*h+h/2+(x-mid)*s,h-4-(bottom+1)*s,width*s,H*s);
            g.restore();
          });
        } else if(mode==='town-castle') {
          // One skyline each for the square and the old town, interleaved with waterfront streets.
          g.drawImage(im,0,0,im.width,660,0,20,700,184);
          g.drawImage(extension,50,0,2044,580,699,57,691,146);
          g.drawImage(castle,0,0,castle.width,680,1690,0,761,204);
          g.drawImage(extension,50,0,2044,580,2450,56,711,147);
          g.drawImage(extension,710,0,890,580,1389,56,302,147);
          g.drawImage(extension,210,0,1280,580,3160,57,w-3160,146);
        } else if(mode==='quay') g.drawImage(im,0,16,im.width,im.height-16,0,0,w,h);
        else if(mode==='bridge') {
          // Register the new limestone colors to the original silhouette and apron.
          const span = document.createElement('canvas');
          span.width = 454;
          span.height = h;
          const spanCtx = span.getContext('2d', {willReadFrequently:true});
          spanCtx.imageSmoothingQuality='high';
          spanCtx.drawImage(extension,0,0,1922,696,0,0,454,h);
          const original = spanCtx.getImageData(0,0,454,h);
          spanCtx.clearRect(0,0,454,h);
          spanCtx.drawImage(im,0,0,1922,696,0,0,454,h);
          const limestone = spanCtx.getImageData(0,0,454,h);
          for (let i=0; i<limestone.data.length; i+=4) {
            if (limestone.data[i+3]===0) {
              limestone.data.set(original.data.subarray(i,i+3),i);
            }
            limestone.data[i+3]=original.data[i+3];
          }
          spanCtx.putImageData(limestone,0,0);
          g.drawImage(span,0,0);
          g.translate(1610+454,0);
          g.scale(-1,1);
          g.drawImage(span,0,0);
        }
        else if(['road','parapet','river'].includes(mode)) {
          for(let side=0;side<2;side++) {
            g.save();
            if(side){g.translate(w,0);g.scale(-1,1);}
            if(mode==='parapet') {
              g.drawImage(im,0,0,im.width,140,0,0,w/2,30);
              g.drawImage(im,0,140,im.width,31,0,30,w/2,h-30);
            } else if(mode==='road') {
              g.drawImage(im,0,171,im.width,im.height-171,0,0,w/2,h/2);
              g.translate(0,h);g.scale(1,-1);
              g.drawImage(im,0,171,im.width,im.height-171,0,0,w/2,h/2);
            } else g.drawImage(im,0,0,w/2,h);
            g.restore();
          }
        } else g.drawImage(im,0,0,w,h);
        return c.toDataURL('image/webp',mode==='god'?.97:.92).split(',')[1];
      },src.split('.').pop()+';base64,'+fs.readFileSync(src).toString('base64'),w,h,mode,(mode==='town-castle'?['houses','castle']:mode==='bridge'?['tromostovje']:[]).map(id=>fs.readFileSync(bank+'layers/'+id+'.png').toString('base64')));
      fs.writeFileSync(file, Buffer.from(result,'base64'));
    }
    if(!process.argv.includes('--bank-only')) for(const id of ['perun','svarog','mokos','dazbog','stribog','veles'])
      await render(gods+'layers/'+id+'.png',shrines+'svetisce-'+id+'.webp',768,384,'god');
    async function add(id,width,height,x,y,speed,alpha,source,options={}) {
      x += (pack.view.width-996)/2;
      const file=(source?dest:previous)+id+'.webp';
      if(source) await render(source,file,width,height,id);
      if(id==='road') id='promenade';
      manifest.layers.push({id,order:manifest.layers.length+1,file,width,height,x,y,alpha,tileX:true,role:'background',source:source||file,...(id==='town-castle'?{extensions:['houses','castle'].map(id=>bank+'layers/'+id+'.png')}:id==='bridge'?{reverseOffset:1610,silhouette:bank+'layers/tromostovje.png'}:{})});
      pack.layers[id]={x,y,speed,...options};
    }
    await add('sky-hills',2302,650,-78,-45,.1,false);
    await add('clouds',1275,173,-80,-10,.1,true,null,{drift:-3});
    await add('town-castle',3600,205,52,14,.35,true,bank+'layers/franciscans.png');
    await add('quay',1864,16,2,214,.35,false,previous+'quay.webp');
    await add('river',1900,158,-80,228,.35,false,bank+'layers/river.png');
    await add('glints',1394,72,-139,251,.35,true,null,{drift:3});
    await add('parapet',1980,40,0,308,.35,false,bank+'layers/promenade.png');
    await add('bridge',3600,139,271,206,.35,true,bank+'layers/tromostovje-limestone.png');
    await add('road',1980,380,0,345,1,false,bank+'layers/promenade.png',{stand:65,riseOnly:true});
    json(pack.manifest,manifest);
    json(bank+'background.json',pack);
    const viewer='docs/art-benchmarks/folk-contrast/encounters/regions.js';
    const old=fs.readFileSync(viewer,'utf8');
    const rows=manifest.layers.map(l=>{
      const p=pack.layers[l.id];
      return JSON.stringify([l.id,'../../../../'+l.file,l.width,l.height,l.x,l.y,p.speed,p.drift||0,1,0,0,p.stand??null,null]);
    });
    const spec='  "ljubljanica-bank": {"key":"ljubljanica","title":"Ljubljanica · Tromostovje","w":'+pack.view.width+',"h":560,"focus":'+pack.focusY+',"layers":[\n    '+rows.join(',\n    ')+'],"letter":"B"},\n';
    const text=old.replace(/  "ljubljanica-bank":[\s\S]*?"letter":"B"},\r?\n/,'')
      .replace(/  "ljubljanica-ljudska":[\s\S]*?"letter":"(?:B|old)"},/,m=>spec+m.replace('"title":"Ljubljanica"','"title":"Ljubljanica · previous"').replace('"letter":"B"','"letter":"old"'));
    fs.writeFileSync(viewer,text);
  } finally {await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
