import assert from 'node:assert/strict';
import {spaceDefender} from '../games/space-defender.js';
import {bounceX} from '../games/bounce-x.js';
import {pinMaster} from '../games/pin-master.js';
import {roadRush} from '../games/road-rush.js';
import {skyHopper} from '../games/sky-hopper.js';
import {areaCapture} from '../games/area-capture.js';
import {solitaire,makeDeck,makeEasyDeck,deal,drawCard,moveCard,validRun} from '../games/solitaire.js';
const originalRandom=Math.random;let checks=0;const check=(x,m)=>{assert.ok(x,m);checks++};
const g=new Proxy({},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)});
function run(spec,seed=.5){Math.random=()=>seed;let results=[],score=0;let model=spec.model({score:n=>score=n,sound(){},finish:(w,m)=>results.push({w,m})});return{model,results,score:()=>score,step(n){for(let i=0;i<n&&!results.length;i++)model.step(1/60);model.draw(g)}}}
let a=run(spaceDefender);a.step(60*80);check(a.results[0]?.w&&a.score()>=20,'space center target win');a=run(spaceDefender);a.model.input('tap',{x:20});a.step(60*80);check(a.results[0]?.w===false,'space loss');
a=run(bounceX);a.step(60*50);check(a.results[0]?.w&&a.score()===10,'bounce ten reachable stars win');
a=run(bounceX);for(let i=0;i<60*40&&!a.results.length;i++){let b=a.model.inspect();a.model.input('tap',{x:b.x<160?274:46});a.step(1)}check(a.results[0]?.w===false,'bounce missed ball loss');
a=run(pinMaster);a.model.input('fire');a.step(20);check(a.score()===1,'first pin attaches');a.model.input('fire');a.model.input('fire');a.step(20);check(a.score()===2||a.results[0]?.w===false,'pin outcome');
// Drive the wheel with independent angle tracking to complete three wheels.
a=run(pinMaster);let angle=0,level=1,pins=[0,Math.PI];
const gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
for(let i=0;i<3000&&!a.results.length;i++){
 let speed=(level===2?-1:1)*(1+level*.2),arrival=Math.PI/2-angle-speed*17/60;
 if(pins.every(p=>gap(p,arrival)>.4)){a.model.input('fire');let old=a.score();a.step(17);angle=(angle+speed*17/60)%(Math.PI*2);if(a.score()>old){pins.push(Math.PI/2-angle);if(a.score()%5===0){level++;pins=[0,Math.PI]}}}
 else{a.step(1);angle=(angle+speed/60)%(Math.PI*2)}
}
check(a.score()===15&&a.results[0]?.w,'pin three-wheel completion');
a=run(roadRush);a.model.input('left');a.step(60*100);check(a.score()===20&&a.results[0]?.w,'road safe lane win');a=run(roadRush);a.step(60*100);check(a.results[0]?.w===false,'road hit loss');
a=run(skyHopper);a.step(60*80);check(a.score()>=12&&a.results[0]?.w,'hopper aligned platforms win');a=run(skyHopper);a.model.input('tap',{x:300});a.step(60*20);check(a.results[0]?.w===false,'hopper fall loss');
a=run(areaCapture,0);a.model.input('right');a.step(11*6+3);a.model.input('down');a.step(11*16+20);check(a.score()>=70&&a.results[0]?.w===true,'area capture enclosed region and reached goal'); // deterministic enemy direction
Math.random=()=>.37;
let s=deal(makeDeck());check(s.columns.flat().length===28&&s.stock.length===24,'52-card deal');check(s.columns.every(p=>p.at(-1).up&&p.slice(0,-1).every(c=>!c.up)),'face-up deal');check(new Set([...s.columns.flat(),...s.stock].map(c=>c.s+':'+c.r)).size===52,'unique deck');
for(let i=0;i<24;i++)drawCard(s);check(s.waste.length===24&&s.stock.length===0,'stock draws');let order=s.waste.map(c=>c.s+':'+c.r);drawCard(s);drawCard(s);check(s.waste[0].s+':'+s.waste[0].r===order[0],'stock order recycled');
const c=(s,r,up=true)=>({s,r,up});s={columns:[[c(0,9,false),c(1,6),c(0,5)],[c(0,7)],[],[],[],[],[]],stock:[],waste:[c(3,1)],foundations:[[],[],[],[]]};
check(validRun(s.columns[0].slice(1)),'valid alternate stack');check(!validRun([c(0,6),c(2,5)]),'reject same-color stack');
check(moveCard(s,{type:'tableau',col:0,index:1},{type:'tableau',col:1}),'legal sequence move');check(s.columns[0][0].up,'reveal uncovered card');check(!moveCard(s,{type:'tableau',col:1,index:1},{type:'tableau',col:2}),'reject non-king empty column');
check(moveCard(s,{type:'waste'},{type:'foundation',col:3}),'ace to proper foundation');check(s.foundations[3].length===1,'foundation length');
for(let trial=0;trial<50;trial++){
 let state=deal(makeEasyDeck(originalRandom)),n=0;
 while(n<52){let moved=false;for(let j=0;j<7;j++){let p=state.columns[j];if(p.length&&moveCard(state,{type:'tableau',col:j,index:p.length-1},{type:'foundation',col:p.at(-1).s})){n++;moved=true}}
 if(state.waste.length&&moveCard(state,{type:'waste'},{type:'foundation',col:state.waste.at(-1).s})){n++;moved=true}
 if(!moved){if(state.stock.length)drawCard(state);else break}
 }
 check(n===52,'beginner deal fully solvable '+trial);
}
Math.random=originalRandom;
let pending,cancel=0;
globalThis.requestAnimationFrame=fn=>(pending=fn,1);globalThis.cancelAnimationFrame=()=>cancel++;
class El{constructor(){this.children=[];this.listeners={};this.style={};this.attrs={};this.textContent=''}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}getContext(){return g}setPointerCapture(id){this.captured=id}releasePointerCapture(id){if(this.captured===id)this.captured=null}getBoundingClientRect(){return{left:0,top:0,width:320,height:400}}}
for(const spec of [spaceDefender,bounceX,pinMaster,roadRush,skyHopper,areaCapture,solitaire]){
 let paused=false,stage=new El(),result=[];const host={stage,element:()=>new El(),button:(t,fn,p)=>{let b=new El();b.textContent=t;b.click=fn;p.append(b);return b},score:n=>result.push(n),sound(){},paused:()=>paused,speed:()=>.4,finish(){}};
 const game=spec.create(host);check(stage.children.length>=3,spec.title+' mounted');
 if(spec.timed){let initial=result.length;for(let t=0;t<3000;t+=16)pending(t);check(result.length===initial,spec.title+' no unintended start');const canvas=stage.children[1];canvas.listeners.pointerdown({pointerId:1,button:0,clientX:160,clientY:210,preventDefault(){}});check(canvas.captured===1,spec.title+' captures touch');paused=true;game.pause();check(canvas.captured===null,spec.title+' pause clears pointer');let before=result.length;for(let t=3000;t<4000;t+=16)pending(t);check(result.length===before,spec.title+' paused');paused=false}
 game.reset();check(stage.children.length>=3,spec.title+' reset');game.destroy?.();
}
check(cancel===12,'six action restarts and six exits cancel old frames');console.log('PASS '+checks+' new gameplay assertions; seven mounted/reset; six action loops cleaned up.');
