import assert from 'node:assert/strict';
import {stackUp} from '../games/stack-up.js';
import {pinMaster} from '../games/pin-master.js';
import {roadRush} from '../games/road-rush.js';
import {skyHopper} from '../games/sky-hopper.js';
import {areaCapture} from '../games/area-capture.js';
import {bounceX} from '../games/bounce-x.js';
import {spaceDefender} from '../games/space-defender.js';

let checks=0;
const check=(value,message)=>{assert.ok(value,message);checks++};
const eq=(a,b,message)=>{assert.deepEqual(a,b,message);checks++};
const originalRandom=Math.random;
const labels=[];
const g=new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function create(spec,challenge=1,seed=.5){
 Math.random=typeof seed==='function'?seed:()=>seed;
 const endings=[];let score=0;
 const model=spec.model({challenge,score:n=>score=n,sound(){},finish:(win,message)=>endings.push({win,message})});
 return {model,endings,get score(){return score},step(n=1){for(let i=0;i<n;i++)model.step(1/60);return model.inspect()},draw(){labels.length=0;model.draw(g);return [...labels]}};
}
const terminal=(a,win,score)=>{
 const previous=a.model.inspect(),endings=a.endings.length;
 eq(endings,1,'one completion event');
 eq(a.endings[0].win,win,'expected terminal result');
 if(score!==undefined)eq(a.score,score,'exact goal score');
 a.model.input('tap',{x:0,y:0});
 a.step(600);
 eq(a.model.inspect(),previous,'finished state cannot mutate');
 eq(a.endings.length,1,'finish does not repeat');
};
function rng(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}

try{
 // Pin forecast is actionable: every launch from the displayed check mark succeeds.
 for(let level=1;level<=3;level++){
  let a=create(pinMaster,level),launches=0;
  for(let n=0;n<36000&&!a.endings.length;n++){
   const v=a.model.inspect();
   if(v.fly===null&&v.forecast.safe){
    check(a.draw().includes('✓'),'safe marker uses a visible check, not colour alone');
    a.model.input('fire');launches++;
   }
   a.step();
  }
  eq(launches,[15,20,25][level-1],'one launch per pin at each challenge');
  terminal(a,true,[15,20,25][level-1]);
 }
 let a=create(pinMaster),unsafe=false;
 for(let n=0;n<600;n++){
  const v=a.model.inspect();
  const arrival=Math.PI/2-v.angle-(1+v.level*.2)*17/60;
  if(v.pins.some(p=>Math.abs(Math.atan2(Math.sin(p-arrival),Math.cos(p-arrival)))<.05)){
   check(!v.forecast.safe&&a.draw().includes('×'),'overlap marker warns with cross');unsafe=true;a.model.input('fire');a.step(20);break;
  }
  a.step();
 }
 check(unsafe,'unsafe launch scenario found');terminal(a,false,0);

 // Road contact occurs as soon as the two visibly drawn car bodies overlap.
 a=create(roadRush);
 let contact;
 for(let n=0;n<1000&&!contact;n++){
  let v=a.step();if(v.lives<3)contact=v.traffic.find(t=>t.seen);
 }
 check(contact&&contact.y>268&&contact.y<271,'collision at first overlap of 60px bodies');
 a.step(60*70);terminal(a,false);
 for(let level=1;level<=3;level++){
  a=create(roadRush,level,rng(219+level));
  for(let n=0;n<20000&&!a.endings.length;n++){
   // Look ahead from the current physical x, avoiding an unsafe sweep through a busy center lane.
   if(n%6===0){
    const {traffic,lane,x,score}=a.model.inspect(),speed=100+score*2;
    const safeFor=l=>{
     let xx=x;
     for(let k=1;k<=90;k++){
      xx+=(70+l*90-xx)*.2;
      if(traffic.some(t=>!t.seen&&Math.abs(t.y+speed*k/60-328)<60&&Math.abs(70+t.lane*90-xx)<44))return k;
     }
     return 91;
    };
    const choices=[lane,...[0,1,2].filter(l=>l!==lane)].map(l=>({l,t:safeFor(l)})).sort((a,b)=>b.t-a.t);
    if(choices[0].l!==lane)a.model.input('tap',{x:70+choices[0].l*90});
   }
   a.step();
  }
  terminal(a,true,[20,25,30][level-1]);
 }

 // Initial platform centered for all levels/RNG extremes; later platform jumps bounded.
 for(let level=1;level<=3;level++){
  for(const seed of [0,.99,rng(10+level)]){
   a=create(skyHopper,level,seed);const initial=a.model.inspect();
   eq(initial.platforms[1].x+initial.platforms[1].w/2,160,'opening platform centered');
   check(initial.platforms.every((p,i)=>i===0||Math.abs(p.x-initial.platforms[i-1].x)<=75),'every horizontal jump displacement bounded');
   check(initial.platforms.every(p=>p.x>=0&&p.x+p.w<=320),'platforms fit the board');
   a.step(70);check(a.score>=1,'no-input starter hop is achievable');
   for(let n=0;n<20000&&!a.endings.length;n++){
    let v=a.model.inspect(),next=v.platforms[v.score+1];
    if(next)a.model.input('drag',{x:next.x+next.w/2});
    a.step();
   }
   terminal(a,true,[12,14,16][level-1]);
  }
 }
 a=create(skyHopper,3);a.model.input('tap',{x:305});a.step(60*30);terminal(a,false);

 // A partial claim stops movement and leaves a safe, deliberate next move.
 a=create(areaCapture,1,.99);a.model.input('right');a.step(35);eq(a.model.inspect().player,3,'third border cell');
 a.model.input('down');a.step(180);let v=a.model.inspect();
 check(v.score>23&&v.score<70,'partial claim is scored');eq(v.dir,null,'stop at the completed claim');eq(v.trail,[],'claimed trail removed');
 check(a.draw().includes('Claimed! Choose a new direction'),'clear next-step message');a.step(600);
 eq(a.model.inspect().player,v.player,'waiting on safety does not move');eq(a.model.inspect().lives,3,'waiting safely preserves chances');
 for(let level=1;level<=3;level++){
  a=create(areaCapture,level,0);a.model.input('right');a.step(47);a.model.input('down');a.step(185);
  terminal(a,true);check(a.score>=[70,75,80][level-1],'area target achieved');
 }
 a=create(areaCapture,1,.99);
 for(let j=0;j<3;j++){a.model.input('right');a.step(35);a.model.input('down');a.step(30);a.model.input('up');a.step(15);eq(a.model.inspect().lives,2-j,'one loss per own-trail collision')}
 terminal(a,false);

 // Bounce guide predicts the next landing under motion and wall reflections.
 for(let level=1;level<=3;level++){
  a=create(bounceX,level,.5);
  let sawLanding=false,within=true;
  for(let n=0;n<60*140&&!a.endings.length;n++){
   const v=a.model.inspect();
   if(v.landing!==null){within&&=v.landing>=12&&v.landing<=308;sawLanding=true;a.model.input('drag',{x:v.landing})}
   a.step();
  }
  check(sawLanding&&within,'descending landing guide stays on board');terminal(a,true,[10,12,15][level-1]);
 }
 a=create(bounceX,3,.99);let previousLanding=null,bounces=0,wall=false,oldVx=0;
 for(let n=0;n<6000&&bounces<7&&!a.endings.length;n++){
  const v=a.model.inspect();
  if(v.landing!==null){
   if(previousLanding===null)previousLanding=v.landing;
   const offset=v.x>170?30:-30;
   a.model.input('drag',{x:Math.max(34,Math.min(286,v.landing-offset))});
  }
  const after=a.step();
  if(oldVx&&after.vx&&Math.sign(oldVx)!==Math.sign(after.vx)&&after.vy>0)wall=true;
  oldVx=after.vx;
  if(v.vy>0&&after.vy<0){check(Math.abs(previousLanding-after.x)<7,'forecast predicts landing even with horizontal movement');previousLanding=null;bounces++}
 }
 check(bounces>=3,'multiple guided bounces');check(wall,'wall reflection exercised');
 a=create(bounceX,1,.5);for(let n=0;n<60*40&&!a.endings.length;n++){let v=a.model.inspect();a.model.input('tap',{x:v.x<160?274:46});a.step()}
 terminal(a,false);

 // From the guide, simulate candidate paddle positions and drive three varied star seeds in every challenge.
 for(let level=1;level<=3;level++){
  for(let seed=1;seed<=3;seed++){
   a=create(bounceX,level,rng(seed));
   let bounces=0;
   const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
   for(let n=0;n<60000&&!a.endings.length;n++){
    const v=a.model.inspect();
    if(v.landing!==null){
     const half=[46,40,34][level-1],lo=clamp(v.landing-half-8,half,320-half),hi=clamp(v.landing+half+8,half,320-half);
     let best=null;
     for(let p=lo;p<=hi;p+=3){
      let vx=clamp((v.landing-p)*3.2,-175,175),vy=-Math.min(480,425+bounces*3),x=v.landing,y=330,distance=Infinity;
      for(let i=0;i<180;i++){
       x+=vx/60;if(x<12){x=24-x;vx=-vx}else if(x>308){x=616-x;vx=-vx}
       y+=vy/60;vy+=400/60;if(y<42){y=42;vy=Math.abs(vy)}
       distance=Math.min(distance,Math.hypot(x-v.target.x,y-v.target.y));if(y>=330&&vy>0)break;
      }
      if(!best||distance<best.distance)best={p,distance};
     }
     if(best)a.model.input('drag',{x:best.p});
    }
    const next=a.step();if(v.vy>0&&next.vy<0&&next.y===330)bounces++;
   }
   terminal(a,true,[10,12,15][level-1]);
  }
 }

 // A simple aim-at-uncovered-target driver must also complete diverse, nonconstant patterns.
 for(let level=1;level<=3;level++){
  for(let seed=1;seed<=3;seed++){
   a=create(spaceDefender,level,rng(seed));
   for(let n=0;n<20000&&!a.endings.length;n++){
    const {targets,shots}=a.model.inspect();
    const aim=targets.filter(t=>!shots.some(s=>Math.abs(s.x-t.x)<19&&s.y+18>=t.y)).sort((b,c)=>c.y-b.y)[0];
    if(aim)a.model.input('drag',{x:aim.x});
    a.step();
   }
   terminal(a,true,[20,25,30][level-1]);
  }
 }

 // Space goals stop exactly at target; loss cannot drain shields below zero.
 for(let level=1;level<=3;level++){
  a=create(spaceDefender,level);a.step(60*120);terminal(a,true,[20,25,30][level-1]);
  a=create(spaceDefender,level);a.model.input('tap',{x:18});a.step(60*110);
  terminal(a,false);eq(a.model.inspect().lives,0,'no negative shields after loss');
 }

 // Stack first move deliberately succeeds, pause freezes, full tower and losses use real timing.
 let frames=new Map(),time=0,seq=0;
 globalThis.requestAnimationFrame=fn=>{const id=++seq;frames.set(id,fn);return id};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 function runFrame(){time+=1000/60;const fns=[...frames.values()];frames.clear();for(const fn of fns)fn(time)}
 class El{constructor(){this.children=[];this.listeners={};this.style={};this.textContent=''}append(...x){this.children.push(...x)}setAttribute(){}addEventListener(k,v){this.listeners[k]=v}getContext(){return g}}
 function stack(challenge){let score=0,ends=[],paused=false;const stage=new El(),game=stackUp.create({stage,challenge,paused:()=>paused,speed:()=>.4,element:()=>new El(),button:(t,fn,p)=>{const e=new El();e.click=fn;p.append(e);return e},score:n=>score=n,sound(){},finish:(win,msg)=>ends.push({win,msg})});return {game,stage,ends,get score(){return score},pause(v){paused=v},drop(){stage.children[2].click()}}}
 for(let level=1;level<=3;level++){
  const s=stack(level),start=s.game.inspect();for(let i=0;i<180;i++)runFrame();eq(s.game.inspect(),start,'stack waits for intentional first drop');
  s.drop();eq(s.score,1,'the first drop gives immediate success');
  eq(s.game.inspect().blocks[1].w,start.blocks[0].w,'first block does not truncate');
  s.pause(true);const paused=s.game.inspect();for(let i=0;i<120;i++)runFrame();s.drop();eq(s.game.inspect(),paused,'pause freezes stack and rejects drop');s.pause(false);
  for(let i=0;i<36000&&!s.ends.length;i++){const f=s.game.inspect();if(Math.abs(f.moving.x-f.blocks.at(-1).x)<=9)s.drop();runFrame()}
  eq(s.ends.map(e=>e.win),[true],'tower completion');eq(s.score,[15,18,20][level-1],'correct tower goals');eq(frames.size,0,'terminal stack frame stopped');
  s.game.reset();eq(frames.size,1,'restart has one frame');eq(s.game.inspect(),start,'restart restores opening');
  s.game.destroy();eq(frames.size,0,'exit cleans frame');
 }
 const s=stack(3);s.drop();s.drop();s.drop();eq(s.ends.map(e=>e.win),[false],'misaligned block ends round');eq(frames.size,0,'loss stops frame');s.game.destroy();
}finally{Math.random=originalRandom}
console.log('PASS '+checks+' MPStack action gameplay assertions (deterministic simulation; not browser/device testing)');
