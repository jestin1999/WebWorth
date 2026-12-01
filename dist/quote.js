const el = id => document.getElementById(id);
const currency = amount => '₹' + Math.round(amount).toLocaleString('en-IN');
const stacks = {
  frontend: [['HTML / CSS',4,/\bhtml\b|static website/i],['React',10,/\breact\b/i],['Next.js',14,/\bnext\.?js\b/i],['Vue',10,/\bvue\b/i]],
  backend: [['None / client-provided',0],['Node.js API',14,/\bnode(?:\.?js)?\b|\bexpress\b/i],['Django',18,/\bdjango\b/i],['Laravel',18,/\blaravel\b/i],['Managed backend',8,/\bsupabase\b|\bfirebase\b/i]],
  database: [['None / client-provided',0],['PostgreSQL',10,/postgres(?:ql)?|supabase/i],['MySQL',10,/mysql/i],['MongoDB',10,/mongo(?:db)?/i],['Firestore',8,/firestore|firebase/i]]
};
const features = [
  ['Contact form',4,/contact form|enquiry form|inquiry form/i],
  ['Accounts and login',14,/log[ -]?in|sign[ -]?(?:in|up)|authenticat|user accounts?/i],
  ['Content management',16,/\bcms\b|content management|editable content/i],
  ['Product catalogue',18,/catalog(?:ue)?|product listing|e-?commerce|online store/i],
  ['Cart and checkout',20,/shopping cart|checkout|e-?commerce|online store/i],
  ['Payment integration',16,/payments?|stripe|razorpay/i],
  ['Bookings',20,/booking|appointment|reservations?/i],
  ['Admin dashboard',22,/dashboard|admin panel/i],
  ['Search and filters',10,/\bsearch\b|filtering|filters/i],
  ['External API integration',12,/third.party api|external api|api integration/i]
];
for (const [id, choices] of Object.entries(stacks)) {
  choices.forEach(([name,hours],i)=>el(id).add(new Option(name+' · '+hours+' h',String(i))));
}
for(const [i,[name,hours]] of features.entries()){
  const label=document.createElement('label'), box=document.createElement('input');
  box.type='checkbox';box.id='feature'+i;
  label.append(box,name+' · '+hours+' h');el('features').append(label);
}
function requested(text,pattern){
  return text.split(/[,;!?\n]|\.(?=\s|$)|\bbut\b/i).some(part=>{
    const hit=part.match(pattern);
    if(!hit)return false;
    const before=part.slice(0,hit.index);
    return !/\b(no|without|exclude|excluding|skip|avoid|do not need|don't need)\b[^,;.!?]*$/i.test(before);
  });
}
function analyze() {
  const text=el('brief').value.trim();
  if(!text){el('analysis').textContent='Enter the client requirements to suggest scope.';return;}
  const words=['one','two','three','four','five','six','seven','eight','nine','ten'];
  const count=text.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)[ -]+(?:unique )?(?:pages?|templates?)\b/i);
  if(count)el('pages').value=Number(count[1]) || words.indexOf(count[1].toLowerCase())+1;
  const selected=[];
  features.forEach(([name,,pattern],i)=>{
    el('feature'+i).checked=requested(text,pattern);
    if(el('feature'+i).checked)selected.push(name);
  });
  for(const [id,choices] of Object.entries(stacks)){
    const i=choices.findIndex(([, ,pattern])=>pattern && requested(text,pattern));
    if(i>=0)el(id).value=String(i);
  }
  if(/manual development|manually (?:built|developed)|without ai|no ai/i.test(text))el('approach').value='manual';
  else if(/ai[- ](?:assisted|built|developed|generated)|using ai/i.test(text))el('approach').value='assisted';
  if(/no hosting|without hosting|hosting (?:is )?not required/i.test(text))el('host').value='none';
  else if(/client.*(?:provides|has).*hosting|existing hosting/i.test(text))el('host').value='client';
  else if(requested(text,/hosting/i))el('host').value='managed';
  if(/own domain|existing domain|no domain|without (?:a )?domain/i.test(text))el('domain').value='existing';
  else if(requested(text,/domain/i))el('domain').value='new';
  if(/no support|without support/i.test(text))el('support').value='none';
  else if(requested(text,/support|maintenance retainer/i))el('support').value='included';
  el('analysis').textContent=(selected.length?'Suggested features: '+selected.join(', ')+'.':'No priced feature matched the brief.')+' Review the complete brief and add hours for any remaining work. Unspecified stack and service choices use the displayed settings.';
  recalculate();
}
function recalculate() {
  const assisted=el('approach').value==='assisted';
  const hosted=el('host').value==='managed',registered=el('domain').value==='new',supported=el('support').value==='included';
  for(const [id,on] of Object.entries({saving:assisted,hosting:hosted,domainFee:registered,supportHours:supported}))el(id).disabled=!on;
  if([...document.querySelectorAll('input[type=number]:enabled')].some(i=>!i.validity.valid)){
    for(const id of ['first','build','monthly','annual'])el(id).textContent='—';
    el('fit').textContent='Check the highlighted numeric inputs to calculate a quote.';
    el('work').textContent='';el('lines').replaceChildren();el('assumptions').textContent='';return;
  }
  const n=id=>Number(el(id).value), rate=n('rate');
  const scale=assisted?1-n('saving')/100:1;
  const raw=[];
  function add(label,hours,implementation=false){
    if(hours)raw.push({label,hours,implementation});
  }
  add('Discovery and scope agreement',4);
  add('Interface design · '+n('pages')+' templates',3*n('pages'));
  for(const [id,choices] of Object.entries(stacks)){
    const [name,hours]=choices[n(id)];
    add(id+' · '+name,hours,true);
  }
  add('Page implementation · '+n('pages')+' templates',5*n('pages'),true);
  let featureCount=0;
  features.forEach(([name,hours],i)=>{if(el('feature'+i).checked){add(name,hours,true);featureCount++;}});
  const implementation=raw.filter(r=>r.implementation).reduce((sum,r)=>sum+r.hours,0);
  add('Testing and acceptance',Math.ceil(implementation*.2));
  if(assisted)add('AI output review and integration',Math.ceil(implementation*.08));
  add(hosted?'Deployment and hosting setup':'Delivery and handover',hosted?5:2);
  if(registered)add('Domain and DNS setup',1);
  add(el('customLabel').value.trim()||'Additional engineering work',n('customHours'));
  const rows=[];
  let hours=0;
  for(const item of raw){
    const billed=Math.ceil(item.hours*(item.implementation?scale:1)*4)/4;
    hours+=billed;
    rows.push([item.label,billed+' h · '+currency(billed*rate)]);
  }
  const labour=Math.round(hours*rate), allowance=Math.round(labour*n('buffer')/100);
  const build=labour+allowance,hosting=hosted?n('hosting'):0,support=supported?n('supportHours')*rate:0;
  const monthly=hosting+support,domain=registered?n('domainFee'):0,first=build+12*monthly+domain;
  rows.push(['Engineering subtotal · '+hours+' h',currency(labour)],['Contingency · '+n('buffer')+'%',currency(allowance)],['Hosting per month',currency(hosting)],['Support per month · '+(supported?n('supportHours'):0)+' h',currency(support)],['Domain per year',currency(domain)]);
  el('lines').replaceChildren(...rows.map(([label,total])=>{
    const row=document.createElement('div'),name=document.createElement('span'),price=document.createElement('b');
    row.className='line';name.textContent=label;price.textContent=total;row.append(name,price);return row;
  }));
  for(const [id,amount] of Object.entries({first,build,monthly,annual:domain}))el(id).textContent=currency(amount);
  const diff=n('budget')-first;
  el('fit').textContent=el('budget').value===''?'Enter a first-year budget to check affordability.':diff===0?'Matches the client’s first-year budget.':diff>0?currency(diff)+' remaining in the client’s first-year budget.':currency(-diff)+' above the client’s first-year budget.';
  el('work').textContent=hours+' engineering hours · '+Math.ceil(hours/40)+' week(s) at 40 hours per week · '+featureCount+' selected feature(s).';
  el('assumptions').textContent=(assisted?'AI-assisted scenario applies '+n('saving')+'% time savings to implementation only and adds '+Math.ceil(implementation*.08)+' hours of human review. Billed tasks round up to quarter hours.':'Manual scenario uses the full implementation allowance.')+' Each feature covers one standard implementation. Confirm complexity, revisions and acceptance criteria with the client before issuing a fixed price.';
}
el('analyze').onclick=analyze;
document.querySelector('main').addEventListener('input',event=>{
  if(event.target===el('brief')){el('analysis').textContent='Brief edited. Analyze requirements to update suggested scope.';return;}
  recalculate();
});
window.addEventListener('beforeprint',()=>{el('printedBrief').textContent=el('brief').value || 'Scope defined by the selected options.';});
el('printQuote').onclick=()=>window.print();
recalculate();
