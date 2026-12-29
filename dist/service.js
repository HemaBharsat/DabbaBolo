// Pure service reducer. A plan is a rule. A service owns only its exceptions and work.
export const meals=['Homestyle','Jain','Protein'];
export const dayAfterN=(day,n)=>new Date(Date.parse(day+'T12:00:00Z')+86400000*n).toISOString().slice(0,10);
export const weekday=day=>new Date(day+'T12:00:00Z').getUTCDay();
export const validDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&dayAfterN(d,0)===d;
const check=(ok,message)=>{if(!ok) throw new Error(message)};
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const str=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max;
export function initial(day,demo=false){
  const state={version:2,plans:[],runs:{},revision:0,seed:day,demo,events:[]};
  if(!demo)return state;
  const orders=[
    ['Asha Patil','Kothrud',2,0,'1 without onion'],['Kabir Shah','Baner',3,1,'Pack curd separately'],
    ['Meera Rao','Aundh',1,2,''],['Rohan Desai','Kothrud',4,0,'Extra chutney'],
    ['Neha Joshi','Baner',2,2,''],['Ira Kulkarni','Aundh',1,0,'Mild spice'],
    ['Arjun Nair','Baner',3,0,''],['Diya Jain','Aundh',2,1,''],
    ['Dev More','Kothrud',2,2,''],['Nikita Roy','Baner',1,0,''],
    ['Tara Singh','Aundh',2,0,''],['Anil Verma','Kothrud',1,1,'No pickle']
  ];
  for(const [i,[name,route,qty,m,note]] of orders.entries()){
    for(const slot of i<6?['Lunch','Dinner']:['Lunch']){
      const start=dayAfterN(day,-7);
      state.plans.push({id:'demo'+i+slot,name,route,qty,meal:meals[m],price:[95,110,135][m],note,
        start,end:dayAfterN(day,21),days:[0,1,2,3,4,5,6],slot});
    }
  }
  return state;
}
export const run=(db,k)=>db.runs[k]||{cap:32,changes:{},work:{},base:null,ack:null};
export function orders(db,k){
  const [day,slot]=k.split('/'),r=run(db,k);
  return db.plans.filter(p=>p.slot===slot&&day>=p.start&&day<=p.end&&p.days.includes(weekday(day)))
    .map(p=>({...p,...r.changes[p.id],stage:r.work[p.id]?.stage||0,paid:r.work[p.id]?.paid||false,
      changed:!!r.changes[p.id],original:p.qty}));
}
const signature=p=>JSON.stringify([p.meal,p.note.trim().toLowerCase()]);
export const snapshot=rows=>rows.filter(x=>x.qty).map(({id,name,qty,meal,note})=>({id,name,qty,meal,note}));
export function delta(before,now){
  const map=new Map();
  for(const [list,sign] of [[before,-1],[now,1]])for(const p of list){
    const key=signature(p), item=map.get(key)||{meal:p.meal,note:p.note,qty:0};
    item.qty+=sign*p.qty;
    map.set(key,item);
  }
  return [...map.values()].filter(x=>x.qty);
}
export function summary(db,k){
  const r=run(db,k),rows=orders(db,k),active=rows.filter(p=>p.qty),current=snapshot(rows);
  const sum=fn=>active.reduce((n,p)=>n+fn(p),0);
  return {r,rows,active,current,count:sum(p=>p.qty),value:sum(p=>p.qty*p.price),
    due:sum(p=>p.paid?0:p.qty*p.price),packed:sum(p=>p.stage>=1?p.qty:0),
    delivered:sum(p=>p.stage===2?p.qty:0),mix:meals.map(m=>sum(p=>p.meal===m?p.qty:0)),
    pending:r.ack?delta(r.ack,current):[],sinceLock:r.base?delta(r.base,current):[]};
}
function validPlan(p){
  return typeof p.id==='string'&&/^[a-z0-9-]{1,90}$/i.test(p.id)&&!Object.hasOwn(Object.prototype,p.id)&&str(p.name,60)&&str(p.route,50)
    &&integer(p.qty,1,100)&&integer(p.price,1,10000)&&meals.includes(p.meal)&&typeof p.note==='string'&&p.note.length<=140
    &&validDay(p.start)&&validDay(p.end)&&p.start<=p.end&&Date.parse(p.end)-Date.parse(p.start)<=365*86400000
    &&['Lunch','Dinner'].includes(p.slot)&&Array.isArray(p.days)&&p.days.length&&p.days.every(d=>integer(d,0,6));
}
export function apply(db,k,a){
  const [day,slot]=k.split('/');
  check(k===day+'/'+slot&&validDay(day)&&['Lunch','Dinner'].includes(slot),'Pick a valid service.');
  const {rows,r,count,current,pending}=summary(db,k);
  const next=structuredClone(r);
  const copy={...db,plans:[...db.plans],events:[...db.events],runs:{...db.runs,[k]:next}};
  const row=rows.find(p=>p.id===a.id);
  let event;
  switch(a.type){
    case 'add':{
      const p=a.plan;
      check(validPlan(p)&&p.start===day&&p.slot===slot&&p.days.includes(weekday(day)),'Check the dates, route, days, quantity and price.');
      check(!copy.plans.some(x=>x.id===p.id),'Already imported.');
      check(!rows.some(x=>x.name.toLowerCase()===p.name.toLowerCase()&&x.route.toLowerCase()===p.route.toLowerCase()),'Customer already scheduled here. Edit their row or distinguish the name.');
      for(let d=day;d&&d<=p.end;d=d===p.end?null:dayAfterN(d,1)){
        if(!p.days.includes(weekday(d)))continue;
        const key=d+'/'+slot,other=summary(db,key);
        check(!other.rows.some(x=>x.name.toLowerCase()===p.name.toLowerCase()&&x.route.toLowerCase()===p.route.toLowerCase()),'Already scheduled on '+d+'. Check overlapping plans.');
        check(!other.r.base||d===day,'Another date is locked: '+d+'. Add a single service instead.');
        check(other.count+p.qty<=other.r.cap,'Capacity exceeded on '+d+'. Adjust seats or plan length.');
      }
      copy.plans.push(structuredClone(p));event='Added '+p.name+' × '+p.qty+' · '+p.meal+' through '+p.end;break;
    }
    case 'modify':{
      check(row&&!row.stage&&!row.paid,'Unpack and reverse any payment before changing this order.');
      check(integer(a.qty,0,100)&&meals.includes(a.meal)&&typeof a.note==='string'&&a.note.length<=140,'Check quantity and meal.');
      check(count-row.qty+a.qty<=r.cap,'This would exceed capacity.');
      check(row.qty!==a.qty||row.meal!==a.meal||row.note!==a.note,'No change to apply.');
      next.changes[a.id]={qty:a.qty,meal:a.meal,note:a.note};
      event=row.name+' · '+row.meal+' × '+row.qty+' → '+a.meal+' × '+a.qty+(row.note!==a.note?' · note updated':'');break;
    }
    case 'stop':{
      check(row&&row.end>day,'No future dates on this plan.');
      for(const key of Object.keys(db.runs)){
        if(key.split('/')[0]>day&&orders(db,key).some(x=>x.id===a.id)){
          const future=db.runs[key];
          check(!future.base&&!future.changes[a.id]&&!future.work[a.id],'Future activity on '+key+'. End the plan after that service.');
        }
      }
      copy.plans=copy.plans.map(x=>x.id===a.id?{...x,end:day}:x);event='Ended '+row.name+' after this date';break;
    }
    case 'cap':
      check(integer(a.cap,1,999)&&a.cap>=count,'Capacity must cover scheduled boxes.');
      next.cap=a.cap;event='Capacity set to '+a.cap;break;
    case 'recipe':
      check(!r.base,'Portions are locked after prep starts.');
      check(Array.isArray(a.recipe)&&a.recipe.length===4&&a.recipe.every(line=>Array.isArray(line)&&line.length===3&&line.every(n=>integer(n,0,2000))),'Use whole portions from 0 to 2000.');
      next.recipe=structuredClone(a.recipe);event='Updated batch portions';break;
    case 'lock':
      check(count>0&&!r.base,'Service empty or already locked.');
      next.base=current;next.ack=current;event='Started prep · '+count+' boxes';break;
    case 'ack':
      check(pending.length,'No changes waiting.');
      next.ack=current;event='Kitchen confirmed '+pending.map(p=>(p.qty>0?'+':'')+p.qty+' '+p.meal+(p.note?' ('+p.note+')':'')).join(', ');break;
    case 'stage':
    case 'pay':{
      check(row?.qty&&r.base,'Start prep before packing.');
      const work=next.work[row.id]??={stage:0,paid:false};
      if(a.type==='stage'){
        check(integer(a.stage,0,2)&&Math.abs(row.stage-a.stage)===1,'Move one step at a time.');
        check(a.stage<row.stage||!pending.length,'Confirm the prep changes first.');
        check(!row.paid,'Reverse payment before moving back.');
        work.stage=a.stage;event=['Unpacked','Packed','Delivered'][a.stage]+' · '+row.name;
      }else{
        check(row.stage===2&&a.paid===!row.paid,'Update the delivery first.');
        work.paid=a.paid;event=(a.paid?'Collected':'Reversed')+' ₹'+row.qty*row.price+' · '+row.name;
      }
      break;
    }
    default: throw new Error('Unknown action.');
  }
  copy.revision++;
  copy.events.push({key:k,text:event,action:structuredClone(a),at:new Date().toISOString()});
  return copy;
}
