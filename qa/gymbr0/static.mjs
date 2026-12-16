import {Linter} from 'eslint';
import globals from 'globals';
import {parse} from 'acorn';
import {gzipSync} from 'node:zlib';
import {src,report,root} from './harness.mjs';
import fs from 'node:fs';
let files=fs.readdirSync(root+'/public').filter(f=>f.endsWith('.js')&&f!=='supabase-lib.js');
let text=files.map(f=>src('public/'+f)).join('\n')+'\n'+src('public/index.html');
const out={};const allRules=['no-undef','no-unreachable','no-unused-vars','no-dupe-keys','no-duplicate-case','no-unreachable-loop','no-fallthrough','no-constant-condition','no-self-assign','no-dupe-else-if','no-constant-binary-expression','no-empty-pattern','no-cond-assign','no-unexpected-multiline','no-unsafe-finally','valid-typeof','no-unreachable','no-func-assign'];
for(const f of files){
 const engine=new Linter();
 const body=src('public/'+f);
 out[f]=engine.verify(body,{languageOptions:{ecmaVersion:2024,sourceType:'script',globals:{...globals.browser,...globals.serviceworker}},rules:Object.fromEntries(allRules.map(x=>[x,'error']))}).map(e=>[e.line,e.ruleId,e.message]);
}
const tokens=parse(src('public/app.js'),{ecmaVersion:2024,locations:true}).body;
const dict=tokens.flatMap(x=>x.declarations||[]).find(x=>x.id.name==='I18N').init;
let code=text.replace(src('public/app.js').slice(dict.start,dict.end),'');
const [tr,en]=dict.properties.map(o=>o.value.properties.map(p=>p.key.name||p.key.value));
out.dict={tr:tr.length,en:en.length,unused:tr.filter(x=>!code.includes("'"+x+"'")&&!code.includes('"'+x+'"')),diff:tr.filter(x=>!en.includes(x)).concat(en.filter(x=>!tr.includes(x)))};
out.missing=[...new Set(Array.from(code.matchAll(/\b(?:tr|t)\('(\w+)'/g),m=>m[1]).filter(x=>!tr.includes(x)))];
out.css=[...new Set(Array.from(src('public/style.css').replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/\.([A-Za-z][\w-]*)/g),m=>m[1]).filter(x=>!text.includes(x)))];
out.exposed={};for(let f of ['data-layer','group-chat','lime-ranks','supabase-client']){
 const content=src('public/'+f+'.js');
 const rest=text.replace(content,'');
 out.exposed[f]=[...content.slice(content.lastIndexOf(f==='supabase-client'?'global.SupabaseBridge = {':'return {')).matchAll(/\b(\w+): \1\b/g)].map(m=>m[1]).filter(x=>!rest.includes(x));
}
out.sizes={};for(let f of [...files,'style.css','index.html','supabase-lib.js']){
 const s=src('public/'+f);out.sizes[f]=[s.trimEnd().split('\n').length,Buffer.byteLength(s),gzipSync(s).length];
}
report('static',out)
