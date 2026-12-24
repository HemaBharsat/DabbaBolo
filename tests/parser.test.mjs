import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseCommand,validateOrder,totals,paymentCandidates,indiaToday,dayAfter} from '../dist/parser.js';
const today='2026-11-27';
const parse=(text,draft=null)=>parseCommand(text,draft,today);
test('Hinglish order preserves one-tiffin dietary instruction',()=>{
  const r=parse('Udya Rahul la don veg dabbe, pratyeki 90 rupaye. Ek bina kandyacha. Payment baki.');
  assert.deepEqual(r.order,{customer:'Rahul',quantity:2,price:90,date:'2026-11-28',meal:'Veg',slot:'Lunch',notes:'One tiffin without onion',paid:false});
  assert.equal(validateOrder(r.order).length,0);
});
test('Marathi joined customer suffix and Devanagari digits',()=>{
  const r=parse('उद्या स्नेहाला तीन व्हेज डबे प्रत्येकी ८० रुपये');
  assert.equal(r.order.customer,'स्नेहा');assert.equal(r.order.quantity,3);assert.equal(r.order.price,80);
});
test('Hindi order and ambiguous kal warning',()=>{
  const r=parse('कल राहुल को दो वेज टिफिन 90 रुपये');
  assert.equal(r.order.customer,'राहुल');assert.equal(r.order.quantity,2);
  assert.ok(r.warnings.some(w=>w.includes('yesterday')));
});
test('English order and multiword customer',()=>{
  const r=parse('Tomorrow give Rahul Patil two veg tiffins at 90 rupees.');
  assert.equal(r.order.customer,'Rahul patil');assert.equal(r.order.quantity,2);assert.equal(r.order.price,90);
});
test('correction uses replacement number and retains other fields',()=>{
  const draft=parse('Tomorrow Rahul la don veg dabbe, pratyeki 90 rupaye').order;
  for(const phrase of ['Don nahi teen dabbe','Make that three tiffins','दोन नाही तीन डबे']){
    const r=parse(phrase,draft);assert.equal(r.order.quantity,3);assert.equal(r.order.customer,'Rahul');assert.equal(r.order.price,90);
  }
});
test('confirmation is explicit',()=>{
  assert.equal(parse('confirm').type,'confirm');assert.equal(parse('cancel').type,'cancel');
  assert.notEqual(parse('do not confirm').type,'confirm');
});
test('missing customer and price never validates',()=>{
  const r=parse('two tiffins');assert.equal(r.type,'order');assert.ok(validateOrder(r.order).length>=2);
});
test('quantity and price validation blocks zero and excessive values',()=>{
  const order=parse('Rahul la don veg dabbe at 90 rupees').order;
  for(const quantity of [0,-1,201,2.5,NaN])assert.ok(validateOrder({...order,quantity}).length);
  for(const price of [0,-1,10001,NaN])assert.ok(validateOrder({...order,price}).length);
});
test('unsupported decimals and negatives cannot silently become valid orders',()=>{
  assert.equal(parse('Rahul two tiffins at 90.50 rupees').type,'unknown');
  assert.equal(parse('Rahul -2 tiffins at 90 rupees').type,'unknown');
});
test('date validation rejects impossible calendar dates',()=>{
  const order=parse('Rahul la don veg dabbe at 90 rupees').order;
  assert.ok(validateOrder({...order,date:'2026-02-30'}).length);
});
test('India dates and month rollover',()=>{
  assert.equal(indiaToday(new Date('2026-11-27T20:00:00Z')),'2026-11-28');
  assert.equal(dayAfter('2026-12-31'),'2027-01-01');
});
test('payment commands require positive receipt and an exact name',()=>{
  assert.equal(parse('Mark Rahul’s payment as received').customer,'rahul');
  assert.equal(parse('Rahul payment not received').type,'unknown');
  assert.equal(parse('payment received').type,'unknown');
  const base=parse('Rahul la don veg dabbe at 90 rupees').order;
  const orders=[{...base,id:'1'},{...base,id:'2'},{...base,id:'3',paid:true},{...base,id:'4',customer:'Rahul Patil'}];
  assert.equal(paymentCandidates(orders,'Rahul').length,2);
  assert.equal(paymentCandidates(orders,'Rah').length,0);
});
test('totals count tiffins and separate paid value',()=>{
  assert.deepEqual(totals([{quantity:2,price:90,paid:false},{quantity:3,price:80,paid:true}]),{quantity:5,revenue:420,pending:180,orders:2});
});
test('unknown speech does not fabricate an order',()=>{
  assert.equal(parse('Hello how are you').type,'unknown');
  assert.equal(parse('').type,'unknown');
});
test('summary command uses requested date',()=>{
  assert.deepEqual(parse('How many tiffins for tomorrow?'),{type:'summary',date:'2026-11-28'});
});

test('payment parsing does not strip letters from customer names',()=>{
  assert.equal(parse('Mark Rishabh’s payment as received').customer,'rishabh');
});

test('payment completion synonyms from dictation resolve the customer',()=>{
  for(const word of ['completed','settled','done','received','paid']){
    assert.deepEqual(parse("Mark Rahul's payment as "+word+"."),{type:'payment',customer:'rahul'});
  }
});
test('negative or partial payment completion does not propose receipt',()=>{
  for(const phrase of ["Rahul's payment is not completed","Rahul's payment isn't settled","Rahul's payment has never been received","Rahul's payment is partially completed","Rahul's payment is pending"]){
    assert.equal(parse(phrase).type,'unknown',phrase);
  }
});
test('payment status matching uses whole words',()=>{
  assert.equal(parse("Mark Rahul's payment as uncompleted.").type,'unknown');
});


test('customer names containing kal do not shift the delivery date',()=>{
  for(const name of ['Kalpana','कल्याणी']){
    assert.equal(parse(name+' 2 tiffins at 90').order.date,today);
  }
  assert.equal(parse('Kal Rahul 2 tiffins at 90').order.date,dayAfter(today));
});
test('reject fractional and negative quantities and prices before normalization',()=>{
  for(const phrase of ['Rahul १.५ tiffins','Rahul -२ tiffins','Rahul 2 tiffins at ₹-90','Rahul 2 tiffins at ९०.५']){
    assert.equal(parse(phrase).type,'unknown',phrase);
  }
});
