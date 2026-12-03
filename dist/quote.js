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
function field(text,control) {
  const label=document.createElement('label');label.append(text,control);return label;
}
function choice(items) {
  const control=document.createElement('select');
  items.forEach(([id,label])=>control.add(new Option(label,id)));
  return control;
}
function numeric(value,id) {
  const input=document.createElement('input');input.type='number';input.min='0';input.max='100000';input.step='.25';input.required=true;input.value=value;if(id)input.id=id;return input;
}
const estimates=[];
for(const [i,[name,hours]] of features.entries()){
  const row=document.createElement('div'), box=document.createElement('input');
  row.className='featureRow';box.type='checkbox';box.id='feature'+i;
  const label=field('',box);label.append(name);row.append(label);
  const bands=[Math.floor(hours*.75),hours,Math.ceil(hours*1.5)].map((v,j)=>{
    const input=numeric(v);row.append(field(['Low hours','Expected hours','High hours'][j],input));return input;
  });
  const phase=choice([['now','Phase one'],['later','Later phase']]);row.append(field('Priority',phase));el('features').append(row);
  estimates.push({box,bands,phase});
}
let reviewedBrief='',coverage=[],current=null,baseline=null;
function cover(text){
  const previous=new Map(coverage.map(c=>[c.clause,c]));
  coverage=[];el('coverageRows').replaceChildren();
  const clauses=[...new Set(text.split(/[;!?\n]|\.(?=\s|$)|\s+and\s+/i).map(c=>c.trim()).filter(Boolean))];
  for(const clause of clauses){
    const matches=features.flatMap(([name,,rx],i)=>requested(clause,rx)?[i]:[]);
    const row=document.createElement('div'),heading=document.createElement('b'),mapped=document.createElement('p'),fields=document.createElement('div');
    row.className='scopeRow';fields.className='qgrid';heading.textContent=clause;
    const state=choice([['review','Clarification needed'],['covered','Included in selected tasks'],['extra','Additional priced work'],['later','Deferred, outside this quote'],['excluded','Excluded']]);
    const note=document.createElement('input');note.placeholder='Task, assumption, exclusion or question';
    const bands=[0,0,0].map(v=>numeric(v));
    const old=previous.get(clause);
    if(old){state.value=old.state.value;note.value=old.note.value;bands.forEach((x,j)=>x.value=old.bands[j].value);}
    fields.append(field('Decision',state),field('Basis or client question',note),...bands.map((v,i)=>field(['Low hours','Expected hours','High hours'][i],v)));
    row.append(heading,mapped,fields);el('coverageRows').append(row);coverage.push({clause,matches,mapped,state,note,bands});
  }
  reviewedBrief=text;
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
  cover(text);
  recalculate();
}
function recalculate() {
  const assisted=el('approach').value==='assisted';
  const hosted=el('host').value==='managed',registered=el('domain').value==='new',supported=el('support').value==='included';
  for(const [id,on] of Object.entries({saving:assisted,hosting:hosted,domainFee:registered,supportHours:supported}))el(id).disabled=!on;
  current=null;
  el('renewal').disabled=!registered;
  const values=band=>band.map(input=>Number(input.value));
  const ordered=band=>{const [lo,mid,hi]=values(band);return lo<=mid && mid<=hi;};
  for(const e of estimates){e.phase.disabled=!e.box.checked;e.bands.forEach(x=>x.disabled=!e.box.checked);}
  let unresolved=0;
  for(const c of coverage){
    c.bands.forEach(x=>x.disabled=c.state.value!=='extra');
    const linked=c.matches.filter(i=>estimates[i].box.checked);
    c.mapped.textContent=linked.length?'Suggested task allowances: '+linked.map(i=>features[i][0]+' ('+estimates[i].bands[1].value+' manual h · '+currency(Number(estimates[i].bands[1].value)*Number(el('rate').value))+' before contingency and tax)').join(', '):'No selected feature matched. Enter the task or question below.';
    if(c.state.value==='review' || (c.state.value==='covered' && !linked.length && !c.note.value.trim()) ||
      (c.state.value==='extra' && Number(c.bands[1].value)<=0) || (['excluded','later'].includes(c.state.value)&&!c.note.value.trim()))unresolved++;
  }
  const invalid=[...document.querySelectorAll('main input[type=number]:enabled:not(.actual)')].some(i=>!i.validity.valid)
    || estimates.some(e=>e.box.checked&&!ordered(e.bands)) || coverage.some(c=>c.state.value==='extra'&&!ordered(c.bands));
  if(invalid){
    for(const id of ['first','build','monthly','annual'])el(id).textContent='—';
    el('fit').textContent='Check numeric inputs and ensure low ≤ expected ≤ high.';
    el('work').textContent='';el('lines').replaceChildren();el('comparison').replaceChildren();el('assumptions').textContent='';return;
  }
  const n=id=>Number(el(id).value), rate=n('rate');
  function scenario(ai,band=1,phaseOnly=false){
    const tasks=[];
    const add=(label,hours,implementation=false)=>{if(hours)tasks.push({label,hours,implementation});};
    add('Discovery and scope agreement',4);
    add('Interface design · '+n('pages')+' templates',3*n('pages'));
    for(const [id,choices] of Object.entries(stacks)){const [name,hours]=choices[n(id)];add(id+' · '+name,hours,true);}
    add('Page implementation · '+n('pages')+' templates',5*n('pages'),true);
    estimates.forEach((e,i)=>{if(e.box.checked && !(phaseOnly && e.phase.value==='later'))add(features[i][0],Number(e.bands[band].value),true);});
    for(const c of coverage)if(c.state.value==='extra')add('Brief · '+c.clause,Number(c.bands[band].value));
    const implementation=tasks.filter(t=>t.implementation).reduce((sum,t)=>sum+t.hours,0);
    add('Testing and acceptance',Math.ceil(implementation*.2));
    if(ai)add('AI output review and integration',Math.ceil(implementation*.08));
    add(hosted?'Deployment and hosting setup':'Delivery and handover',hosted?5:2);
    if(registered)add('Domain and DNS setup',1);
    add(el('customLabel').value.trim()||'Additional engineering work',n('customHours'));
    for(const t of tasks)t.hours=Math.ceil(t.hours*(ai&&t.implementation?1-n('saving')/100:1)*4)/4;
    const hours=tasks.reduce((sum,t)=>sum+t.hours,0),labour=Math.round(hours*rate),allowance=Math.round(labour*n('buffer')/100);
    return {tasks,hours,labour,allowance,build:labour+allowance};
  }
  const base=scenario(assisted),{tasks,hours,labour,allowance,build}=base;
  const hosting=hosted?n('hosting'):0,support=supported?n('supportHours')*rate:0;
  const monthly=hosting+support+n('apiFees')+n('storageFees')+n('usage'),domain=registered?n('domainFee'):0;
  const taxed=v=>Math.round(v*(1+n('tax')/100));
  const first=taxed(build+12*monthly+domain);
  const phase=scenario(assisted,1,true),phaseFirst=taxed(phase.build+12*monthly+domain);
  const compare=[];
  for(const [label,ai] of [['Manual',false],['AI-assisted',true]]){
    const bands=[0,1,2].map(i=>scenario(ai,i));
    compare.push([label+' build · low / expected / high',bands.map(v=>currency(taxed(v.build))).join(' / ')]);
  }
  compare.push(['Phase-one first year',currency(phaseFirst)],['Phase-one budget balance',el('budget').value?currency(n('budget')-phaseFirst):'Budget unspecified'],['Launch payment scenario',currency(taxed(build+monthly+domain))],['Annual cost after launch',currency(taxed(12*monthly+(registered?n('renewal'):0)))]);
  el('comparison').replaceChildren(...compare.map(([label,value])=>lineItem(label,value)));
  if(baseline && baseline.project.toLowerCase()===el('project').value.trim().toLowerCase()){
    const change=['Change from agreed v'+baseline.version,currency(first-baseline.quote.first)];
    compare.push(change);el('comparison').append(lineItem(...change));
  }
  const rows=tasks.map(t=>[t.label,t.hours+' h · '+currency(t.hours*rate)]);
  rows.push(['Engineering subtotal · '+hours+' h',currency(labour)],['Contingency · '+n('buffer')+'%',currency(allowance)],['Hosting per month',currency(hosting)],['Support per month · '+(supported?n('supportHours'):0)+' h',currency(support)],['Domain per year',currency(domain)]);
  rows.push(['APIs and email per month',currency(n('apiFees'))],['Storage and backups per month',currency(n('storageFees'))],['Usage allowance per month',currency(n('usage'))],['Estimated first-year tax',currency(first-build-12*monthly-domain)]);
  el('lines').replaceChildren(...rows.map(([label,total])=>{
    const row=document.createElement('div'),name=document.createElement('span'),price=document.createElement('b');
    row.className='line';name.textContent=label;price.textContent=total;row.append(name,price);return row;
  }));
  for(const [id,amount] of Object.entries({first,build,monthly,annual:domain}))el(id).textContent=currency(amount);
  const diff=n('budget')-first;
  el('fit').textContent=el('budget').value===''?'Enter a first-year budget to check affordability.':diff===0?'Matches the client’s first-year budget.':diff>0?currency(diff)+' remaining in the client’s first-year budget.':currency(-diff)+' above the client’s first-year budget.';
  el('work').textContent=hours+' engineering hours · '+Math.ceil(hours/40)+' week(s) at 40 hours per week · '+estimates.filter(e=>e.box.checked).length+' selected feature(s).';
  el('assumptions').textContent=(assisted?'AI-assisted scenario applies '+n('saving')+'% time savings to implementation only and adds '+(tasks.find(t=>t.label==='AI output review and integration')?.hours||0)+' hours of human review. Billed tasks round up to quarter hours.':'Manual scenario uses the full implementation allowance.')+' Each feature covers one standard implementation. Confirm complexity, revisions and acceptance criteria with the client before issuing a fixed price.';
  const stale=el('brief').value.trim()!==reviewedBrief;
  if(unresolved||stale)el('fit').textContent+=' Provisional quote · '+(stale?'analyze the edited brief.':unresolved+' requirement(s) need review.');
  current={tasks,first,phaseFirst,build,monthly,domain,canSave:!unresolved&&!stale,compare,rows};
}
function lineItem(label,value){
  const row=document.createElement('div'),name=document.createElement('span'),price=document.createElement('b');row.className='line';name.textContent=label;price.textContent=value;row.append(name,price);return row;
}
el('analyze').onclick=analyze;
document.querySelector('main').addEventListener('input',event=>{
  if(event.target===el('brief')){el('analysis').textContent='Brief edited. Analyze requirements to update suggested scope.';recalculate();return;}
  recalculate();
});
window.addEventListener('beforeprint',()=>{el('printedBrief').textContent=el('brief').value || 'Scope defined by the selected options.';});
el('printQuote').onclick=()=>window.print();
recalculate();

const prefix='webworth.quote.v1.';
const actualPrefix='webworth.actuals.v1.';
function records(){
  const items=[];
  for(let i=0;i<window.localStorage.length;i++){
    const key=window.localStorage.key(i);
    if(key?.startsWith(prefix)){
      try{items.push(JSON.parse(window.localStorage.getItem(key)));}catch{}
    }
  }
  return items.sort((a,b)=>b.saved.localeCompare(a.saved));
}
function downloadRecord(record,actuals){
  const blob=new Blob([JSON.stringify({agreedQuote:record,actualHours:actuals},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='WebWorth-quote-v'+record.version+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function showHistory(){
  const host=el('history');host.replaceChildren();
  try{
    for(const record of records()){
      const box=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('pre'),feedback=document.createElement('p');
      box.className='record';summary.textContent=record.project+' · v'+record.version+' · '+currency(record.quote.first);
      body.textContent=[record.saved,'Client: '+record.inputs.client,'Developer: '+record.inputs.developer,'Valid through '+record.inputs.valid,
        'Acceptance: '+record.inputs.terms,'Milestones: '+record.inputs.milestones,'Revision rounds: '+record.inputs.revisions,
        ...record.coverage.map(c=>c.clause+' — '+c.status+' · '+c.basis),
        ...record.quote.rows.map(row=>row.join(' · ')),...record.quote.compare.map(row=>row.join(' · ')),
        record.previous?'Change from v'+record.previous.version+' · '+currency(record.quote.first-record.previous.first):'Initial version'].join('\n');
      const actuals=JSON.parse(window.localStorage.getItem(actualPrefix+record.id)||'{}');
      box.append(summary,body);
      function variance(){
        const entered=record.quote.tasks.map((t,i)=>({t,i})).filter(({i})=>actuals[i]!==undefined);
        const actual=entered.reduce((sum,{i})=>sum+actuals[i],0),expected=entered.reduce((sum,{t})=>sum+t.hours,0);
        feedback.textContent=entered.length+' / '+record.quote.tasks.length+' tasks logged · '+actual+' actual hours vs '+expected+' estimated for logged tasks · variance '+(actual-expected)+' h';
      }
      record.quote.tasks.forEach((task,i)=>{
        const input=numeric(actuals[i]??'');input.required=false;input.className='actual';input.placeholder='Actual hours';
        input.addEventListener('change',()=>{
          if(!input.validity.valid)return;
          if(input.value==='')delete actuals[i];else actuals[i]=Number(input.value);
          try{window.localStorage.setItem(actualPrefix+record.id,JSON.stringify(actuals));variance();}catch{feedback.textContent='Browser storage unavailable. Export a copy.';}
        });
        box.append(field(task.label+' · estimated '+task.hours+' h',input));
      });
      const edit=document.createElement('button'),exp=document.createElement('button');
      edit.textContent='Start revision from this version';exp.textContent='Export agreed quote and actuals';
      edit.onclick=()=>{
        for(const [id,value] of Object.entries(record.inputs))if(el(id))el(id).value=value;
        estimates.forEach((e,i)=>{const saved=record.features[i];e.box.checked=saved.selected;e.phase.value=saved.phase;e.bands.forEach((b,j)=>b.value=saved.bands[j]);});
        cover(record.inputs.brief);
        coverage.forEach((c,i)=>{const old=record.coverage[i];c.state.value=old.status;c.note.value=old.note;c.bands.forEach((b,j)=>b.value=old.hours[j]);});
        el('client').value='';el('developer').value='';baseline=record;recalculate();el('saveNotice').textContent='Editing a revision of '+record.project+' v'+record.version+'. Record fresh agreement after reviewing changes.';
      };
      exp.onclick=()=>downloadRecord(record,actuals);
      variance();box.append(feedback,edit,exp);host.append(box);
    }
  }catch{el('saveNotice').textContent='Version history requires browser storage on this site.';}
}
el('approve').onclick=()=>{
  recalculate();
  const required=['project','valid','terms','milestones','client','developer'];
  if(!current?.canSave || required.some(id=>!el(id).value.trim())){
    el('saveNotice').textContent='Resolve scope coverage and complete the project name, validity, acceptance criteria, milestones and both approval names.';return;
  }
  try{
    const inputs={};
    for(const input of document.querySelectorAll('main input[id]:not([type=checkbox]), main select[id], main textarea[id]'))inputs[input.id]=input.value;
    const project=inputs.project.trim(),earlier=records().filter(r=>r.project.toLowerCase()===project.toLowerCase());
    const previous=baseline?.project.toLowerCase()===project.toLowerCase()?baseline:earlier[0];
    const record={id:crypto.randomUUID(),project,version:Math.max(0,...earlier.map(r=>r.version))+1,saved:new Date().toISOString(),inputs,
      features:estimates.map(e=>({selected:e.box.checked,phase:e.phase.value,bands:e.bands.map(x=>x.value)})),
      coverage:coverage.map(c=>({clause:c.clause,status:c.state.value,basis:[c.mapped.textContent,c.note.value].join(' '),note:c.note.value,hours:c.bands.map(x=>x.value)})),
      quote:current,previous:previous?{id:previous.id,version:previous.version,first:previous.quote.first}:null};
    window.localStorage.setItem(prefix+record.id,JSON.stringify(record));baseline=record;showHistory();el('saveNotice').textContent='Saved agreed version '+record.version+' in this browser.';
  }catch{el('saveNotice').textContent='Could not save this version. Check browser storage and try again.';}
};
showHistory();

const steps = [...document.querySelectorAll('[data-step]')];
const panels = [...document.querySelectorAll('[data-panel]')];
let step = 0;
function showStep(index, focus = true) {
  step = index;
  document.querySelector('.step-nav').style.setProperty('--step-progress', (100 * (step + 1) / steps.length) + '%');
  panels.forEach((panel, i) => panel.hidden = i !== step);
  steps.forEach((button, i) => {
    if (i === step) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
  el('previousStep').disabled = step === 0;
  el('nextStep').hidden = step === steps.length - 1;
  if (focus) {
    const heading = panels[step].querySelector('h3');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    panels[step].scrollIntoView({block:'nearest'});
  }
}
steps.forEach((button, index) => button.addEventListener('click', () => showStep(index)));
el('previousStep').onclick = () => showStep(step - 1);
el('nextStep').onclick = () => showStep(step + 1);
showStep(0,false);

for (const {box,bands,phase} of estimates) {
  const row = box.closest('.featureRow');
  const details = document.createElement('details');
  details.className = row.className;
  const summary = document.createElement('summary');
  const title = box.parentElement.textContent;
  const state = document.createElement('span');
  state.className = 'badge';
  summary.append(title,state);
  const settings = document.createElement('div');
  settings.className = 'qgrid';
  for (const input of [...bands,phase]) settings.append(input.parentElement);
  details.append(summary,field('Include ' + title,box),settings);
  row.replaceWith(details);
  const sync = () => state.textContent = box.checked ? 'In scope' : 'Optional';
  document.querySelector('main').addEventListener('input',sync);
  el('analyze').addEventListener('click',sync);
  el('history').addEventListener('click',sync);
  sync();
}
let printClosed = [];
window.addEventListener('beforeprint', () => {
  el('printedTerms').textContent = el('terms').value;
  printClosed = [...document.querySelectorAll('.featureRow:not([open])')];
  printClosed.forEach(details => details.open = true);
});
window.addEventListener('afterprint', () => printClosed.forEach(details => details.open = false));
