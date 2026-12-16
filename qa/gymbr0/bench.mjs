import {openUI,report,src} from './harness.mjs';
const results={};const body=src('public/app.js');

await openUI(async fresh=>{
 const {p,errors}=await fresh();
 await p.locator('[data-onb-tpl]').first().click();

 results.sizes=await p.evaluate(()=>{
 const data=[];
 for(let n of [10,100,500,1000]){
 const day=currentProgram().days[0];
 sessions=Array.from({length:n},(_,i)=>({id:String(n-i),dayId:day.id,date:daysAgoISO(i),dur:42,fatigue:2,programId:activeProgramId,sets:Object.fromEntries(day.exercises.map(e=>[e.id,Array.from({length:3},()=>({w:'45.5',r:'10'}))]))}));
 invalidateSessionCaches();ui.tab='history';ui.open=null;pendingSaves=[];walks=[];let item={n,sets:sessionStats(sessions[0]).sets,json:JSON.stringify(sessions).length};
 const run=(fn,rep=11)=>{const arr=[];for(let j=0;j<rep+2;j++){let t=performance.now();fn();void document.body.offsetHeight;if(j>=2)arr.push(+(performance.now()-t).toFixed(2))}arr.sort((a,b)=>a-b);return {min:arr[0],med:arr[rep>>1],max:arr[rep-1]}};
 ui.historyLimit=30;
 item.history=run(render);item.nodes=document.querySelectorAll('#view *').length;
 item.displayed=document.querySelectorAll('.hist-item').length;
 ui.tab='workout';item.home=run(render);item.storage=run(saveSessions);
 data.push(item);
 }return data;
 });
 results.more=await p.evaluate(()=>{ui.tab='history';render();document.getElementById('history-more')?.click();return document.querySelectorAll('.hist-item').length});
 results.errors=errors;report('bench',results);
})
