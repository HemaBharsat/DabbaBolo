// Deterministic prototype parser. No external model, API key, or hidden AI call.
export function indiaToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone:'Asia/Kolkata', year:'numeric', month:'2-digit', day:'2-digit' }).format(now);
}
export function dayAfter(day) {
  const d = new Date(day + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0,10);
}
export function normalize(text) {
  return text.normalize('NFC').toLowerCase()
    .replace(/[०-९]/g, c => String('०१२३४५६७८९'.indexOf(c)))
    .replace(/[.,!?।]/g, ' ').replace(/\s+/g, ' ').trim();
}
const numbers = {
  one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  ek:1, do:2, don:2, teen:3, tin:3, char:4, chaar:4, paach:5, panch:5, saha:6, saat:7, aath:8, nau:9, daha:10, das:10,
  'एक':1,'दो':2,'दोन':2,'तीन':3,'चार':4,'पाच':5,'पाँच':5,'सहा':6,'छह':6,'सात':7,'आठ':8,'नऊ':9,'नौ':9,'दहा':10,'दस':10,
  fifty:50, sixty:60, seventy:70, eighty:80, ninety:90, hundred:100,
  पन्नास:50, साठ:60, सत्तर:70, ऐंशी:80, नव्वद:90, सौ:100, शंभर:100, नब्बे:90
};
function num(value) {
  const s = normalize(value);
  if (/^\d+$/.test(s)) return Number(s);
  if (s === 'one hundred' || s === 'ek sau' || s === 'एक सौ') return 100;
  return numbers[s] ?? null;
}
const numericWords = Object.keys(numbers).join('|');
const n = '(\\d+|one hundred|ek sau|एक सौ|' + numericWords + ')';
const unit = '(?:tiffins?|dabbas?|dabbe|dabba|डब्बे|डबे|डबा|टिफिन|डब्बा)';
function readNumber(text, pattern, group=1) {
  const match = text.match(new RegExp(pattern, 'iu'));
  return match ? num(match[group]) : null;
}
export function validateOrder(order) {
  const errors = [];
  if (!order.customer?.trim() || order.customer.trim().length > 80) errors.push('Add a customer name (1–80 characters).');
  if (!Number.isInteger(order.quantity) || order.quantity < 1 || order.quantity > 200) errors.push('Quantity must be a whole number from 1 to 200.');
  if (!Number.isFinite(order.price) || order.price < 1 || order.price > 10000) errors.push('Add a price between ₹1 and ₹10,000 per tiffin.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(order.date || '') || Number.isNaN(Date.parse(order.date + 'T12:00:00Z')) || new Date(order.date + 'T12:00:00Z').toISOString().slice(0,10) !== order.date) errors.push('Choose a valid delivery date.');
  if (!['Veg','Non-veg','Jain'].includes(order.meal)) errors.push('Choose a meal type.');
  if (!['Lunch','Dinner'].includes(order.slot)) errors.push('Choose lunch or dinner.');
  if ((order.notes || '').length > 500) errors.push('Keep instructions under 500 characters.');
  return errors;
}
export function parseCommand(raw, draft = null, today = indiaToday()) {
  const text = normalize(raw);
  if (/[-−]\s*[0-9०-९]|[0-9०-९]\.[0-9०-९]/u.test(raw)) return {type:'unknown',message:'Use positive whole numbers for quantities and rupee prices in this prototype.'};
  if (!text) return { type:'unknown', message:'Speak an order, or type it below.' };
  if (/^(confirm|save|save order|yes confirm|पक्का|सेव्ह|पुष्टी|हाँ|हो)$/.test(text)) return {type:'confirm'};
  if (/^(cancel|cancel order|रद्द|रद्द करा)$/.test(text)) return {type:'cancel'};
  const hasWord = word => new RegExp('(?:^|[^\\p{L}\\p{M}])(?:' + word + ')(?![\\p{L}\\p{M}])', 'u').test(text);
  const ambiguous = hasWord('कल|kal');
  const tomorrow = ambiguous || hasWord('tomorrow|udya|उद्या');
  const date = tomorrow ? dayAfter(today) : today;
  if (/(how many|total|किती|कितने|kitne|kiti|summary|cooking total)/u.test(text)) return {type:'summary',date};
  if (/(payment|paid|पैसे|पेमेंट|पैसा)/u.test(text) && /(\b(?:received|paid|completed|settled|done)\b|मिळाले|जमा|मिला|मिल गए|झाले|आले|mil gaye)/u.test(text) && !new RegExp(unit,'u').test(text)) {
    if (/(\b(?:not|unpaid|pending|never|incomplete|partially|partly|nahi)\b|n['’]t\b|नहीं|नाही|बाकी)/u.test(text)) return {type:'unknown',message:'Payment was not marked received. Use the order’s payment button to review its status.'};
    const ignored = new Set(['mark','payment','received','paid','completed','settled','done','as','is','has','been','पैसे','पेमेंट','पैसा','मिळाले','जमा','मिला','मिल','गए','झाले','आले','mil','gaye']);
    const person = text.replace(/['’]s/g,'').split(' ').filter(word=>!ignored.has(word)).join(' ').trim().replace(/(?:चे|के|ला)$/u,'').trim();
    return person ? {type:'payment',customer:person} : {type:'unknown',message:'Say whose payment was received.'};
  }
  const correction = /(?:make (?:that|it)|change|instead|नाही|नहीं|nahi|quantity|संख्या|करा|करो)/u.test(text);
  if (draft && correction) {
    let quantity = readNumber(text, '(?:nahi|नाही|नहीं)\\s*' + n);
    quantity ??= readNumber(text, '(?:make that|make it|quantity(?: to)?|संख्या|change(?: it)? to)\\s*' + n);
    quantity ??= readNumber(text, n + '\\s*' + unit);
    if (quantity !== null) return {type:'order', order:{...draft,quantity}, warnings:[], correction:true};
  }
  let quantity = readNumber(text, n + '\\s*(?:(?:veg|vegetarian|non veg|nonveg|jain|व्हेज|शाकाहारी|वेज)\\s+)?' + unit);
  let price = readNumber(text, '(?:at|प्रत्येकी|pratyeki|each|rate|दर|कीमत)\\s*(?:₹|rs\\.?\\s*)?' + n);
  price ??= readNumber(text, '(?:₹|rs\\s*)' + n);
  price ??= readNumber(text, n + '\\s*(?:rupees|rupaye|रुपये|रुपए)');
  let customer = '';
  const roman = text.match(/(?:for|give|customer)\s+([a-z][a-z'-]*(?:\s+[a-z][a-z'-]*)?)(?=\s+(?:\d|one|two|three|four|five|six|seven|eight|nine|ten|ek|do|don|teen|tin|char|chaar|panch|paach)|$)/i);
  const indian = text.match(/(?:^|\s)([\p{L}\p{M}]+)(?:\s+(?:la|ko|ला|को)|ला|को)\s/u);
  if (roman) customer = roman[1];
  else if (indian) customer = indian[1];
  else {
    const stripped = text.replace(/^(?:tomorrow|today|udya|aaj|उद्या|आज|कल)\s+/u,'');
    const leading = stripped.match(new RegExp('^([\\p{L}\\p{M}]+)\\s+(?=' + n + '\\s)', 'u'));
    if (leading) customer = leading[1];
  }
  const looksLikeOrder = new RegExp(unit,'u').test(text);
  if (!looksLikeOrder && quantity === null) return {type:'unknown',message:'I could not identify an order. Try “Tomorrow Rahul la don veg dabbe, pratyeki 90 rupaye”, or use the form.'};
  const notes = /(without onion|no onion|bina kandyacha|बिना कांद्याचा|कांदा नको|बिना प्याज)/u.test(text)
    ? (/(one without|ek bina|एक बिना)/u.test(text) ? 'One tiffin without onion' : 'Without onion') : '';
  const meal = /(non[ -]?veg|chicken|चिकन|मांसाहारी)/u.test(text) ? 'Non-veg' : /(?:jain|जैन)/u.test(text) ? 'Jain' : 'Veg';
  const slot = hasWord('dinner|रात|रात्री|रात्रीचे|raat') ? 'Dinner' : 'Lunch';
  const warnings = ['Check every field against what you said. Unrecognized instructions may need to be added manually.'];
  if (!tomorrow && !hasWord('today|aaj|आज')) warnings.push('No supported date heard; today is selected. Change it if needed.');
  if (ambiguous) warnings.push('“Kal” can mean yesterday or tomorrow; tomorrow is selected. Please verify.');
  if (!hasWord('lunch|dinner|दुपार|रात|रात्री|रात्रीचे|raat')) warnings.push('Lunch selected by default.');
  return {type:'order', order:{
    customer: customer ? customer.charAt(0).toUpperCase() + customer.slice(1) : '',
    quantity,price,date,meal,slot,notes,
    paid: false
  }, warnings};
}
export function paymentCandidates(orders, name) {
  const target = normalize(name);
  return orders.filter(order => !order.paid && normalize(order.customer) === target);
}
export function totals(orders) {
  return orders.reduce((a,o) => ({
    quantity:a.quantity + o.quantity,
    revenue:a.revenue + o.quantity * o.price,
    pending:a.pending + (o.paid ? 0 : o.quantity * o.price),
    orders:a.orders + 1
  }), {quantity:0,revenue:0,pending:0,orders:0});
}

