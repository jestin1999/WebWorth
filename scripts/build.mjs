import {downloadable,download} from './downloads.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {assets as manifest} from './assets.mjs';
const assets = {};
for (const [route, {file, type}] of Object.entries(manifest)) {
  const body = await readFile('dist/' + file);
  assets[route] = file.endsWith('.png')
    ? {base64: body.toString('base64'), type}
    : {body: body.toString('utf8'), type};
}
for (const route of Object.keys(downloadable)) {
  const {body,type} = await download(route);
  assets[route] = {base64:body.toString('base64'),type,download:true};
}
let source = await readFile('scan.mjs','utf8');
source += '\nconst assets = '+JSON.stringify(assets)+';\n';
source += `export default {async fetch(request) {
 const url = new URL(request.url);
 if(url.pathname==='/api/scan'){
  try {return Response.json(await scan(url.searchParams.get('url'),fetch,request.signal));}
  catch(error){return Response.json({error:error.message},{status:400});}
 }
 const asset = Object.hasOwn(assets,url.pathname) && assets[url.pathname];
 return asset ? new Response(asset.base64 ? Uint8Array.from(atob(asset.base64), c=>c.charCodeAt(0)) : asset.body,{headers:{'Content-Type':asset.type, ...(asset.download ? {'Content-Disposition':'attachment'} : {})}}) : new Response('Not found',{status:404});
}};`;
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',source);
