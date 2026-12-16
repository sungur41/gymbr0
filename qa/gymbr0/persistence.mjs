import vm from 'node:vm';
import {PGlite} from '@electric-sql/pglite';
import {src,report,root} from './harness.mjs';
import fs from 'node:fs';
const db = new PGlite();
const uid='11111111-1111-4111-8111-111111111111';
const out={};
const sql=async(q,args)=>(await db.query(q,args)).rows;
try {
 await db.exec(`create schema auth;create role authenticated;create role anon;
 create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
 create function auth.uid() returns uuid language sql stable as $$select '${uid}'::uuid$$;`);
 const base = process.env.GYM_TEST_BASE;
 await db.exec(base ? fs.readFileSync(base,'utf8') : src('supabase/schema.sql'));
 await db.exec(`INSERT INTO auth.users(id,email) values ('${uid}','test@example.invalid');`);
 const file=fs.readdirSync(root+'/supabase/migrations').find(f=>f.endsWith('_gymbr0_consistency.sql'));
 const migration=src('supabase/migrations/'+file);
 await db.exec(migration);await db.exec(migration);
 out.repeatedUpgrade=true;
 const client={async rpc(name,args) {
   try {
     if(name==='save_workouts_v2'){
       const result=await sql('select public.save_workouts_v2($1::jsonb) as receipt',[JSON.stringify(args.p_sessions)]);
       return {data:result[0].receipt};
     }
     if(name==='save_programs_v2'){
       const result=await sql('select public.save_programs_v2($1::jsonb,$2::text,$3::text[]) as receipt',[JSON.stringify(args.p_programs),args.p_active,args.p_remove]);
       return {data:result[0].receipt};
     }
     throw Error(name);
   } catch(error){return {error}}
 }};
 const sandbox={window:{SupabaseBridge:{getClient:()=>client}}};
 vm.runInNewContext(src('public/data-layer.js'),sandbox);
 const dl=sandbox.window.DataLayer;
 const read=async()=>{
  const r=(await sql("select total_sets as total,total_volume_kg::int volume,(select count(*)::int from workout_sets) as rows, (select client_id from programs where is_active) as active from workout_sessions where client_id='s1'"))[0];
  return r
 };
 const prog={days:[{id:'d1',exercises:[{id:'ex',name:'Test',sets:2}]}]};
 const fixture=[{id:'s1',date:'2026-12-01',programId:'a',dayId:'d1',sets:{ex:[{r:'6',w:'30'},{r:'7',w:'35'}]}}];
 await dl.upsertPrograms(uid,[{id:'a',name:'First',program:prog},{id:'b',name:'Second',program:prog}],'a');
 await dl.saveSessions(uid,[{...fixture[0],sets:{ex:[{r:'3',w:'20'}]}}]);
 await db.exec("alter table public.workout_sets add constraint simulate_write_failure check(reps<>7)");
 try {await dl.saveSessions(uid,fixture)} catch(e){out.sessionError=e.code}
 try {await dl.setActiveProgram(uid,'missing')} catch(e){out.programError=e.message}
 out.interrupted=await read();
 await db.exec("alter table public.workout_sets drop constraint simulate_write_failure");
 await dl.setActiveProgram(uid,'b');
 await dl.saveSessions(uid,fixture);
 await dl.saveSessions(uid,fixture);
 out.retry=await read();
 out.invalidDate=dl.normalizeWalkEntry({date:'2026-02-31',distance_km:12});
 try {await dl.saveSessions(uid,[{...fixture[0],sets:{ex:[{r:'-5',w:'50'}]}}])} catch(e){out.negative=e.message}
 out.afterInvalid=await read();
 out.position=await sql('select public.my_rank_position_v2()');
} catch(e){out.failure=[e.code,e.message,e.where];process.exitCode=1}
finally{await db.close();report('persistence',out)}
