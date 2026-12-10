import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
import {legacyGames} from '../games/legacy/index.js';
import {spaceDefender} from '../games/space-defender.js';import {bounceX} from '../games/bounce-x.js';import {pinMaster} from '../games/pin-master.js';import {roadRush} from '../games/road-rush.js';import {skyHopper} from '../games/sky-hopper.js';import {areaCapture} from '../games/area-capture.js';import {stackUp} from '../games/stack-up.js';import {minesweeper,generateMineLayout,logicallySolvable,adjacent} from '../games/minesweeper.js';import {sudoku} from '../games/sudoku.js';import {solitaire,deal,makeDeck,drawCard} from '../games/solitaire.js';
let checks=0;const check=(v,msg)=>{assert.ok(v,msg);checks++};
const labels=[];const g=new Proxy({fillText:s=>labels.push(s)},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
class El{constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.style={};this.attrs={};this.textContent='';this.hidden=false}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}getContext(){return g}getBoundingClientRect(){return{left:0,top:0,width:320,height:400}}}
const sandbox={document:{createElement:t=>new El(t)}};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(new URL('../runtime/progression.js',import.meta.url),'utf8'),sandbox);
const run=s=>vm.runInContext(s,sandbox);
check(run('Object.keys(challengeTable25).length')===25,'25 catalogue entries');
check(run('Object.values(challengeTable25).filter(v=>v.length===3).length')===24,'24 real three-level challenges');
check(run('challengeTable25.billu.length')===1,'Milo is free play, not artificial grind');
let choice=0;sandbox.choose=n=>choice=n;const panel=run('makeChallengePanel25(choose)');panel.show('snake',1);const next=panel.root.children[2],select=panel.root.children[0].children[0];
check(next.hidden,'next hidden before clear');panel.finish(false);check(next.hidden,'no advancement on loss');panel.finish(true);check(!next.hidden,'advance unlocked on clear');next.listeners.click();check(choice===2,'next starts level 2');panel.show('snake',3);check(next.hidden&&select.value==='3','direct level selection and new round');panel.finish(true);check(next.hidden,'last level natural stopping point');panel.show('billu',1);check(panel.root.children[0].hidden,'Milo no level selector');
function legacy(spec,n){let results=[],score=0;const api={challenge:n,g,rect(){},rr(){},ellipse(){},label8(s){labels.push(s)},emoji(){},apple(){},fruit(){},points(x){score+=x},end(m){results.push(m)},sound(){},catSound(){},paused:()=>false,control(){},directions(){},segmentCircle:()=>false};return{session:spec.create(api),api,results,score:()=>score}}
for(const spec of legacyGames)for(let n=1;n<=(spec.id==='billu'?1:3);n++){const a=legacy(spec,n);a.session.draw();a.session.act('up');for(let i=0;i<4&&!a.results.length;i++)a.session.step();a.session.draw();check(a.session.inspect()!==undefined,spec.id+' level '+n+' starts, runs and renders')}
const spec=id=>legacyGames.find(x=>x.id===id);
check(legacy(spec('blocks'),3).session.inspect().board.flat().filter(Boolean).length===16,'expert blocks seeded rows');
check(legacy(spec('brick'),3).session.inspect().level===3,'expert brick starts deeper rack');
check(legacy(spec('brick'),3).session.inspect().bricks.length>legacy(spec('brick'),1).session.inspect().bricks.length,'brick rack larger');
check(legacy(spec('balloon'),3).session.inspect().left===12,'expert arrow budget');
check(legacy(spec('bubble'),3).session.inspect().grid.filter(x=>x>=0).length===60,'expert bubble layout');
check(legacy(spec('maze'),3).session.inspect().stage===3,'expert maze stage');
check(legacy(spec('candy'),3).session.inspect().moves===20,'expert candy move budget');
for(const [n,m] of [[2,6],[3,7]])for(let first=0;first<49;first++){const mines=generateMineLayout(first,7,m,()=>0);check(mines.size===m&&!mines.has(first)&&adjacent(first,7).every(i=>!mines.has(i))&&logicallySolvable(mines,first,7),'no-guess level '+n+' first '+first)}
function action(spec,n,seed=.5){const old=Math.random;Math.random=()=>seed;let results=[],score=0;const model=spec.model({challenge:n,score:v=>score=v,sound(){},finish:(w,m)=>results.push({w,m})});return{model,results,score:()=>score,step(count){for(let i=0;i<count&&!results.length;i++)model.step(1/60);model.draw(g)},restore(){Math.random=old}}}
for(const spec of [spaceDefender,bounceX,pinMaster,roadRush,skyHopper,areaCapture])for(let n=1;n<=3;n++){let a=action(spec,n);a.model.draw(g);a.step(10);a.restore();check(true,spec.id+' level '+n+' runtime')}
for(let n=1;n<=3;n++){
 let a=action(spaceDefender,n);a.step(60*150);check(a.results[0]?.w&&a.score()===[20,25,30][n-1],'space actual level '+n+' completed');a.restore();
 a=action(roadRush,n);a.model.input('left');a.step(60*150);check(a.results[0]?.w&&a.score()===[20,25,30][n-1],'road actual level '+n+' completed');a.restore();
 a=action(skyHopper,n);a.step(60*120);check(a.results[0]?.w&&a.score()===[12,14,16][n-1],'sky actual level '+n+' completed');a.restore();
}
let frame=1;globalThis.requestAnimationFrame=()=>frame++;globalThis.cancelAnimationFrame=()=>{};
for(const spec of [stackUp,minesweeper,sudoku,solitaire])for(let n=1;n<=3;n++){const stage=new El('stage'),host={challenge:n,stage,element:t=>new El(t),button:(t,f,p)=>{const b=new El('button');b.textContent=t;b.click=f;p.append(b);return b},score(){},sound(){},finish(){},paused:()=>false,speed:()=>.4,restart(){game.reset()}};const game=spec.create(host);check(stage.children.length>=3,spec.id+' level '+n+' mounted');if(spec.id==='mines')check(stage.children[1].children.length===(n===1?36:49),'mine board dimensions');if(spec.id==='sudoku')check(stage.children[2].children.length===(n===1?16:36),'Sudoku board dimensions');game.reset();game.destroy?.()}
let cards=deal(makeDeck());drawCard(cards,3);check(cards.waste.length===3,'expert solitaire draws three cards');
console.log('PASS '+checks+' progression, actual challenge rules, level initialization and completion assertions');
