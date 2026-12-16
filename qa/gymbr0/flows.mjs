import {openUI,report} from './harness.mjs';
import fs from 'node:fs';
let results={};
await openUI(async fresh=>{
 const {p,dialogs,errors}=await fresh();
 const click=s=>p.locator(s).first().click(),fill=(s,v)=>p.locator(s).first().fill(v);
 try{
 results.templates=await p.evaluate(()=>STARTER_TEMPLATES.map(t=>{const p=buildTemplateProgram(t);return {name:p.name,days:p.days.length,uniqueDays:new Set(p.days.map(d=>d.id)).size,exercises:p.days.map(d=>d.exercises.length),uniqueEx:p.days.map(d=>new Set(d.exercises.map(e=>e.id)).size)}}));
 await click('[data-onb-tpl]');await click('#start');await fill('input.r','12');await click('#back-home');await click('[data-tab="profile"]');
 results.before=await p.evaluate(()=>[programs.length,!!active]);
 p.removeAllListeners('dialog');
 p.once('dialog',async d=>{dialogs.push(d.message());await d.dismiss()});
 await click('[data-tpl]');results.dismiss=await p.evaluate(()=>[programs.length,!!active]);
 p.on('dialog',async d=>{dialogs.push(d.message());await d.accept()});
 await click('#new-prog');await fill('#ed-prog-name','Deneme');await fill('.ed-ex-name','Test');
 await click('#ed-save');results.newProgram=await p.evaluate(()=>[programs.length,!!active,currentProgram().name,ui.editingProgram?.error||null]);
 await click('[data-tab="workout"]');await click('#walk-today');await fill('#walk-dist','-4');await click('#walk-save');results.negWalk=await p.evaluate(()=>walks);if(await p.locator('#walk-cancel').count())await click('#walk-cancel');
 await click('#start');await fill('input.r','7');await fill('input.w','20');await click('#finish');
 await click('[data-fat="2"]');await click('#finish-confirm');await p.waitForSelector('.hist-item');
 await p.addScriptTag({content:fs.readFileSync(new URL(import.meta.resolve('axe-core/axe.min.js')),'utf8')});
 const contrast=()=>p.evaluate(async()=>{const res=await axe.run(document,{runOnly:['color-contrast']});return res.violations.map(x=>x.nodes.length).reduce((a,b)=>a+b,0)});
 const orig=await contrast();
 await p.addStyleTag({content:':root{--mute:#9397a3 !important}'});
 results.contrast=[orig,await contrast()];
 await click('.del-sess');results.afterDelete=await p.evaluate(()=>[sessions.length,pendingSaves.length,pendingDeletes.length]);
 await click('[data-tab="workout"]');
 results.sore=await p.evaluate(()=>{const row={id:'001',date:daysAgoISO(1),dayId:'d1',createdAt:new Date(Date.now()-24*3600e3).toISOString(),sets:{}};
 sessions=[row];invalidateSessionCaches();const first=getPendingSorenessSession()?.id;
 sessions.unshift({...row,id:'002',date:todayISO(),createdAt:new Date().toISOString()});invalidateSessionCaches();return [first,getPendingSorenessSession()?.id||null]});
 results.duplicates=await p.evaluate(()=>{const d={id:'day',name:'D',exercises:[{id:'one',name:'A',sets:2,reps:'8'},{id:'one',name:'B',sets:4,reps:'6'}]};
 const result=addOrSaveProgram({name:'Demo',days:[d]},true);startWorkout();if(!result)return {rejected:true};
 return {expected:6,inputs:document.querySelectorAll('.set .r').length,storedSlots:Object.values(active.sets).flat().length}});
 results.share=await p.evaluate(()=>{groupState.group={id:'g',name:'Test'};authState.authenticated=true;authState.user={id:'u'};Object.values(active.sets)[0][0].r='10';openFinishModal();return [profile.shareHistoryWithGroup,document.querySelector('#finish-share').checked,buildWorkoutSummaryPayload({sets:active.sets,notes:'demo'},currentProgram().days[0]).notes]});
 }catch(e){results.failure=e.stack.slice(0,450)}
 results.errors=errors;results.dialogs=dialogs;report('flows',results);
})
