import {downloadable,download} from './scripts/downloads.mjs';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import handler from './api/scan.mjs';
const types={'/':'text/html','/quote.html':'text/html','/quote.js':'text/javascript','/app.js':'text/javascript','/audit.js':'text/javascript','/style.css':'text/css'};
function option(name,fallback) {
  const index=process.argv.indexOf(name);
  return index<0 ? fallback : process.argv[index+1];
}
http.createServer(async(req,res)=>{
  const path = new URL(req.url,'http://localhost').pathname;
  if(path==='/api/scan') return handler(req,res);
  if(Object.hasOwn(downloadable,path)){
    const {body,type}=await download(path);
    res.writeHead(200,{'content-type':type,'content-disposition':'attachment'});
    return res.end(body);
  }
  if(!Object.hasOwn(types,path)){res.writeHead(404);return res.end();}
  const file = path==='/'?'index.html':path.slice(1);
  res.setHeader('content-type',types[path]);
  res.end(await readFile(new URL('./dist/'+file,import.meta.url)));
}).listen(Number(option('--port',process.env.PORT||3000)),option('--host','127.0.0.1'));
