import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {readFileSync} from 'node:fs';
import {ref,get,set,update,serverTimestamp} from 'firebase/database';
import {envelope} from '../dist/sync.js';
import assert from 'node:assert/strict';

assert.equal(process.env.FIREBASE_DATABASE_EMULATOR_HOST,'127.0.0.1:9000');
const env=await initializeTestEnvironment({projectId:'demo-dabbabolo',database:{
  host:'127.0.0.1',port:9000,rules:readFileSync('database.rules.json','utf8')
}});
try{
  const db=(uid,verified=true)=>env.authenticatedContext(uid,{email_verified:verified}).database();
  const id='ownerDemo123',staff='kitchenDemo123',rider='deliveryDemo123';
  const owner=db(id),cook=db(staff),driver=db(rider);
  const book=d=>ref(d,'books/'+id);
  const member=(d,uid)=>ref(d,'members/'+id+'/'+uid);
  const append=(client,n,entry)=>update(book(client),{head:n,['entries/'+n]:{...entry,at:serverTimestamp()}});
  const key='2026-12-29/Lunch',first=envelope('owner',id,key,[{type:'cap',cap:40}]);
  await assertFails(get(book(env.unauthenticatedContext().database())));
  await assertFails(get(book(db(id,false))));
  await assertFails(get(book(cook)));
  await assertFails(set(member(cook,staff),'kitchen'));
  await assertFails(set(member(owner,staff),'owner'));
  await assertSucceeds(set(member(owner,staff),'kitchen'));
  await assertSucceeds(set(member(owner,rider),'delivery'));
  await assertSucceeds(append(owner,1,first));
  await assertSucceeds(get(book(cook)));
  await assertFails(append(cook,2,first));
  await assertFails(append(cook,2,{...first,actor:staff}));
  await assertFails(append(driver,2,{...first,actor:rider,kind:'pack',payload:'order1'}));
  await assertFails(update(book(owner),{head:2}));
  await assertSucceeds(append(cook,2,envelope('kitchen',staff,key,[{type:'lock'}])));
  await assertFails(append(owner,2,first));
  await assertFails(append(owner,4,first));
  await assertFails(set(ref(owner,'books/'+id+'/entries/1'),null));
  await assertSucceeds(append(driver,3,envelope('delivery',rider,key,[{type:'stage',stage:2,id:'order1'}])));
  await assertSucceeds(set(member(owner,staff),null));
  await assertFails(append(cook,4,envelope('kitchen',staff,key,[{type:'ack'}])));
  // External drivers have no membership and cannot retrieve the book.
  const external='externalDemo123',other='externalOther456',guest=db(external);
  const sheet=(client,who=external)=>ref(client,'sheets/'+id+'/'+who);
  const payload={service:key,revision:3,expires:Date.now()+1800000,route:'West',
    stops:[{label:'Demo',boxes:2}]};
  await assertFails(set(sheet(owner,rider),payload));
  for(const invalid of [{revision:2},{expires:Date.now()-1000},{expires:Date.now()+7200000},
    {price:1},{note:'private'},{history:'private'},{stops:[{label:'Demo',boxes:1,price:2}]},
    {stops:[{label:'Demo',boxes:1,note:'private'}]}]){
    await assertFails(set(sheet(owner),{...payload,...invalid}));
  }
  await assertSucceeds(set(sheet(owner),payload));
  await assertFails(set(member(owner,external),'delivery'));
  await assertSucceeds(set(sheet(owner,other),{...payload,route:'East'}));
  await assertFails(get(sheet(env.unauthenticatedContext().database())));
  await assertFails(get(sheet(db(external,false))));
  await assertFails(get(sheet(db('unassigned123'))));
  await assertFails(get(sheet(guest,other)));
  await assertFails(get(ref(guest,'sheets/'+id)));
  await assertFails(get(ref(guest,'members/'+id)));
  await assertFails(get(book(guest)));
  await assertFails(get(ref(guest,'books/'+id+'/entries/1')));
  await assertFails(set(sheet(guest),null));
  await assertFails(set(sheet(guest),{...payload,route:'East'}));
  assert.deepEqual((await assertSucceeds(get(sheet(guest)))).val(),payload);
  await assertSucceeds(get(ref(guest,'books/'+id+'/head')));
  await assertSucceeds(set(sheet(owner),{...payload,route:'North'}));
  assert.equal((await get(sheet(guest))).val().route,'North');
  await assertSucceeds(set(sheet(owner),null));
  await assertFails(get(sheet(db(external))));
  await assertSucceeds(set(sheet(owner),payload));
  await assertSucceeds(append(owner,4,first));
  await assertFails(get(sheet(db(external))));
  await assertFails(get(ref(db(external),'books/'+id+'/head')));
  console.log('Database authorization and route checks passed');
}finally{await env.cleanup()}
