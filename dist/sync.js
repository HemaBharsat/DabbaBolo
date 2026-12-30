import {initial,apply,orders} from './service.js';

export function accountId(value){
  if(typeof value!=='string'||!/^[-_a-zA-Z0-9]{10,128}$/.test(value))throw Error('Use the full account ID shown in the team menu.');
  return value;
}

// Staff entries encode a single operation. No client-supplied role or arbitrary actions.
export function envelope(role,actor,service,actions){
  if(!actions.length||actions.length>100)throw Error('Select 1–100 changes.');
  const a=actions[0];
  let kind,payload;
  if(role==='owner'){
    kind='owner';payload=JSON.stringify(actions);
    if(payload.length>32000)throw Error('Save a smaller group of changes.');
  }else if(actions.length===1){
    if(role==='kitchen'&&['lock','ack'].includes(a.type)){kind=a.type;payload='ok'}
    if(a.type==='stage'){
      if(role==='kitchen'&&a.stage===1)kind='pack';
      if(role==='delivery'&&a.stage===2)kind='deliver';
      payload=a.id;
    }
  }
  if(!kind)throw Error('Your team role cannot make this change.');
  return {actor:accountId(actor),service,kind,payload};
}

export function decode(owner,e){
  if(e.kind==='owner'&&e.actor===owner){
    const actions=JSON.parse(e.payload);
    if(!Array.isArray(actions)||!actions.length||actions.length>100)throw Error('Invalid batch.');
    return actions;
  }
  if(e.actor!==owner){
    if(['lock','ack'].includes(e.kind))return [{type:e.kind}];
    if(['pack','deliver'].includes(e.kind))return [{type:'stage',id:e.payload,stage:e.kind==='pack'?1:2}];
  }
  throw Error('Unknown entry.');
}

export function project(owner,book,day,previous){
  const head=book?.head??0;
  if(!Number.isSafeInteger(head)||head<0)throw Error('Invalid revision.');
  let db=previous&&previous.head<=head?previous.db:initial(day);
  const rejected=previous&&previous.head<=head?[...previous.rejected]:[];
  for(let n=db.sequence||0;n<head;n++){
    const e=book.entries[n+1];
    if(!e)throw Error('Incomplete history. Reconnect to the kitchen.');
    let working=db;
    try{
      for(const a of decode(owner,e)){
        if(e.kind==='pack'&&orders(working,e.service).find(p=>p.id===a.id)?.stage!==0)throw Error('Order already packed.');
        working=apply(working,e.service,a);
        Object.assign(working.events.at(-1),{actor:e.actor,at:new Date(e.at).toISOString()});
      }
      db=working;
    }catch{
      // Retain the sequence even when a stale or invalid operation cannot be applied.
      rejected.push(n+1);
    }
  }
  return {head,db:{...db,sequence:head},rejected};
}

// External routes are snapshots. Never copy an order object into a sheet.
export function routeSheet(rows,route,service,revision,now=Date.now()){
  const stops=rows.filter(p=>p.route===route&&p.stage===1&&p.qty>0)
    .map(p=>({label:p.name,boxes:p.qty}));
  if(!stops.length)throw Error('Pack an order on this route before sharing.');
  return {service,route,revision,expires:now+30*60*1000,stops};
}
