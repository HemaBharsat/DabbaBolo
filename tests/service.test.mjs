import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apply,initial,orders,summary,dayAfterN,weekday } from '../dist/service.js';
import { suggest } from '../dist/suggest.js';

const day='2026-12-31', k=day+'/Lunch', tomorrow='2027-01-01/Lunch';
const sample=()=>initial(day,true);
const order={id:'test',name:'Ria',route:'Next door',meal:'Jain',note:'',qty:3,price:100,start:day,
  end:dayAfterN(day,14),days:[weekday(day),weekday('2027-01-01')],slot:'Lunch'};
const create={type:'add',plan:order};
const change=(id,qty,meal='Jain',note='')=>({type:'modify',id,qty,meal,note});
const stage=n=>({type:'stage',id:'test',stage:n});
const prep={type:'lock'};
const pay={type:'pay',id:'test',paid:true};
const play=(...actions)=>actions.reduce((db,a)=>apply(db,k,a),initial(day));

test('weekly rules and date exceptions stay scoped across years and slots',()=>{
  const db=play(create,change('test',0));
  assert.equal(summary(db,k).count,0);
  assert.equal(summary(db,tomorrow).count,3);
  assert.equal(summary(db,'2027-01-02/Lunch').count,0);
  assert.equal(summary(db,day+'/Dinner').count,0);
  assert.equal(summary(db,'2027-01-14/Lunch').count,3);
  assert.equal(summary(db,'2027-01-15/Lunch').count,0);
});
test('future capacity is enforced atomically',()=>{
  const db=apply(initial(day),tomorrow,{type:'cap',cap:2});
  assert.throws(()=>apply(db,k,create),/Capacity/);
  assert.equal(db.plans.length,0);
});
test('duplicate ids and malformed dates are rejected',()=>{
  assert.throws(()=>play(create,create),/already/i);
  assert.throws(()=>play({...create,plan:{...order,end:'2027-02-29'}}));
  assert.throws(()=>play({...create,plan:{...order,price:-1}}));
});
test('equal box counts can hide two prep changes',()=>{
  const before=apply(sample(),k,prep);
  const after=apply(apply(before,k,change('demo0Lunch',0,'Homestyle')),k,change('demo7Lunch',4));
  const s=summary(after,k);
  assert.equal(s.count,24);
  assert.deepEqual(s.pending.map(d=>d.qty),[-2,2]);
  assert.deepEqual(summary(before,k).pending,[]);
  assert.throws(()=>apply(after,k,{...stage(1),id:'demo7Lunch'}),/Confirm/);
  const confirmed=summary(apply(after,k,{type:'ack'}),k);
  assert.equal(confirmed.pending.length,0);
  assert.equal(confirmed.sinceLock.length,2);
});
test('packing note changes are tracked even when meal and quantity stay fixed',()=>{
  const db=play(create,prep,change('test',3,'Jain','No pickle'));
  assert.equal(summary(db,k).pending.length,2);
});
test('collection requires a handoff and cannot be recorded twice',()=>{
  assert.throws(()=>play(create,prep,pay));
  assert.throws(()=>play(create,prep,stage(2)));
  const paid=play(create,prep,stage(1),stage(2),pay);
  assert.equal(summary(paid,k).due,0);
  assert.throws(()=>apply(paid,k,pay));
  assert.throws(()=>apply(paid,k,change('test',1)));
  assert.equal(summary(apply(paid,k,{...pay,paid:false}),k).due,300);
});
test('a future locked service cannot be silently removed',()=>{
  const db=apply(play(create),tomorrow,prep);
  assert.throws(()=>apply(db,k,{type:'stop',id:'test'}));
});
test('ending a plan preserves prior orders',()=>{
  const db=play(create,{type:'stop',id:'test'});
  assert.equal(summary(db,k).count,3);
  assert.equal(summary(db,tomorrow).count,0);
});
test('portions become immutable at prep time',()=>{
  const recipe=Array.from({length:4},()=>[1,2,3]);
  assert.throws(()=>play(create,prep,{type:'recipe',recipe}));
});
const rows=orders(sample(),k);
for(const [message,expected] of [['skip',0],['make it 4',4],['send ३ tiffins',3],['३ डबे',3],['जैन चाहिए','Jain'],['please cancel',0],['डब्बा नको',0],['protein please','Protein']]){
  test('review suggestion for '+message,()=>{
    const r=suggest('Asha Patil: '+message,rows);
    assert.equal(typeof expected==='string'?r.action?.meal:r.action?.qty,expected);
  });
}
for(const msg of ['kal nahi','do not skip','skip tomorrow','send 3 and cancel','2.5 boxes','-3 boxes','send 3 without onion','paid','cancel dinner','skip?','send 3 tiffins weekly']){
  test('manual review for '+msg,()=>assert.ok(suggest('Asha Patil: '+msg,rows).reason));
}
test('duplicate or missing identities never select an order',()=>{
  assert.ok(suggest('Asha Patil: skip',[...rows,rows[0]]).reason);
  assert.ok(suggest('Asha: skip',rows).reason);
});

test('overlapping customers on a future service cannot be silently double booked',()=>{
  const future={...order,start:'2027-01-01',id:'other'};
  const db=apply(initial(day),tomorrow,{type:'add',plan:future});
  assert.throws(()=>apply(db,k,create),/Already scheduled/);
  assert.throws(()=>play({...create,plan:{...order,id:['ambiguous']}}));
  assert.throws(()=>apply(db,k+'/extra',create));
});
