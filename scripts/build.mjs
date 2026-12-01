import {downloadable,download} from './downloads.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const assets = {};
for(const [path,file,type] of [['/','index.html','text/html'],['/style.css','style.css','text/css'],['/app.js','app.js','text/javascript'],['/audit.js','audit.js','text/javascript'],['/quote.html','quote.html','text/html'],['/quote.js','quote.js','text/javascript']])
  assets[path] = {body:await readFile('dist/'+file,'utf8'),type};
for (const route of Object.keys(downloadable)) {
  const {body,type} = await download(route);
  assets[route] = {base64:body.toString('base64'),type};
}
let source = await readFile('scan.mjs','utf8');
source += '\nconst assets = '+JSON.stringify(assets)+';\n';
source += `export default {async fetch(request) {
 const url = new URL(request.url);
 if(url.pathname==='/api/scan'){
  try {return Response.json(await scan(url.searchParams.get('url'),fetch));}
  catch(error){return Response.json({error:error.message},{status:400});}
 }
 const asset = Object.hasOwn(assets,url.pathname) && assets[url.pathname];
 return asset ? new Response(asset.base64 ? Uint8Array.from(atob(asset.base64), c=>c.charCodeAt(0)) : asset.body,{headers:{'Content-Type':asset.type, ...(asset.base64 ? {'Content-Disposition':'attachment'} : {})}}) : new Response('Not found',{status:404});
}};`;
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',source);
