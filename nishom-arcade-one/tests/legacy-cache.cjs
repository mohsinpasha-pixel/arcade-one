// Headless JS execution against a small DOM/canvas double; not browser rendering.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');let checks=0;
function check(v,msg){assert.ok(v,msg);checks++}
const ctx2d=new Proxy({measureText:t=>({width:String(t).length*7}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})}, {get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});
class Element {
 constructor(){this.children=[];this.style={};this.dataset={};this.width=300;this.height=420;this.textContent='';this.value='40';this.classList={add(){},remove(){},toggle(){},contains(){return false}}}
 get parentElement(){return this.parent||new Element()}
 get nextElementSibling(){return new Element()}
 get firstChild(){return this.children[0]}
 append(...els){for(const e of els){if(typeof e==='object')e.parent=this;this.children.push(e)}}
 appendChild(e){this.append(e);return e}
 replaceChildren(...els){this.children=[];this.append(...els)}
 querySelectorAll(s){return s==='button'?this.children:[]}
 querySelector(s){return this.querySelectorAll(s)[0]||new Element()}
 setAttribute(){} getAttribute(){return ''} removeAttribute(){} after(){} before(){} replaceWith(){} focus(){} addEventListener(){} removeEventListener(){} setPointerCapture(){} releasePointerCapture(){} getContext(){return ctx2d} getBoundingClientRect(){return {left:0,top:0,width:300,height:420}}
}
const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const document={querySelector:s=>get(s),getElementById:get,querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){},hidden:false};
elements.set('#c',get('c'));let frames=new Map(),seq=0;
const storage={setItem(k,v){this[k]=v},getItem(k){return this[k]??null}};
const sandbox={Image:class{constructor(){this.complete=false;this.naturalWidth=0}},document,localStorage:storage,console,setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:i=>frames.delete(i),addEventListener(){},performance:{now:()=>0}};sandbox.window=sandbox;
const context=vm.createContext(sandbox);const run=s=>vm.runInContext(s,context,{timeout:5000});
run(read('runtime/legacy-games.js'));
const modes=['snake','blocks','maze','wing','dino','brick','pong','merge','fruit','bubble','candy','mole','balloon','billu','rescue'];
for(const mode of modes){
 run(`start('${mode}')`); check(run(`mode==='${mode}' && score===0 && !dead`),mode+' start');
 check(get('name').textContent.length>0,mode+' title');
 // Invoke the actual update function several times, through the clock where present.
 run('if(timer?.update)for(let i=0;i<12;i++)timer.update();draw()');
 check(run('Number.isFinite(score)'),mode+' score finite');
 run('togglePause();');check(run('paused'),mode+' pause');
 run('togglePause();');check(!run('paused'),mode+' resume');
 run(`start('${mode}')`);check(run('score===0 && !dead'),mode+' restart');
 run('back()');check(frames.size===0,mode+' cleanup');
 console.log('PASS legacy JS lifecycle:',mode);
}
run("start('balloon'); arch33.angle=0; fire33(); const initialY=arch33.y; for(let i=0;i<10;i++)step33()");
check(Math.abs(run('arch33.arrows[0].y')-(210+.045*10*9/2))<1e-8,'trajectory');
check(run('hit33({x:100,y:90},{x:140,y:90},{x:120,y:100,r:10})'),'ellipse hit');
check(!run('hit33({x:100,y:80},{x:140,y:80},{x:120,y:100,r:10})'),'ellipse miss');
run('back()');
const legacy=read('runtime/legacy-games.js');
check(!/getUserMedia|MediaRecorder|speechSynthesis|Poop Patrol|You little bastard/.test(legacy),'retired APIs/content');
check(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets/brand-lockup.webp'))).digest('hex')==='e7fbe821807c64828ccfda827e9bb488aa24e1565bda0ac7907e1c987727f05c','original artwork exact bytes');
(async()=>{
 const events={},deleted=[],stores=new Map();const scope='https://example.test/arcade/';
 const self={registration:{scope},clients:{claim:async()=>{}},addEventListener:(name,fn)=>events[name]=fn};
 const caches={keys:async()=>['other-cache','nishom-dedicated-v004',...stores.keys()],delete:async k=>(deleted.push(k),true),open:async k=>{if(!stores.has(k)){const cache=new Map();stores.set(k,{addAll:async files=>{for(const f of files){const actual=f==='./'?'index.html':f.slice(2);check(fs.existsSync(path.join(root,actual)),actual+' exists');cache.set(new URL(f,scope).href,actual)}},match:async r=>cache.get(new URL(typeof r==='string'?r:r.url,scope).href)})}return stores.get(k)}};
 vm.runInNewContext(read('sw.js'),{self,caches,URL,Response,fetch:async()=>{throw Error('offline')}});
 let awaited;events.install({waitUntil:p=>awaited=p});await awaited;
 events.activate({waitUntil:p=>awaited=p});await awaited;
 check(deleted.includes('nishom-dedicated-v004')&&!deleted.includes('other-cache'),'cache isolation');
 const request=async (url,mode='cors')=>{let p;events.fetch({request:{url,mode,method:'GET'},respondWith:r=>p=r});return p&&await p};
 check(await request(scope,'navigate')==='index.html','offline navigation');
 check(await request(scope+'runtime/legacy-games.js')==='runtime/legacy-games.js','offline runtime');
 check(await request(scope+'assets/brand-lockup.webp')==='assets/brand-lockup.webp','offline artwork');
 check(await request('https://external.test/')===undefined,'out of scope not intercepted');
 console.log('PASS '+checks+' legacy lifecycle, physics, privacy, artwork and simulated cache assertions');
})().catch(e=>{console.error(e);process.exitCode=1});
