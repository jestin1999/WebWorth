import {categories,estimate,inspectPage} from './audit.js';
const el=id=>document.getElementById(id);
const money=value=>'₹'+Math.round(value).toLocaleString('en-IN');
function node(tag,text,cls) {
  const element=document.createElement(tag);
  if(text!==undefined) element.textContent=text;
  if(cls) element.className=cls;
  return element;
}
function line(label,text,cls='line') {
  const row=node('div',undefined,cls);
  row.append(node('span',label),node('b',text));
  return row;
}
const labels=['Frontend development','Backend development','UI/UX design','API integrations','Security & testing','Deployment & SEO'];
const exampleHtml='<html lang="en"><head><title>ZX Ops | Digital operations</title><meta name="description" content="Operations tools for small teams."><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="https://zxops.in/"><script src="/_next/static/app.js" defer></script></head><body><main><h1>Digital operations</h1><section id="services"><img src="illustration.png" alt="Service overview"></section><a href="#services">Services</a><form><label>Email<input type="email"></label></form></main></body></html>';
const example=inspectPage({html:exampleHtml,url:'https://zxops.in/',bytes:new TextEncoder().encode(exampleHtml).length,elapsedMs:180,redirects:0,headers:{'cache-control':'public, max-age=300'}});
function render(pages,failures=[],sample=false) {
  activeHost=new URL(pages[0].url).hostname;
  reportVersion++;
  for (const id of ['journey','lighthouse','manifest','hosting','maintenance','revenue','expenses','multiple']) el(id).value='';
  el('journeys').textContent='Awaiting an owner-run browser check.';
  el('runtime').textContent='Awaiting a Lighthouse run.';
  el('deps').textContent='Awaiting an owner-supplied manifest.';
  const report=sample?{low:185,high:260,work:[45,55,30,25,20,10]}:estimate(pages);
  const all=pages.flatMap(page=>page.checks.map(c=>({...c,url:page.url})));
  const reviews=all.filter(c=>c.status==='Review');
  const issues=new Map();
  for(const check of reviews) {
    if(!issues.has(check.label)) issues.set(check.label,{...check,count:0});
    issues.get(check.label).count++;
  }
  const ranked=[...issues.values()].sort((a,b)=>b.count-a.count || b.hours-a.hours);
  const tested=all.filter(c=>c.status!=='Observed').length;
  el('domain').textContent=new URL(pages[0].url).hostname;
  el('source').textContent=sample?'Illustrative report':'Public HTML assessment';
  el('cost').textContent=money(report.low*1000)+' – '+money(report.high*1000);
  el('basis').textContent=sample?'Illustrative project budget · ₹1,000 per engineering hour':'Sampled public interface · ₹1,000 per engineering hour';
  el('effort').textContent=report.low+'–'+report.high+' hours';
  el('timeline').textContent=Math.ceil(report.low/40)+'–'+Math.ceil(report.high/40)+' weeks';
  el('scope').textContent=pages.length+(sample?' fixture page':pages.length===1?' public page':' public pages');
  el('brief').textContent=(sample?'The example contains ': 'The sample contains ')+all.length+' findings across five disciplines. '+(tested-reviews.length)+' of '+tested+' applicable checks passed. '+ranked.length+' distinct issues warrant review.';
  el('context').textContent=sample?'Illustrative figures and example HTML demonstrate the report format. Run an assessment for current evidence.':'Captured '+new Date().toISOString().replace('T',' ').slice(0,16)+' UTC. '+failures.length+' additional page requests were excluded. Private implementation costs require owner evidence.';
  const profile=[],disciplines=[];
  categories.forEach((name,g)=>{
    const group=all.filter(c=>c.group===g), applicable=group.filter(c=>c.status!=='Observed');
    profile.push(line(name,applicable.length?group.filter(c=>c.status==='Pass').length+' / '+applicable.length+' passed':'Inventory','meter'));
    const detail=node('details'), head=node('summary',name);
    head.append(node('span',group.length+' findings'));
    detail.append(head);
    for(const p of pages) {
      detail.append(node('div',p.url,'page'));
      for(const c of p.checks.filter(c=>c.group===g)) {
        const row=node('div',undefined,'finding');
        row.append(node('span',c.status,'flag '+c.status.toLowerCase()),node('b',c.label),node('span',c.evidence));
        detail.append(row);
      }
    }
    disciplines.push(detail);
  });
  el('profile').replaceChildren(...profile);
  el('checks').replaceChildren(...disciplines);
  el('pages').replaceChildren(...pages.map(p=>node('div',p.url+' · '+(p.title||'Untitled'),'page')),...failures.map(f=>node('div',f,'page')));
  const repairHours=ranked.reduce((n,c)=>n+c.hours*c.count,0);
  el('debt').textContent=ranked.length?'Planning allowance of '+repairHours+' hours ('+money(repairHours*1000)+') if all flagged items need individual fixes. Shared templates may reduce effort.':'No remediation allowance from these checks.';
  el('actions').replaceChildren(...ranked.map(c=>{
    const row=node('div',undefined,'action');
    row.append(node('b',c.label),node('span',c.fix+' Affected pages: '+c.count+'.'));
    return row;
  }));
  el('bars').replaceChildren(...report.work.map((h,i)=>{
    const block=node('div'),bar=node('div',undefined,'bar'),fill=node('i');
    block.append(line(labels[i],!sample&&[1,3].includes(i)?'Outside public scope':money(h*1000)));
    fill.style.width=(100*h/Math.max(...report.work))+'%';bar.append(fill);block.append(bar);return block;
  }));
  el('hours').value=sample?200:report.low;
  calculate();
}
function inputs(ids) {
  const elements=ids.map(el);
  return elements.every(i=>i.value!=='' && i.validity.valid)?elements.map(i=>Number(i.value)):null;
}
function calculate() {
  const dev=inputs(['hours','rate','over']),business=inputs(['revenue','expenses','multiple']);
  el('total').textContent=dev?money(dev[0]*dev[1]*(1+dev[2]/100)):'Check assumptions';
  const ops=inputs(['hosting','maintenance','rate']);
  el('operating').textContent=ops?money(12*(ops[0]+ops[1]*ops[2])):'Operating inputs needed';
  el('sale').textContent=!business?'Financial inputs needed':business[0]<=business[1]?'Positive profit required':money((business[0]-business[1])*business[2]);
}
document.querySelectorAll('.worksheet input').forEach(i=>i.addEventListener('input',calculate));
let activeHost='', reportVersion=0;
render([example],[],true);
const dialog=el('dialog');
el('new').onclick=()=>dialog.showModal();
el('close').onclick=()=>dialog.close();
let expanded=[];
window.addEventListener('beforeprint',()=>{expanded=[...document.querySelectorAll('details:not([open])')];expanded.forEach(d=>d.open=true);});
window.addEventListener('afterprint',()=>{expanded.forEach(d=>d.open=false);expanded=[];});
el('print').onclick=()=>window.print();
async function read(url) {
  const response=await fetch('/api/scan?url='+encodeURIComponent(url),{signal:AbortSignal.timeout(15000)});
  const data=await response.json();
  if(!response.ok || !data.html) throw Error(data.error || 'Page unavailable.');
  return inspectPage(data);
}
el('form').onsubmit=async event=>{
  event.preventDefault();
  el('submit').disabled=true;
  el('message').textContent='Reading the starting page…';
  try {
    const input=el('url').value.trim(),requested=new URL(input.includes('://')?input:'https://'+input);
    const first=await read(requested.href);
    const pages=[first],failures=[];
    const more=first.pages.slice(0,2);
    if(more.length) el('message').textContent='Checking '+more.length+' linked content page(s)…';
    const results=await Promise.allSettled(more.map(read));
    for(const [index,result] of results.entries()){
      if(result.status==='rejected') failures.push(more[index]+' · '+result.reason.message);
      else if(new URL(result.value.url).origin!==new URL(first.url).origin || pages.some(p=>p.url===result.value.url)) failures.push(more[index]+' · redirected outside sample or duplicated a page');
      else pages.push(result.value);
    }
    render(pages,failures);
    el('message').textContent='';
    dialog.close();
    location.hash='overview';
  } catch(error) {el('message').textContent='Assessment unavailable. '+error.message;}
  finally{el('submit').disabled=false;}
};

function evidenceImport(id,output,describe) {
  el(id).addEventListener('change',async()=>{
    const file=el(id).files[0],version=reportVersion;
    if(!file)return;
    try {
      if(file.size>12*1024*1024)throw Error('Choose a JSON file under 12 MiB.');
      const data=JSON.parse(await file.text());
      if(version!==reportVersion || file!==el(id).files[0])return;
      el(output).replaceChildren(...describe(data));
    } catch(error){if(version===reportVersion)el(output).textContent='Import unavailable. '+error.message;}
  });
}
evidenceImport('lighthouse','runtime',data=>{
  const url=new URL(data.finalDisplayedUrl||data.finalUrl||data.requestedUrl);
  if(url.hostname!==activeHost)throw Error('The report hostname must match '+activeHost+'.');
  if(!data.lighthouseVersion || !data.categories || !data.audits)throw Error('Choose a Lighthouse JSON result.');
  const rows=[node('p','Owner-supplied run · '+url.href+' · '+(data.fetchTime||'date unspecified'),'page')];
  for(const key of ['performance','accessibility','best-practices','seo']){
    const category=data.categories[key];
    if(Number.isFinite(category?.score))rows.push(line(category.title||key,Math.round(100*category.score)+' / 100'));
  }
  for(const key of ['largest-contentful-paint','cumulative-layout-shift','total-blocking-time']){
    const audit=data.audits[key];
    if(audit?.displayValue)rows.push(line(audit.title,audit.displayValue));
  }
  return rows;
});
evidenceImport('manifest','deps',data=>{
  if(!data || typeof data!=='object'|| Array.isArray(data)||!['name','dependencies','devDependencies','scripts'].some(k=>Object.hasOwn(data,k)))throw Error('Choose a project package.json.');
  const runtime=Object.keys(data.dependencies||{}),dev=Object.keys(data.devDependencies||{});
  const framework=runtime.filter(n=>['next','react','vue','nuxt','svelte','@angular/core','express','fastify','astro'].includes(n));
  return [node('p','Owner-supplied manifest · '+(data.name||'Unnamed project'),'page'),line('Runtime dependencies',runtime.length),line('Development dependencies',dev.length),line('Framework declarations',framework.join(', ')||'None recognized'),line('Test script',data.scripts?.test?'Declared · execution unverified':'Undeclared')];
});

evidenceImport('journey','journeys',receipt=>{
  const url=new URL(receipt.url);
  if(url.hostname!==activeHost || receipt.format!=='webworth-journey-v1' || !['passed','failed'].includes(receipt.outcome) || !receipt.expected || !receipt.action || !Number.isFinite(Date.parse(receipt.time)))throw Error('Choose a WebWorth journey receipt matching '+activeHost+'.');
  return [node('p','Owner-reported Playwright result · '+url.href,'page'),line('Run time',receipt.time),line('Action',receipt.action),line('Expected',receipt.expected),line('Outcome',receipt.outcome)];
});
