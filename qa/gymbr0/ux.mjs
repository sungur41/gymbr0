import {openUI,report} from './harness.mjs';
import fs from 'node:fs';
const results={}; const axe=fs.readFileSync(new URL(import.meta.resolve('axe-core/axe.min.js')),'utf8');
const check=async(p,tag)=>{
 await p.evaluate(axe);
 const data=await p.evaluate(async()=>{
  const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
  return {width:document.documentElement.scrollWidth,view:innerWidth,violations:a.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target[0],v.nodes[0].failureSummary.slice(0,155)])};
 });
 results[tag]=data;
};
await openUI(async fresh=>{
 const {p,context,errors,dialogs}=await fresh();
 const click=async s=>p.locator(s).first().click(),fill=async(s,v)=>p.locator(s).first().fill(v),read=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 try{
 await check(p,'initial');
 results.templates=await p.locator('[data-onb-tpl]').count();
 await click('[data-onb-tpl]');await check(p,'home');
 await p.screenshot({path:'home.png'});
 await click('#start');await click('#finish');results.empty=[dialogs.slice(),await p.locator('#finish-confirm').count()];
 await fill('input.w','42,5');await fill('input.r','8');
 await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:8000});
 results.sw=await p.evaluate(async()=> (await (await caches.open((await caches.keys())[0])).keys()).length);
 await context.setOffline(true);
 await p.reload({waitUntil:'domcontentloaded'});
 if(!await p.locator('input.r').count()) await click('#resume-active');
 results.offlineRecover=await p.evaluate(()=>[navigator.onLine,document.querySelector('.set .w').value,document.querySelector('.set .r').value]);
 await p.screenshot({path:'sets.png'}); await check(p,'sets');
 await click('#finish');await fill('#finish-note','Deneme');await click('[data-fat="2"]');await check(p,'finish');
 await click('#finish-confirm');await p.waitForSelector('.hist-item');
 results.finished=await read('at2_sessions');results.queued=await read('at2_pending_saves');
 await check(p,'history');await p.screenshot({path:'history.png'});
 await context.setOffline(false);
 await click('[data-tab="workout"]');await click('#walk-today');await fill('#walk-dist','4.25');await click('#walk-save');results.walk=await read('at2_walks');
 await click('#walk-today');await fill('#walk-dist','5.6');await click('#walk-save');results.walkEdited=await read('at2_walks');
 await click('#walk-today');await click('#walk-delete');results.walkDeleted=await read('at2_walks');
 for(const tab of ['settings','profile','group']){await click('[data-tab="'+tab+'"]');await check(p,tab)}
 await click('[data-tab="workout"]');await click('#start');await fill('input.w','50');await fill('input.r','-5');await click('#finish');
 if(await p.locator('#finish-confirm').count()){await click('[data-fat="1"]');await click('#finish-confirm');results.negative=[(await read('at2_sessions'))[0],await p.locator('.hist-item .mini').first().innerText()]}
 results.otherWidths={};
 for(const w of [320,360,768,1366]){
 await p.setViewportSize({width:w,height:800});results.otherWidths[w]={};
 for(const tab of ['workout','history','settings','profile','group']){await click('[data-tab="'+tab+'"]');results.otherWidths[w][tab]=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)}
 }
 }catch(e){results.fail=[e.message.slice(0,480),e.stack.split('\n').slice(-3), (await p.locator('body').innerText()).slice(0,350)]}
 results.errors=errors;results.dialogs=dialogs;
 await context.close();report('ux',results);
})
