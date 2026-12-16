import {openUI,report} from './harness.mjs';
let out={};
await openUI(async fresh=>{
 const run=async(name,fn)=>{
 const {p,context,dialogs,errors}=await fresh();
 try{
 const click=s=>p.locator(s).first().click(),fill=(s,v)=>p.locator(s).first().fill(v);
 await click('[data-onb-tpl]');
 out[name]=await fn(p,click,fill);
 }catch(e){out[name]='Test error: '+e.message.slice(0,200)}
 if(dialogs.length||errors.length)out[name+'Events']={dialogs,errors};
 await context.close();
 };
 await run('backup',async(p,c,f)=>{
 await c('#start');await f('input.r','10');await f('input.w','25');await c('#finish');await c('[data-fat="1"]');await c('#finish-confirm');await p.waitForSelector('.hist-item');
 await c('[data-tab="settings"]');await c('[data-lang="en"]');await c('#exp');
 const json=await p.locator('#exp-box').inputValue();
 const language=await p.locator('html').getAttribute('lang');
 await p.evaluate(()=>{resetLocalUserData();render()});
 for (let n=0;n<2;n++){await f('#imp-box',json);await c('#imp')}
 return p.evaluate(lang=>({lang,programs:programs.length,sessions:sessions.length,vol:sessionStats(sessions[0]).vol,queue:pendingSaves.length}),language)
 });
 await run('incompleteBackup',async(p,c,f)=>{
 await c('[data-tab="settings"]');await f('#imp-box',JSON.stringify({programs:[{id:'old',name:'Missing days'}],sessions:[]}));await c('#imp');
 await p.reload({waitUntil:'load'});return p.evaluate(()=>({main:document.querySelector('main').innerText.length,program:localStorage.at2_programs}));
 });
 await run('quota',async(p,c,f)=>{
 await c('#start');await f('input.w','40');await f('input.r','5');await c('#finish');await c('[data-fat="1"]');
 await p.evaluate(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='at2_sessions')throw new DOMException('Quota test','QuotaExceededError');orig.call(this,k,v)}});
 await c('#finish-confirm');await p.waitForFunction(()=>typeof finishing==='undefined'||!finishing);
 let before=await p.evaluate(()=>({memory:sessions.length,active:!!localStorage.at2_active,stored:JSON.parse(localStorage.at2_sessions).length,queue:JSON.parse(localStorage.at2_pending_saves).length}));
 await p.reload();return {before,after:await p.evaluate(()=>[sessions.length,!!active,pendingSaves.length])};
 });
 await run('record',async p=>p.evaluate(()=>{
 sessions=[{sets:{squat:[{w:'80',r:'10'},{w:'100',r:'5'}]}}];invalidateSessionCaches();
 return {best:bestSet('squat'),badge:isSetPR(85,1,bestSet('squat'))};
 }));
 await run('editHistory',async(p,c,f)=>{
 await c('#start');await f('input.w','45');await f('input.r','10');await c('#finish');await c('[data-fat="2"]');await c('#finish-confirm');
 const old=await p.locator('.hist-item').first().innerText();
 await c('[data-tab="settings"]');
 const prog=JSON.parse(await p.locator('#prog-box').inputValue());prog.days[0].name='Yeni gün';prog.days[0].exercises[0].name='Yeni ad';
 await f('#prog-box',JSON.stringify(prog));await c('#prog-save');await c('[data-tab="history"]');
 return [old,await p.locator('.hist-item').first().innerText()]
 });
 await run('twoTabs',async(p,c,f)=>{
 const second=await p.context().newPage();await second.goto(p.url());
 await c('#start');await f('input.w','30');await f('input.r','5');await c('#finish');await c('[data-fat="1"]');await c('#finish-confirm');await p.waitForSelector('.hist-item');
 await second.click('#start');await second.locator('input.r').first().fill('9');await second.click('#finish');await second.click('[data-fat="2"]');await second.click('#finish-confirm');await second.waitForSelector('.hist-item');
 return p.evaluate(()=>({memory:sessions[0].id,stored:JSON.parse(localStorage.at2_sessions).map(s=>s.id),queue:JSON.parse(localStorage.at2_pending_saves)}))
 });
 await run('syncRace',async p=>p.evaluate(async()=>{
 await syncPromise;
 authState.configured=true;syncState.lastSync=Date.now();
 window.SupabaseBridge.getSession=async()=>({user:{id:'demo'}});
 pendingProgUpserts=[];let finish,mark;const ready=new Promise(r=>mark=r),replies=[];
 window.DataLayer.addWalks=async(_id,items)=>{replies.push(items[0].distance_km);if(replies.length===1){mark();await new Promise(r=>finish=r)}};
 const d=todayISO();saveWalkEntry(d,3,'normal',false,'moderate');await ready;
 saveWalkEntry(d,5,'normal',false,'moderate');finish();await syncPromise;if(syncPromise)await syncPromise;
 return {sent:replies,local:findWalk(d).distance_km,pending:pendingWalkAdds,state:syncState.status}
 }));
 await run('feedGap',async p=>p.evaluate(async()=>{
 await syncPromise;authState.authenticated=true;authState.user={id:'demo'};
 groupState.group={id:'g'};groupState.loaded=true;groupState.feed=[{id:1}];
 let calls=[];const rows=Array.from({length:120},(_,i)=>({id:i+2}));
 DataLayer.fetchGroupFeedSince=async(g,after,lim)=>{calls.push(after);return {items:rows.filter(x=>x.id>after).slice(0,lim)}};
 await catchUpGroupFeed({force:true});const first=groupState.feed.length;
 mergeFeedItems([{id:122}]);await catchUpGroupFeed({force:true});
 const ids=groupState.feed.map(x=>x.id);return {first,final:ids.length,calls,missing:rows.filter(x=>!ids.includes(x.id)).length}
 }));
 await run('boundedSync',async p=>p.evaluate(async()=>{
 await syncPromise;authState.configured=true;pendingProgUpserts=[];pendingSaves=[];
 SupabaseBridge.getSession=async()=>({user:{id:'demo'}});
 const all=Array.from({length:501},(_,i)=>({id:String(i+1),client_id:String(i+1),workout_date:daysAgoISO(i),day_id:'d1',total_sets:18}));
 const allWalks=all.slice(0,401).map(x=>({walk_date:x.workout_date}));
 sessions=all.map(x=>({id:x.id,dayId:x.day_id,date:x.workout_date,sets:{}}));walks=allWalks.map(w=>({date:w.walk_date}));
 saveSessions();store.set('at2_walks', walks);let queries=[];
 SupabaseBridge.getClient=()=>({from(t){const b={n:0,select(){return b},eq(){return b},in(k,ids){b.ids=ids;return b},order(){return b},range(a,z){b.rangeA=a;b.rangeZ=z;return b},limit(n){b.n=n;return b},maybeSingle(){return b},then(r){
 queries.push(t);const data=t==='workout_sessions'?all.slice(b.rangeA,b.rangeZ+1):t==='walks'?allWalks.slice(b.rangeA,b.rangeZ+1):t==='workout_sets'?b.ids.flatMap(id=>Array.from({length:18},(_,i)=>({session_id:id,exercise_id:'ex'+Math.floor(i/3),reps:8,weight_kg:20}))).slice(b.rangeA,Math.min(b.rangeA+350,b.rangeZ+1)):null;
 return r({data,count:t==='workout_sessions'?all.length:t==='walks'?allWalks.length:t==='workout_sets'?b.ids.length*18:null})}};return b}});
 DataLayer.upsertPrograms=async()=>{};loadGroupData=async()=>{};loadLeaderboard=async()=>{};refreshMyRankSilent=async()=>{};
 await syncWithDb({force:true});
 return {stored:[JSON.parse(localStorage.at2_sessions).length,JSON.parse(localStorage.at2_walks).length],queries:queries.length,setCount:sessions.reduce((n,s)=>n+sessionStats(s).sets,0),setRequests:queries.filter(q=>q==='workout_sets').length,status:syncState.status,remote:[all.length,allWalks.length]};
 }));
 await run('logout',async(p,c)=>{
 await p.evaluate(async()=>{await syncPromise;authState.user={id:'demo',email:'test@example.invalid'};authState.configured=true;authState.authenticated=true;SupabaseBridge.signOut=async()=>{};pendingSaves=['100'];sessions=[{id:'100',date:todayISO(),dayId:'d1',sets:{a:[{w:'35',r:'9'}]}}];saveSessions();saveQueue();render()});
 await c('[data-tab="profile"]');await c('#auth-logout');await p.waitForFunction(()=>!syncPromise);
 return p.evaluate(()=>{
 const guestEmpty=!sessions.length&&!pendingSaves.length;
 const other=restoreForAccount('other');
 const restored=restoreForAccount('demo');
 return {guestEmpty,other,restored,stored:store.get('at2_sessions',[]).map(s=>s.id),queue:store.get('at2_pending_saves',[])};
 });
 });
 report('scenarios',out);
})
