import {PGlite} from '@electric-sql/pglite';
import {src,report} from './harness.mjs';
const out={};
for (const [name,args] of [['recalculate_user_rank','p_user_id uuid'],['recalculate_all_user_ranks','']]){
 const db = new PGlite();
 try{
 await db.exec(`create schema auth;create role authenticated;create role anon;
 create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
 create function auth.uid() returns uuid language sql stable as $$select null::uuid$$;
 create function public.${name}(${args}) returns void language plpgsql as $$ begin return; end; $$;`);
 try{await db.exec(src('supabase/schema.sql'));out[name]='OK'}catch(e){out[name]=[e.code,e.message]}
 }finally{await db.close()}
}
report('drift',out)
