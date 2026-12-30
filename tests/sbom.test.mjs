import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inventories} from '../scripts/sbom.mjs';

test('published direct inventories match the app, workflows and build inputs',()=>{
  const boms=inventories();
  for(const [name,bom] of Object.entries(boms)){
    const checked=JSON.parse(readFileSync('sbom/'+name+'.cdx.json','utf8'));
    assert.deepEqual(checked,JSON.parse(JSON.stringify(bom)),'Run node scripts/sbom.mjs for '+name);
    const ids=checked.components.map(c=>c['bom-ref']);
    assert.equal(new Set(ids).size,ids.length);
    assert.deepEqual(checked.dependencies[0].dependsOn,ids);
  }
  for(const name of ['firebase-app','firebase-auth','firebase-database','DM Sans','Manrope'])
    assert.ok(boms.web.components.some(c=>c.name===name));
  assert.equal(boms.standalone.components.length,0);
  const bundle=readFileSync('scripts/standalone.mjs','utf8');
  assert.ok(bundle.includes('kitchen.js'));
  assert.ok(!bundle.includes('cloud.js'));
});
