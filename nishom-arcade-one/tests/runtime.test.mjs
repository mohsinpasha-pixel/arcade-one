import test from 'node:test';
import assert from 'node:assert/strict';
import {Runtime,InputQueue,segmentCircle,canvasPoint} from '../engine/runtime.mjs';
test('fixed step independent of render frequency',()=>{for(const hz of [30,60,120]){let count=0;const r=new Runtime({update:()=>count++,render:()=>{}});for(let i=0;i<=hz;i++)r.advance(i*1000/hz);assert.equal(count,60)}});
test('long gaps cap catchup',()=>{let count=0;const r=new Runtime({update:()=>count++,render:()=>{},maxSteps:4});r.advance(0);r.advance(10000);assert.equal(count,4)});
test('segment collision catches fast projectiles',()=>{assert.equal(segmentCircle({x:0,y:0},{x:100,y:0},{x:50,y:2},3),true);assert.equal(segmentCircle({x:0,y:0},{x:100,y:0},{x:50,y:4},3),false)});
test('input queue bounded and ordered',()=>{const q=new InputQueue(2);assert.equal(q.push('left'),true);q.push('up');assert.equal(q.push('right'),false);assert.equal(q.take(),'left');q.clear();assert.equal(q.take(),undefined)});
test('pointer coordinates scale to canvas',()=>{const c={width:300,height:400,getBoundingClientRect:()=>({left:10,top:20,width:150,height:200})};assert.deepEqual(canvasPoint(c,{clientX:85,clientY:120}),{x:150,y:200})});
