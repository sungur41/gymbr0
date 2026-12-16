import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import vm from 'node:vm';
import {report,src} from './harness.mjs';
const db=new PGlite();
const q=async(sql,params)=>(await db.query(sql,params)).rows;
const test={};const uid='11111111-1111-4111-8111-111111111111';
const uid2='22222222-2222-4222-8222-222222222222';
const wait=async (fn,n=5)=>{let a=[];for(let i=0;i<n+1;i++){let t=performance.now();await fn();if(i)a.push(+(performance.now()-t).toFixed(2))}return a.sort((a,b)=>a-b)};
try{
 await db.exec(`create schema auth;create role authenticated;create role anon;
 create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
 create function auth.uid() returns uuid language sql stable as $$select '${uid}'::uuid$$;`);
 const ddl=src('supabase/schema.sql');
 await db.exec(ddl);test.install=true;
 await db.exec(ddl);test.repeat=true;
 test.version=(await q('show server_version'))[0].server_version;
 const queries=JSON.parse(fs.readFileSync('schema-queries.json'));
 const compare={};for(let [name,query] of Object.entries(queries))compare[name]=await q(query);
 fs.writeFileSync('schema-local.json',JSON.stringify(compare,null,2));
 await db.exec(`insert into auth.users(id,email) values ('${uid}','one@example.invalid'),('${uid2}','two@example.invalid');`);
 test.newUsers=await q('select (select count(*) from profiles) p, (select count(*) from user_ranks) r');
 await q("select create_group_with_members('First',array['two@example.invalid','future@example.invalid'])");
 test.groups1=await q("select (select count(*) from group_members) members, (select count(*) from group_invites) invites");
 await db.exec("insert into auth.users(id,email) values (gen_random_uuid(),'future@example.invalid')");
 test.groups2=await q("select (select count(*) from group_members) members, (select count(*) from group_invites) invites");
 await q("select leave_group((select id from groups limit 1))");
 test.newOwner=await q("select count(*) filter(where role='owner') owners, bool_or(role='owner' and created_by=user_id) matches_creator from group_members join groups on group_id=groups.id");
 await db.exec("begin;delete from profiles where email='one@example.invalid'");
 test.remainingGroups=await q('select count(*) n from groups');
 await db.exec('rollback');
 await q("select create_group_with_members('Second',array['two@example.invalid'])");
 test.multipleGroups=await q("select count(*) n from group_members where user_id=$1",[uid2]);
 try {await db.exec(`insert into programs (user_id,client_id,name,program_json,is_active) values ('${uid}','a','A','{}',true),('${uid}','b','B','{}',true)`);
 } catch (err) { test.uniqueError=err.code; }
 test.active=await q("select count(*) n from programs where is_active");
 const rank=async()=> (await q("select rank_points,rank_tier,scored_workouts,pr_count,weekly_bonuses from sync_my_rank()"))[0];
 const read=async()=> (await q("select rank_points,scored_workouts from user_ranks where user_id=$1",[uid]))[0];
 const js={window:{}};vm.runInNewContext(src('public/lime-ranks.js'),js);
 let sessions=[];test.rank=[];
 for(let n of [1,3,30,150,500]){
 const prev=sessions.length;
 await db.exec(`insert into workout_sessions(user_id,client_id,workout_date,day_id,total_sets,total_volume_kg)
 select '${uid}',i::text,date '2024-01-01'+(i-1),'d1',18,18*8*(20+(i%20)) from generate_series(${prev+1},${n}) i;
 insert into workout_sets(session_id,exercise_id,exercise_name,set_index,weight_kg,reps)
 select id,'ex'||(j/3),'ex'||(j/3),j%3,20+client_id::integer%20,8 from workout_sessions cross join generate_series(0,17) j where client_id::integer>${prev};
 analyze workout_sessions; analyze workout_sets;`);
 if(n===1)test.beforeRankCall=await read();
 for(let i=prev+1;i<=n;i++){
 let sets={};for(let k=0;k<6;k++)sets['ex'+k]=Array.from({length:3},()=>({w:String(20+i%20),r:'8'}));
 sessions.push({id:String(i),date:new Date(Date.UTC(2024,0,i)).toISOString().slice(0,10),dayId:'d1',sets});
 }
 const sql=await rank(),local=js.window.LimeRanks.calculateLocalRank(sessions,{});
 test.rank.push({n,...sql,equal:Object.keys(sql).every(k=>sql[k]===local[k]),ms:await wait(rank)});
 }
 await db.exec("delete from workout_sessions where client_id='1'");
 test.afterCascade=await q("select count(*) n from workout_sets");test.rankAfterDelete=await read();
 test.multiDeleteMs=await wait(async()=>await db.exec("begin;delete from workout_sessions where client_id::int between 2 and 11;rollback"),3);
}catch(e){test.err=[e.message,e.detail,e.where,e.stack.split('\n')[1]]}finally{await db.close();report('db',test)}
