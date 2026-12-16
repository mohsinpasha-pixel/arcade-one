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
 setAttribute(){} getAttribute(){return ''} removeAttribute(){} after(){} before(){} replaceWith(){} focus(){} addEventListener(){} removeEventListener(){} setPointerCapture(){} releasePointerCapture(){} getContext(){return ctx2d} getBoundingClientRect(){return {left:0,top:0,width:this.width,height:this.height}}
}
const elements=new Map(),get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const document={querySelector:s=>get(s),getElementById:get,querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener(){},hidden:false};
elements.set('#c',get('c'));let frames=new Map(),seq=0;
const storage={arcadeSpeed28:'55',setItem(k,v){this[k]=v},getItem(k){return this[k]??null}};
const sandbox={Image:class{constructor(){this.complete=false;this.naturalWidth=0}},document,localStorage:storage,console,setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:i=>frames.delete(i),addEventListener(){},performance:{now:()=>0}};sandbox.window=sandbox;
const context=vm.createContext(sandbox);const run=s=>vm.runInContext(s,context,{timeout:5000});
(async()=>{
run(read('runtime/progression.js'));
run(read('runtime/legacy-games.js'));
run(read('runtime/audio.js'));
// Load the actual production launcher wrapper, not merely the controller host.
run(read('runtime/refinements.js'));
check(run('speed27===55&&localStorage.nishomDedicatedSpeed28==="55"'),'existing speed migrated');run('setSpeed27(40)');check(run('localStorage.arcadeSpeed28==="55"&&localStorage.nishomDedicatedSpeed28==="40"'),'dedicated speed does not overwrite old edition');
sandbox.specs=(await import('../games/legacy/index.js')).legacyGames;run('registerLegacyGames(specs)');check(run('registry.size===15'),'15 registered controllers');

for(const tag of ['input','textarea','select','[contenteditable]:not([contenteditable=false])'])check(run(`gameKeyBlocked25({key:'ArrowDown',target:{matches:s=>s.split(',').includes('${tag}')}})`),'native keyboard control '+tag);
check(run("gameKeyBlocked25({key:'Enter',target:{matches:s=>s.includes('summary')}})"),'native summary keyboard activation');
check(!run("gameKeyBlocked25({key:'ArrowLeft',target:{matches:()=>false}})"),'game arrow still routed');

const modelAPI=()=>({g:ctx2d,rect(){},rr(){},ellipse(){},label8(){},emoji(){},apple(){},fruit(){},points(){},end(){},sound(){},catSound(){},paused:()=>false,control(){},directions(){},segmentCircle:()=>false});
for(const spec of sandbox.specs){const one=spec.create(modelAPI()),two=spec.create(modelAPI());check(one!==two,'fresh independent controller '+spec.id);const before=JSON.stringify(two.inspect());one.act('up');one.step();one.draw();check(JSON.stringify(two.inspect())===before,'no shared mutable state '+spec.id);}

const origRandom=Math.random;try{Math.random=()=>0;const c=sandbox.specs.find(x=>x.id==='candy').create(modelAPI());let b=c.inspect().board.flat();check(b.every((v,i)=>!(i%8<6&&v===b[i+1]&&v===b[i+2])&&!(i<48&&v===b[i+8]&&v===b[i+16])),'candy bounded starter no initial match');}finally{Math.random=origRandom}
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
// Actual model interactions routed by the shared host.
const snapshot=()=>JSON.parse(run('JSON.stringify(active.inspect())'));
const startGame=id=>run(`start('${id}',1)`);
const advance=n=>run(`for(let i=0;i<${n};i++){if(dead)break;timer?.update()}`);
const key=k=>run(`act('${k}')`);
function touch(type,x,y,id=1){run(`pointerEvent('${type}',{pointerId:${id},button:0,clientX:${x},clientY:${y},preventDefault(){}})`)}
function tap(x,y){touch('down',x,y);touch('up',x,y)}
run("start('blocks',3)");check(run('legacyLevel25===3'),'production wrapper forwards requested level');check(run('active.inspect().board.flat().filter(Boolean).length===16'),'legacy host applies selected level');run('back()');run("start('blocks')");check(run('legacyLevel25===3'),'legacy remembered selection on reopening');run('back()');run("start('snake',1);points(80);draw()");check(run('dead'),'legacy goal clear stops round');check(run('legacyChallenge25.root.children[2].hidden===false'),'next level action exposed after win');run("start('snake',2)");check(run('legacyLevel25===2'),'productive level selection applies starter to challenge');run('back()');
startGame('snake');let a=snapshot();advance(5);check(snapshot().snake[0].x===a.snake[0].x,'snake ready gate');key('up');check(!get('status').textContent.startsWith('Ready'),'Snake status reflects active play');advance(1);check(snapshot().snake[0].y===a.snake[0].y-1,'snake directional move');run('togglePause()');a=snapshot();advance(5);check(snapshot().snake[0].y===a.snake[0].y,'snake paused');run('togglePause()');run('back()');
startGame('blocks');a=snapshot();key('left');check(!get('status').textContent.startsWith('Ready'),'Block status reflects active play');check(snapshot().piece.x===a.piece.x-1,'block movement');key('down');check(snapshot().piece.y===1,'block drop');advance(20);check(snapshot().board.flat().some(Boolean),'block locks into grid');run('back()');
startGame('wing');a=snapshot();tap(150,180);advance(4);check(snapshot().bird.y<a.bird.y,'flap rises');advance(400);check(run('dead'),'flippy collision/loss');run('back()');
// Genuine model-driven Flippy playthrough with bounded deterministic gates.
try{Math.random=()=>.5;for(const level of [1,2,3]){
 let awarded=0,ended=false;
 const spec=sandbox.specs.find(x=>x.id==='wing');
 const model=spec.create({...modelAPI(),challenge:level,points:n=>awarded+=n,end:()=>ended=true});
 model.act('left');check(!model.inspect().ready,'Flippy ignores unrelated key');
 model.act('up');
 for(let i=0;i<1800&&!ended&&awarded<[5,8,12][level-1];i++){
  const before=model.inspect(),gate=before.pipes.find(p=>!p.passed)||before.pipes.at(-1);
  if(before.bird.y>gate.y+14&&before.bird.v>=0)model.act('up');
  model.step();
  const after=model.inspect();
  if(after.score>before.score)check(after.pipes.filter(p=>p.passed).every(p=>p.x+50<=62),'Flippy scores only fully cleared gates');
 }
 check(awarded===[5,8,12][level-1]&&!ended,'Flippy reaches objective at level '+level);
}}finally{Math.random=origRandom}
startGame('maze');a=snapshot();key('left');check(!get('status').textContent.startsWith('Ready'),'Maze status reflects active play');advance(1);check(snapshot().hero.x===a.hero.x-1,'maze moves');check(run('score')>=10,'maze collects pellet');run('back()');
startGame('dino');key('up');advance(3);check(snapshot().dy>0,'dino jump');key('down');advance(4);check(snapshot().duck>0,'dino duck');run('back()');
startGame('brick');touch('down',219,350);touch('up',219,350);check(snapshot().p===219,'brick direct paddle');key('up');advance(150);check(run('score')>=10||snapshot().bricks.some(b=>!b.alive),'brick hit');run('back()');
run("start('pong',3)");key('left');check(get('status').textContent==='First to 9 points','Pong expert displays actual match goal');run('back()');
startGame('pong');touch('down',242,370);touch('move',190,370);touch('up',190,370);check(snapshot().p===190,'pong direct paddle');advance(150);check(Number.isFinite(snapshot().x),'pong simulation');run('back()');
startGame('merge');a=snapshot();check(a.filter(Boolean).length===2,'merge starts two tiles');for(const k of ['left','up','right','down'])key(k);check(snapshot().filter(Boolean).length>=2,'merge valid swipes');run('back()');
startGame('fruit');tap(150,200);advance(16);a=snapshot();let f=a.objects[0];check(f&&f.y<420,'fruit launched into board');touch('down',f.x-35,f.y);touch('move',f.x+35,f.y);touch('up',f.x+35,f.y);check(f.bomb?run('dead'):run('score')===10,'fruit swept hit');run('back()');
startGame('bubble');a=snapshot();touch('down',150,250);touch('move',200,180);touch('cancel',200,180);check(snapshot().shot===null,'bubble cancellation leaves no shot');tap(150,190);check(snapshot().shot!==null,'bubble shoots');advance(90);check(snapshot().shot===null,'bubble resolves');run('back()');
startGame('candy');a=snapshot();let found;const board=a.board.flat();const hasMatch=b=>b.some((v,i)=>(i%8<6&&v===b[i+1]&&v===b[i+2])||(i<48&&v===b[i+8]&&v===b[i+16]));for(let i=0;i<64&&!found;i++)for(const j of [i%8<7?i+1:-1,i<56?i+8:-1])if(j>=0){let b=board.slice();[b[i],b[j]]=[b[j],b[i]];if(hasMatch(b)){found=[i,j];break}}check(!!found,'candy solvable board');for(const i of found)tap(23+(i%8)*36,43+Math.floor(i/8)*36);check(run('score')>=30,'actual match awards score');run('back()');
startGame('mole');advance(1);a=snapshot();tap(55+a.activeHole%3*95,105+Math.floor(a.activeHole/3)*100);check(run('score')===(a.decoy?0:10),'mole hit or decoy');advance(1600);check(run('dead'),'mole finite session');run('back()');
startGame('billu');get('controls').children.find(b=>b.textContent==='Sleep').onclick();check(snapshot().sleeping,'Milo sleeps');get('controls').children.find(b=>b.textContent==='Wake up').onclick();check(!snapshot().sleeping&&run('score')===1,'Milo wakes, reacts');run('back()');
startGame('rescue');for(let i=0;i<5;i++){a=snapshot();tap(a.chick.x,a.chick.y);advance(125);check(snapshot().carry,'bird picks up chick '+i);tap(245,75);advance(125);check(run('score')===(i+1)*10,'bird delivers chick '+i)}check(run('dead'),'all chicks rescued');run('back()');
startGame('snake');a=snapshot();key('up');key('left');advance(1);check(snapshot().direction.y===-1,'snake first buffered turn');advance(1);check(snapshot().direction.x===-1,'snake second buffered turn');run('back()');
startGame('blocks');a=snapshot();advance(100);check(snapshot().piece.y===a.piece.y,'blocks safe ready gate');key('down');advance(1);check(snapshot().piece.y===2,'blocks begins on intentional control');run('back()');
startGame('pong');a=snapshot();advance(600);check(snapshot().y===a.y,'pong waits for first gesture');run('back()');
startGame('fruit');advance(10);check(snapshot().objects.length===0,'fruit waits for input');tap(150,200);advance(1);check(!snapshot().objects[0].bomb,'first fruit is safe');run('back()');
startGame('mole');advance(500);check(snapshot().clock===30,'mole waits for first tap');check(!snapshot().decoy,'opening mole is not a decoy');run('back()');
startGame('balloon');a=snapshot();touch('down',150,220);touch('cancel',150,220);check(snapshot().left===a.left,'cancel does not fire');tap(150,220);check(snapshot().left===14,'release fires one arrow');run('back()');

run("start('balloon'); act('fire'); for(let i=0;i<10;i++)timer.update()");
check(Math.abs(run('active.inspect().arrows[0].y')-(210+.045*10*9/2))<1e-8,'trajectory');
check(run('active.hit33({x:100,y:90},{x:140,y:90},{x:120,y:100,r:10})'),'ellipse hit');
check(!run('active.hit33({x:100,y:80},{x:140,y:80},{x:120,y:100,r:10})'),'ellipse miss');
run('back()');
const legacy=read('runtime/legacy-games.js')+read('runtime/audio.js')+sandbox.specs.map(x=>x.create.toString()).join('');
check(!/getUserMedia|MediaRecorder|speechSynthesis|Poop Patrol|You little bastard/.test(legacy),'retired APIs/content');
check(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets/brand-lockup.webp'))).digest('hex')==='e7fbe821807c64828ccfda827e9bb488aa24e1565bda0ac7907e1c987727f05c','original artwork exact bytes');
 const events={},deleted=[],stores=new Map();const scope='https://example.test/arcade/';
 const self={registration:{scope},clients:{claim:async()=>{}},addEventListener:(name,fn)=>events[name]=fn};
 const caches={keys:async()=>['other-cache','nishom-dedicated-v004',...stores.keys()],delete:async k=>(deleted.push(k),true),open:async k=>{if(!stores.has(k)){const cache=new Map();stores.set(k,{addAll:async files=>{for(const f of files){check(f.cache==='reload','fresh precache fetch bypasses stale HTTP cache');const rel=new URL(f.url).pathname.slice(new URL(scope).pathname.length);const actual=rel||'index.html';check(fs.existsSync(path.join(root,actual)),actual+' exists');cache.set(f.url,actual)}},match:async r=>cache.get(new URL(typeof r==='string'?r:r.url,scope).href)})}return stores.get(k)}};
 vm.runInNewContext(read('sw.js'),{self,caches,URL,Request,Response,fetch:async()=>{throw Error('offline')}});
 let awaited;events.install({waitUntil:p=>awaited=p});await awaited;
 events.activate({waitUntil:p=>awaited=p});await awaited;
 check(deleted.includes('nishom-dedicated-v004')&&!deleted.includes('other-cache'),'cache isolation');
 const request=async (url,mode='cors')=>{let p;events.fetch({request:{url,mode,method:'GET'},respondWith:r=>p=r});return p&&await p};
 check(await request(scope,'navigate')==='index.html','offline navigation');
 check(await request(scope+'runtime/legacy-games.js')==='runtime/legacy-games.js','offline runtime');
 for(const f of fs.readdirSync(path.join(root,'games/legacy')))check(await request(scope+'games/legacy/'+f)==='games/legacy/'+f,'offline '+f);
 check(await request(scope+'assets/brand-lockup.webp')==='assets/brand-lockup.webp','offline artwork');
 for(const f of fs.readdirSync(path.join(root,'assets/game-art')))check(await request(scope+'assets/game-art/'+f)==='assets/game-art/'+f,'offline game art '+f);
 check(await request(scope+'games/scene-art.js')==='games/scene-art.js','offline scene renderer');
 check(await request(scope+'runtime/audio.js')==='runtime/audio.js','offline audio engine');
 check(await request(scope+'runtime/progression.js')==='runtime/progression.js','offline level controller');
 check(await request('https://external.test/')===undefined,'out of scope not intercepted');
 console.log('PASS '+checks+' legacy lifecycle, physics, privacy, artwork and simulated cache assertions');
})().catch(e=>{console.error(e);process.exitCode=1});
