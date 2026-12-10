import assert from 'node:assert/strict';
import {minesweeper,generateMineLayout,logicallySolvable,adjacent} from '../games/minesweeper.js';
import {sudoku} from '../games/sudoku.js';
import {stackUp} from '../games/stack-up.js';
class Element{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attrs={};this.listeners={};this.textContent='';this.disabled=false}
 append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}
 click(){if(!this.disabled)this.listeners.click?.()}
 getContext(){return new Proxy({},{get:(t,k)=>t[k]??(()=>{}),set:(t,k,v)=>(t[k]=v,true)})}
}
function testHost(){let state={score:0,paused:false,finished:[]};const host={stage:new Element('div'),element:(t,c)=>Object.assign(new Element(t),{className:c}),button:(s,fn,p)=>{let b=new Element('button');b.textContent=s;b.listeners.click=fn;p.append(b);return b},score:n=>state.score=n,sound(){},paused:()=>state.paused,speed:()=>.4,finish:(...args)=>state.finished.push(args),restart:()=>state.controller.reset()};return{host,state}}
let checks=0;function check(condition,msg){assert.ok(condition,msg);checks++}
for(let first=0;first<36;first++)for(let trial=0;trial<4;trial++){const m=generateMineLayout(first,6,5,trial===0?()=>0:Math.random);check(m.size===5&&!m.has(first)&&adjacent(first).every(i=>!m.has(i))&&logicallySolvable(m,first),'verified no-guess seed '+first)}
for(let run=0;run<30;run++){
 let {host,state}=testHost();state.controller=minesweeper.create(host);let [,board,controls]=host.stage.children;
 check(board.children.length===36,'36 cells');board.children[run%36].click();check(state.score>=1&&!state.finished.some(x=>!x[0]),'safe first click');
 let hidden=board.children.find(b=>!b.disabled);if(hidden){controls.children[1].click();hidden.click();check(hidden.textContent==='⚑','flag');hidden.click();check(hidden.textContent==='•','unflag');state.paused=true;controls.children[0].click();hidden.click();check(hidden.textContent==='•','paused tap ignored')}
 state.controller.reset();check(board.children.every(b=>b.textContent==='•'),'reset clears');
}
for(let run=0;run<8;run++){
 let {host,state}=testHost();state.controller=sudoku.create(host);const [,diff,board,pad]=host.stage.children;
 for(const n of [4,6]){
 diff.children[n===4?0:1].click();check(board.children.length===n*n,'grid size');
 // Independent backtracking solver checks the visible puzzle and solves it through the actual input handlers.
 const start=board.children.map(b=>Number(b.textContent)||0),a=start.slice();const bc=n/2;
 function valid(i,v){let r=Math.floor(i/n),c=i%n;return !a.some((x,j)=>x===v&&(Math.floor(j/n)===r||j%n===c||(Math.floor(Math.floor(j/n)/2)===Math.floor(r/2)&&Math.floor((j%n)/bc)===Math.floor(c/bc))))}
 let solutions=[];function solve(){let i=a.indexOf(0);if(i===-1){solutions.push(a.slice());return}for(let v=1;v<=n;v++)if(valid(i,v)){a[i]=v;solve();a[i]=0;if(solutions.length>1)return}}solve();check(solutions.length===1,'unique solution');
 let i=start.indexOf(0);board.children[i].click();state.paused=true;pad.children[0].click();check(board.children[i].textContent==='','paused entry ignored');state.paused=false;
 for(let j=0;j<start.length;j++)if(!start[j]){board.children[j].click();pad.children[solutions[0][j]-1].click()}
 check(state.finished.at(-1)[0]===true,'solved');check(state.score===start.filter(v=>!v).length,'score correct')
 }
}
let nextFrame,seq=0,cancelled=false;globalThis.requestAnimationFrame=fn=>(nextFrame=fn,++seq);globalThis.cancelAnimationFrame=()=>cancelled=true;
let {host,state}=testHost();state.controller=stackUp.create(host);let drop=host.stage.children[2];for(let t=0;t<=2100;t+=16)nextFrame(t);drop.click();check(state.score===1,'successful block drop');state.paused=true;drop.click();check(state.score===1,'paused drop ignored');state.paused=false;state.controller.reset();drop.click();check(state.score===1,'reset allows new drop');state.controller.destroy();check(cancelled,'animation cancelled');
console.log('PASS '+checks+' gameplay logic assertions (144 no-guess layouts + 30 interactive minesweeper seeds; 16 unique sudoku puzzles solved; stack timing, pause, reset, cleanup).');
