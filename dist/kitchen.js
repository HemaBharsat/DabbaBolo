import {initial,apply,summary,weekday,dayAfterN,meals,delta,validDay} from './service.js';
import {suggest} from './suggest.js';
import {indiaToday,parseCommand,validateOrder} from './parser.js';

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const rupees=n=>'₹'+n.toLocaleString('en-IN');
const uid=()=>crypto.randomUUID();
const paths={
 Board:'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
 Kitchen:'M3 10h18v4a8 7 0 0 1-8 7h-2a8 7 0 0 1-8-7zM7 6l1-3m4 3 1-3m4 3 1-3',
 Dispatch:'M2 6h12v11H2zM14 10h5l3 4v3h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 Activity:'M3 11a9 9 0 1 1 2 7M3 4v7h6M12 7v6l4 2',
 messages:'M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 1-2M7 9h10M7 13h6',
 add:'M12 4v16M4 12h16',edit:'M4 16 16 4l4 4L8 20H4zM14 6l4 4',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M6 9l6 6 6-6',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',moon:'M20 15A9 9 0 1 1 9 3a9 9 0 0 0 11 12Z',
 print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',arrow:'M4 12h16m-7-7 7 7-7 7',mic:'M9 6a3 3 0 1 1 6 0v6a3 3 0 1 1-6 0zM5 11a7 7 0 0 0 14 0m-7 7v4'
};
const icon=n=>`<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[n]}"/></svg>`;
// Original line illustrations. All shapes inherit the service palette.
Object.assign(paths,{
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  date:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
  shop:'M3 10l2-6h14l2 6q-3 4-6 0-3 4-6 0-3 4-6 0M5 13v7h14v-7M9 20v-5h5v5',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 13 12 14m0 3v.2',
  repeat:'M4 10V7h15m-3-3 3 3-3 3M20 14v3H5m3 3-3-3 3-3',
  note:'M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8m-8 4h5',
  pin:'M19 10q0 5-7 11-7-6-7-11a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  filter:'M3 6h5m4 0h9M3 17h10m4 0h4M8 4h4v4H8zM13 15h4v4h-4z',
  login:'M15 4h5v16h-5M3 12h12m-5-5 5 5-5 5',
  sort:'M7 20V4L3 8m14-4v16l4-4'
});
$('drawing').innerHTML=`<svg viewBox="0 0 230 170" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">
<g class="city" opacity=".54"><circle cx="157" cy="64" r="33" stroke-dasharray="1 3"/>
<path d="M0 129V73h35v55M0 68h38l-8-8H6zM18 59V43l12 4-12 4M35 127V89h27V72h18v56m0-22h15V94h27v33M122 127V85h29v42m0-29h17v29M163 98V78h37v49M169 77q-1-13 13-21 14 9 13 21M182 56V45m18 81V62h30M213 62V50h17M0 127h230M90 44q7-3 11 3 5-8 12-6M54 30q5-3 9 2 3-6 9-5"/>
${[9,23,45,66,105,133,174,187,209,222].map((x,i)=>`<path class="window" d="M${x} ${[94,94,107,91,113,105,96,96,88,88][i]}v-8q3-6 6 0v8z"/>`).join('')}</g>
<g class="nightSky" stroke="none" fill="#ffcd8b"><path d="M157 37a18 18 0 1 0 12 25q-23-4-12-25Z"/>
<path d="M90 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm112 12 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
<circle cx="64" cy="53" r="2"/><circle cx="132" cy="8" r="1.6"/><circle cx="22" cy="19" r="1.5"/>
<path fill="#ffd588" opacity=".25" d="M142 74 212 63V98L142 80Z"/></g>
<g class="scooter" stroke-width="2" fill="#183e35"><path d="M19 138h191M4 138h7m169 7h21M53 146h57"/>
${[74,154].map(x=>`<circle cx="${x}" cy="125" r="13"/><circle cx="${x}" cy="125" r="7"/>`).join('')}
<path d="M50 122q3-25 17-27h28l10 23h18l13-23-9-16 8-3q14 17 12 34l-17 17H94v-5zM138 115q20-17 34 5h-35zM125 75q12-6 19-3v10l-14 1zM121 74h-9m17-2-6-12"/>
<ellipse cx="120" cy="58" rx="5" ry="3"/><rect x="61" y="88" width="41" height="8" rx="4"/>
<rect x="39" y="61" width="34" height="32" rx="4"/><path d="M39 71h34M39 82h34M51 61v-5h10v5m-5 0v32m-40 11h24m-13 8h9M65 108h13m-13 5h10"/>
</g></svg>`;
const art=`<svg class="art" viewBox="0 0 150 140" aria-hidden="true" fill="none" stroke="#563c14" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
<defs><pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 3 3 0" stroke-width=".75"/></pattern></defs>
<ellipse cx="80" cy="121" rx="56" ry="6" fill="url(#hatch)" stroke="none"/>
<g transform="rotate(8 80 75)"><path d="M36 34v70c0 21 83 21 83 0V34" fill="#ffe6a0"/>
${[39,62,85].map(y=>`<g transform="translate(0 ${y})"><path d="M38 0q2 9 16 10v20q-13-3-16-9zm57 10 20-7v21q-9 8-20 8z" fill="url(#hatch)" stroke="none"/><path d="M34 0c4 17 84 17 87 0v4c-4 17-83 17-87 0z" fill="#f7b943"/><path d="M60 20v9m4-10v11m7-5v5" stroke-width=".85"/></g>`).join('')}
<ellipse cx="77.5" cy="38" rx="43.5" ry="13" fill="#ffdb79"/><ellipse cx="77.5" cy="38" rx="35" ry="9" fill="#ffe5a0"/>
<path d="M57 38V20q0-8 8-8h25q8 0 8 8v18h-6V21q0-3-4-3H67q-4 0-4 3v17zM86 53h9v63h-9z" fill="#f7b943"/>
<rect x="83" y="69" width="15" height="24" rx="3" fill="#ffe6a0"/><path d="M87 74h7v9h-7zM88 88h5M42 108q10 6 29 6"/>
</g><path d="M9 54h13m-8-10 10 5m-3-13 7 8M128 94q13-8 11-19-11 5-11 19Zm-3 10q9-9 19-4-8 8-19 4Z"/></svg>`;
const btn=(a,label,cls='',id='',title='')=>shared&&shared.role!=='owner'&&(
  ['add','edit','cap','recipe','pay','backstage','inbox','import','voice','restore','stop'].includes(a)||
  shared.role==='delivery'&&['lock','review'].includes(a)||
  a==='forward'&&label!==(shared.role==='kitchen'?'Pack':'Deliver')
)?'':`<button type="button" data-action="${a}" data-id="${esc(id)}" class="${cls}" ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${label}</button>`;
const opt=(values,selected)=>values.map(v=>`<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
const field=(name,label,value='',attr='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${attr}></label>`;
const select=(name,label,values,value)=>`<label>${label}<select name="${name}">${opt(values,value)}</select></label>`;
const dialog=$('dialog');
const nice=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const prefix='dabbabolo.service.2.';
let mode='demo',day=indiaToday(),slot='Lunch',tab='Board',query='',area='All routes',db,unavailable=false,toastTimer;
const key=()=>day+'/'+slot;
const report=()=>summary(db,key());
const getKey=()=>prefix+mode;
const notify=message=>{clearTimeout(toastTimer);$('toast').textContent=message;animate($('toast'),[{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],240);toastTimer=setTimeout(()=>$('toast').textContent='',4000)};
function load(){
  try{
    const saved=localStorage.getItem(getKey());
    db=saved?JSON.parse(saved):initial(indiaToday(),mode==='demo');
    if(db.version!==2||!db.plans||!db.runs)throw Error();
    if(!saved)localStorage.setItem(getKey(),JSON.stringify(db));
    unavailable=false;
  }catch{unavailable=true;db=initial(indiaToday(),true)}
}
try{if(localStorage.getItem(prefix+'mode')==='live'||(!localStorage.getItem(prefix+'mode')&&localStorage.getItem('dabbabolo.orders.v1')))mode='live'}catch{}
let cloud,connection,shared,waitTimer;
function leave(){
  clearTimeout(waitTimer);
  connection?.close();connection=null;shared=null;
  dialog.close();dialog.innerHTML='';
  load();tab='Board';slot='Lunch';move(indiaToday());
}
function join(owner){
  if(!cloud.current()?.emailVerified)return account();
  if(!/^[-_a-zA-Z0-9]{10,128}$/.test(owner))throw Error('Enter the full owner ID.');
  if(shared)leave();
  connection?.close();clearTimeout(waitTimer);
  modal('Opening kitchen','<p>Checking membership and loading the current service…</p>'+btn('leave','Cancel'));
  const denied=()=>{
    leave();notify('Kitchen unavailable. Check membership and connection.');
  };
  waitTimer=setTimeout(denied,15000);
  connection=cloud.connect(owner,indiaToday(),next=>{
    if(!next.online&&shared?.owner!==owner)return;
    clearTimeout(waitTimer);
    const first=!shared||shared.owner!==owner;
    const stale=shared&&(shared.head!==next.head||shared.role!==next.role);
    shared=next;db=next.db;unavailable=false;
    if(first||stale){dialog.close();dialog.innerHTML=''}
    if(first){tab=next.role==='delivery'?'Dispatch':'Board';slot='Lunch';move(indiaToday())}
    else render();
  },denied);
}
async function authTask(fn){
  const form=$('form');
  if(form?.ariaBusy==='true')return;
  if(form)form.ariaBusy='true';
  try{
    await fn();
    if(!dialog.open||form!==$('form'))return;
    await account();
  }catch(e){fail(Error(cloud.friendly(e)))}
  finally{if(form)form.ariaBusy='false'}
}
async function account(page='login'){
  if(!cloud){
    modal('Team sign-in','<p>Connecting to Firebase…</p>');
    try{cloud=await import('./cloud.js');await cloud.ready}
    catch{cloud=null;throw Error('Sign-in unavailable. Check your connection. Local kitchens remain available.')}
    if(!dialog.open)return;
  }
  const u=cloud.current();
  const out=btn('signout','Sign out','plain');
  if(u&&!u.emailVerified)return modal('Verify your email',`<p>Open the verification link sent to ${esc(u.email)}, then return here.</p>${btn('verified','Check verification','primary')}${btn('resend','Resend email')}${out}`);
  if(u){
    return modal('Team kitchens',`<p class="wraptext">Signed in as <b>${esc(u.email)}</b></p>
    ${field('self','Your account ID',u.uid,'readonly')}
    <small>Share your ID with the owner to request access. Your personal cloud kitchen starts empty. Local orders stay on this device.</small>
    ${btn('own','Open my cloud kitchen','primary')}${btn('members','Manage my team')}
    ${btn('join','Open another kitchen')}${shared?btn('leave','Back to local workspace'):''}${shared?.role==='owner'?btn('export','Download kitchen backup'):''}${out}`);
  }
  const signup=page==='signup',reset=page==='reset';
  modal(reset?'Reset password':signup?'Create an account':'Sign in to your kitchen',
    `<p>${reset?'Enter your account email to request a reset link.':'Share prep, packing and delivery updates with your team.'}</p>
    ${reset?'':btn('google','Continue with Google','wide')}
    ${field('email','Email','','type="email" autocomplete="email" required')}
    ${reset?'':field('password','Password','','type="password" required '+(signup?'minlength="12" autocomplete="new-password" placeholder="At least 12 characters"':'autocomplete="current-password"'))}
    <div class="row">${btn(signup||reset?'login':'signup',signup||reset?'Back to sign in':'Create account','small plain')}${!signup&&!reset?btn('forgot','Forgot password?','small plain'):''}</div>
    <small>Close to keep using your browser workspace. Local orders stay separate.</small>`,
    reset?'Send reset link':signup?'Register and verify':'Sign in',v=>{
      if(reset)return cloud.reset(v.email.trim()).then(()=>modal('Check your email','<p>If the account exists, look for a reset link.</p>'+btn('login','Back to sign in'))).catch(e=>fail(Error(cloud.friendly(e))));
      return authTask(()=>cloud[signup?'register':'login'](v.email.trim(),v.password));
    });
}
async function members(){
  const list=await cloud.roster();
  if(!dialog.open)return;
  modal('Manage my team',`<p>Both roles can read all orders, notes and prices. Confirm the account ID with the person before granting access.</p>
  ${Object.entries(list).map(([id,role])=>`<div class="line"><div class="wraptext">${esc(id)}<small>${esc(role)}</small></div>${btn('remove','Revoke','small',id)}</div>`).join('')}
  ${field('member','Team member account ID','','required autocomplete="off"')}
  <label>Role<select name="role"><option value="kitchen">Kitchen · prep and pack</option><option value="delivery">Delivery · mark delivered</option></select></label>
  ${btn('account','Back','small plain')}`,'Review access',v=>{
    const id=v.member.trim();
    modal('Confirm team access',`<p class="wraptext">Give ${esc(id)} the ${esc(v.role)} role in your own kitchen? They will have access to the full service history.</p>`,'Grant access',async()=>{await cloud.grant(id,v.role);await members()});
  });
}

load();
const boxes=n=>n+(n===1?' box':' boxes');
// Animation is decorative. Changes to orders never wait for a transition.
const root=document.documentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let quiet=false;
try{quiet=localStorage.getItem(prefix+'quiet')==='true'}catch{}
function syncMotion(){
  root.dataset.motion=quiet||reduce.matches?'off':'on';
  if(root.dataset.motion==='off')document.getAnimations?.().forEach(a=>a.cancel());
  const control=$('motion');
  if(control){
    control.textContent=reduce.matches?'Reduced motion (system)':quiet?'Motion off':'Motion on';
    control.disabled=reduce.matches;
    control.setAttribute('aria-pressed',String(root.dataset.motion==='on'));
  }
}
reduce.addEventListener('change',syncMotion);
syncMotion();
function animate(el,frames,ms=300,delay=0){
  if(root.dataset.motion==='off'||!el?.animate||document.hidden)return;
  el.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.2,.74,.25,1)'});
}
function revealRows(){
  document.querySelectorAll('.content tbody tr,.content .packrow,.content .portiongrid,.content .line').forEach((el,i)=>{
    if(i<9)animate(el,[{opacity:.42,transform:'translateY(5px)'},{opacity:1,transform:'none'}],220,i*23);
  });
}
let changing;
function selectService(id){
  if(slot===id&&!changing)return;
  changing?.skipTransition();
  const change=()=>{
    slot=id;move(day);
    document.querySelector('.group .selected').focus({preventScroll:true});
    enterService(true);
  };
  if(!document.startViewTransition||root.dataset.motion==='off')return change();
  const transition=document.startViewTransition(change);
  changing=transition;
  transition.finished.finally(()=>{if(changing===transition)changing=null});
}
function enterService(shift){
  if(shift){
    const control=document.querySelector('.group .selected');
    animate(control,[{opacity:.45},{opacity:1}],250);
    animate(control?.querySelector('svg'),[{transform:'rotate(-90deg) scale(.5)'},{transform:'none'}],460);
    animate(document.querySelector('.ticket .art'),[{transform:'rotate(-16deg) translateY(14px)',opacity:0},{transform:'rotate(4deg) translateY(-2px)',opacity:1},{transform:'none',opacity:1}],600);
    animate(document.querySelector('.moonrise'),[{transform:'translate(-9px,16px) rotate(-38deg)',opacity:0},{transform:'none',opacity:1}],640);
    animate(document.querySelector('.meter i'),[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],620);
    animate(document.querySelector('.blend'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],520);
    animate(document.querySelector('.scooter'),[{transform:'translateX(-18px)'},{transform:'translateX(2px)'},{transform:'none'}],680);
  }
  animate(document.querySelector('.title h1'),[{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}]);
  revealRows();
}
function acknowledge(actions){
  const ids=new Set(actions.map(a=>a.id||a.plan?.id));
  document.querySelectorAll('[data-order]').forEach(el=>{
    if(ids.has(el.dataset.order))animate(el,[{backgroundColor:slot==='Dinner'?'#594976':'#fbe3a9'},{backgroundColor:'transparent'}],920);
  });
  animate(document.querySelector('.big'),[{transform:'scale(.95)'},{transform:'none'}],350);
}
const moon=`<svg class="moonrise" aria-hidden="true" viewBox="0 0 84 58">
  <path fill="#ffcd8b" d="M43 8a20 20 0 1 0 17 29A21 21 0 0 1 43 8Z"/>
  <g fill="#eee1ff"><path d="M60 7q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8ZM11 28q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6Z"/>
  <circle cx="73" cy="31" r="1.8"/><circle cx="22" cy="9" r="1.6"/><circle cx="63" cy="48" r="1.3"/></g></svg>`;
let focusGroup='All',sortBy='',direction=1,job='All';
const isManager=()=>!shared||shared.role==='owner';
const compactDate=()=>new Date(day+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
function render(){
  root.dataset.service=slot.toLowerCase();
  document.querySelector('meta[name="theme-color"]').content=slot==='Dinner'?'#17172a':'#183e35';
  const restoreSearch=document.activeElement===$('search')&&$('search')?[$('search').selectionStart,$('search').selectionEnd]:null;
  const s=report(),pending=s.pending.length;
  const workspace=shared?'Team · '+shared.role:unavailable?'Read only':mode==='demo'?'Demo kitchen':'My kitchen';
  $('workspace').innerHTML=icon('shop')+esc(workspace)+icon('down');
  $('workspace').dataset.action=shared?'account':'workspace';
  $('nav').innerHTML=['Board','Kitchen','Dispatch','Activity'].map(t=>btn('tab',icon(t)+t+(t==='Kitchen'&&pending?'<i class="alertdot"></i>':''),tab===t?'selected':'',t)).join('');
  document.querySelector('nav .selected').setAttribute('aria-current','page');
  $('support').innerHTML=btn('guide',icon('help')+'How it works','plain')+(location.protocol==='file:'||shared?'':btn('account',icon('login')+(cloud?.current()?'Account':'Sign in'),'signin'));
  const heading={Board:slot+' service',Kitchen:'Kitchen prep',Dispatch:'Dispatch',Activity:'Service activity'}[tab];
  const status=pending?'Prep changed':s.count&&s.count===s.delivered?'Delivered':s.r.base?'In prep':'Planning';
  document.title=heading+' · DabbaBolo';
  $('main').innerHTML=`<div class="toolbar between">
  <div class="datebar"><div class="dates">${btn('prev',icon('back'),'','','Previous day')}
  <label class="when">${icon('date')}<span>${compactDate()}${day.slice(0,4)!==indiaToday().slice(0,4)?' '+day.slice(0,4):''}</span><input id="date" aria-label="Service date" type="date" value="${day}" min="2000-01-01" max="2099-12-31"></label>${btn('next',icon('next'),'','','Next day')}</div>
  ${btn('today','Today',day===indiaToday()?'today':'')}</div>
  <div class="group">${['Lunch','Dinner'].map((t,i)=>btn('slot',icon(i?'moon':'sun')+t,t===slot?'selected':'',t)).join('')}</div></div>
  ${unavailable?'<div role="alert" class="notice">Storage unavailable. Read-only samples shown. Existing records are unchanged.</div>':''}
  ${shared?`<div class="notice wraptext">${shared.online?'Connected':'Offline · edits paused'} · ${shared.role} · Kitchen ${esc(shared.owner)} · Revision ${shared.head}${shared.rejected.length?' · Skipped invalid updates '+shared.rejected.join(', '):''}</div>`:''}
  <div class="between title"><div><h1>${heading}${slot==='Dinner'?moon:''}</h1><p><span class="state ${pending?'warn':''}">${status}</span> · ${s.active.length} order${s.active.length===1?'':'s'} · ${routes(s.active).length} route${routes(s.active).length===1?'':'s'}</p></div>
    <div class="row">${tab==='Board'&&isManager()?btn('inbox',icon('messages')+'Review messages')+btn('add',icon('add')+'New order','primary'):btn('print',icon('print')+'Print sheet')+(tab!=='Board'?btn('tab','Back to board','','Board'):'')}</div></div>
  ${pending?changeBox(s):''}
  <div class="layout">
    <div class="stack content">${tab==='Board'?board(s):tab==='Kitchen'?kitchen(s):tab==='Dispatch'?dispatch(s):historyView()}</div>
    <aside class="stack">${hero(s)}${mixView(s)}
    <div class="tip"><h3>${shared?'Team workspace':mode==='demo'?'Try a late change':'On this device'}</h3><p>${shared?'Your team can read the full service history.':mode==='demo'?'Start prep, then load the sample in Review messages to see how the kitchen handles a swap.':'Your orders live in this browser. Export a backup before clearing its storage.'}</p>
    ${btn('workspace',(shared?'Team & account':mode==='demo'?'Open my kitchen':'Workspace & backup')+icon('arrow'),'plain')}</div></aside>
  </div>
  <div class="between foot"><span>IST · ${shared?'Cloud kitchen':'This browser'}</span><button type="button" class="plain small" id="motion" data-action="motion"></button>${btn('guide','How it works','plain small')}</div><div class="print">${paper(s)}</div>`;
  syncMotion();
  if(tab==='Board'){
    drawRows();
    if(restoreSearch){$('search').focus({preventScroll:true});$('search').setSelectionRange(...restoreSearch)}
    $('search').oninput=e=>{query=e.target.value;drawRows()};
    $('routes').onchange=e=>{area=e.target.value;drawRows();revealRows()};
  }
  $('date').onchange=e=>{if(e.target.value&&e.target.validity.valid)move(e.target.value)};
  $('date').onclick=e=>{try{e.target.showPicker()}catch{}};
  document.querySelectorAll('[data-action="slot"],[data-action="job"]').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('selected')));
}
function hero(s){
  const {count,r}=s,progress=r.base?s.delivered:count,limit=r.base?count:r.cap;
  const cta=!count&&!r.base?btn('add','Add first order','wide dark'):!r.base?btn('lock','Start prep'+icon('arrow'),'wide dark'):
    s.pending.length?'':tab==='Dispatch'?btn('print','Print packing list'+icon('print'),'wide dark'):btn('tab',(tab==='Kitchen'?'Go to dispatch':'View kitchen')+icon('arrow'),'wide dark',tab==='Kitchen'?'Dispatch':'Kitchen');
  return `<section class="ticket"><div class="ticketbody">${art}
    <div class="kicker">${r.base?'Delivered':'Planned boxes'}</div>
    <div class="big">${progress}<span> / ${limit}</span></div>
    <div class="meter"><i style="width:${limit?100*progress/limit:0}%"></i></div>
    <div class="capacity">${r.base?s.packed+' packed · '+(count-s.packed)+' to pack':count===limit?'At capacity':boxes(limit-count)+' available'}</div>
    </div>${cta}</section>`;
}
const diffList=items=>items.map(x=>`<div class="between change"><span class="wraptext">${x.meal}${x.note?' · '+esc(x.note):''}</span><strong>${x.qty>0?'+' : ''}${x.qty}</strong></div>`).join('');
const changeBox=s=>`<div class="notice urgent between" role="status"><div><h3>Packing paused</h3>${diffList(s.pending)}</div>${btn('review','Review adjustments','dark')||'Waiting for the kitchen'}</div>`;
const mixView=s=>`<section class="box pad breakdown"><div class="between"><h2>Meal mix</h2>${btn('cap','Capacity','plain small')}</div>
  <div class="blend">${s.mix.map((n,i)=>n?`<span class="m${i}" style="flex:${n}"></span>`:'').join('')}</div>
  ${meals.map((m,i)=>`<div class="between"><span class="meal m${i}">${m}</span><b>${s.mix[i]}</b></div>`).join('')}
  <hr><div class="between"><h2>Payments</h2></div>
  <div class="between"><span>Order value</span><b>${rupees(s.value)}</b></div>
  <div class="between"><span>Collected</span><b>${rupees(s.value-s.due)}</b></div>
  <div class="between total"><b>To collect</b><b>${rupees(s.due)}</b></div></section>`;
const food=p=>`<span class="meal m${meals.indexOf(p.meal)}">${p.meal}</span>`;
const routes=rows=>[...new Set(rows.map(p=>p.route))].sort();
const filters={
  All:p=>true,Instructions:p=>p.qty&&p.note,Edited:p=>p.qty&&p.changed,Skipped:p=>!p.qty
};
function board(s){
  const opts=['All routes',...routes(s.rows)];
  if(!opts.includes(area))area=opts[0];
  return `<section class="box ledger">
    <div class="filters"><label class="finder">${icon('search')}<input type="search" placeholder="Search orders or notes" aria-label="Search orders" id="search" value="${esc(query)}"><kbd>/</kbd></label>
    <label class="routechoice">${icon('filter')}<select id="routes" aria-label="Delivery route">${opt(opts,area)}</select></label></div>
    <div id="segments"></div><div id="list"></div></section>`;
}
function drawRows(){
  const s=report(),q=query.toLowerCase().trim();
  const base=s.rows.filter(p=>(area==='All routes'||p.route===area)&&[p.name,p.note,p.meal,p.route].join(' ').toLowerCase().includes(q));
  const rows=base.filter(filters[focusGroup]);
  $('segments').innerHTML=Object.keys(filters).map(k=>btn('focus',k+(k==='All'?' orders':'')+` <span>${base.filter(filters[k]).length}</span>`,k===focusGroup?'selected':'',k)).join('');
  $('segments').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===focusGroup));
  const value=p=>sortBy==='amount'?p.price*p.qty:p[sortBy];
  if(sortBy)rows.sort((a,b)=>direction*(typeof value(a)==='number'?value(a)-value(b):value(a).localeCompare(value(b))));
  const caption=boxes(rows.reduce((a,p)=>a+p.qty,0))+' · '+rupees(rows.reduce((a,p)=>a+p.qty*p.price,0));
  $('list').innerHTML=rows.length?`<table><thead><tr>${[['name','Customer'],['route','Area'],['meal','Meal'],['qty','Qty'],['amount','Amount']].map(([id,label])=>`<th scope="col" aria-sort="${sortBy===id?direction===1?'ascending':'descending':'none'}">${btn('sort',label+(sortBy===id?direction===1?' ↑':' ↓':icon('sort')),'',id)}</th>`).join('')}<th aria-label="Actions"></th></tr></thead><tbody>`+
  rows.map(p=>`<tr data-order="${esc(p.id)}" class="${p.qty?'':'off'}">
    <td><b>${esc(p.name)}</b>${p.changed&&p.qty?'<small class="modified">Edited</small>':p.start!==p.end?'<span class="recurs" title="Repeating order" aria-label="Repeating order">'+icon('repeat')+'</span>':''}
    ${p.note&&p.qty?'<small class="instruction">'+icon('note')+esc(p.note)+'</small>':''}</td>
    <td>${esc(p.route)}</td><td>${p.qty?food(p):'<em>Skipped</em>'}</td>
    <td data-unit="${p.qty===1?'box':'boxes'}">${p.qty}</td><td>${rupees(p.qty*p.price)}<small>${p.paid?'Paid':p.stage===2?'Delivered':p.stage?'Packed':''}</small></td>
    <td>${btn('edit',icon('edit'),'plain',p.id,'Edit '+p.name)}</td></tr>`).join('')+
    `</tbody></table><div class="between tally"><span>${rows.length} of ${s.rows.length} orders</span><b>${caption}</b></div>`:
    `<div class="empty"><h2>${s.rows.length?'No matching orders':'Nothing scheduled yet'}</h2><p>${s.rows.length?'Try another view or clear your filters.':isManager()?'Add a single delivery or a repeating meal plan.':'The kitchen owner can add orders here.'}</p>${btn(s.rows.length?'clear':'add',s.rows.length?'Clear filters':'New order','primary')}</div>`;
}
const defaults=[[2,3,2],[90,80,110],[130,120,140],[160,170,180]];
const items=['Rotis','Dry rice','Dal (cooked)','Sabzi (cooked)'];
function quantities(mix,recipe){
  return recipe.map((v,i)=>{
    const total=v.reduce((a,n,j)=>a+n*mix[j],0);
    return [items[i],i===0?total+' pcs':total>=1000?+(total/1000).toFixed(3)+' kg':total+' g'];
  });
}
const ingredientList=s=>quantities(s.mix,s.r.recipe||defaults).map(([n,v])=>`<div class="line"><span>${n}</span><b>${v}</b></div>`).join('');
function adjustments(s){
  const recipe=s.r.recipe||defaults;
  return s.pending.map(p=>{
    const sign=p.qty>0?'Add':'Set aside';
    const mix=meals.map(m=>m===p.meal?Math.abs(p.qty):0);
    return `<section class="gap"><b>${sign} ${Math.abs(p.qty)} × ${p.meal}</b>
      ${p.note?`<p class="wraptext">${esc(p.note)}</p>`:''}
      ${quantities(mix,recipe).map(([n,v])=>`<div class="line"><span>${n}</span><b>${v}</b></div>`).join('')}</section>`;
  }).join('');
}
function kitchen(s){
  const notes=s.active.filter(x=>x.note);
  return `<section class="box pad"><div class="between"><h2>Batch quantities</h2>${btn('recipe','Edit portions','small')}</div>
  <p class="sub">${s.r.recipe?'Custom':'Example'} portions × current boxes. Check special instructions separately.</p>
  <div class="portiongrid"><div>Ingredient</div>${meals.map((m,i)=>`<div class="m${i}">${m}<small>${boxes(s.mix[i])}</small></div>`).join('')}<div>Total</div>
  ${quantities(s.mix,s.r.recipe||defaults).map(([n,v],i)=>`<div>${n}</div>${meals.map((m,j)=>`<div>${(s.r.recipe||defaults)[i][j]*s.mix[j]}${i?' g':''}</div>`).join('')}<div>${v}</div>`).join('')}</div>
  <div class="mobileportions">${quantities(s.mix,s.r.recipe||defaults).map(([name,total],i)=>`<details><summary>${name}<b>${total}</b>${icon('down')}</summary>
  ${meals.map((m,j)=>`<div class="between"><span class="meal m${j}">${m} · ${boxes(s.mix[j])}</span><b>${(s.r.recipe||defaults)[i][j]*s.mix[j]} ${i?'g':'pcs'}</b></div>`).join('')}</details>`).join('')}</div></section>
  <section class="box pad"><h2>Special instructions · ${notes.length}</h2>${notes.map(p=>`<div class="line"><div class="wraptext"><b>${esc(p.note)}</b><small>${esc(p.name)} · ${esc(p.route)} · ${boxes(p.qty)}</small></div>${food(p)}</div>`).join('')||'<p class="sub">No notes for this service.</p>'}</section>
  <div class="box pad gap"><h2>Changes since prep started</h2>${s.r.base?`<p>Initial count: ${s.r.base.reduce((n,x)=>n+x.qty,0)} · Current count: ${s.count}</p>${diffList(s.sinceLock)||'<p>Meal mix unchanged.</p>'}`:'<p>Start prep to record the kitchen’s first count. New instructions will appear as separate batches.</p>'}</div>`;
}
function dispatch(s){
  const jobs={'All':p=>true,'To pack':p=>!p.stage,'To deliver':p=>p.stage===1,'To collect':p=>p.stage===2&&!p.paid};
  const visible=s.active.filter(jobs[job]);
  return `<section class="box"><div class="jobs">${Object.keys(jobs).map(k=>btn('job',k+` <span>${s.active.filter(jobs[k]).length}</span>`,job===k?'selected':'',k)).join('')}</div><div class="pad"><h2>Delivery routes</h2><p class="sub">${!s.r.base?'Start prep to unlock packing.':s.pending.length?'Confirm the changes before continuing.':'Mark each handoff, then record collection. Prices stay fixed for any meal swaps.'}</p></div>
  ${!visible.length?'<div class="empty">No orders in this queue.</div>':routes(visible).map(route=>{
    const rows=visible.filter(p=>p.route===route);
    return `<div class="between route"><span>${esc(route)}</span><span>${boxes(rows.reduce((n,p)=>n+p.qty,0))}</span></div>`+rows.map(p=>`<div class="between packrow" data-order="${esc(p.id)}"><div class="wraptext"><b>${esc(p.name)}</b> · ${p.qty} × ${p.meal}<small>${esc(p.note)} ${rupees(p.qty*p.price)} · ${p.paid?'Collected':['To pack','Packed','Delivered'][p.stage]}</small></div><div class="actions">
    ${p.stage&&!p.paid?btn('backstage','Undo','small plain',p.id):''}
    ${p.stage===2?btn('pay',p.paid?'Reverse payment':'Collect '+rupees(p.qty*p.price),p.paid?'small':'small green',p.id):s.r.base&&!s.pending.length?btn('forward',p.stage?'Deliver':'Pack',p.stage?'small primary':'small blue',p.id):''}</div></div>`).join('');
  }).join('')}</section>`;
}
function historyView(){
  const entries=db.events.filter(x=>x.key===key()).reverse();
  return `<section class="box pad"><h2>Service log · ${entries.length}</h2>${entries.map(e=>`<div class="line"><div class="wraptext">${esc(e.text)}<small>${e.actor?'By '+esc(e.actor)+' · ':''}${new Date(e.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</small></div></div>`).join('')||'<p class="space">No changes recorded for this service.</p>'}</section>`;
}
function paper(s){
  return `<h1>DabbaBolo · ${slot}</h1><p>${day} · ${boxes(s.count)} · ${!shared&&mode==='demo'?'DEMO · ':''}${!s.r.base?'DRAFT':s.pending.length?'CHANGES PENDING':'PREP STARTED'} · Revision ${db.revision}</p>
  ${tab==='Activity'?historyView():`${tab==='Kitchen'?ingredientList(s)+diffList(s.pending):''}${routes(s.active).map(route=>`<h2 class="space">${esc(route)}</h2>${s.active.filter(p=>p.route===route).map(p=>`<section class="line"><div>${p.stage?'☑':'☐'} ${esc(p.name)} · ${p.qty} × ${p.meal}<small>${esc(p.note)}</small></div>${tab==='Kitchen'?'':p.paid?'Paid':rupees(p.qty*p.price)}</section>`).join('')}`).join('')}`}
  <p class="space">${s.pending.length?'Review changes before packing.':''}</p>`;
}
function move(d){
  if(d<'2000-01-01'||d>'2099-12-31')return;
  day=d;query='';area='All routes';focusGroup='All';job='All';render();
}
function modal(title,html,label,fn){
  dialog.scrollTop=0;
  dialog.innerHTML=`<div class="between modalhead"><h2 id="heading">${esc(title)}</h2>${btn('close',icon('close'),'small plain','','Close')}</div><form id="form">${html}<div class="err" id="error" role="alert"></div>${label?`<button class="primary" type="submit">${esc(label)}</button>`:''}</form>`;
  $('form').onsubmit=async e=>{e.preventDefault();const data=new FormData(e.target);try{await fn?.(Object.fromEntries(data),data)}catch(err){fail(err)}};
  if(!dialog.open)dialog.showModal();
  animate(dialog,[{opacity:.6,transform:'translateY(14px)'},{opacity:1,transform:'none'}],210);
}
const fail=err=>dialog.open?$('error').textContent=err.message:notify(err.message);
async function write(actions,after){
  if(unavailable)throw Error('Storage unavailable. Open in a browser with local storage.');
  const resetFilters=()=>{if(actions.some(a=>a.type==='add')){focusGroup='All';query='';area='All routes'}};
  if(shared){
    const session=connection;
    await session.write(db,key(),actions);
    if(session!==connection)return;
    dialog.close();resetFilters();if(after)after();render();acknowledge(actions);notify('Saved to team kitchen');return;
  }
  const keyAtClick=key(),old=db,ns=getKey();
  const save=()=>{
    if(ns!==getKey()||old!==db||JSON.stringify(old)!==localStorage.getItem(ns))throw Error('This workspace changed in another tab. Reload before saving.');
    let next=old;
    for(const a of actions)next=apply(next,keyAtClick,a);
    localStorage.setItem(ns,JSON.stringify(next));
    db=next;
  };
  if(navigator.locks)await navigator.locks.request(ns,save);else save();
  dialog.close();resetFilters();if(after)after();render();acknowledge(actions);notify(actions.length===1?db.events.at(-1).text:'Saved '+actions.length+' changes');
}
const commit=(a,fn)=>write([a],fn);
const serviceTag=()=>`<p>${slot} · ${nice(day)} · ${day.slice(0,4)}</p>`;
function add(draft={}){
  modal('New order',serviceTag()+`<div class="row">${btn('voice',icon('mic')+'Dictate or type','small blue')}${shared?'':btn('import','From order book','small')}</div>
  ${draft.hint?'<div class="notice">'+esc(draft.hint)+'</div>':''}
  ${field('name','Customer',draft.name,'required maxlength="60" autocomplete="off"')}
  <div class="two">${field('route','Delivery area',draft.route,'required list="areas" maxlength="50"')}${select('meal','Meal',meals,draft.meal)}</div>
  <datalist id="areas">${routes(db.plans).map(x=>`<option>${esc(x)}</option>`).join('')}</datalist>
  <div class="two">${field('qty','Boxes',draft.qty??1,'type="number" required min="1" max="100"')}${field('price','₹ per box',draft.price??95,'type="number" required min="1" max="10000"')}</div>
  ${field('note','Packing instructions',draft.note,'maxlength="140"')}
  <label class="check"><input type="checkbox" id="repeat" name="repeat">Repeat every week</label>
  <div id="schedule" class="gap" hidden><div class="days">${days.map((n,i)=>`<label><input type="checkbox" name="days" value="${i}" checked ${i===weekday(day)?'disabled':''}>${n}</label>`).join('')}</div>
  ${field('end','Last delivery date',dayAfterN(day,27),'type="date" min="'+day+'" max="'+dayAfterN(day,365)+'"')}</div>`,'Save order',(v,f)=>{
    const plan={id:draft.id||uid(),name:v.name.trim(),route:v.route.trim(),qty:+v.qty,price:+v.price,note:v.note.trim(),meal:v.meal,start:day,slot,
      end:v.repeat?v.end:day,days:[weekday(day),...(v.repeat?f.getAll('days').map(Number):[])]};
    return commit({type:'add',plan},()=>{query='';area='All routes'});
  });
  $('repeat').onchange=()=>$('schedule').hidden=!$('repeat').checked;
}
function edit(p){
  const stoppable=p.end>day?btn('stop','End plan after this date','danger small',p.id):'';
  const repeat=p.start!==p.end?`<small>Repeats ${p.days.map(i=>days[i]).join(', ')} through ${p.end}</small>`:'';
  const info=serviceTag()+repeat;
  if(p.stage)return modal(p.name,info+'<p>Undo delivery and packing on Dispatch before editing this order.</p>'+stoppable);
  modal(p.name,info+`<p>This change applies only to this service. The agreed rate stays ${rupees(p.price)} per box.</p>
  <div class="two">${field('qty','Boxes · 0 to skip',p.qty,'type="number" min="0" max="100" required')}${select('meal','Meal',meals,p.meal)}</div>
  ${field('note','Packing instructions',p.note,'maxlength="140"')}
  ${btn('restore','Restore scheduled details','small',p.id)}${stoppable}`,'Apply change',v=>commit({type:'modify',id:p.id,qty:+v.qty,meal:v.meal,note:v.note.trim()}));
}
let recognition;
function voice(){
  modal('Draft from speech',`<p>Type or dictate a single order. Speech may be processed by your browser provider. Review every field.</p>
  <textarea name="speech" id="speech" aria-label="Transcript" required placeholder="Tomorrow Rahul la don veg dabbe, pratyeki 90 rupaye"></textarea>
  <div class="row">${btn('speak',icon('mic')+'Speak','small')}<select aria-label="Language" style="width:auto" id="lang"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="mr-IN">Marathi</option></select></div>`,'Review draft',v=>{
    const r=parseCommand(v.speech,null,indiaToday());
    if(r.type!=='order')throw Error('Try a single order with a name, quantity, meal and price.');
    const o=r.order;
    if(o.meal==='Non-veg')throw Error('No matching meal on this menu. Check with the customer.');
    slot=o.slot;move(o.date);
    add({name:o.customer,price:o.price||'',qty:o.quantity||'',note:o.notes,meal:o.meal==='Veg'?'Homestyle':o.meal,hint:'Check date, meal and price. '+r.warnings.join(' ')});
  });
}
function speak(){
  const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!Speech)throw Error('Speech unavailable. Type the transcript here.');
  recognition?.abort();const input=$('speech');recognition=new Speech();recognition.lang=$('lang').value;
  recognition.onresult=e=>input.value=e.results[0][0].transcript;
  recognition.onerror=()=>{if(input.isConnected)$('error').textContent='Could not hear the order. Type instead.'};
  recognition.start();
}
dialog.onclose=()=>recognition?.abort();

function inbox(value=''){
  const sample=slot==='Dinner'?'Asha Patil: skip\nKabir Shah: make it 5\nRohan Desai: kal nahi':'Asha Patil: skip\nDiya Jain: make it 4\nKabir Shah: kal nahi';
  modal('Review messages',serviceTag()+`<p>Paste one change per line as <b>Name: request</b>. These apply to this service only. Remove date words after checking them. The matcher runs locally.</p>
  <textarea name="lines" id="lines" aria-label="Messages" required maxlength="3000" placeholder="${esc(sample)}">${esc(value)}</textarea>
  ${!shared&&mode==='demo'?btn('sample','Load sample','small blue'):''}<small>Examples: skip · send 3 boxes · जैन चाहिए · दोन नाही. Uncertain phrases stay out of the batch.</small>`,'Preview changes',v=>{
    const s=report(),lines=v.lines.split('\n').map(x=>x.trim()).filter(Boolean);
    if(!lines.length||lines.length>30)throw Error('Paste 1–30 lines.');
    const proposals=lines.map(line=>suggest(line,s.rows));
    const picks=proposals.map((item,i)=>{
      const a=item.action;
      if(a&&proposals.filter(x=>x.action?.id===a.id).length>1)return {reason:'Multiple changes for this customer. Resolve manually.'};
      return item;
    });
    modal('Confirm changes',serviceTag()+`<p>Only selected suggestions will be applied. Skipped requests stay unchanged. Raw messages are not saved.</p>`+
      picks.map((x,i)=>{
        const a=x.action,p=s.rows.find(t=>t.id===a?.id);
        return `<div class="gap wraptext"><small>${esc(lines[i])}</small>${!a?`<span class="danger">${esc(x.reason)}</span>`:`<label class="check"><input name="choice" type="checkbox" value="${i}">${esc(p.name)} · ${p.qty} ${p.meal} → ${a.qty?a.qty+' '+a.meal:'Skip'}</label>`}</div>`;
      }).join('')+`<div class="notice info" id="impact"></div>${btn('revise','Edit messages','small')}`,'Apply selected changes',(_,f)=>{
        const actions=selected(f);
        if(!actions.length)throw Error('Select a suggestion or edit your messages.');
        return write(actions);
      });
    const selected=f=>f.getAll('choice').map(i=>picks[i].action).sort((a,b)=>a.qty-s.rows.find(x=>x.id===a.id).qty-(b.qty-s.rows.find(x=>x.id===b.id).qty));
    const recalc=()=>{
      try{
        const actions=selected(new FormData($('form')));
        const end=actions.reduce((d,a)=>apply(d,key(),a),db),now=summary(end,key());
        $('impact').innerHTML=`<b>${actions.length} selected · ${s.count} → ${now.count} boxes</b>${diffList(delta(s.current,now.current))}<span>${rupees(s.value)} → ${rupees(now.value)}</span>`;
      }catch(error){$('impact').textContent=error.message}
    };
    $('form').onchange=recalc;recalc();
    dialog.querySelector('[data-action=revise]').onclick=()=>inbox(v.lines);
  });
  dialog.querySelector('[data-action=sample]')?.addEventListener('click',()=>{$('lines').value=sample});
}
function portions(s){
  const locked=!!s.r.base;
  modal('Per-box portions',`<p>${locked?'Portions are fixed for this run.':'Set whole portions for this service before starting prep.'} Use pieces for rotis and grams for everything else.</p>`+
    items.map((n,i)=>`<div class="gap"><b>${n}</b><div class="row" style="display:grid;grid-template-columns:repeat(3,1fr)">${meals.map((m,j)=>field('q'+i+j,m,(s.r.recipe||defaults)[i][j],'type="number" required min="0" max="2000" '+(locked?'disabled':''))).join('')}</div></div>`).join(''),
    locked?'':'Save portions',v=>commit({type:'recipe',recipe:items.map((_,i)=>meals.map((_,j)=>+v['q'+i+j]))}));
}
function downloads(){
  const backup={version:2,seed:db.seed,demo:db.demo,events:db.events.map(({key,action,at})=>({key,action,at}))};
  const url=URL.createObjectURL(new Blob([JSON.stringify(backup)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='DabbaBolo-'+mode+'-'+day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
async function restore(){
  const file=$('file').files[0];if(!file||file.size>12000000)throw Error('Select a JSON backup under 12 MB.');
  const previous=db,ns=getKey(),data=JSON.parse(await file.text());
  if(data.version!==2||data.demo!==db.demo||!validDay(data.seed)||!Array.isArray(data.events)||data.events.length>20000)throw Error('Use a valid backup from the same workspace, up to 20,000 events.');
  let rebuilt=initial(data.seed,data.demo);
  for(const e of data.events){
    if(!/^\d{4}-\d\d-\d\d\/(Lunch|Dinner)$/.test(e.key)||!Number.isFinite(Date.parse(e.at)))throw Error('Invalid service record.');
    rebuilt=apply(rebuilt,e.key,e.action);
    rebuilt.events.at(-1).at=new Date(e.at).toISOString();
  }
  if(previous!==db||ns!==getKey()||!dialog.open)return;
  modal('Replace current workspace?',`<p>This backup contains ${rebuilt.plans.length} plans and ${rebuilt.events.length} events. It replaces all records in this workspace. Export a copy first.</p>`,'Replace workspace',()=>{
    if(previous!==db||localStorage.getItem(ns)!==JSON.stringify(previous))throw Error('Workspace changed. Reload first.');
    localStorage.setItem(ns,JSON.stringify(rebuilt));db=rebuilt;dialog.close();render();
  });
}
function workspace(){
  if(shared)return account();
  modal('Workspace',`<p>${mode==='demo'?'Fictional orders for trying the workflow.':'Your own private browser workspace.'} No cloud sync. Anyone using this browser profile can access the records and unencrypted exports.</p>
  ${btn('switch',mode==='demo'?'Switch to my kitchen':'Switch to demo kitchen','primary')}
  ${mode==='demo'?btn('reset','Reset demo orders'):''}
  ${btn('export','Download backup · '+db.events.length+' events')}
  <label>Restore a backup<input id="file" type="file" accept=".json"></label>${btn('restoreFile','Check backup')}
  ${location.protocol==='file:'?'':`<a class="btn" href="classic.html">Open original voice order book</a>`}
  ${btn('guide','How it works','plain')}`);
}
function importOld(){
  if(mode==='demo')throw Error('Switch to My kitchen before importing personal orders.');
  const old=JSON.parse(localStorage.getItem('dabbabolo.orders.v1')||'[]');
  const available=old.filter(o=>!o.sample&&o.date===day&&o.slot===slot&&!o.paid&&o.meal!=='Non-veg'&&!validateOrder(o).length&&Number.isInteger(o.price)&&/^[a-z0-9-]{1,80}$/i.test(o.id)&&!db.plans.some(p=>p.id==='old-'+o.id));
  modal('Import a single order',serviceTag()+`<p>Copy unpaid Veg or Jain orders for this service from the original order book. Add an area and confirm the details. This is a one-time copy. Payments do not sync.</p>${available.map((o,i)=>btn('legacy',esc(o.customer)+' × '+o.quantity+' · '+rupees(o.price*o.quantity),'',i)).join('')||'<p>No eligible orders on this browser and origin.</p>'}`);
  dialog.querySelectorAll('[data-action=legacy]').forEach(b=>b.onclick=()=>{
    const o=available[b.dataset.id];add({id:'old-'+o.id,name:o.customer,price:o.price,qty:o.quantity,note:o.notes,meal:o.meal==='Veg'?'Homestyle':o.meal});
  });
}
async function routeAction(a,id){
  const s=report(),p=s.rows.find(x=>x.id===id);
  switch(a){
    case 'account':case 'login':return account();
    case 'signup':return account('signup');
    case 'forgot':return account('reset');
    case 'google':return authTask(cloud.google);
    case 'verified':return authTask(async()=>{await cloud.refresh();if(!cloud.current().emailVerified)throw Error('Verification is still pending.')});
    case 'resend':await cloud.verify();$('error').textContent='Verification sent.';return;
    case 'signout':leave();await cloud.logout();render();return notify('Signed out.');
    case 'own':return join(cloud.current().uid);
    case 'join':return modal('Open another kitchen',field('owner','Owner account ID','','required autocomplete="off"')+'<p>The owner must grant you access first.</p>','Connect',v=>join(v.owner.trim()));
    case 'members':return members();
    case 'remove':return modal('Revoke access?',`<p class="wraptext">Remove ${esc(id)} from your kitchen?</p>`,'Revoke access',async()=>{await cloud.grant(id,null);await members()});
    case 'leave':return leave();
    case 'close':if(connection&&!shared)return leave();dialog.close();dialog.innerHTML='';return;
    case 'motion':
      quiet=!quiet;
      try{localStorage.setItem(prefix+'quiet',String(quiet))}catch{}
      return syncMotion();
    case 'tab':tab=id;render();enterService(false);return window.scrollTo(0,0);
    case 'slot':return selectService(id);
    case 'today':return move(indiaToday());
    case 'prev':case 'next':return move(dayAfterN(day,a==='prev'?-1:1));
    case 'focus':focusGroup=id;drawRows();revealRows();$('segments').querySelector('.selected').focus({preventScroll:true});return;
    case 'sort':
      direction=sortBy===id?-direction:1;sortBy=id;drawRows();revealRows();$('list').querySelector('th[aria-sort]:not([aria-sort="none"]) button').focus({preventScroll:true});return;
    case 'job':job=id;render();revealRows();document.querySelector('.jobs .selected').focus({preventScroll:true});return;
    case 'clear':return move(day);
    case 'add':return add();
    case 'edit':return edit(p);
    case 'restore':{
      const original=db.plans.find(x=>x.id===id);
      for(const n of ['qty','meal','note'])$('form').elements[n].value=original[n];
      return;
    }
    case 'stop':return modal('End repeating plan?',`<p>Keep ${esc(p.name)} on ${day} and stop future occurrences. Past services remain intact.</p>`,'End plan',()=>commit({type:'stop',id}));
    case 'voice':return voice();
    case 'speak':return speak();
    case 'import':return importOld();
    case 'inbox':return inbox();
    case 'recipe':return portions(s);
    case 'cap':return modal('Service capacity',serviceTag()+field('cap','Maximum boxes',s.r.cap,'type="number" required min="1" max="999"'),'Update capacity',v=>commit({type:'cap',cap:+v.cap}));
    case 'lock':return modal('Start kitchen prep?',serviceTag()+`<p>Record the original ${boxes(s.count)} and freeze portion sizes. Future edits will show the difference before packing continues.</p>${ingredientList(s)}`,'Start prep',()=>commit({type:'lock'},()=>{tab='Kitchen'}));
    case 'review':return modal('Adjust kitchen batches',serviceTag()+`<p>Standard portions per batch. Check special instructions separately before packing.</p>${adjustments(s)}`,'Kitchen has adjusted',()=>commit({type:'ack'}));
    case 'forward':case 'backstage':return commit({type:'stage',id,stage:p.stage+(a==='forward'?1:-1)});
    case 'pay':return modal(p.paid?'Reverse collection?':'Confirm payment',`<p>${esc(p.name)} · ${day} · ${slot} · ${rupees(p.qty*p.price)}. This only changes the record. It does not move money.</p>`,p.paid?'Reverse collection':'Mark received',()=>commit({type:'pay',id,paid:!p.paid}));
    case 'print':return window.print();
    case 'workspace':return workspace();
    case 'export':return downloads();
    case 'restoreFile':return restore();
    case 'switch':{
      const to=mode==='demo'?'live':'demo';
      localStorage.setItem(prefix+'mode',to);mode=to;load();dialog.close();tab='Board';slot='Lunch';return move(indiaToday());
    }
    case 'reset':return modal('Reset sample kitchen?','<p>Replace your demo changes with the sample week. Personal orders stay untouched.</p>','Reset demo',()=>{
      if(mode!=='demo')return;
      localStorage.removeItem(getKey());load();dialog.close();tab='Board';slot='Lunch';move(indiaToday());
    });
    case 'guide':return modal('From order to delivery',`<p>1. Choose a date and service. Add a single order or a weekly schedule. Each service starts with capacity for 32 boxes. Edit capacity as needed.</p><p>2. Set portions in Kitchen. Start prep to save the first count. Review messages against this service and confirm each suggested change.</p><p>3. Adjust batches, check notes and acknowledge the difference. Pack by area, mark delivery and record full payment on Dispatch.</p><p>4. Review Activity and download a backup from the workspace menu. Local workspaces stay on this device. Sign in for a separate team kitchen. Use one editing tab. Notes require human review for dietary needs.</p>`);
  }
}
dialog.addEventListener('cancel',()=>{if(connection&&!shared)leave()});
document.addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select'))return;
  if(e.key==='/'&&$('search')){e.preventDefault();$('search').focus()}
});
document.addEventListener('click',e=>{
  const row=e.target.closest('#list tbody tr');
  if(row&&!e.target.closest('button')&&!window.getSelection().toString())return row.querySelector('button')?.click();
  const b=e.target.closest('[data-action]');
  if(b)routeAction(b.dataset.action,b.dataset.id).catch(fail);
});
window.addEventListener('storage',e=>{
  if(!shared&&(e.key===getKey()||e.key===null)){
    if(dialog.open)dialog.close();load();render();notify('Workspace refreshed from another tab.');
  }
});
render();
