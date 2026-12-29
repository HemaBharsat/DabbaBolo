import test from 'node:test';
import assert from 'node:assert/strict';
import {envelope,project,accountId} from '../dist/sync.js';
import {summary} from '../dist/service.js';

const owner='ownerDemo123',cook='kitchenDemo123',driver='deliveryDemo123';
const day='2026-12-29',key=day+'/Lunch';
const add={type:'add',plan:{id:'order1',name:'Test',route:'West',price:100,days:[2],start:day,end:day,meal:'Jain',slot:'Lunch',qty:1,note:''}};
const stage=n=>({type:'stage',id:'order1',stage:n});
const pay={type:'pay',id:'order1',paid:true};
const entry=(role,id,...actions)=>({...envelope(role,id,key,actions),at:123456789});
const create=entry('owner',owner,add);
const lock=entry('kitchen',cook,{type:'lock'});
const pack=entry('kitchen',cook,stage(1));
const deliver=entry('delivery',driver,stage(2));
const book=(...entries)=>({head:entries.length,entries:[null,...entries]});
const replay=(...entries)=>project(owner,book(...entries),day);

test('staff actions have narrow payloads and reject mixed batches',()=>{
  assert.throws(()=>entry('delivery',driver,pay));
  assert.throws(()=>entry('delivery',driver,stage(1)));
  assert.throws(()=>entry('kitchen',cook,stage(2)));
  assert.throws(()=>entry('kitchen',cook,stage(1),pay));
  assert.throws(()=>entry('admin',cook,add));
  assert.equal(pack.payload,'order1');
});
test('reject invalid team paths',()=>{
  for(const uid of ['','foo/bar/another','..','a.b.cdefghijkl',null])assert.throws(()=>accountId(uid));
});
test('multi-actor service retains attribution and independent revisions',()=>{
  const first=replay(create,lock);
  const log=book(create,lock,pack,deliver,entry('owner',owner,pay));
  const view=project(owner,log,day,first);
  assert.deepEqual(view,project(owner,log,day));
  assert.equal(summary(view.db,key).due,0);
  assert.equal(summary(first.db,key).delivered,0);
  assert.deepEqual(view.db.events.map(e=>e.actor),[owner,cook,cook,driver,owner]);
  assert.equal(view.db.events.at(-1).at,new Date(123456789).toISOString());
});
test('delivery cannot mutate owner data and packing cannot undo delivery',()=>{
  const view=replay(create,lock,pack,deliver,pack,{...deliver,payload:JSON.stringify([pay])},{...create,actor:driver});
  assert.deepEqual(view.rejected,[5,6,7]);
  assert.equal(summary(view.db,key).delivered,1);
  assert.equal(summary(view.db,key).due,100);
});
test('invalid batches roll back atomically and permit subsequent valid events',()=>{
  const view=replay(entry('owner',owner,add,pay),create,deliver,lock);
  assert.deepEqual(view.rejected,[1,3]);
  assert.equal(view.db.revision,2);
  assert.equal(view.head,4);
  assert.throws(()=>project(owner,{head:2,entries:{1:create}},day));
});
