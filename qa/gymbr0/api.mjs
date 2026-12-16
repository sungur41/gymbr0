import {src,report,root} from './harness.mjs';
import ts from 'typescript';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
const dir=fs.mkdtempSync('./worker-test-');
process.on('exit',()=>{
 const folder=path.resolve(dir);
 if(path.dirname(folder)===process.cwd() && /^worker-test-[a-zA-Z0-9]+$/.test(path.basename(folder))) {
   fs.rmSync(folder,{recursive:true,force:true});
 }
});
for (const f of fs.readdirSync(root+'/src',{recursive:true}).filter(f=>f.endsWith('.ts'))){
 const out=path.join(dir,f.replace(/\.ts$/,'.cjs'));
 fs.mkdirSync(path.dirname(out),{recursive:true});
 let js=ts.transpileModule(src('src/'+f),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 fs.writeFileSync(out,js.replace(/require\("(\.[^"]+)"\)/g,'require("$1.cjs")'));
}
const mod=f=>req(path.resolve(dir,f+'.cjs'));
const worker=mod('worker').default,server=mod('lib/supabase-server');
const out={};
let mode='empty',writes=[],giphy=0,attempts=0;
const prog={name:'Demo',days:[{id:'day',exercises:[{name:'Test',sets:3}]}]};
const model=text=>({candidates:[{content:{parts:[{text}]}}]});
const event=s=>'data: '+JSON.stringify(model(s))+'\r\n\r\n';
const fixture={SUPABASE_URL:'https://example.invalid',SUPABASE_ANON_KEY:'fixture',GEMINI_API_KEY:'fixture',GIPHY_API_KEY:'fixture',ASSETS:{fetch:async()=>new Response('sample')}};
const jobs=[];const ctx={waitUntil:p=>jobs.push(p)};
const run=async(path,method='GET',payload,env=fixture)=>worker.fetch(new Request('http://localhost/api/'+path,{method,headers:{'Content-Type':'application/json'},body:payload?JSON.stringify(payload):undefined}),env,ctx);
const reply=async(...args)=>{const res=await run(...args);const text=await res.text();return [res.status,text.slice(0,80)]};
const testDb={
 select:async t=>({data:t==='walks'&&mode!=='empty'?[{walk_date:'2026-12-10',distance_km:3,tempo:'light'}]:[],count:0}),
 upsert:async(t,data)=>{writes.push([t,data.analysis_text]);return {error:null}}
};
server.resolveSupabaseContext=async()=>({user:{id:'demo'},supabase:testDb});
globalThis.fetch=async(url)=>{
 if(String(url).includes('giphy.com')){giphy++;return Response.json({data:[{id:'one',images:{fixed_width:{url:'https://example.invalid/demo.gif',height:'90',width:'120'}}},{id:'two',images:{}}]})}
 if(!String(url).includes('generativelanguage.googleapis.com'))throw new Error('Only local fixtures');
 if(mode==='json'){
 if(++attempts===1)return new Response('unavailable',{status:503});
 return Response.json(model(JSON.stringify(prog)));
 }
 const wire=mode==='sse'?event('Ölçüm ')+event('denemesi')+'data: [DONE]\n\n':'data: {incomplete\n\n';
 const bytes=new TextEncoder().encode(wire);
 return new Response(new ReadableStream({start(c){for(const b of bytes)c.enqueue(new Uint8Array([b]));c.close()}}),{headers:{'content-type':'text/event-stream'}});
};
out.config=await reply('config','GET',null,{});
out.empty=await reply('analyze','POST',{lang:'tr'});
mode='sse';out.stream=await reply('analyze','POST',{lang:'tr'});
mode='broken';out.broken=await reply('analyze','POST',{lang:'en'});
await Promise.all(jobs);out.writes=writes;
mode='json';out.generation=await reply('generate-program','POST',{prompt:'Demo input',lang:'tr'});out.calls=attempts;
out.noPrompt=await reply('generate-program','POST',{prompt:' '});
out.gifs=[(await (await run('gifs?q=demo')).json()).gifs?.length,(await (await run('gifs?q=demo')).json()).gifs?.length,giphy];
out.noDays=server.sanitizeProgram({name:'Demo',days:[]});
const day={id:'day',exercises:[{id:'one',name:'A',sets:2},{id:'one',name:'B',sets:4}]};
const duplicate=server.sanitizeProgram({name:'Demo',days:[day,day]});
out.duplicates=duplicate?.days.map(d=>[d.id,d.exercises.map(e=>e.id)]);
report('api',out);
