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
const filters = ['findingSearch','discipline','status','findingPage'].map(el);
const option = (text, value) => {
  const item = node('option', text);
  item.value = value;
  return item;
};
categories.forEach((name, index) => el('discipline').append(option(name, index)));
let findings = [];
function renderFindings(printing = false) {
  const [query, discipline, status, page] = filters.map(input => input.value);
  const text = query.trim().toLowerCase();
  const matches = printing ? findings : findings.filter(check =>
    (!discipline || check.group === Number(discipline)) &&
    (!status || check.status === status) &&
    (!page || check.url === page) &&
    [check.label, check.evidence, check.url, check.fix].some(value => value?.toLowerCase().includes(text))
  );
  const rows = matches.map(check => {
    const detail = node('details');
    detail.dataset.finding = check.label + '|' + check.url;
    detail.open = printing;
    const title = node('summary', check.label);
    title.append(node('span', check.status, 'flag compact-status ' + check.status.toLowerCase()));
    const body = node('div', undefined, 'finding');
    body.append(node('p', check.url, 'page'), node('p', categories[check.group]), node('p', check.evidence));
    if (check.status === 'Review' && check.fix) body.append(node('p', check.fix));
    detail.append(title, body);
    const row = node('tr');
    const name = node('td'), disciplineCell = node('td', categories[check.group]), statusCell = node('td');
    name.append(detail);
    statusCell.append(node('span', check.status, 'flag ' + check.status.toLowerCase()));
    row.append(name, disciplineCell, statusCell);
    return row;
  });
  const open = new Set([...el('checks').querySelectorAll('details[open]')].map(detail => detail.dataset.finding));
  if (!printing) rows.forEach(row => {
    const detail = row.querySelector('details');
    detail.open = open.has(detail.dataset.finding);
  });
  if (!rows.length) {
    const empty = node('div', undefined, 'note');
    const image = node('img');
    image.src = '/assets/evidence.svg';
    image.alt = '';
    image.width = image.height = 40;
    empty.append(image, node('p','No findings match these filters.'));
    el('checks').replaceChildren(empty);
  } else {
    const table = node('table', undefined, 'findings-table');
    table.setAttribute('aria-label','Public HTML findings');
    const header = table.createTHead().insertRow();
    for (const title of ['Finding','Discipline','Status']) {
      const cell = node('th',title);
      cell.scope = 'col';
      header.append(cell);
    }
    table.createTBody().append(...rows);
    el('checks').replaceChildren(table);
  }
  el('findingCount').textContent = matches.length + ' of ' + findings.length + ' findings';
}
filters.forEach(input => input.addEventListener('input', () => renderFindings()));

function render(pages,failures=[],sample=false) {
  activeHost=new URL(pages[0].url).hostname;
  reportVersion++;
  for (const id of ['journey','lighthouse','manifest','hosting','maintenance','revenue','expenses','multiple']) el(id).value='';
  for (const id of ['journey','manifest','lighthouse']) el(id).dispatchEvent(new window.Event('reset-evidence'));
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
  const profile = categories.map((name,g) => {
    const applicable = all.filter(c => c.group === g && c.status !== 'Observed');
    return line(name, applicable.length ? applicable.filter(c => c.status === 'Pass').length + ' / ' + applicable.length + ' passed' : 'Inventory','meter');
  });
  el('profile').replaceChildren(...profile);
  el('range').style.setProperty('--low', (100 * report.low / report.high) + '%');
  const counts = [
    ['Applicable checks', tested, ''],
    ['Passed checks', tested - reviews.length, 'Pass'],
    ['Review findings', reviews.length, 'Review'],
    ['Observations', all.length - tested, 'Observed']
  ];
  el('counts').replaceChildren(...counts.map(([name, value, status]) => {
    const card = node(status ? 'a' : 'div', undefined, 'count-card');
    card.append(node('b', value), node('span', name));
    if (status) {
      card.href = '#coverage';
      card.dataset.status = status.toLowerCase();
      card.addEventListener('click', () => {
        filters.forEach(input => input.value = '');
        el('status').value = status;
        renderFindings();
      });
    }
    return card;
  }));
  findings = all;
  el('findingPage').replaceChildren(option('All pages',''), ...pages.map(page => option(page.url,page.url)));
  filters.forEach(input => input.value = '');
  renderFindings();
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
    fill.style.width = (100*h/Math.max(...report.work))+'%';
    fill.style.setProperty('--bar', 'var(--chart-'+(i+1)+')');
    bar.setAttribute('aria-hidden','true');
    bar.append(fill);block.append(bar);return block;
  }));
  const distribution = node('div',undefined,'cost-distribution');
  distribution.setAttribute('aria-hidden','true');
  report.work.forEach((hours,index) => {
    if (!hours) return;
    const part = node('span');
    part.style.flexGrow = hours;
    part.style.setProperty('--bar', 'var(--chart-'+(index+1)+')');
    distribution.append(part);
  });
  el('bars').prepend(distribution);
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
const dialog = el('dialog');
const stages = el('scanStages');
let activeScan = null;
const navLinks = [...document.querySelectorAll('.rail a')];
function currentSection() {
  const hash = location.hash || '#overview';
  navLinks.forEach(link => {
    if (link.hash === hash) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', currentSection);
currentSection();

el('new').onclick = () => dialog.showModal();
el('close').onclick = () => dialog.close();
el('cancelScan').onclick = () => activeScan?.abort();
dialog.addEventListener('close', () => activeScan?.abort());
let openPrint;
window.addEventListener('beforeprint', () => {
  openPrint = new Set([...el('checks').querySelectorAll('details[open]')].map(d => d.dataset.finding));
  renderFindings(true);
  el('inventory').dataset.wasOpen = el('inventory').open;
  el('inventory').open = true;
});
window.addEventListener('afterprint', () => {
  renderFindings();
  el('checks').querySelectorAll('details').forEach(d => d.open = openPrint?.has(d.dataset.finding));
  el('inventory').open = el('inventory').dataset.wasOpen === 'true';
});
el('print').onclick = () => window.print();
async function read(url, signal) {
  const request = AbortSignal.any([signal, AbortSignal.timeout(15000)]);
  try {
    const response = await fetch('/api/scan?url='+encodeURIComponent(url), {signal: request});
    const data = await response.json();
    if (!response.ok || !data.html) throw Error(data.error || 'Page unavailable.');
    return data;
  } catch (error) {
    if (request.reason?.name === 'TimeoutError') throw Error('Page request timed out. Check the address and retry.');
    throw error;
  }
}
function stage(label) {
  stages.append(node('li', label));
  el('message').textContent = label;
}
el('form').onsubmit = async event => {
  event.preventDefault();
  activeScan?.abort();
  const controller = new AbortController();
  activeScan = controller;
  const signal = controller.signal;
  const start = performance.now();
  const updateTime = () => el('elapsed').textContent = 'Elapsed · ' + ((performance.now()-start)/1000).toFixed(1) + ' s';
  const timer = setInterval(updateTime, 100);
  updateTime();
  stages.replaceChildren();
  el('scanProgress').hidden = false;
  const animation = dialog.querySelector('.scan-activity');
  animation.classList.remove('paused');
  el('submit').disabled = true;
  el('cancelScan').hidden = false;
  try {
    stage('Validating website URL');
    const input = el('url').value.trim();
    let requested;
    try { requested = new URL(input.includes('://') ? input : 'https://' + input); } catch {}
    if (!requested || requested.protocol !== 'https:' || requested.username || requested.password || requested.port ||
      !/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(requested.hostname) ||
      /\.(?:localhost|local|internal|test|invalid)$/i.test(requested.hostname)) {
      throw Error('Enter a public HTTPS hostname without credentials or a nonstandard port.');
    }
    stage('Retrieving starting page');
    const startingData = await read(requested.href, signal);
    signal.throwIfAborted();
    stage('Inspecting public HTML');
    const first = inspectPage(startingData);
    const pages = [first], failures = [];
    stage('Discovering linked public content');
    const more = first.pages.slice(0,2);
    if (more.length) stage('Checking ' + more.length + ' linked content page(s)');
    const results = await Promise.allSettled(more.map(url => read(url,signal).then(inspectPage)));
    signal.throwIfAborted();
    stage('Classifying collected evidence');
    for (const [index,result] of results.entries()) {
      if (result.status === 'rejected') failures.push(more[index]+' · '+result.reason.message);
      else if (new URL(result.value.url).origin !== new URL(first.url).origin || pages.some(p => p.url === result.value.url)) failures.push(more[index]+' · redirected outside sample or duplicated a page');
      else pages.push(result.value);
    }
    stage('Computing replacement estimate');
    render(pages,failures);
    stage('Report generated');
    el('message').textContent = '';
    dialog.close();
    const report = document.querySelector('.report');
    report.classList.remove('revealed');
    requestAnimationFrame(() => report.classList.add('revealed'));
    location.hash = 'overview';
    document.querySelector('.mast h1').focus();
  } catch (error) {
    if (activeScan === controller) el('message').textContent = signal.aborted ? 'Scan cancelled. Run assessment to retry.' : 'Assessment unavailable. ' + error.message;
  } finally {
    clearInterval(timer);
    if (activeScan === controller) {
      updateTime();
      activeScan = null;
      animation.classList.add('paused');
      el('submit').disabled = false;
      el('cancelScan').hidden = true;
    }
  }
};
const initial = new URLSearchParams(location.search).get('url');
if (initial) {
  history.replaceState(null,'',location.pathname + location.hash);
  el('url').value = initial;
  dialog.showModal();
  el('form').requestSubmit();
}

function evidenceImport(id, output, describe) {
  const input = el(id);
  const result = el(output);
  const zone = node('div', undefined, 'dropzone');
  const icon = node('img');
  icon.src = '/assets/evidence.svg';
  icon.alt = '';
  const status = node('p','Drop one JSON file here or choose a file.', 'import-meta');
  status.setAttribute('role','status');
  const clear = node('button','Remove evidence');
  clear.type = 'button';
  clear.hidden = true;
  let ticket = 0, version = reportVersion;
  input.parentElement.before(zone);
  zone.append(icon,input.parentElement,status,clear);
  function reset() {
    ticket++;
    version = reportVersion;
    input.value = '';
    status.textContent = 'Drop one JSON file here or choose a file.';
    clear.hidden = true;
  }
  input.addEventListener('reset-evidence', reset);
  clear.addEventListener('click', () => {
    reset();
    result.textContent = 'Awaiting owner-supplied evidence.';
    input.focus();
  });
  async function load(file) {
    if (!file) return;
    const thisTicket = ++ticket, thisVersion = reportVersion;
    version = thisVersion;
    status.textContent = 'Reading ' + file.name;
    const current = () => thisTicket === ticket && version === reportVersion && thisVersion === reportVersion;
    try {
      if (file.size > 12*1024*1024) throw Error('Choose a JSON file under 12 MiB.');
      const data = JSON.parse(await file.text());
      if (!current()) return;
      result.replaceChildren(...describe(data));
      status.textContent = 'Imported · ' + file.name + ' · Owner supplied';
      clear.hidden = false;
    } catch (error) {
      if (!current()) return;
      status.textContent = 'Import failed · ' + file.name;
      result.textContent = 'Import unavailable. ' + error.message;
      clear.hidden = false;
    }
  }
  input.addEventListener('change', () => load(input.files[0]));
  zone.addEventListener('dragover', event => { event.preventDefault(); zone.dataset.drag = ''; });
  zone.addEventListener('dragleave', () => { delete zone.dataset.drag; });
  zone.addEventListener('drop', event => {
    event.preventDefault();
    delete zone.dataset.drag;
    input.value = '';
    load(event.dataTransfer.files[0]);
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
