import {chromium} from 'playwright-core';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
export const root=path.resolve(process.argv[2]||'project');
export const src=file=>fs.readFileSync(path.join(root,file),'utf8');
export const report=(file,result)=>{let s=JSON.stringify(result,null,2);fs.writeFileSync(file+'.json',s);console.log(s)};
export async function openUI(run) {
 const server=http.createServer((req,res)=>{
   let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
   if(file==='api/config'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{}')}
   if(!/^[\w.-]+$/.test(file)||!fs.existsSync(path.join(root,'public',file))||!fs.statSync(path.join(root,'public',file)).isFile()){res.writeHead(404);return res.end()}
   const mime=({html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'})[file.split('.').pop()];
   res.writeHead(200,{'Content-Type':mime+(mime==='image/png'?'':'; charset=utf-8')});res.end(fs.readFileSync(path.join(root,'public',file)));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const addr='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--no-first-run']});
 console.log('Chrome',browser.version());
 const fresh=async(width=390,height=844)=>{
  const context=await browser.newContext({viewport:{width,height},locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  await context.route('**/*',route=>route.request().url().startsWith(addr+'/')?route.continue():route.abort());
  await context.addInitScript(()=>{if(navigator.clipboard)navigator.clipboard.writeText=async()=>{}});
  const p=await context.newPage(),errors=[],dialogs=[];
  p.setDefaultTimeout(3800);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('dialog',async d=>{dialogs.push(d.message().slice(0,120));await d.accept()});
  await p.goto(addr);await p.waitForSelector('[data-onb-tpl]');
  return {p,context,errors,dialogs};
 };
 await run(fresh);
 }finally{if(browser)await browser.close();server.closeAllConnections();server.close()}
}
