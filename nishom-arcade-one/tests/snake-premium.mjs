// Snake X premium pass: real controller actions, deterministic seeded routes,
// canvas call contract and stop-state integrity. Not a browser/device test.
import assert from 'node:assert/strict';
import {snake} from '../games/legacy/snake.js';
let checks=0;
const check=(condition,message)=>{assert.ok(condition,message);checks++};
const eq=(a,b,message)=>{assert.deepEqual(a,b,message);checks++};
const directions={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const key=({x,y})=>y*15+x;
function session(challenge){
 const state={paused:false,score:0,ends:[],sound:[],status:'',metrics:[],paints:0,labels:[]};
 const g=new Proxy({},{get:(_,k)=>()=>{if(k==='fillRect')state.paints++},set:()=>true});
 const m=snake.create({challenge,g,label8(s){state.labels.push(s)},paused:()=>state.paused,points(n){state.score+=n},end(m){state.ends.push(m)},sound(f){state.sound.push(f)},directions(){},set status(s){state.status=s},set metrics(m){state.metrics=m}});
 return {m,state};
}
function go(m,dir,times=1){m.act(dir);for(let i=0;i<times;i++)m.step()}
function advance(p,dx,dy,wrap){let x=p.x+dx,y=p.y+dy;if(!wrap&&(x<0||x>14||y<0||y>23))return null;return{x:(x+15)%15,y:(y+24)%24}}
function path(s){
 const {snake:b,food,obstacles,wrap,direction}=s;
 const occupied=new Set([...b.slice(0,-1),...obstacles].map(key)),seen=new Set(),q=[{p:b[0],d:[direction.x,direction.y],first:null}];
 for(let i=0;i<q.length;i++){
  const {p,d,first}=q[i],id=key(p)+'/'+d;
  if(seen.has(id))continue;seen.add(id);
  if(first&&key(p)===key(food))return first;
  for(const [dir,[dx,dy]] of Object.entries(directions)){
   if(d[0]*dx+d[1]*dy<0)continue;
   const next=advance(p,dx,dy,wrap);
   if(next&&!occupied.has(key(next)))q.push({p:next,d:[dx,dy],first:first||dir});
  }
 }
 return null;
}
for(let level=1;level<=3;level++){
 const {m,state}=session(level),start=m.inspect();
 eq(start.arena,['Apple Meadow','Olive Terrace','Moonlit Grove'][level-1],'distinct arena');
 eq(start.goal,[8,12,16][level-1],'distinct goal');
 eq(start.obstacles.length,[0,13,25][level-1],'distinct obstacles');
 eq(start.wrap,level!==3,'boundary rules');
 m.draw();check(state.paints>0&&state.labels.includes('Choose a direction'),'ready scene draws');
 eq(state.metrics[0],start.arena+' · 0/'+start.goal+' apples','visible progress');
 m.step();eq(m.inspect(),start,'idle safely');
 check(m.act('left')===false,'reject initial reverse');m.step();eq(m.inspect(),start,'reverse does not start');
 go(m,'right',2);eq(state.score,10,'first apple');eq(m.inspect().snake.length,4,'growth');
 check(state.sound[0]===420,'intentional start audio');
 let prev=m.inspect();m.draw();m.animate(.1);m.animate(.7);eq(m.inspect(),prev,'rendering never mutates physics');
 state.paused=true;check(m.act('up')===false,'pause rejects input');m.step();eq(m.inspect(),prev,'pause freezes model');state.paused=false;
 const gesture={direction:'up',rebase(){this.rebased=(this.rebased||0)+1}};
 m.pointer('move',{},gesture);check(gesture.moved&&gesture.rebased===1,'swipe consumes accepted gesture');
 check(m.act('left')===true,'second buffered turn');
 check(m.act('right')===false,'buffer refuses reverse');
 m.step();eq(m.inspect().direction,{x:0,y:-1},'first queued turn');
 m.step();eq(m.inspect().direction,{x:-1,y:0},'second queued turn');
 eq(session(level).m.inspect(),start,'restart is fresh isolated state');
}
{const {m,state}=session(1);go(m,'right',8);eq(m.inspect().snake[0].x,0,'Meadow wraps at edge');check(!state.ends.length,'no wrap death')}
{const {m,state}=session(2);go(m,'up',7);eq(m.inspect().lastReason,'stone','Terrace rock collision');check(state.ends.length===1&&/stones/.test(state.ends[0]),'clear loss feedback');const dead=m.inspect();m.act('right');m.step();eq(m.inspect(),dead,'loss terminal')}
{const {m,state}=session(3);go(m,'right',8);eq(m.inspect().lastReason,'edge','Grove boundary collision');check(state.ends.length===1&&/solid edges/.test(state.ends[0]),'specific loss feedback')}
// Grow naturally, then form a two-cell-square loop into the retained tail.
{
 const {m,state}=session(1),random=Math.random;Math.random=()=>.5;
 try{for(let i=0;i<120&&state.score<20;i++){const dir=path(m.inspect());check(!!dir,'reachable second apple');go(m,dir)}}finally{Math.random=random}
 eq(state.score,20,'natural growth to five segments');
 const d=m.inspect().direction,clockwise=['up','right','down','left'],current=clockwise.findIndex(k=>directions[k][0]===d.x&&directions[k][1]===d.y);
 for(let i=0;i<4&&!state.ends.length;i++)go(m,clockwise[(current+i)%4]);
 eq(m.inspect().lastReason,'tail','retained body collision');
 check(state.ends.length===1&&/watch your tail/.test(state.ends[0]),'tail-specific feedback');
}
const original=Math.random;
try{
 for(let level=1;level<=3;level++)for(const seed of [1,7,42,103]){
  let n=seed;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const {m,state}=session(level),goal=m.inspect().goal*10;
  for(let tick=0;tick<2200&&state.score<goal&&!state.ends.length;tick++){
   const s=m.inspect(),next=path(s);
   check(![...s.snake,...s.obstacles].some(p=>key(p)===key(s.food)),'apple occupies a free cell');
   check(!!next,'apple reachable by ordinary input');
   go(m,next);
  }
  eq(state.score,goal,'ordinary controller completion for level '+level+' seed '+seed);
  check(!state.ends.length,'no failed round');
  const done=m.inspect();m.step();m.act('up');m.draw();m.animate(.5);eq(m.inspect(),done,'cleared model terminal');
  check(state.labels.includes('Garden cleared!'),'clear scene');
 }
}finally{Math.random=original}
console.log('PASS '+checks+' Snake X focused controller/render-contract assertions (12 seeded level clears; no state injection)');
