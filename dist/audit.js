const groupNames = ['Search visibility','Accessibility','Delivery & performance','Content & navigation','Technology & features'];
export const categories = groupNames;
export function inspectPage(data) {
  const shell = document.createElement('template');
  shell.innerHTML = data.html;
  const root = shell.content;
  const all = selector => [...root.querySelectorAll(selector)];
  const value = (selector,attr) => root.querySelector(selector)?.getAttribute(attr)?.trim() || '';
  const meta = name => value('meta[name="'+name+'" i]','content');
  const title = root.querySelector('title')?.textContent.trim() || '';
  const links = all('a[href]');
  const source = new URL(data.url);
  let base = source;
  try {base = new URL(value('base[href]','href'),source);} catch {}
  const urls = links.flatMap(a=>{try{return [new URL(a.getAttribute('href'),base)]}catch{return []}});
  const internal = [...new Set(urls.filter(u=>u.origin===source.origin && !u.search).map(u=>u.origin+u.pathname))];
  const pages = internal.filter(s=>s!==source.origin+source.pathname && /^\/(?:about|contact|services|products|pricing|features|blog|docs|portfolio|work|solutions)(?:\/|$|-)/i.test(new URL(s).pathname) && !/\.\w{2,5}$/.test(s));
  const images=all('img'), scripts=all('script[src]'), forms=all('form'), sections=all('section,article');
  const fields=all('input:not([type=hidden i]):not([type=submit i]):not([type=button i]):not([type=image i]):not([type=reset i]),select,textarea');
  const checks=[];
  function add(group,label,ok,evidence,fix,hours=1) {checks.push({group,label,status:ok===null?'Observed':ok?'Pass':'Review',evidence,fix,hours});}
  const count=(group,label,items,test,fix,hours)=>{const n=items.filter(test).length;add(group,label,items.length?n===items.length:null,items.length?n+' of '+items.length:'No applicable elements',fix,hours)};
  add(0,'Page title',!!title,title||'Missing','Write a descriptive page title.');
  add(0,'Meta description',!!meta('description'),meta('description')||'Missing','Write a unique search description.');
  add(0,'Canonical URL',!!value('link[rel~=canonical i]','href'),value('link[rel~=canonical i]','href')||'Undeclared','Review the preferred URL and declare a canonical.');
  const robots=[meta('robots'),data.headers?.['x-robots-tag']].filter(Boolean).join(', ');
  add(0,'Indexing directive',/\b(noindex|none)\b/i.test(robots)?false:null,robots||'No explicit robots directive','Confirm that the publishing intent matches the directive.');
  add(0,'Social preview',!!value('meta[property="og:title"]','content') && !!value('meta[property="og:image"]','content'),'Open Graph title and image '+(value('meta[property="og:image"]','content')?'• image declared':'• image missing'),'Supply an Open Graph title and preview image.');
  add(0,'Structured data',null,all('script[type="application/ld+json"]').length+' JSON-LD blocks','');
  add(1,'Document language',/<html\b[^>]*\blang\s*=\s*["']?[a-z]/i.test(data.html),'HTML language attribute','Declare the document language.');
  count(1,'Image alternatives',images,i=>i.hasAttribute('alt'),'Review missing image alternatives.',2);
  count(1,'Form field names',fields,f=>f.labels?.length || !!f.getAttribute('aria-label')?.trim() || (f.getAttribute('aria-labelledby')||'').split(/\s+/).some(id=>id && root.getElementById(id)?.textContent.trim()),'Associate each input with a meaningful label.',2);
  add(1,'Main landmark',!!root.querySelector('main,[role=main]'),all('main,[role=main]').length+' main landmarks','Identify the main content landmark.');
  add(1,'Mobile viewport',/width\s*=\s*device-width/i.test(meta('viewport')),meta('viewport')||'Missing','Declare a responsive viewport.');
  add(2,'HTML size',data.bytes<=150*1024,Math.ceil(data.bytes/1024)+' KiB · 150 KiB planning budget','Review large inline payloads.',3);
  add(2,'Document retrieval',null,data.elapsedMs+' ms from scanner · '+data.redirects+' redirects','');
  add(2,'Cache policy',null,data.headers?.['cache-control']||'Undeclared','');
  add(2,'Script loading',null,scripts.length+' external scripts · '+scripts.filter(s=>s.defer||s.async||s.type==='module').length+' deferred, async or module','');
  count(2,'Image dimensions',images,i=>i.hasAttribute('width')&&i.hasAttribute('height'),'Check layout stability and reserve image space.',2);
  add(3,'Primary heading',all('h1').length===1,all('h1').length+' H1 elements','Review the page heading hierarchy.');
  const anchors=urls.filter(u=>u.origin===source.origin&&u.pathname===source.pathname&&u.search===source.search&&u.hash.length>1);
  count(3,'Fragment targets',anchors,u=>{try{return !!root.getElementById(decodeURIComponent(u.hash.slice(1)))}catch{return false}},'Repair unresolved same-page links.');
  add(3,'Link inventory',null,internal.length+' internal paths · '+new Set(urls.filter(u=>/^https?:$/.test(u.protocol)&&u.origin!==source.origin).map(u=>u.hostname)).size+' external domains','');
  const assets=all('script[src],link[href]').map(x=>x.getAttribute('src')||x.getAttribute('href')).join(' ');
  const stack=[['Next.js',/_next\//i],['WordPress',/wp-(content|includes)\//i],['Nuxt',/_nuxt\//i],['Shopify',/cdn\.shopify\.com|\/cdn\/shop\//i],['Stripe',/js\.stripe\.com/i]].filter(([,p])=>p.test(assets)).map(([n])=>n);
  add(4,'Stack fingerprints',null,stack.join(', ')||'No recognized asset fingerprint','');
  add(4,'Visible interactions',null,forms.length+' forms · '+fields.length+' fields · '+all('input[type=password i]').length+' password inputs','');
  add(4,'Delivery platform',null,data.headers?.server||'Server header undisclosed','');
  return {url:data.url,title,checks,pages,scripts:scripts.length,sections:sections.length,fields:fields.length,forms:forms.length,stack};
}
export function estimate(pages) {
  const max = key => Math.max(...pages.map(p=>p[key]));
  const extra=pages.length-1;
  const work=[12+2*Math.min(max('scripts'),12)+extra*4,0,8+2*Math.min(max('sections'),12)+extra*2,0,4+Math.min(max('fields'),20)+2*Math.min(max('forms'),6)+extra*2,4+extra];
  const low=work.reduce((a,b)=>a+b,0);
  return {work,low,high:Math.ceil(low*1.6)};
}
