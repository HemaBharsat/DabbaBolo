import { parseCommand, indiaToday, dayAfter, totals, validateOrder, paymentCandidates } from './parser.js';
const $ = id => document.getElementById(id);
const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
const KEY = 'dabbabolo.orders.v1';
let orders = [];
let draft = null;
let view = 'orders';
let selectedDate = indiaToday();
let recognition = null;
let voiceSource = 'wispr';
let listening = false;
let action = null;
let storageOK = true;
const escape = value => String(value ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function status(message, error = false) {
  $('status').textContent = message;
  $('status').classList.toggle('error',error);
}
function say(message) {
  if (!$('readback').checked || !window.speechSynthesis || listening) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  // Generated readbacks are English; recognition language is selected separately.
  utterance.lang = 'en-IN';
  utterance.rate = .95;
  speechSynthesis.speak(utterance);
}
function persist(next, restoring = false) {
  if (!storageOK && !restoring) { status('Stored data needs attention. Export a backup or restore a valid backup before making changes.',true); return false; }
  try { localStorage.setItem(KEY,JSON.stringify(next)); orders = next; storageOK=true; return true; }
  catch { storageOK=false; status('Storage is unavailable or full. Nothing was changed. Export your existing orders and free browser storage.',true); return false; }
}
function validRecord(order) {
  return order && typeof order.id === 'string' && order.id.length <= 100 && typeof order.customer === 'string'
    && typeof order.notes === 'string' && typeof order.paid === 'boolean' && !validateOrder(order).length;
}
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (!Array.isArray(saved) || saved.length > 5000 || !saved.every(validRecord) || new Set(saved.map(o=>o.id)).size !== saved.length) throw new Error('Invalid data');
  orders = saved;
} catch { storageOK=false; status('Stored orders could not be read. Export any recoverable backup before adding orders. Existing storage will not be overwritten.',true); }
function prettyDate(date) { return new Date(date+'T12:00:00Z').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); }
function currentOrders() {
  const term = $('search').value.trim().toLowerCase();
  return orders.filter(o=>o.date===selectedDate && o.customer.toLowerCase().includes(term));
}
function render() {
  const dayOrders = orders.filter(o=>o.date===selectedDate);
  const t = totals(dayOrders);
  $('stat-tiffins').textContent=t.quantity;
  $('stat-revenue').textContent=money(t.revenue);
  $('stat-pending').textContent=money(t.pending);
  $('stat-order-count').textContent='Across '+t.orders+' order'+(t.orders===1?'':'s');
  $('stat-pending-count').textContent=dayOrders.filter(o=>!o.paid).length+' unpaid orders';
  $('filter-date').value=selectedDate;
  $('today').classList.toggle('selected',selectedDate===indiaToday());
  $('tomorrow').classList.toggle('selected',selectedDate===dayAfter(indiaToday()));
  document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  $('page-title').textContent={orders:'Your kitchen, in order.',cooking:'A clear plan. A calmer kitchen.',payments:'Every payment, accounted for.'}[view];
  $('page-subtitle').textContent={orders:'You do the cooking. Let your voice handle the orders.',cooking:'Know what to cook, and the little details that matter.',payments:'Keep track of what’s paid and what’s still pending.'}[view];
  $('list-title').textContent={orders:'The order book',cooking:'Your cooking plan',payments:'Pending payments'}[view];
  $('list-caption').textContent=prettyDate(selectedDate)+' · '+(view==='payments'?'Unpaid orders for this delivery date.':'Good food starts with a clear plan.');
  let list=currentOrders();
  if(view==='payments') list=list.filter(o=>!o.paid);
  if (!list.length) {
    $('order-list').innerHTML='<div class="empty"><div class="empty-icon">♨</div><h3>'+ (view==='payments'?'Nothing pending here.':'A fresh page for your kitchen.')+'</h3><p>'+ (view==='payments'?'No unpaid orders match this date and search.':'Tap the microphone to add your first order, or load clearly labelled sample orders to explore.')+'</p></div>';
    return;
  }
  if(view==='cooking') {
    const groups = new Map();
    for(const o of list) {
      const key=o.meal+' · '+o.slot;
      groups.set(key,(groups.get(key)||0)+o.quantity);
    }
    $('order-list').innerHTML='<div class="cooking-grid">'+[...groups].map(([key,q])=>'<article class="cook-card"><h3>'+escape(key)+'</h3><strong>'+q+'</strong><p>tiffins to prepare</p></article>').join('')+'</div><div class="instructions"><h3>Special instructions</h3>'+list.filter(o=>o.notes).map(o=>'<p><strong>'+escape(o.customer)+':</strong> '+escape(o.notes)+' ('+o.quantity+' tiffins total)</p>').join('')+(list.some(o=>o.notes)?'':'<p>No special instructions recorded.</p>')+'</div>';
    return;
  }
  $('order-list').innerHTML='<div class="table-wrap"><table><thead><tr><th>Customer</th><th>Order</th><th>Amount</th><th>Payment</th><th>Actions</th></tr></thead><tbody>'+list.map(o=>'<tr><td><div class="customer-cell"><span class="customer-avatar">'+escape(o.customer.slice(0,2).toUpperCase())+'</span><div><strong>'+escape(o.customer)+'</strong><small>'+escape(o.slot)+(o.sample?' · Sample':'')+'</small></div></div></td><td>'+o.quantity+' × '+escape(o.meal)+'<small>'+escape(o.notes||'No special instructions')+'</small></td><td><strong>'+money(o.quantity*o.price)+'</strong><small>'+money(o.price)+' each</small></td><td><span class="badge '+(o.paid?'':'pending')+'">'+(o.paid?'Paid':'Pending')+'</span></td><td><div class="row-actions"><button data-pay="'+escape(o.id)+'">'+(o.paid?'Undo paid':'Mark paid')+'</button><button data-edit="'+escape(o.id)+'">Edit</button><button class="delete" data-delete="'+escape(o.id)+'" aria-label="Delete order for '+escape(o.customer)+'">×</button></div></td></tr>').join('')+'</tbody></table></div>';
}
function readDraft() {
  return {...draft,customer:$('customer').value.trim(),date:$('delivery-date').value,
    quantity:$('quantity').value===''?null:Number($('quantity').value),
    price:$('price').value===''?null:Number($('price').value),
    meal:$('meal').value,slot:$('slot').value,notes:$('notes').value.trim()};
}
function showDraft(order,warnings=[]) {
  draft={...order};
  $('draft-panel').hidden=false;
  $('customer').value=order.customer||'';
  $('delivery-date').value=order.date||indiaToday();
  $('quantity').value=order.quantity??'';
  $('price').value=order.price??'';
  $('meal').value=order.meal||'Veg';
  $('slot').value=order.slot||'Lunch';
  $('notes').value=order.notes||'';
  $('draft-warning').textContent=warnings.join(' ');
  updateDraftTotal();
  $('draft-panel').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function updateDraftTotal() {
  draft=readDraft();
  $('draft-total').textContent=draft.quantity&&draft.price ? draft.quantity+' tiffins · '+money(draft.quantity*draft.price)+' total' : 'Add the missing details before saving.';
}
function clearDraft() { draft=null; $('draft-panel').hidden=true; }
function saveDraft() {
  if(!draft) return status('There is no order waiting for confirmation.',true);
  const order=readDraft();
  const errors=validateOrder(order);
  if(errors.length) { $('draft-warning').textContent=errors.join(' '); status('Please complete the highlighted review card.',true); return; }
  if(!storageOK) return status('Storage needs attention. Export a backup before making changes.',true);
  const record={...order,id:order.id||crypto.randomUUID(),createdAt:order.createdAt||new Date().toISOString(),paid:order.paid||false};
  const next=order.id ? orders.map(o=>o.id===order.id?record:o) : [...orders,record];
  if(!persist(next)) return;
  selectedDate=record.date;
  clearDraft(); render();
  status('Saved: '+record.quantity+' tiffins for '+record.customer+' on '+prettyDate(record.date)+'.');
  say('Order saved. '+record.quantity+' tiffins for '+record.customer+'.');
}
function confirmAction(title,message,callback) {
  action=callback;
  $('dialog-title').textContent=title;
  $('dialog-message').textContent=message;
  $('dialog-details').replaceChildren();
  $('dialog-confirm').hidden=false;
  $('dialog-mic').disabled=voiceSource==='browser' && !recognition;
  $('dialog-mic').textContent=voiceSource==='wispr'?'Prepare dictation':'Speak';
  $('dialog-dictation').hidden=voiceSource!=='wispr';
  $('dialog-command').value='';
  $('action-dialog').returnValue='';
  $('action-dialog').showModal();
}
function changePayment(order) {
  confirmAction(order.paid?'Mark as unpaid?':'Payment received?',order.customer+' · '+prettyDate(order.date)+' · '+order.quantity+' '+order.meal+' tiffins · '+money(order.quantity*order.price),()=>{
    if(persist(orders.map(o=>o.id===order.id?{...o,paid:!o.paid}:o))) {
      render(); status('Payment updated for '+order.customer+'.'); say('Payment updated for '+order.customer+'.');
    }
  });
}
function handlePayment(name) {
  const matches=paymentCandidates(orders,name);
  if(matches.length===0) return status('No exact unpaid customer match for “'+name+'”. Check the customer name or use Mark paid beside the order.',true);
  if(matches.length===1) return changePayment(matches[0]);
  confirmAction('Which order?','Several unpaid orders match '+name+'. Select the exact order to review.',()=>{});
  $('dialog-confirm').hidden=true;
  for(const order of matches) {
    const button=document.createElement('button'); button.type='button'; button.className='payment-option';
    button.textContent=prettyDate(order.date)+' · '+order.slot+' · '+order.quantity+' '+order.meal+' · '+money(order.quantity*order.price);
    button.onclick=()=>{ action=null; $('action-dialog').close('cancel'); setTimeout(()=>changePayment(order),0); };
    $('dialog-details').append(button);
  }
}
function handleCommand(text) {
  if($('action-dialog').open) {
    const command=parseCommand(text);
    if(command.type==='confirm' && !$('dialog-confirm').hidden) $('action-dialog').close('confirm');
    else if(command.type==='cancel') $('action-dialog').close('cancel');
    else status('Please confirm, cancel, or choose the order in the open dialog.');
    return;
  }
  const result=parseCommand(text,draft?readDraft():null);
  if(result.type==='confirm') return saveDraft();
  if(result.type==='cancel') {clearDraft();return status('Draft cancelled. Nothing was saved.');}
  if(result.type==='summary') {
    selectedDate=result.date; view='cooking'; render();
    const t=totals(orders.filter(o=>o.date===selectedDate));
    const message=t.quantity+' tiffins across '+t.orders+' orders for '+prettyDate(selectedDate)+'.';
    status(message);say(message);return;
  }
  if(result.type==='payment') return handlePayment(result.customer);
  if(result.type==='order') {
    if(draft && !result.correction) return status('An order is already awaiting review. Confirm or cancel it before adding another.',true);
    showDraft(result.order,result.warnings);
    const o=result.order;
    status(result.correction?'Quantity corrected. Check the updated order, then confirm.':'Order draft ready. Check every field before confirming.');
    say((o.customer||'Customer name missing')+'. '+(o.quantity??'Missing quantity')+' tiffins. '+(o.price??'Missing price')+' rupees each. Please check the details, then say confirm.');
    return;
  }
  status(result.message,true);say('I could not understand that command. Please try again or use the form.');
}
$('command-form').onsubmit=e=>{e.preventDefault();handleCommand($('transcript').value);};
$('order-form').onsubmit=e=>{e.preventDefault();saveDraft();};
$('order-form').oninput=updateDraftTotal;
$('cancel-draft').onclick=()=>{clearDraft();status('Draft cancelled.');};
$('new-order').onclick=()=>{
  if(draft) { $('draft-panel').scrollIntoView({behavior:'smooth'}); return; }
  showDraft({customer:'',quantity:null,price:null,date:selectedDate,meal:'Veg',slot:'Lunch',notes:'',paid:false});
  $('customer').focus();
};
document.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{
  $('transcript').value=b.dataset.sample;
  handleCommand(b.dataset.sample);
  if(draft) $('draft-warning').textContent='Sample command — check the details. This becomes a real saved record only if you confirm.';
});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render();});
$('today').onclick=()=>{selectedDate=indiaToday();render();};
$('tomorrow').onclick=()=>{selectedDate=dayAfter(indiaToday());render();};
$('filter-date').onchange=e=>{if(e.target.value){selectedDate=e.target.value;render();}};
$('search').oninput=render;
$('order-list').onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  const id=button.dataset.pay||button.dataset.edit||button.dataset.delete;
  const order=orders.find(o=>o.id===id);if(!order)return;
  if(button.dataset.pay) changePayment(order);
  if(button.dataset.edit) {
    if(draft)return status('Confirm or cancel the current draft first.',true);
    showDraft(order,['Editing an existing order. Review and confirm to save changes.']);
  }
  if(button.dataset.delete) confirmAction('Delete this order?',order.customer+' · '+order.quantity+' tiffins on '+prettyDate(order.date)+'. This cannot be undone.',()=>{
    if(persist(orders.filter(o=>o.id!==id))){render();status('Order deleted.');}
  });
};
$('action-dialog').addEventListener('close',()=>{
  const pending=action;action=null;
  if($('action-dialog').returnValue==='confirm' && pending)pending();
});
$('demo-data').onclick=()=>{
  if(orders.some(o=>o.sample))return status('Sample orders are already loaded. Check today and tomorrow.');
  confirmAction('Load sample orders?','Adds four clearly labelled sample orders to explore today and tomorrow. Your existing orders will stay.',()=>{
    const today=indiaToday(),tomorrow=dayAfter(today);
    const sample=[
      {customer:'Asha Patil',quantity:2,price:90,meal:'Veg',notes:'One tiffin without onion',date:today,paid:false},
      {customer:'Rohan Shah',quantity:1,price:110,meal:'Jain',notes:'Less spicy',date:today,paid:true},
      {customer:'Meera Joshi',quantity:3,price:90,meal:'Veg',notes:'',date:today,paid:false},
      {customer:'Rahul',quantity:2,price:90,meal:'Veg',notes:'',date:tomorrow,paid:false}
    ].map(o=>({...o,id:crypto.randomUUID(),slot:'Lunch',sample:true,createdAt:new Date().toISOString()}));
    if(persist([...orders,...sample])){render();status('Sample orders loaded. Each is labelled Sample.');}
  });
};
$('export').onclick=()=>{
  const raw=storageOK?JSON.stringify({version:1,exportedAt:new Date().toISOString(),orders},null,2):localStorage.getItem(KEY);
  if(!raw)return status('No stored data is available to export.',true);
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='dabbabolo-backup-'+indiaToday()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  status('Backup downloaded. Keep it somewhere safe.');
};
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>2000000)throw new Error('Use a backup smaller than 2 MB.');
    const data=JSON.parse(await file.text());
    if(data.version!==1||!Array.isArray(data.orders)||data.orders.length>5000||!data.orders.every(validRecord)||new Set(data.orders.map(o=>o.id)).size!==data.orders.length)throw new Error('This is not a valid DabbaBolo backup.');
    confirmAction('Restore backup?', 'Replaces the '+orders.length+' orders on this browser with '+data.orders.length+' orders from your backup. Export current orders first if you need them.',()=>{
      if(persist(data.orders,true)){clearDraft();render();status('Backup restored.');}
    });
  }catch(error){status(error.message,true);}
};
$('dialog-mic').onclick=()=>{
  if(voiceSource==='wispr') prepareDictation($('dialog-command'));
  else $('mic').click();
};
function submitDialogCommand() {
  const command=parseCommand($('dialog-command').value);
  if(command.type!=='confirm' && command.type!=='cancel') {
    $('dialog-command').setCustomValidity('Dictate confirm or cancel, then review the command.');
    $('dialog-command').reportValidity();
    return;
  }
  $('dialog-command').setCustomValidity('');
  handleCommand($('dialog-command').value);
}
$('dialog-process').onclick=submitDialogCommand;
$('dialog-command').oninput=()=>{ $('dialog-command').setCustomValidity(''); };
$('dialog-command').onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();submitDialogCommand();}
};
$('help-button').onclick=()=>$('help-dialog').showModal();
$('close-help').onclick=()=>$('help-dialog').close();
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){
  recognition=new SpeechRecognition();
  recognition.continuous=false;recognition.interimResults=true;recognition.maxAlternatives=1;
  recognition.onstart=()=>{
    if(voiceSource!=='browser'){recognition.abort();return;}
    listening=true;$('mic').classList.add('listening');$('mic').setAttribute('aria-label','Stop listening');$('mic-label').textContent='Listening…';
    status('Listening. Say one command, then pause.');
  };
  recognition.onresult=e=>{
    if(voiceSource!=='browser')return;
    let transcript='';let final=false;
    for(let i=e.resultIndex;i<e.results.length;i++){transcript+=e.results[i][0].transcript;final ||= e.results[i].isFinal;}
    $('transcript').value=transcript;
    if(final){listening=false;handleCommand(transcript);}
  };
  recognition.onerror=e=>{if(voiceSource!=='browser')return;status({
    'not-allowed':'Microphone permission was denied. Allow microphone access in browser settings, or use typed commands.',
    'audio-capture':'No microphone was found. Connect one, or type your command.',
    'network':'The speech service could not connect. Check your connection or type your command.',
    'no-speech':'No speech was heard. Tap the microphone and try again.',
    'language-not-supported':'This speech language is unavailable in your browser. Choose another language or type your command.',
    'aborted':'Listening stopped.'
  }[e.error]||'Speech recognition is unavailable. Please use a typed command.',true);};
  recognition.onend=()=>{
    listening=false;updateVoiceControls();
  };
}
function prepareDictation(field) {
  window.speechSynthesis?.cancel();
  field.focus();
  field.select();
  status('Ready for Wispr Flow. Use your Flow shortcut, speak, then review the inserted command. This page does not activate Flow.');
}
function updateVoiceControls() {
  const wispr=voiceSource==='wispr';
  $('wispr-guide').hidden=!wispr;
  $('browser-language').hidden=wispr;
  $('mic').disabled=!wispr && !recognition;
  $('mic').classList.toggle('listening',!wispr && listening);
  $('mic').setAttribute('aria-label',wispr?'Prepare Wispr Flow dictation':listening?'Stop listening':'Start browser microphone');
  $('mic-label').textContent=wispr?'Prepare dictation':!recognition?'Voice unavailable':listening?'Listening…':'Browser microphone';
  $('mic-hint').textContent=wispr?'Then use your Flow shortcut':!recognition?'Use Wispr Flow or type':'Uses browser speech recognition';
}
$('voice-source').onchange=()=>{
  voiceSource=$('voice-source').value;
  if(recognition && listening)recognition.abort();
  listening=false;
  window.speechSynthesis?.cancel();
  updateVoiceControls();
  status(voiceSource==='wispr'?'Wispr Flow mode: prepare the text field, dictate with Flow, then review.':'Browser microphone mode: choose a language and tap the microphone.');
};
$('mic').onclick=()=>{
  if(voiceSource==='wispr')return prepareDictation($('transcript'));
  if(!recognition)return;
  if(listening){recognition.stop();return;}
  window.speechSynthesis?.cancel();
  recognition.lang=$('language').value;
  try{recognition.start();}catch{status('Speech is still resetting. Try again in a moment.',true);}
};
updateVoiceControls();
$('greeting-date').textContent=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).toUpperCase();
window.addEventListener('storage',e=>{
  if(e.key!==KEY)return;
  try{
    const next=JSON.parse(e.newValue||'[]');
    if(!Array.isArray(next)||!next.every(validRecord))throw new Error();
    orders=next;clearDraft();render();status('Orders updated in another tab. Any open draft was cleared to avoid overwriting changes.');
  }catch{status('Another tab changed storage to an unreadable format. Reload before editing.',true);storageOK=false;}
});
render();
