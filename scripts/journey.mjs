// Run an explicitly selected journey on a site you own or have permission to test.
import {writeFile} from 'node:fs/promises';
export async function recordJourney({page,url,action,expected,file,run}){
  if(typeof run!=='function'||!action||!expected)throw Error('Provide an action, expectation and assertion callback.');
  const receipt={format:'webworth-journey-v1',url:new URL(url).href,time:new Date().toISOString(),action,expected,outcome:'failed'};
  try{
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await run(page);
    receipt.outcome='passed';
  }finally{await writeFile(file,JSON.stringify(receipt,null,2));}
}
