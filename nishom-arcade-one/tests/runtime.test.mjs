// Exercise the production runtime utilities extracted before host initialization.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
const src=fs.readFileSync(new URL('../runtime/legacy-games.js',import.meta.url),'utf8');
const begin=src.indexOf('class Runtime {'),end=src.indexOf('function readSpeed25');
assert.ok(begin>=0&&end>begin,'shared production runtime block exists');
const context=vm.createContext({});
vm.runInContext(src.slice(begin,end)+'\nthis.utilities={Runtime,InputQueue,canvasPoint,segmentCircle};',context);
const {Runtime,InputQueue,canvasPoint,segmentCircle}=context.utilities;
test('fixed step stays consistent at 30/60/120Hz',()=>{
 for(const rate of [30,60,120]){
  let updates=0,renders=0;const r=new Runtime({update:()=>updates++,render:()=>renders++});
  for(let n=0;n<=rate*2;n++)r.advance(n*1000/rate);
  assert.equal(updates,120,rate+' Hz');assert.equal(renders,rate*2+1);
 }
});
test('large timestamp jump cannot create an unbounded catch-up storm',()=>{
 let updates=0;const r=new Runtime({update:()=>updates++,render(){},maxSteps:5});r.advance(0);r.advance(10000);
 assert.equal(updates,5);r.advance(10000+1000/60);assert.equal(updates,6);r.advance(NaN);assert.equal(updates,6);
});
test('pause, resume and stop cancel frames and reset accumulated time',()=>{
 let id=0,updates=0;const pending=new Map(),r=new Runtime({update:()=>updates++,render(){},request:f=>(pending.set(++id,f),id),cancel:i=>pending.delete(i)});
 const frame=t=>{const next=[...pending];pending.clear();next.forEach(([,f])=>f(t))};
 r.start();r.start();assert.equal(pending.size,1);frame(0);frame(50);assert.equal(updates,3);r.pause();assert.equal(pending.size,0);
 r.resume();frame(60000);assert.equal(updates,3);frame(60000+1000/60);assert.equal(updates,4);r.stop();assert.equal(pending.size,0);
});
test('invalid runtime and queue configuration are rejected',()=>{
 assert.throws(()=>new Runtime({step:0,update(){},render(){}}),/Invalid/);
 assert.throws(()=>new Runtime({update(){},render(){},maxSteps:0}),/Invalid/);
 assert.throws(()=>new InputQueue(0),/Invalid/);
 const q=new InputQueue(2);assert.equal(q.push('left'),true);assert.equal(q.push('up'),true);assert.equal(q.push('right'),false);assert.equal(q.take(),'left');q.clear();assert.equal(q.take(),undefined);
});
test('scaled pointer coordinates and swept segment collision remain precise',()=>{
 const canvas={width:320,height:400,getBoundingClientRect:()=>({left:10,top:20,width:160,height:200})};
 const p=canvasPoint(canvas,{clientX:90,clientY:120});assert.equal(p.x,160);assert.equal(p.y,200);
 assert.equal(canvasPoint({...canvas,getBoundingClientRect:()=>({width:0,height:0})},{clientX:0,clientY:0}),null);
 assert.equal(segmentCircle({x:0,y:0},{x:100,y:0},{x:50,y:6},7),true);
 assert.equal(segmentCircle({x:0,y:0},{x:100,y:0},{x:50,y:8},7),false);
 assert.equal(segmentCircle({x:5,y:5},{x:5,y:5},{x:5,y:6},1),true);
});
