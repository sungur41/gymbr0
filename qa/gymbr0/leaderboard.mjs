import {openUI,report} from './harness.mjs';
await openUI(async fresh=>{
const {p,errors}=await fresh();
const data=await p.evaluate(()=>{
 authState.authenticated=true;authState.user={id:'u1',name:'Demo'};
 ui.tab='group';ui.onlineSubView='leaderboard';rankState.loaded=true;
 const results=[];
 for(let n of [9,30,100,500]){
 rankState.leaderboard=Array.from({length:n},(_,i)=>({user_id:'u'+(i+1),display_name:'Demo '+(i+1),rank_points:20000-i*40,rank_tier:LimeRanks.getTierByPoints(20000-i*40).tier,scored_workouts:n-i}));
 rankState.myRank=rankState.leaderboard[0];rankState.totalCount=n;
 const durations=[];
 for(let i=0;i<13;i++){const t=performance.now();render();void document.body.offsetHeight;if(i>=2)durations.push(+(performance.now()-t).toFixed(2))}
 results.push({n,med:durations.sort((a,b)=>a-b)[5],min:durations[0],max:durations[10],rows:document.querySelectorAll('.lb-row').length,nodes:document.querySelectorAll('#view *').length});
 }return results
});
await p.locator('#lb-more').click();const after=await p.locator('.lb-row').count();
report('leaderboard',{data,errors,after});
})
