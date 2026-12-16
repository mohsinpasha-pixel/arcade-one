/* Shared controller host for the 15 inherited game modules. */
const c=document.querySelector('#c'),g=c.getContext('2d'),$=id=>document.getElementById(id);
// NISHOM Arcade One: independent game lifecycle and deterministic simulation.
class Runtime {
  constructor({update,render,step=1/60,maxSteps=8,request=globalThis.requestAnimationFrame?.bind(globalThis),cancel=globalThis.cancelAnimationFrame?.bind(globalThis)}={}) {
    if(typeof update!=='function'||typeof render!=='function'||!Number.isFinite(step)||step<=0||!Number.isInteger(maxSteps)||maxSteps<1) throw new TypeError('Invalid runtime configuration');
    Object.assign(this,{update,render,step,maxSteps,request,cancel});
    this.running=false;this.frame=null;this.last=null;this.acc=0;
    this.loop=(now)=>{if(!this.running)return;this.frame=null;try{this.advance(now)}catch(e){this.stop();throw e}if(this.running)this.frame=this.request(this.loop)};
  }
  advance(now){
    if(!Number.isFinite(now))return;
    if(this.last===null){this.last=now;this.render(0);return}
    this.acc+=Math.max(0,Math.min((now-this.last)/1000,this.step*this.maxSteps));this.last=now;
    let n=0;while(this.acc+1e-10>=this.step&&n<this.maxSteps){this.update(this.step);this.acc=Math.max(0,this.acc-this.step);n++}
    this.render(Math.min(1,this.acc/this.step));
  }
  start(){if(this.running)return;if(!this.request||!this.cancel)throw new Error('Animation scheduler unavailable');this.running=true;this.last=null;this.acc=0;this.frame=this.request(this.loop)}
  stop(){this.running=false;if(this.frame!==null)this.cancel?.(this.frame);this.frame=null;this.last=null;this.acc=0}
  pause(){this.stop()}
  resume(){this.start()}
}
function canvasPoint(canvas,event){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return null;return {x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height}}
function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/l)):0;return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r}
class InputQueue {
  constructor(limit=4){if(!Number.isInteger(limit)||limit<1)throw new TypeError('Invalid queue limit');this.limit=limit;this.items=[]}
  push(value){if(this.items.length>=this.limit)return false;this.items.push(value);return true}
  take(){return this.items.shift()}
  clear(){this.items.length=0}
}

function readSpeed25(){try{const n=Number(localStorage.nishomDedicatedSpeed28??localStorage.arcadeSpeed28);const speed=Number.isFinite(n)&&n>=40&&n<=100?n:40;localStorage.nishomDedicatedSpeed28=String(speed);return speed}catch{return 40}}
let speed27=readSpeed25(); function gameClock(fn,ms,visual){const clock=new Runtime({update:()=>{if(!document.hidden&&!paused&&!dead)fn()},render:alpha=>{if(!document.hidden&&!paused&&!dead&&visual)visual(alpha)},step:ms/1000*100/speed27});clock.speed27last=speed27;clock.start();return clock} function setSpeed27(v){speed27=Math.max(40,Math.min(100,Number(v)||40));if(timer instanceof Runtime){timer.step=timer.step*(timer.speed27last||40)/speed27;timer.speed27last=speed27;timer.acc=0}try{localStorage.nishomDedicatedSpeed28=String(speed27)}catch{}document.getElementById('speedValue27').textContent=speed27+'%'}
function stopGameClock(clock){clock?.stop()}
let mode,timer,score=0,dead=false,paused=false,active=null,gesture=null,launchTile=null;
let best={};try{const b=JSON.parse(localStorage.nishomDedicatedBest||'{}');if(b&&typeof b==='object'&&!Array.isArray(b))best=b}catch{}
const registry=new Map();
function registerLegacyGames(specs){for(const spec of specs){if(registry.has(spec.id))throw Error('Duplicate game: '+spec.id);registry.set(spec.id,spec)}}
function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function rr(x,y,w,h,r,col){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function ellipse(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function label8(t,x,y,size=16,col='#fff'){g.fillStyle=col;g.font='bold '+size+'px system-ui';g.textAlign='center';g.fillText(t,x,y);g.textAlign='left'}
function emoji(e,x,y,size){g.font=size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(e,x,y);g.textAlign='left';g.textBaseline='alphabetic'}
function apple(x,y){ellipse(x-3,y+1,5,6,'#c94350');ellipse(x+3,y+1,5,6,'#c94350');g.strokeStyle='#634436';g.lineWidth=2;g.beginPath();g.moveTo(x,y-3);g.lineTo(x+1,y-9);g.stroke();ellipse(x+4,y-7,4,2,'#8fbf6c')}
function fruit(o,x,y,size){g.save();g.translate(x,y);g.scale(size/44,size/44);if(o.bomb){ellipse(0,3,17,17,'#33383a');rect(-4,-20,8,9,'#b49068');g.strokeStyle='#d3a25c';g.lineWidth=2;g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(10,-28,14,-19);g.stroke();ellipse(14,-19,3,3,'#e9b45d')}else if(o.e==='🍉'){ellipse(0,1,20,20,'#427346');ellipse(0,1,17,17,'#f0dfad');ellipse(0,1,14,14,'#d95a58');for(let i=0;i<5;i++){let a=i*1.26;ellipse(Math.cos(a)*8,Math.sin(a)*8,1.4,2.5,'#493935')}}else if(o.e==='🍍'){ellipse(0,3,13,19,'#e4b254');for(let i=0;i<4;i++)ellipse((i-1.5)*4,-19,4,9,'#668b55');g.strokeStyle='#99713d';for(let j=-8;j<=10;j+=6){g.beginPath();g.moveTo(-10,j);g.lineTo(10,j+5);g.stroke()}}else if(o.e==='🍓'){ellipse(0,3,15,18,'#d45665');for(let i=0;i<3;i++)ellipse((i-1)*7,-15,6,4,'#71975c');for(let i=0;i<7;i++)ellipse((i%3-1)*7,(Math.floor(i/3)-1)*8,1.4,2,'#ffe1a1')}else{ellipse(0,0,18,18,o.e==='🥝'?'#819855':'#e3a34e');ellipse(-6,-7,5,3,'#f4d9a2');ellipse(4,-17,7,3,'#668b55')}g.restore()}
const stage25=document.createElement('div');stage25.className='stage25';c.tabIndex=0;c.before(stage25);stage25.append(c,$('status'));$('status').setAttribute('aria-live','polite');
const replay=document.createElement('button');replay.textContent='Play again';replay.style.cssText='display:none;width:100%;min-height:48px;margin:8px 0;background:#287653;color:white;font-weight:bold';replay.onclick=()=>start(mode);$('status').after(replay);
function points(n){score+=n;if(mode!=='billu'){best[mode]=Math.max(Number(best[mode])||0,score);try{localStorage.nishomDedicatedBest=JSON.stringify(best)}catch{}}$('score').textContent='Score '+score+'   •   Best '+(best[mode]||0);if(n>0&&mode!=='billu')tone(550+Math.min(n,100)*3)}
function end(msg='Game over — try again.'){if(dead)return;dead=true;const win=/win|won|complete|rescued|clear|victory|safely home/i.test(msg)&&!/game over|try again|lost/i.test(msg);audioFinish25(win);legacyChallenge25.finish(win);$('status').textContent=msg;cancelGesture();stopGameClock(timer);replay.style.display='block';$('pause').disabled=true;replay.focus({preventScroll:true})}
function control(label,action){const b=document.createElement('button');b.type='button';b.textContent=label;if(typeof action==='string'){b.dataset.dir=action;b.setAttribute('aria-label',action==='up'&&label==='↑'?'up':label==='←'?'left':label==='→'?'right':label==='↓'?'down':label);b.onclick=()=>act(action)}else b.onclick=()=>{if(!paused&&!dead&&active){action();draw()}};$('controls').append(b);return b}
let legacyLevel25=1;const legacyChallenge25=makeChallengePanel25(n=>start(mode,n));stage25.before(legacyChallenge25.root);
const api={get challenge(){return legacyLevel25},g,rect,rr,ellipse,label8,emoji,segmentCircle,apple,fruit,points,end,sound:f=>tone(f),catSound:m=>catSound(m),paused:()=>paused,control,directions(){for(const [label,k] of [['←','left'],['↑','up'],['↓','down'],['→','right']])control(label,k)},set status(msg){$('status').textContent=msg},set metrics(items){const arr=Array.isArray(items)?items:[items];const target=$('metrics');target.replaceChildren(...arr.map(item=>{const e=document.createElement('span');e.textContent=item;return e}))}};
function cleanup(){cancelGesture();stopGameClock(timer);timer=null;active?.destroy?.();active=null}
function start(id,level){const spec=registry.get(id);if(!spec)return;const wasPlaying=$('play').style.display==='block';legacyLevel25=level25(id,level??(wasPlaying&&mode===id?legacyLevel25:selectedLevel25(id)));legacyChallenge25.show(id,legacyLevel25);cleanup();mode=id;score=0;dead=false;paused=false;audioScene25(id);if(!wasPlaying)launchTile=document.querySelector('.tiles button[data-game='+id+']')||document.activeElement||null;const soundPanel=$('play').querySelector('.audio25');if(soundPanel)soundPanel.open=false;speed27=readSpeed25();$('speed27').value=speed27;$('speedValue27').textContent=speed27+'%';$('home').style.display='none';$('play').style.display='block';$('play').dataset.game=id;$('name').textContent=spec.title;$('score').hidden=id==='billu';$('legacyHowTo').open=true;$('guide').textContent=howTo25(id);$('controls').replaceChildren();$('controls').classList.toggle('dpad',spec.dpad);$('metrics').replaceChildren();$('status').textContent='Ready';$('pause').disabled=false;$('pause').textContent='Ⅱ Pause';replay.style.display='none';c.width=spec.width;c.height=spec.height;c.setAttribute('aria-label',spec.guide);$('speed27').parentElement.style.display=spec.interval&&id!=='billu'&&id!=='bubble'?'flex':'none';points(0);active=spec.create(api);draw();if(spec.interval&&!dead)timer=gameClock(()=>{active?.step();draw()},spec.interval,alpha=>active?.animate?.(alpha));if(!wasPlaying){window.scrollTo?.(0,0);c.focus({preventScroll:true})}}
function draw(){if(!active)return;active.draw();const goal=challenge25(mode,legacyLevel25)[1];if(!dead&&goal&&score>=goal)end('Level complete!');if(paused){rr(45,c.height/2-25,210,50,12,'#101827ee');label8('PAUSED',150,c.height/2+7,22)}}
function act(k){if(!active||dead||paused)return;active.act(k);draw()}
function back(){cleanup();paused=false;dead=false;audioScene25('home');$('play').style.display='none';$('home').style.display='block';if(launchTile&&!launchTile.hidden)launchTile.focus?.();else $('gameSearch').focus?.();launchTile=null}
function togglePause(){if(!active||dead)return;paused=!paused;audioPause25(paused);cancelGesture();$('pause').textContent=paused?'▶ Resume':'Ⅱ Pause';draw()}
function validInput(){return active&&!dead&&!paused&&$('play').style.display==='block'}
function direction(dx,dy){return Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'}
function cancelGesture(){if(!gesture)return;const a=gesture;gesture=null;active?.pointer?.('cancel',a.last,a);try{c.releasePointerCapture(a.id)}catch{}}
function pointerEvent(type,e){if(type==='down'){if(!validInput()||gesture||e.button!==0)return;const p=canvasPoint(c,e);if(!p)return;e.preventDefault();const a={id:e.pointerId,x:e.clientX,y:e.clientY,last:p,direction:null,moved:false,rebase(){a.x=e.clientX;a.y=e.clientY;a.direction=null}};gesture=a;try{c.setPointerCapture(a.id)}catch{}active.pointer?.('down',p,a);draw();return}if(!gesture||gesture.id!==e.pointerId)return;if(type==='cancel'||!validInput()){cancelGesture();draw();return}const p=canvasPoint(c,e);if(!p){cancelGesture();return}const a=gesture,dx=e.clientX-a.x,dy=e.clientY-a.y;a.rebase=()=>{a.x=e.clientX;a.y=e.clientY;a.direction=null};a.direction=Math.max(Math.abs(dx),Math.abs(dy))>=10?direction(dx,dy):null;active.pointer?.(type,p,a);a.last=p;if(type==='up'){gesture=null;try{c.releasePointerCapture(a.id)}catch{}}draw()}
for(const [event,type] of [['pointerdown','down'],['pointermove','move'],['pointerup','up'],['pointercancel','cancel'],['lostpointercapture','cancel']])c.addEventListener(event,e=>pointerEvent(type,e));
document.addEventListener('keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))return;if(!validInput()||gameKeyBlocked25(e))return;const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':['balloon','mole','candy','fruit','billu','blocks'].includes(mode)?'fire':'up',Enter:['balloon','mole','candy','fruit','billu','blocks'].includes(mode)?'fire':'up'}[e.key];if(k){e.preventDefault();act(k)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&validInput())togglePause()});
$('speed27').value=speed27;$('speedValue27').textContent=speed27+'%';
