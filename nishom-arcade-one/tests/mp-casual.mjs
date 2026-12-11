// MPStack focused deterministic gameplay tests. These are model simulations, not graphical/device playtests.
import assert from 'node:assert/strict';
import {balloon} from '../games/legacy/balloon-blitz.js';
import {fruit} from '../games/legacy/fruit-slash.js';
import {rescue} from '../games/legacy/bird-rescue.js';
import {mole} from '../games/legacy/mole-smash.js';
import {milo} from '../games/legacy/talking-milo.js';
let checks=0;function check(value,message){assert.ok(value,message);checks++}
const g=new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function session(spec,challenge=1){
 let score=0,results=[],controls={},sounds=[];
 const api={g,challenge,rect(){},rr(){},ellipse(){},label8(){},emoji(){},fruit(){},
 points(n){score+=n},end(msg){results.push(msg)},sound(n){sounds.push(n)},catSound(n){sounds.push(n)},
 control(l,k){controls[l]=k},directions(){},paused:()=>false,segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/l)):0;return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r}};
 const model=spec.create(api);
 return {model,api,results,controls,sounds,score:()=>score,step(n){for(let i=0;i<n&&!results.length;i++)model.step();model.draw()},tap(x,y){const p={x,y},a={last:p,moved:false,direction:null};model.pointer('down',p,a);model.pointer('up',p,a);model.draw()}};
}
function aimAndShoot(s,angle){
 const p={x:110,y:210+75*Math.tan(angle)},a={last:p};s.model.pointer('down',p,a);s.model.pointer('up',p,a)
}
// Choose aim using the same published ballistic geometry and a target's measured simulation position.
function chooseAngle(state,challenge){
 let best=null,min=.78;const rise=[.78,.85,.93][challenge-1];
 for(let angle=-1.15;angle<=1.15;angle+=.018){
  for(let n=1;n<=60;n++){
   const x=35+Math.cos(angle)*7*n,y=210+Math.sin(angle)*7*n+.045*n*(n-1)/2;
   if(x>330||y>450||y<-50)break;
   for(const b of state.balls){const by=b.y-rise*Math.max(0,n-Math.max(0,(b.anchorUntil||0)-state.t));if(by<-25)continue;const d=Math.hypot(x-b.x,(y-by)/1.15)/b.r;if(d<min){min=d;best=angle}}
  }
 }
 return best
}
function playBalloon(s,challenge){
 for(let i=0;i<1500&&!s.results.length;i+=5){
  const state=s.model.inspect();
  if(!state.arrows.length&&state.left){const angle=chooseAngle(state,challenge);if(angle!==null)aimAndShoot(s,angle)}
  s.step(5)
 }
}
const original=Math.random;
try{
 Math.random=()=>.5;
 let s=session(balloon),a=s.model.inspect();
 s.step(120);check(s.model.inspect().t===0&&s.model.inspect().balls[0].y===a.balls[0].y,'balloons wait through instructions/aiming');
 s.model.pointer('down',{x:150,y:260},{});s.model.pointer('cancel',{x:150,y:260},{});
 check(s.model.inspect().left===15&&!s.model.inspect().ready,'cancelled aim never costs an arrow or starts the game');
 s=session(balloon,1);s.tap(210,260);s.step(45);check(s.score()===10,'Starter direct tap on indicated first balloon naturally succeeds');
 for(let n=1;n<=3;n++){
  s=session(balloon,n);playBalloon(s,n);
  check(s.results.length===1&&s.results[0].includes('Level complete'),'Balloon actual ballistic win L'+n);
  check(s.score()===[50,70,90][n-1],'Balloon exact target L'+n);
  check(s.model.inspect().left>=0,'Balloon never negative arrow count L'+n);
 }
 // Critical boundary: the goal reached by the very last arrow is a win, not exhaustion.
 s=session(balloon,1);for(let i=0;i<10;i++){aimAndShoot(s,1.15);s.step(65)}
 check(s.score()===0&&s.model.inspect().left===5,'ten deliberately missed arrows leave exactly one arrow per required balloon');
 playBalloon(s,1);
 check(s.results[0]?.includes('Level complete')&&s.model.inspect().left===0,'last successful arrow wins rather than losing due to empty quiver');
 s=session(balloon);for(let i=0;i<15;i++){aimAndShoot(s,1.15);s.step(65)}
 check(s.results[0]?.includes('Out of arrows')&&s.score()===0,'balloon finite exhausted-arrow loss');
 const lost=s.score();s.model.act('fire');s.step(200);check(s.score()===lost&&s.results.length===1,'balloon terminal state idempotent');

 for(let n=1;n<=3;n++){
  s=session(fruit,n);s.step(300);check(!s.model.inspect().ready&&!s.model.inspect().objects.length,'Fruit waits for play L'+n);
  s.tap(150,220);
  for(let i=0;i<1000&&!s.results.length;i++){
   s.step(1);const f=s.model.inspect().objects.find(o=>!o.bomb&&o.y<=370&&o.y>=30);if(f)s.tap(f.x,f.y);
  }
  check(s.score()===[80,120,160][n-1]&&s.results[0]?.includes('Level complete'),'Fruit full input-driven success L'+n);
 }
 Math.random=()=>.999999;
 s=session(fruit);s.tap(150,200);
 let minY=450;for(let i=0;i<400&&!s.results.length;i++){
  s.step(1);for(const f of s.model.inspect().objects)minY=Math.min(minY,f.y)
 }
 check(minY>=100&&minY<150,'fastest launch apex safely visible, including near-board edges');
 Math.random=()=>.5;
 s=session(fruit);s.model.act('fire');s.step(28);a=s.model.inspect();
 check(a.ready&&a.objects.length>0,'keyboard slicing starts round');
 let f=a.objects[0];
 const dx=f.x-a.cursor.x,dy=f.y-a.cursor.y;
 for(let i=0;i<Math.round(Math.abs(dx)/30);i++)s.model.act(dx>0?'right':'left');
 for(let i=0;i<Math.round(Math.abs(dy)/30);i++)s.model.act(dy>0?'down':'up');
 s.model.act('fire');check(s.score()===10,'keyboard cursor slices visible first fruit');
 s=session(fruit,3);s.tap(150,200);s.step(1200);check(s.results[0]?.includes('No more misses')&&s.model.inspect().miss===3,'Expert loss respects exact miss budget');
 Math.random=()=>0;
 s=session(fruit);s.tap(150,200);let bombs=0;
 for(let i=0;i<500&&!s.results.length;i++){
  s.step(1);const f=s.model.inspect().objects.find(o=>o.y<=370&&o.y>=30);
  if(f){if(f.bomb){bombs++;check(s.model.inspect().combo>=3,'First three launches safe before a bomb');s.tap(f.x,f.y)}else s.tap(f.x,f.y)}
 }
 check(bombs===1&&s.results[0]?.includes('bomb'),'Fruit bomb collision causes clear loss');

 Math.random=()=>.5;
 for(let n=1;n<=3;n++){
  s=session(rescue,n);s.step(300);a=s.model.inspect();
  check(a.x===245&&a.y===75&&s.score()===0,'Bird waits at nest L'+n);
  const total=[5,6,8][n-1];
  for(let i=0;i<total;i++){
   a=s.model.inspect();s.tap(a.chick.x,a.chick.y);s.step(125);
   check(s.model.inspect().carry&&s.api.status.includes('nest'),'Picked up chick '+(i+1)+' L'+n);
   s.tap(245,75);s.step(125);
   check(s.score()===(i+1)*10&&!s.model.inspect().carry,'Delivered chick '+(i+1)+' L'+n);
  }
  check(s.results[0]?.includes('safely home')&&s.results.length===1,'Bird full rescue win L'+n);
 }
 s=session(rescue);s.model.act('left');s.model.act('down');s.step(125);
 a=s.model.inspect();check(a.x===a.tx&&a.y===a.ty&&a.x===210&&a.y===110,'Bird directional flight settles exactly at reachable target');

 s=session(mole);s.step(500);check(s.model.inspect().clock===30&&s.model.inspect().activeHole===4,'Mole intentional start and fixed safe first target');
 s.model.act('up');s.model.act('left');s.model.act('left');
 check(s.model.inspect().cursor===0,'Mole no horizontal wrap at left boundary');
 s.model.act('right');s.model.act('right');s.model.act('right');
 check(s.model.inspect().cursor===2,'Mole no horizontal wrap at right boundary');
 s.model.act('down');s.model.act('left');s.model.act('fire');check(s.score()===10,'Mole keyboard cursor hits center hole');
 s.step(7);check(s.model.inspect().activeHole===-1,'Mole short predictable response gap');
 s.step(1);check(s.model.inspect().activeHole!==4&&s.model.inspect().activeHole>=0,'Next target appears after eight frames, not in same hole');
 for(let n=1;n<=3;n++){
  s=session(mole,n);
  for(let i=0;i<1500&&!s.results.length;i++){
   const a=s.model.inspect();if(a.activeHole>=0&&!a.decoy)s.tap(55+a.activeHole%3*95,105+Math.floor(a.activeHole/3)*100);
   s.step(1)
  }
  check(s.score()===[80,120,140][n-1]&&s.results[0]?.includes('Level complete'),'Mole full reaction-input win L'+n);
 }
 s=session(mole);s.tap(0,0);s.step(1500);check(s.results[0]?.includes('Time is up')&&s.model.inspect().clock===0,'Mole explicit finite timer loss');
 Math.random=()=>0;
 s=session(mole);s.tap(150,205);for(let i=0;i<230;i++){s.step(1);const a=s.model.inspect();if(a.decoy&&a.activeHole>=0){const before=s.score();s.tap(55+a.activeHole%3*95,105+Math.floor(a.activeHole/3)*100);check(s.score()===Math.max(0,before-5),'Mole decoy penalty never makes score negative');break}}
 check(s.score()===5,'Mole decoy deducts tracked score');

 s=session(milo);s.tap(280,30);check(s.score()===0,'Milo ignores taps in blank board space');
 s.controls.Sleep();check(s.model.inspect().sleeping&&s.sounds.at(-1)==='sleep','Milo sleep immediate mood and gentle audio');
 s.tap(150,200);check(!s.model.inspect().sleeping&&s.model.inspect().mood.includes('awake'),'Petting sleeping Milo wakes him');
 check(s.score()===1,'Milo same-frame repeated interactions do not farm points');
 s.step(12);s.controls.Feed();check(s.model.inspect().activity==='feed'&&s.score()===2,'Feed has its own visible activity and interaction feedback');
 s.controls.Play();check(s.model.inspect().activity==='play'&&s.score()===2,'Play has a distinct animation without same-frame farming');
 s.controls.Sleep();s.model.act('fire');check(!s.model.inspect().sleeping,'Milo keyboard action pets/wakes');
 check(!s.results.length,'Milo remains free play without artificially ending');
}finally{Math.random=original}
console.log('PASS '+checks+' MPStack casual gameplay, natural input, boundary, level success and failure assertions');
