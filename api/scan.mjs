import https from 'node:https';
import {lookup} from 'node:dns/promises';
import {Readable} from 'node:stream';
import {scan} from '../scan.mjs';
async function publicRequest(url, options) {
  const {address} = await lookup(url.hostname,{family:4});
  const [a,b,c] = address.split('.').map(Number);
  if ([0,10,127].includes(a) || a>=224 || a===169 && b===254 || a===172 && b>=16 && b<=31 ||
      a===100 && b>=64 && b<=127 || a===192 && (b===168 || b===0 && (c===0 || c===2) || b===88 && c===99) ||
      a===198 && (b===18 || b===19 || b===51 && c===100) || a===203 && b===0 && c===113) throw Error('Address unavailable for public scanning.');
  return new Promise((resolve,reject) => {
    https.get(url,{...options,agent:false,family:4,lookup:(_host,_opts,cb)=>cb(null,address,4)},res=>{
      if ([204,205,304].includes(res.statusCode)) {
        res.resume();
        resolve(new Response(null,{status:res.statusCode,headers:res.headers}));
      } else resolve(new Response(Readable.toWeb(res),{status:res.statusCode,headers:res.headers}));
    }).on('error',reject);
  });
}
export default async function handler(req,res) {
  const disconnect = new AbortController();
  res.once('close', () => disconnect.abort());
  try {
    const input = new URL(req.url,'https://webworth.local').searchParams.get('url');
    const data = await scan(input,publicRequest,disconnect.signal);
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify(data));
  } catch(error) {
    if (disconnect.signal.aborted) return;
    res.writeHead(400,{'Content-Type':'application/json'});
    res.end(JSON.stringify({error:error.message}));
  }
}
