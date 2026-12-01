const byId = id => document.getElementById(id);
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const labels = ['Frontend development','Backend development','UI/UX design','API integrations','Security & testing','Deployment & SEO'];
function renderDetails(hours, receipts) {
  byId('bars').replaceChildren(...hours.map((value, i) => {
    const row = document.createElement('div');
    row.className = 'bar';
    row.innerHTML = '<div><span></span><b></b></div><span class="track"><i></i></span>';
    row.querySelector('span').textContent = labels[i];
    row.querySelector('b').textContent = money(value * 1000);
    row.querySelector('i').style.width = (100 * value / Math.max(...hours)) + '%';
    return row;
  }));
  byId('receipts').replaceChildren(...receipts.map(([name, evidence]) => {
    const row = document.createElement('div');
    row.className = 'receipt';
    const result = document.createElement('span');
    result.textContent = evidence;
    row.append(name, result);
    return row;
  }));
}
renderDetails([45,55,30,25,20,10], [['Page metadata','Example · present'],['Mobile viewport','Example · present'],['Form submission','Requires testing']]);
function calculate() {
  const inputs = ['hours','rate','over'].map(byId);
  byId('total').textContent = inputs.every(input => input.value !== '' && input.validity.valid)
    ? money(inputs[0].value * inputs[1].value * (1 + inputs[2].value / 100))
    : 'Check input range';
}
['hours','rate','over'].forEach(id => byId(id).addEventListener('input',calculate));
const dialog = byId('dialog');
byId('new').onclick = () => dialog.showModal();
document.querySelector('.close').onclick = () => dialog.close();
function analyze(html, url) {
  // Template contents remain inert. Never insert remote HTML into the document.
  const template = document.createElement('template');
  template.innerHTML = html;
  const root = template.content;
  const count = selector => root.querySelectorAll(selector).length;
  const pageTitle = !!root.querySelector('title')?.textContent.trim();
  const description = !!root.querySelector('meta[name="description" i]')?.content.trim();
  const viewport = !!root.querySelector('meta[name="viewport" i]')?.content.includes('width=device-width');
  const images = count('img'), missingAlt = count('img:not([alt])');
  const forms = count('form'), scripts = count('script[src]'), sections = count('section,article');
  const anchors = [...root.querySelectorAll('a[href^="#"]')].filter(a => a.getAttribute('href').length > 1);
  const resolved = anchors.filter(a => root.getElementById(a.getAttribute('href').slice(1))).length;
  const fields = count('input,textarea,select');
  const parts = [12+Math.min(scripts,12)*2,0,8+Math.min(sections,12)*2,0,4+Math.min(fields,20)+Math.min(forms,6)*2,4];
  const low = parts.reduce((a,b)=>a+b,0), high = Math.ceil(low*1.6);
  const checks = [pageTitle,description,viewport,count('h1') === 1];
  if(images) checks.push(!missingAlt);
  if(anchors.length) checks.push(resolved === anchors.length);
  byId('domain').textContent = new URL(url).hostname;
  byId('origin').textContent = 'Public HTML scan';
  byId('cost').textContent = money(low*1000)+' – '+money(high*1000);
  byId('basis').textContent = 'Visible page scope at ₹1,000 per hour · private backend excluded';
  byId('effort').textContent = low+'–'+high+' hours';
  byId('scoreLabel').textContent = 'HTML checks passed';
  byId('quality').textContent = checks.filter(Boolean).length+' / '+checks.length;
  byId('timeline').textContent = Math.ceil(low/40)+'–'+Math.ceil(high/40)+' weeks';
  byId('receiptCaption').textContent = 'Observed in the returned page HTML';
  renderDetails(parts,[['Page title',pageTitle?'Present':'Missing'],['Meta description',description?'Present':'Missing'],['Responsive viewport',viewport?'Declared':'Missing declaration'],['Image alt attributes',images?(images-missingAlt)+' / '+images:'No images'],['In-page links',anchors.length?resolved+' / '+anchors.length+' targets found':'No fragment links'],['Forms',forms+' found · submission untested'],['Technology signal',root.querySelector('script[src*="/_next/"]')?'Next.js assets':scripts+' script sources']]);
}
byId('form').onsubmit = async event => {
  event.preventDefault();
  byId('submit').disabled = true;
  byId('message').textContent = 'Reading public HTML…';
  try {
    let input = byId('url').value.trim();
    const url = new URL(input.includes('://') ? input : 'https://'+input);
    if(url.protocol !== 'https:' || url.username || url.password) throw Error('Enter a public HTTPS URL.');
    const response = await fetch('/api/scan?url='+encodeURIComponent(url.href));
    const data = await response.json();
    if (!response.ok || !data.html) throw Error(data.error || 'No HTML was available.');
    analyze(data.html, data.url);
    byId('message').textContent = '';
    dialog.close();
    location.hash = 'report';
  } catch (error) {
    byId('message').textContent = error instanceof SyntaxError ? 'The scan service is unavailable.' : error.message;
  } finally { byId('submit').disabled = false; }
};
