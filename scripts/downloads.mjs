import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
export const downloadable = {'/WebWorth.zip': ['project','application/zip'], '/report.png':['docs/report.png','image/png'], '/calculator.png':['docs/calculator.png','image/png']};
export async function download(path){
  const [file,type] = downloadable[path];
  const body = file==='project' ? execFileSync('zip',['-q','-r','-','README.md','LICENSE','package.json','server.mjs','scan.mjs','scripts','api','docs','dist/index.html','dist/quote.html','dist/quote.js','dist/app.js','dist/audit.js','dist/style.css']) : await readFile(file);
  return {body,type};
}
