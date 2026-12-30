// Direct inventories for three distinct distribution boundaries. No network access.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8').replaceAll('\r','');
const component=(type,name,version,scope='required',source)=>({
  type,'bom-ref':name,name,version,scope,
  ...(source?{externalReferences:[{type:'distribution',url:source}]}:{})
});
export function inventories(){
  const pkg=JSON.parse(read('package.json'));
  if(Object.keys({...pkg.dependencies,...pkg.optionalDependencies,...pkg.devDependencies}).length)
    throw Error('Review the inventories before adding package dependencies.');
  const web=[];
  for(const [,url,version,module] of read('dist/cloud.js').matchAll(/(https:\/\/www\.gstatic\.com\/firebasejs\/([\d.]+)\/([\w-]+)\.js)/g)){
    web.push(component('library',module,version,'optional',url));
  }
  const fontURL=read('dist/style.css').match(/@import url\('([^']+)'/)[1];
  for(const family of new URL(fontURL).searchParams.getAll('family')){
    web.push(component('library',family.split(':')[0],undefined,'optional',fontURL));
  }
  const tools=[
    component('platform','Node.js',pkg.engines.node),
    component('container','node',read('Dockerfile').match(/^FROM node:(\S+)/)[1]),
    component('application','Google Chrome'),component('library','playwright-python',read('tools/browser/requirements.txt').match(/playwright==([\d.]+)/)[1])
  ];
  const jobs=read('.github/workflows/ci.yml')+read('.github/workflows/team.yml');
  for(const action of new Set([...jobs.matchAll(/uses: (\S+)/g)].map(m=>m[1]))){
    const [name,version]=action.split('@');
    tools.push(component('application',name,version));
  }
  tools.push(component('platform','Java',jobs.match(/java-version: '(\d+)'/)[1]));
  const manifest=JSON.parse(read('tools/emulator/package.json'));
  const lock=JSON.parse(read('tools/emulator/package-lock.json'));
  for(const [name,version] of Object.entries(manifest.dependencies)){
    if(lock.packages['node_modules/'+name]?.version!==version)
      throw Error('Regenerate emulator lock for '+name);
    tools.push(component('library',name,version));
  }
  function bom(target,components){
    const app=component('application',pkg.name+'-'+target,pkg.version);
    return {$schema:'http://cyclonedx.org/schema/bom-1.6.schema.json',bomFormat:'CycloneDX',specVersion:'1.6',version:1,
      metadata:{component:app},components,
      dependencies:[{ref:app.name,dependsOn:components.map(c=>c.name)}],
      compositions:[{aggregate:'incomplete',assemblies:[app.name]}]};
  }
  return {web:bom('web',web),standalone:bom('standalone',[]),tooling:bom('tooling',tools)};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  mkdirSync('sbom',{recursive:true});
  for(const [target,bom] of Object.entries(inventories()))
    writeFileSync('sbom/'+target+'.cdx.json',JSON.stringify(bom,null,2)+'\n');
}
