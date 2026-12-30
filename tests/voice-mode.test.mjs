// UI wiring checks in a simulated DOM; not a real-browser or audio test.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const html=await readFile(new URL('../dist/classic.html',import.meta.url),'utf8');
class Element {
  constructor(){this.value='';this.checked=false;this.hidden=false;this.listeners={};this.classList={toggle(){},add(){},remove(){}};}
  setAttribute(){}
  focus(){this.focused=true;}
  select(){this.selected=true;}
  scrollIntoView(){}
  replaceChildren(){}
  append(){}
  addEventListener(name,fn){this.listeners[name]=fn;}
  click(){if(!this.disabled)this.onclick?.();}
  showModal(){this.open=true;}
  close(value){this.open=false;this.returnValue=value;this.listeners.close?.();}
  setCustomValidity(value){this.invalid=value;}
  reportValidity(){}
}
const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
const node=id=>nodes.get(id);
node('voice-source').value='wispr';node('language').value='en-IN';node('meal').value='Veg';node('slot').value='Lunch';
const storage=new Map();let starts=0;
globalThis.document={getElementById:node,querySelectorAll:()=>[],createElement:()=>new Element()};
globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)};
globalThis.window={addEventListener(){},SpeechRecognition:class {start(){starts++;this.onstart?.();}abort(){this.onend?.();}stop(){this.onend?.();}}};
await import('../dist/app.js');
function command(text){node('transcript').value=text;node('command-form').onsubmit({preventDefault(){}});}
test('Wispr preparation selects text without starting browser recognition',()=>{
  node('transcript').value='previous command';
  node('mic').click();
  assert.equal(node('transcript').focused,true);
  assert.equal(node('transcript').selected,true);
  assert.equal(starts,0);
  assert.equal(node('wispr-guide').hidden,false);
});
test('inserted Flow text is inert until review and explicit confirmation',()=>{
  node('transcript').value='Tomorrow give Rahul two veg tiffins at 90 rupees';
  assert.equal(storage.size,0);
  command(node('transcript').value);
  assert.equal(storage.size,0);
  assert.equal(node('quantity').value,2);
  command('Make that three tiffins');
  assert.equal(node('quantity').value,3);
  command('Confirm');
  const orders=JSON.parse(storage.get('dabbabolo.orders.v1'));
  assert.equal(orders.length,1);assert.equal(orders[0].quantity,3);
});
test('dialog dictation requires a valid confirm or cancel command',()=>{
  command('Mark Rahul’s payment as received');
  assert.equal(node('action-dialog').open,true);
  assert.equal(node('dialog-dictation').hidden,false);
  node('dialog-mic').click();
  assert.equal(node('dialog-command').focused,true);
  assert.equal(starts,0);
  node('dialog-command').value='hello';
  node('dialog-process').click();
  assert.equal(node('action-dialog').open,true);
  assert.equal(JSON.parse(storage.get('dabbabolo.orders.v1'))[0].paid,false);
  node('dialog-command').value='confirm';
  node('dialog-command').onkeydown({key:'Enter',preventDefault(){}});
  assert.equal(JSON.parse(storage.get('dabbabolo.orders.v1'))[0].paid,true);
});
test('browser microphone remains an explicitly selected fallback',()=>{
  node('voice-source').value='browser';node('voice-source').onchange();
  assert.equal(node('wispr-guide').hidden,true);
  node('mic').click();assert.equal(starts,1);
  node('voice-source').value='wispr';node('voice-source').onchange();
  node('mic').click();assert.equal(starts,1);
  assert.equal(node('mic-label').textContent,'Prepare dictation');
});
