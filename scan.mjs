export function publicUrl(input) {
  const url = new URL(input);
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !/^(?:[a-z0-9-]+\.)+[a-z]{2,63}$/i.test(url.hostname) ||
      /\.(?:localhost|local|internal|test|invalid)$/i.test(url.hostname))
    throw Error('Use a public HTTPS domain on its standard port.');
  return url;
}
export async function scan(input, requestPage, cancellation) {
  let url = publicUrl(input);
  const started = Date.now();
  const timeout = AbortSignal.timeout(10000);
  const signal = cancellation ? AbortSignal.any([timeout, cancellation]) : timeout;
  for (let hop=0; hop<5; hop++) {
    const res = await requestPage(url,{redirect:'manual',signal,headers:{Accept:'text/html'}});
    if ([301,302,303,307,308].includes(res.status)) {
      await res.body?.cancel();
      const location = res.headers.get('location');
      if (!location) throw Error('Incomplete redirect.');
      url = publicUrl(new URL(location,url));
      continue;
    }
    if (!res.ok || !res.headers.get('content-type')?.toLowerCase().includes('text/html')) {
      await res.body?.cancel();
      throw Error('The site did not return a successful HTML page.');
    }
    const reader = res.body.getReader(), decoder = new TextDecoder();
    let bytes=0, html='';
    while(true) {
      const {done,value} = await reader.read();
      if(done) break;
      bytes += value.length;
      if(bytes>1024*1024) { await reader.cancel(); throw Error('Page exceeds the 1 MB scan limit.'); }
      html += decoder.decode(value,{stream:true});
    }
    const headers = {};
    for (const name of ['cache-control','content-encoding','server','content-type','x-robots-tag']) {
      const value = res.headers.get(name);
      if (value) headers[name] = value.slice(0,300);
    }
    return {html:html+decoder.decode(),url:url.href,bytes,elapsedMs:Date.now()-started,redirects:hop,status:res.status,headers};
  }
  throw Error('Too many redirects.');
}
