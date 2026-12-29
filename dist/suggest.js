// A small, local nearest-example classifier. The output is a suggestion, never a write.
const examples={
  skip:['skip','skip my meal','cancel','dabba nako','नको','डब्बा नको','नहीं','छुट्टी','no tiffin today'],
  quantity:['make it #','change to #','send # tiffins','only # boxes','# dabbe','# डबे','# टिफिन','# डब्बे','# tiffins please'],
  meal:['switch to jain','make it homestyle','protein please','जैन चाहिए','जैन हवे','regular instead','jain dabba']
};
const normal=s=>s.normalize('NFC').toLowerCase().replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c)).replace(/[,!?।]/g,' ').replace(/\s+/g,' ').trim();
function grams(s){
  const t=' '+s.replace(/\d+/g,'#')+' ',bag=new Set();
  for(let i=0;i<t.length-2;i++)bag.add(t.slice(i,i+3));
  return bag;
}
const train=Object.entries(examples).map(([intent,list])=>[intent,list.map(grams)]);
export function suggest(line,rows){
  const [name,...tail]=line.split(':');
  const msg=normal(tail.join(':')),matches=rows.filter(x=>normal(x.name)===normal(name));
  const reject=reason=>({reason});
  if(matches.length!==1)return reject(matches.length?'More than one match. Use the order list.':'Use an exact scheduled name followed by a colon.');
  const p=matches[0];
  if(p.stage||p.paid||!p.qty)return reject('Order already skipped or packed. Review manually.');
  if(line.includes('?')||!msg||/tomorrow|today|yesterday|aaj|kal|udya|आज|कल|उद्या|lunch|dinner|weekly|daily|monday|tuesday|wednesday|thursday|friday|saturday|sunday|[.:+−\-]/u.test(msg))
    return reject('Check the date or service manually. Enter just the change.');
  const g=grams(msg);
  const scores=train.map(([intent,refs])=>({intent,score:Math.max(...refs.map(r=>
    2*[...g].filter(x=>r.has(x)).length/(g.size+r.size||1)))})).sort((a,b)=>b.score-a.score);
  const {intent,score}=scores[0];
  if(score<0.35||score-scores[1].score<0.14)return reject('Unclear request. Review the order directly.');
  let qty=p.qty,meal=p.meal;
  const clean=msg.replace(/^(?:please|pls) /,'').replace(/ (?:please|pls)$/,'');
  if(intent==='skip'&&/^(?:skip|cancel|skip my meal|skip my tiffin|dabba nako|डब्बा नको|नको|नहीं|छुट्टी)$/.test(clean))qty=0;
  else if(intent==='quantity'&&/^(?:(?:make it|change to|send|only) )?[1-9]\d?(?: (?:tiffins?|boxes|dabbe|डबे|टिफिन|डब्बे))?$/.test(clean))
    qty=Number(clean.match(/\d+/)[0]);
  else if(intent==='meal'&&/^(?:(?:switch to|make it) )?(?:jain|जैन|protein|homestyle|regular)(?: (?:instead|dabba|चाहिए|हवे))?$/.test(clean))
    meal=/jain|जैन/.test(clean)?'Jain':clean.includes('protein')?'Protein':'Homestyle';
  else return reject('Unsupported or compound request. Check manually.');
  if(p.qty===qty&&p.meal===meal)return reject('Already matches the order.');
  return {name:p.name,intent,score,action:{type:'modify',id:p.id,meal,qty,note:p.note}};
}
