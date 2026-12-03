import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import {mkdtemp, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import worker from '../dist/server/index.js';
const base = process.env.WEBWORTH_BASE_URL || 'http://127.0.0.1:3000';
const dir = await mkdtemp(join(tmpdir(), 'webworth-browser-qa-')) + '/';
console.log('Screenshots and PDFs:',dir);
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
try {
const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const page=await context.newPage();
const errors=[],bad=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',r=>{if(r.status()>=400&&!r.url().includes('/api/scan'))bad.push(r.status()+' '+r.url())});
async function shot(name, fullPage=false){await page.screenshot({path:dir+name+'.jpg',type:'jpeg',quality:84,fullPage});}
async function axe(name){
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
 console.log('axe',name,result.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
 assert.equal(result.violations.length,0);
}
await page.goto(base);
await shot('01-landing-dark',true);
await axe('landing dark');
console.log('Local landing DOMContentLoaded ms',await page.evaluate(()=>Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)));
await page.locator('#theme').click();
assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
await shot('02-landing-light',true);
await axe('landing light');
await page.getByRole('button',{name:'Evidence groups'}).click();
assert.match(await page.locator('#sample-detail').textContent(),/Search visibility/);
await page.locator('#theme').click();
await page.getByRole('link',{name:'View illustrative report'}).click();
await page.locator('#domain').waitFor();
assert.equal(await page.locator('#domain').textContent(),'zxops.in');
assert.equal(await page.locator('#total').textContent(),'₹2,30,000');
await shot('03-sample-overview');
await axe('report');
await page.locator('#counts [data-status="review"]').click();
assert.equal(await page.locator('#status').inputValue(),'Review');
assert.equal(await page.locator('#checks .flag.review').count(),await page.locator('#checks .flag').count());
await page.locator('#status').selectOption('');

await shot('03b-sample-full',true);
await page.locator('#theme').click();
await shot('03c-report-light');
await page.locator('#theme').click();
await page.locator('#valuation').scrollIntoViewIfNeeded();
await page.locator('#revenue').fill('100000');
await page.locator('#expenses').fill('20000');
await page.locator('#multiple').fill('3');
assert.equal(await page.locator('#sale').textContent(),'₹2,40,000');
await page.locator('#hosting').fill('1000');
await page.locator('#maintenance').fill('2');
assert.equal(await page.locator('#operating').textContent(),'₹36,000');
await page.locator('#valuation').scrollIntoViewIfNeeded();
await shot('03d-valuation-scenarios');
await page.goto(base+'/assessment.html#coverage');
await page.locator('#status').selectOption('Review');
assert.match(await page.locator('#findingCount').textContent(),/of/);
await page.locator('#checks summary').first().click();
await shot('04-filtered-findings');
await page.emulateMedia({media:'print'});
await page.pdf({path:dir+'assessment.pdf',preferCSSPageSize:true,printBackground:true});
await page.emulateMedia({media:'screen'});
await page.locator('#new').click();
await page.locator('#url').fill('http://example.com');
await page.locator('#submit').click();
await page.getByText('Assessment unavailable.',{exact:false}).waitFor();
await page.locator('#url').fill('example.com');
const live=page.waitForResponse(r=>r.url().includes('/api/scan'));
await page.locator('#submit').click();
const upstream=await live;
console.log('Live public origin',upstream.status(), (await upstream.json()).error || 'received HTML');
if(!upstream.ok()){
 await page.getByText('Assessment unavailable.',{exact:false}).waitFor();
 await shot('05-scan-live-error');
}
const fixture='<html lang="en"><head><title>Example fixture</title><meta name="description" content="Fixture"><meta name="viewport" content="width=device-width"></head><body><main><h1>Test report</h1><a href="/about">About</a><a href="/services">Services</a></main></body></html>';
await page.route('**/api/scan?*',async route=>{
 const url=new URL(route.request().url()).searchParams.get('url');
 await new Promise(resolve=>setTimeout(resolve,url.endsWith('/about')?450:600));
 if(url.endsWith('/services')) await route.fulfill({status:400,json:{error:'Fixture page unavailable'}});
 else await route.fulfill({json:{html:fixture,bytes:fixture.length,url,elapsedMs:40,redirects:0,headers:{}}});
});
if(!await page.locator('#dialog').isVisible()) await page.locator('#new').click();
await page.locator('#submit').click();
await page.getByText('Retrieving starting page',{exact:true}).first().waitFor();
await shot('06-scan-progress-fixture');
await page.locator('#cancelScan').click();
await page.getByText('Scan cancelled.',{exact:false}).waitFor();
await page.locator('#submit').click();
await page.locator('#dialog').waitFor({state:'hidden'});
assert.equal(await page.locator('#scope').textContent(),'2 public pages');
assert.match(await page.locator('#pages').textContent(),/Fixture page unavailable/);
await shot('07-partial-report-fixture');
const upload=async(id,name,data)=>page.locator('#'+id).setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
await upload('lighthouse','lighthouse.json',{finalUrl:'https://wrong.example/',lighthouseVersion:'12',audits:{},categories:{}});
await page.getByText('Import failed · lighthouse.json').waitFor();
await upload('lighthouse','lighthouse.json',{finalUrl:'https://example.com/',lighthouseVersion:'12',audits:{},categories:{performance:{title:'Performance',score:.85}}});
await upload('manifest','package.json',{name:'demo',dependencies:{next:'16'}});
await upload('journey','receipt.json',{format:'webworth-journey-v1',url:'https://example.com/',time:'2026-12-01T12:00:00Z',action:'Open contact page',expected:'Heading appears',outcome:'passed'});
await page.getByText('Performance',{exact:true}).waitFor();
await page.getByText('85 / 100',{exact:true}).waitFor();
await page.getByText('Imported · package.json · Owner supplied',{exact:true}).waitFor();
await page.getByText('Imported · receipt.json · Owner supplied',{exact:true}).waitFor();
await page.locator('#supporting').scrollIntoViewIfNeeded();
await shot('08-owner-evidence');
await page.locator('#receipts').scrollIntoViewIfNeeded();
await shot('09-browser-receipt');
await page.locator('#receipts button').click();
assert.match(await page.locator('#journeys').textContent(),/Awaiting/);
await page.goto(base+'/quote.html');
await page.locator('#brief').fill('Customer login and migrate 20,000 products');
await page.locator('#analyze').click();
await shot('10-quote-brief');
await page.locator('#theme').click();
await shot('10b-quote-light');
await page.locator('#theme').click();
await page.locator('#brief').focus();
await page.keyboard.press('Tab');
assert.equal(await page.locator(':focus').getAttribute('id'),'analyze');
await page.locator('#nextStep').click();
const clauses=page.locator('.scopeRow');
await clauses.nth(0).locator('select').selectOption('covered');
await clauses.nth(1).locator('select').selectOption('extra');
const range=clauses.nth(1).locator('input[type=number]');
for(const [i,v] of ['10','20','50'].entries())await range.nth(i).fill(v);
await shot('11-quote-scope');
await page.locator('#nextStep').click();
const feature=page.locator('.featureRow').filter({hasText:'Accounts and login'});
await feature.locator('summary').click();
assert.equal(await feature.locator('input[type=checkbox]').isChecked(),true);
await feature.locator('select').selectOption('later');
await shot('12-quote-delivery');
await page.locator('#nextStep').click();
await page.locator('#apiFees').fill('500');
await page.locator('#tax').fill('10');
await page.locator('#budget').fill('90000');
await shot('13-quote-pricing');
await page.locator('#nextStep').click();
assert.match(await page.locator('#comparison').textContent(),/Phase-one first year/);
await shot('14-quote-review');
await page.locator('#nextStep').click();
for(const [id,value] of Object.entries({project:'Warehouse',valid:'2027-01-01',terms:'Customer signs into staging. Product sample matches.',milestones:'50% on kickoff, 50% at signoff',client:'Buyer',developer:'Builder'}))await page.locator('#'+id).fill(value);
await page.locator('#approve').click();
await page.getByText('Saved agreed version 1',{exact:false}).waitFor();
await shot('15-quote-agreement');
const fixtureRecord=await readFile(new URL('./legacy-record.json', import.meta.url),'utf8');
await page.evaluate(raw=>{const record=JSON.parse(raw);localStorage.setItem('webworth.quote.v1.'+record.id,raw)},fixtureRecord);
await page.reload();
await page.locator('[data-step="5"]').click();
const legacy=page.locator('.record').filter({hasText:'Warehouse · v1'}).last();
assert.equal(await page.locator('.record').count(),2);
await legacy.locator('summary').click();
await legacy.locator('.actual').first().fill('6');
await legacy.locator('.actual').first().blur();
assert.match(await legacy.textContent(),/variance 2 h/);
const download=page.waitForEvent('download');
await legacy.getByRole('button',{name:'Export agreed quote and actuals'}).click();
assert.match((await download).suggestedFilename(),/WebWorth-quote-v1/);
await legacy.getByRole('button',{name:'Start revision from this version'}).click();
await page.locator('[data-step="0"]').click();
assert.match(await page.locator('#brief').inputValue(),/20,000/);
await page.locator('[data-step="5"]').click();
await page.locator('#client').fill('Buyer');
await page.locator('#developer').fill('Builder');
await page.locator('#approve').click();
await page.getByText('Saved agreed version 2',{exact:false}).waitFor();
await axe('quote agreement');
await page.emulateMedia({media:'print'});
await page.pdf({path:dir+'quotation-agreement.pdf',preferCSSPageSize:true,printBackground:true});
await page.emulateMedia({media:'screen'});
for(const width of [320,375,390,430,768,1024,1440,1920,2560]){
 await page.setViewportSize({width,height:950});
 for(const path of ['/','/assessment.html','/quote.html']){
   await page.goto(base+path);
   for(const step of path==='/quote.html'?[0,1,2,3,4,5]:[0]){
     if(step)await page.locator('[data-step="'+step+'"]').click();
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
     assert(overflow<=1,width+' '+path+' step '+step+' overflow '+overflow);
   }
   if(width===320 && path==='/quote.html'){
    await page.locator('[data-step="0"]').click();
    await page.locator('#brief').fill('Add customer login and migrate a large product catalogue with a long description.');
    await page.locator('#analyze').click();
    await page.locator('[data-step="1"]').click();
    assert((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=1);
   }
   if(width===390){
    if(path==='/quote.html')await page.locator('[data-step="0"]').click();
    await shot('16-mobile-'+(path==='/'?'landing':path.slice(1,-5)));
   }
 }
}
assert.deepEqual(errors,[]);
assert.deepEqual(bad,[]);
for(const path of ['/','/assessment.html','/quote.html','/assets/mark.svg','/assets/icons.svg','/assets/social.png','/WebWorth.zip']){
 const response=await worker.fetch(new Request('https://example.test'+path));
 assert.equal(response.status,200);
 if(path.endsWith('.png'))assert.equal(Buffer.from(await response.arrayBuffer()).subarray(0,8).toString('hex'),'89504e470d0a1a0a');
}
assert.equal((await worker.fetch(new Request('https://example.test/api/scan?url=http%3A%2F%2Flocalhost'))).status,400);
console.log('Verified 9 widths, all quote steps, printed PDFs, worker routes, browser scan cancellation and partial results, financial baseline, evidence, legacy history, actuals, exports and console/asset status.');
}finally{await browser.close();}
