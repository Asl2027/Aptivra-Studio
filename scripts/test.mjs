import assert from 'node:assert/strict';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.js';
const root=await worker.fetch(new Request('https://aptivra.test/'),{});
assert.equal(root.status,200);
const html=await root.text();
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const els=new Map();
const stub=()=>({innerHTML:'',textContent:'',focus(){},classList:{toggle(){},add(){},remove(){}},style:{}});
const context=vm.createContext({
  document:{getElementById(id){if(!els.has(id))els.set(id,stub());return els.get(id)},querySelectorAll(){return[]},addEventListener(){}},
  localStorage:{getItem(){return null},setItem(){}},
  window:{scrollTo(){}},setInterval(){},setTimeout(){},clearTimeout(){},confirm(){return true},console,crypto,
  fetch:async()=>({json:async()=>({configured:false,model:null})}),URL,Blob
});
vm.runInContext(script,context);
const results=vm.runInContext('coreTests()',context);
for(const t of results){console.log(t.pass?'PASS':'FAIL',t.name);assert.equal(t.pass,true,t.name)}
const scores=vm.runInContext('score(demoAttempt)',context);assert.equal(scores.pct,70);
for(const page of ['dashboard','exam','practice','knowledge','analytics','qa','feedback','settings']){
  vm.runInContext('go('+JSON.stringify(page)+')',context);
  assert.ok(els.get('main').innerHTML.length>100,'page renders: '+page);
}
vm.runInContext('startSession([1,2],"Practice","Test exam");session.answers={1:1,2:2};submit()',context);
assert.ok(els.get('main').innerHTML.includes('100%'));
assert.equal(vm.runInContext('data.attempts.length',context),2);
const status=await worker.fetch(new Request('https://aptivra.test/api/status'),{});
assert.deepEqual(await status.json(),{configured:false,model:null,provider:"openai"});
const local=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:'{}'}),{});
assert.equal(local.status,503);
const configured={OPENAI_API_KEY:'test-fake-key',OPENAI_MODEL:'test-model'};
assert.equal((await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:'{}'}),configured)).status,400);
assert.equal((await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',headers:{origin:'https://another.test'},body:'{}'}),configured)).status,403);
const nativeFetch=globalThis.fetch;
globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.openai.com/v1/responses');const req=JSON.parse(options.body);assert.equal(req.text.format.strict,true);return new Response(JSON.stringify({output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({category:'Bug',sentiment:'Negative',priority:'High',title:'Investigate failed submission'})}]}]}),{status:200})};
const live=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})}),configured);
assert.equal(live.status,200);assert.equal((await live.json()).result.category,'Bug');
globalThis.fetch=async()=>new Response(JSON.stringify({output:[{content:[{type:'output_text',text:'{"category":"unknown"}'}]}]}),{status:200});
const invalid=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})}),configured);assert.equal(invalid.status,502);
globalThis.fetch=async()=>new Response(JSON.stringify({error:{code:"insufficient_quota",message:"private credential must never be returned"}}),{status:429});
const quota=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})}),configured);assert.equal(quota.status,502);const quotaBody=await quota.json();assert.equal(quotaBody.providerStatus,429);assert.equal(quotaBody.providerCode,'insufficient_quota');assert.ok(!JSON.stringify(quotaBody).includes('private credential'));
const groqConfigured={AI_PROVIDER:"groq",GROQ_MODEL:"openai/gpt-oss-20b",GROQ_API_KEY:"fake-groq-key",OPENAI_API_KEY:"fake-openai-key",OPENAI_MODEL:"fake-openai-model"};
const groqStatus=await worker.fetch(new Request('https://aptivra.test/api/status'),groqConfigured);
assert.deepEqual(await groqStatus.json(),{configured:true,model:"openai/gpt-oss-20b",provider:"groq"});
globalThis.fetch=async(url,options)=>{assert.equal(url,'https://api.groq.com/openai/v1/chat/completions');const req=JSON.parse(options.body);assert.equal(req.response_format.json_schema.strict,true);assert.equal(req.model,'openai/gpt-oss-20b');assert.equal(options.headers.Authorization,'Bearer fake-groq-key');return new Response(JSON.stringify({choices:[{message:{content:JSON.stringify({category:'Bug',sentiment:'Negative',priority:'High',title:'Investigate failed submission'})}}]}),{status:200})};
const groqResult=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})}),groqConfigured);assert.equal(groqResult.status,200);assert.equal((await groqResult.json()).provider,'groq');
const noGroqKey=await worker.fetch(new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})}),{AI_PROVIDER:"groq",OPENAI_API_KEY:"fake-key",OPENAI_MODEL:"fake-model"});assert.equal(noGroqKey.status,503);
console.log('PASS: Groq structured outputs and no paid-provider fallback');
// Run real SQLite operations against the exact production schema and quota SQL.
const sqlite = new DatabaseSync(':memory:');
sqlite.exec(readFileSync(new URL('../drizzle/0000_demo_quota.sql',import.meta.url),'utf8'));
const DB={prepare(sql){const statement=sqlite.prepare(sql);return{bind(...args){return{async first(){return statement.get(...args)||null}}}}}};
const publicEnv={...groqConfigured,PUBLIC_DEMO:"true",DB};
const testRequest=()=>new Request('https://aptivra.test/api/ai',{method:'POST',body:JSON.stringify({task:'feedback',payload:{text:'Exam crashes.'}})});
for(let i=0;i<5;i++)assert.equal((await worker.fetch(testRequest(),publicEnv)).status,200);
assert.equal((await worker.fetch(testRequest(),publicEnv)).status,429);
sqlite.exec("UPDATE demo_quota SET used=23,minute_key='previous-minute',minute_used=0");
assert.equal((await worker.fetch(testRequest(),publicEnv)).status,200);
assert.equal((await worker.fetch(testRequest(),publicEnv)).status,429);
assert.equal((await worker.fetch(testRequest(),{...groqConfigured,PUBLIC_DEMO:"true"})).status,429);
const counter=sqlite.prepare('SELECT used FROM demo_quota').get();assert.equal(counter.used,24);
sqlite.close();
console.log('PASS: real SQLite shared minute/day quota and fail-closed guard');
// The designated public GitHub Pages origin can fetch JSON, with no credentials exposed.
const pagesOrigin="https://asl2027.github.io", corsEnv={...groqConfigured,PORTFOLIO_ORIGIN:pagesOrigin};
const preflight=await worker.fetch(new Request("https://aptivra.test/api/ai",{method:"OPTIONS",headers:{origin:pagesOrigin,"access-control-request-method":"POST","access-control-request-headers":"content-type"}}),corsEnv);
assert.equal(preflight.status,204);assert.equal(preflight.headers.get("access-control-allow-origin"),pagesOrigin);
const corsStatus=await worker.fetch(new Request("https://aptivra.test/api/status",{headers:{origin:pagesOrigin}}),corsEnv);
assert.equal(corsStatus.status,200);assert.equal(corsStatus.headers.get("access-control-allow-origin"),pagesOrigin);
const pagesAI=await worker.fetch(new Request("https://aptivra.test/api/ai",{method:"POST",headers:{origin:pagesOrigin},body:JSON.stringify({task:"feedback",payload:{text:"Exam crashes."}})}),corsEnv);
assert.equal(pagesAI.status,200);assert.equal(pagesAI.headers.get("access-control-allow-origin"),pagesOrigin);
const blocked=await worker.fetch(new Request("https://aptivra.test/api/ai",{method:"OPTIONS",headers:{origin:"https://example.net","access-control-request-method":"POST"}}),corsEnv);assert.equal(blocked.status,403);assert.equal(blocked.headers.get("access-control-allow-origin"),null);
console.log("PASS: explicitly allowed Pages origin, preflight and rejected unapproved origin");
globalThis.fetch=nativeFetch;
console.log('PASS: route rendering, assessment submission, AI gateway fallback and mock provider validation');
