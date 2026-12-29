// Package the kitchen board as a portable HTML demo. No network or npm dependencies.
import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync('dist/'+name,'utf8');
const js=read('kitchen.js').replace(/^import \{([\w, ]+)\} from '\.\/([\w-]+\.js)';$/gm,(_,names,file)=>{
  const body=read(file).replace(/^export /gm,'');
  return 'const {'+names+'}=(()=>{\n'+body+'\nreturn {'+names+'};})();';
});
if(/^import /m.test(js)||/<\/script/i.test(js))throw Error('Unsupported module layout');
const html=read('index.html')
  .replace('<link rel="stylesheet" href="kitchen.css">',()=>'<style>'+read('kitchen.css')+'</style>')
  .replace('<script type="module" src="kitchen.js"></script>',()=>'<script type="module">'+js+'</script>');
writeFileSync(process.argv[2]||'DabbaBolo.html',html);
