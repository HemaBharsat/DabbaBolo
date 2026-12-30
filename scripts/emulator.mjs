// Recreate the test root outside the checkout. No runtime package install.
import {mkdtempSync,cpSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const cwd=mkdtempSync(join(tmpdir(),'dabbabolo-test-'));
const npm=(...args)=>execFileSync('npm',args,{
  cwd,shell:process.platform==='win32',encoding:'utf8',
  stdio:['ignore','pipe','inherit'],maxBuffer:32*1024*1024
});
try{
  for(const file of ['package.json','package-lock.json'])
    cpSync('tools/emulator/'+file,join(cwd,file));
  for(const file of ['database.rules.json','firebase.json','dist','tests'])
    cpSync(file,join(cwd,file),{recursive:true});
  npm('ci','--ignore-scripts','--no-audit','--no-fund');
  const inventory=JSON.parse(npm('sbom','--sbom-format=cyclonedx','--package-lock-only'));
  if(!inventory.components.some(c=>c.name==='firebase-tools'))throw Error('Missing emulator tools');
  writeFileSync('tools/emulator/resolved.cdx.json',JSON.stringify(inventory,null,2)+'\n');
  console.log('Resolved components:',inventory.components.length);
  execFileSync(process.execPath,[
    'node_modules/firebase-tools/lib/bin/firebase.js','emulators:exec',
    '--project','demo-dabbabolo','--only','database','node tests/database-emulator.mjs'
  ],{cwd,stdio:'inherit',env:{...process.env,CI:'true',FIREBASE_CLI_DISABLE_UPDATE_CHECK:'true'}});
}finally{
  rmSync(cwd,{recursive:true,force:true,maxRetries:3});
}
