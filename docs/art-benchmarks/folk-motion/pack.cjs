// node pack.cjs <destination.html> [--part1 | --part2 | --part3] creates an offline copy for phone review.
if(process.argv.filter(arg=>/^--part[123]$/.test(arg)).length>1)throw new Error('Choose a single programme');
const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f));
const url=f=>'data:image/'+path.extname(f).slice(1)+';base64,'+read(f).toString('base64');
const images={town:url('../ptuj-winter-bridge/bridge.png')};
for(const file of fs.readdirSync(path.join(__dirname,'art'))){
  if(file.endsWith('.webp'))images[path.basename(file,'.webp')]=url('art/'+file);
}
if(process.argv.includes('--part1')){
  for(const file of fs.readdirSync(path.join(__dirname,'part1-art'))){
    if(file.endsWith('.webp'))images[path.basename(file,'.webp')]=url('part1-art/'+file);
  }
}
if(process.argv.includes('--part2')){
  for(const file of fs.readdirSync(path.join(__dirname,'part2-art'))){
    if(file.endsWith('.webp'))images[path.basename(file,'.webp')]=url('part2-art/'+file);
  }
}
if(process.argv.includes('--part3')){
  for(const [folder,ids] of Object.entries({
    'part3-art':['lintvern','vila','povodni'],
    'part1-art':['svarog','mokos','dazbog','veles'],
    'part2-art':['ajdovska-deklica','lambergar','kekec']
  }))for(const id of ids)images[id]=url(folder+'/'+id+'.webp');
}
const html=read('preview.html').toString().replace(/<script src="(.*?)"><\/script>/g,
  (_,file)=>'<script>\n'+read(file)+'\n</script>');
fs.writeFileSync(process.argv[2],html.replace('<script>',()=>'<script>window.packedArt='+JSON.stringify(images)+';</script>\n<script>'));
