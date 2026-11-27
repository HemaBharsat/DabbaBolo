import {test} from 'node:test';
import assert from 'node:assert/strict';
import {handler} from '../server.mjs';
async function request(url,method='GET'){
  const result={};
  await handler({url,method},{writeHead(status,headers){result.status=status;result.headers=headers;},end(body){result.body=body?.toString();}});
  return result;
}
test('main screen serves without configuration or keys',async()=>{
  const res=await request('/');assert.equal(res.status,200);assert.ok(res.body.includes('Bolo. Order ho gaya.'));assert.match(res.headers['Content-Type'],/text\/html/);
});
test('health route',async()=>{
  const res=await request('/health');assert.equal(res.status,200);assert.equal(JSON.parse(res.body).status,'ok');
});
test('assets served with correct types',async()=>{
  const res=await request('/app.js');assert.equal(res.status,200);assert.match(res.headers['Content-Type'],/javascript/);
});
test('unknown paths and unsupported methods fail safely',async()=>{
  assert.equal((await request('/missing')).status,404);assert.equal((await request('/','POST')).status,405);
});
test('encoded traversal cannot escape public directory',async()=>{
  assert.equal((await request('/..%2fREADME.md')).status,403);
});
test('HEAD serves headers without document body',async()=>{
  const res=await request('/','HEAD');assert.equal(res.status,200);assert.equal(res.body,undefined);
});
