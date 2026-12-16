import {openUI,report} from './harness.mjs';
const out=[];
await openUI(async fresh=>{
 for(const mode of ['none','summary','notes','uncheck']) {
  const {p,context,errors}=await fresh();
  const click=s=>p.locator(s).first().click();
  await click('[data-onb-tpl]');await click('#start');await p.locator('input.r').first().fill('10');
  await p.evaluate(async()=>{
    await syncPromise;groupState.group={id:'test',name:'Group'};
    authState.authenticated=true;authState.user={id:'tester',name:'Tester'};
    window.samplePosts=[];
    syncWithDb=async()=>{for (const id of pendingSaves) lastSessionUuidMap[id]='sample';pendingSaves=[]};
    DataLayer.shareWorkoutToGroup=async(group,user,name,id,payload)=>{window.samplePosts.push({group,payload})};
  });
  await click('#finish');await click('[data-fat="1"]');await p.fill('#finish-note','Example note');
  if(mode!=='none')await click('label[for=finish-share]');
  if(mode==='notes'||mode==='uncheck')await click('#note-choice');
  if(mode==='uncheck'){await click('label[for=finish-share]');await click('label[for=finish-share]')}
  await click('#finish-confirm');await p.waitForSelector('.hist-item');
  out.push({mode,errors,...await p.evaluate(()=>({posts:window.samplePosts.length,group:window.samplePosts[0]?.group,shared:window.samplePosts[0]?.payload.notes??null,local:sessions[0].notes}))});
  await context.close();
 }
});
report('sharing',out);
