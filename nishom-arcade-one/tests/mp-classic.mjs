// MPStack focused deterministic controller verification. No browser/device claim.
import assert from 'node:assert/strict';
import {snake} from '../games/legacy/snake.js';
import {blocks} from '../games/legacy/block-rush.js';
import {maze} from '../games/legacy/maze-munch.js';
import {wing} from '../games/legacy/flippy.js';
import {dino} from '../games/legacy/dino-run.js';
import {brick} from '../games/legacy/brick-barrage.js';
import {pong} from '../games/legacy/pong.js';
let checks=0;const check=(cond,msg)=>{assert.ok(cond,msg);checks++};
function session(spec,challenge=1){
 const state={score:0,end:[],sounds:[],controls:[],status:'',metrics:[],draws:0};
 const g=new Proxy({},{get:(_,k)=>()=>{if(k==='fillRect')state.draws++},set:()=>true});
 const model=spec.create({challenge,g,rect(){state.draws++},rr(){state.draws++},ellipse(){},label8(){},emoji(){},apple(){},fruit(){},segmentCircle(){},paused:()=>false,points(n){state.score+=n},end(m){state.end.push(m)},sound(f){state.sounds.push(f)},directions(){},control(...a){state.controls.push(a)},set status(s){state.status=s},set metrics(a){state.metrics=a}});
 return {model,state};
}
const origRandom=Math.random;Math.random=()=>.5;
try{
 {const {model:m,state:s}=session(snake);
  let before=m.inspect();check(before.food.x===9&&before.food.y===12,'starter apple is visibly two cells down the initial path');
  m.act('left');m.step();check(!m.inspect().ready&&m.inspect().snake[0].x===before.snake[0].x,'reverse first move does not accidentally start');
  m.act('right');m.step();m.step();check(s.score===10&&m.inspect().snake.length===4,'starter direct first apple success');
  m.act('up');m.act('left');m.act('right');m.step();m.step();check(m.inspect().direction.x===-1,'reverse buffered command is ignored');
 }
 {const {model:m,state:s}=session(blocks);let b=m.inspect();check(s.controls.some(c=>c[0]==='Drop'&&c[1]==='fire'),'visible hard drop action');m.draw();check(s.metrics[1].startsWith('Next:'),'next piece announced');
  const next=JSON.stringify(b.next);m.act('fire');b=m.inspect();
  check(b.board.flat().filter(Boolean).length===4,'hard drop locks exactly one tetromino');check(JSON.stringify(b.piece.a)===next,'preview matches next piece');
  let a={},x=b.piece.x;m.pointer('down',{x:100,y:100},a);m.pointer('move',{x:148,y:100},a);m.pointer('up',{x:148,y:100},a);check(m.inspect().piece.x===Math.min(x+2,10-b.piece.a[0].length),'one cell per board-scaled gesture increment');
  let old=m.inspect();a={};m.pointer('down',{x:100,y:100},a);m.pointer('cancel',{x:100,y:100},a);check(JSON.stringify(m.inspect())===JSON.stringify(old),'cancel never rotates/drops');
  let c=0;while(!s.end.length&&c++<60)m.act('fire');check(s.end.length===1,'repeated stacking can lose cleanly');let final=JSON.stringify(m.inspect());m.act('left');m.step();check(JSON.stringify(m.inspect())===final,'loss locks further changes');
 }
 {const {model:m,state:s}=session(maze);let b=m.inspect();m.act('up');m.step();check(!m.inspect().ready&&JSON.stringify(m.inspect().hero)===JSON.stringify(b.hero),'blocked first direction does not start the wrong way');m.act('right');m.step();check(m.inspect().hero.x===b.hero.x+1&&s.score===10,'right starts intentionally and collects first pellet');check(m.inspect().foes.length===2,'starter two opponents');
  // Navigate to the lower-right golden pellet, reaching a power state with product inputs only.
  for(let i=0;i<6;i++)m.step();m.act('down');m.step();m.step();check(m.inspect().power>0,'golden pellet gives power');
 }
 {const {model:m,state:s}=session(wing);m.draw();check(s.metrics[0]==='Gates 0 / 5','goal visible in active metrics');m.act('up');let n=0;while(!s.end.length&&n++<400)m.step();check(s.end.length===1&&/stay in the sky/.test(s.end[0]),'out-of-bounds loss has specific helpful message');let before=m.inspect();m.act('up');m.step();check(JSON.stringify(m.inspect())===JSON.stringify(before),'terminal state ignores later input');}
 {const {model:m,state:s}=session(dino);m.act('left');m.step();check(!m.inspect().started,'unrelated arrow does not start');m.act('up');check(m.inspect().started&&s.status.includes('Jump over'),'active guide supplies upcoming mechanic');
  let n=0;while(n++<80){m.step();let p=m.inspect();if(p.dy>0&&p.dy<18&&p.dv<0){m.act('up');check(m.inspect().queuedJump,'late jump buffers');break}}
  n=0;while(n++<25){m.step();let p=m.inspect();if(!p.queuedJump&&p.dv===9)break}check(m.inspect().dv===9&&!m.inspect().queuedJump,'buffered jump triggers exactly at landing');
  while(!s.end.length&&n++<500)m.step();check(s.end.length===1&&/watch for/.test(s.end[0]),'loss gives obstacle advice');check(m.inspect().score===s.score,'terminal score synchronized');let old=JSON.stringify(m.inspect());m.step();check(JSON.stringify(m.inspect())===old,'terminal Dino state unchanged');
 }
 {const {model:m,state:s}=session(brick);m.act('up');let bounce=0,n=0,previous=m.inspect();while(!s.end.length&&n++<2500&&bounce<2){
  if(previous.vy>0){const contact=previous.x+previous.vx*(360-previous.y)/previous.vy;if(previous.y>340&&previous.y<=360)m.pointer('move',{x:Math.max(36,Math.min(264,contact)),y:365},{});}
  m.step();let p=m.inspect();
  if(previous.vy>0&&previous.y>=350&&p.vy<0){check(Math.abs(p.vx)>8,'center rebound retains lateral drift');bounce++}
  previous=p;
 }check(bounce>=2&&s.score>=20,'direct paddle tracking causes multiple brick hits');}
 {const {model:m,state:s}=session(pong);m.act('down');m.step();check(!m.inspect().ready,'unrelated Pong key does not begin');m.act('up');let prev=m.inspect(),n=0,bounces=0;let drewDuringStep=false;
  while(!s.end.length&&n++<1800&&bounces<2){if(prev.vy>0&&prev.y>=350&&prev.y<=369){const contact=prev.x+prev.vx*(369-prev.y)/prev.vy;m.pointer('move',{x:Math.max(35,Math.min(265,contact)),y:375},{});}
   let d=s.draws;m.step();drewDuringStep||=s.draws!==d;let p=m.inspect();if(prev.vy>0&&prev.y>=360&&p.vy<0){check(Math.abs(p.vx)>=42,'Pong near-center bounce has lateral speed');bounces++}prev=p;
  }check(!drewDuringStep,'step never renders; host owns one render');check(bounces>=2,'Pong two legitimate paddle returns');
  // Miss deliberately; alternate serve direction regardless of who scored.
  const loss=session(pong);loss.model.act('left');let changes=[],prior=0;
  for(let i=0;i<5000&&!loss.state.end.length&&changes.length<4;i++){
   const p=loss.model.inspect();if(p.vy>0)loss.model.pointer('move',{x:p.x>150?35:265,y:375},{});
   loss.model.step();let a=loss.model.inspect();if(a.you+a.cpu>prior){prior=a.you+a.cpu;changes.push(Math.sign(a.vy))}
  }check(changes.length>=4&&changes.every((v,i)=>i===0||v===-changes[i-1]),'serves alternate after either player scores');
 }
 // Model-driven completions using ordinary controller actions, not injected game state.
 const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
 for(let level=1;level<=3;level++){
  const {model:m,state:s}=session(snake,level);const goal=[80,120,160][level-1];
  for(let tick=0;tick<2000&&!s.end.length&&s.score<goal;tick++){
   const {snake:body,direction:d,food,obstacles}=m.inspect(),todo=[{...body[0],key:null,d}],seen=new Set(),blocked=new Set([...body.slice(0,-1),...obstacles].map(a=>a.y*15+a.x));let chosen;
   while(todo.length){const a=todo.shift(),id=(a.y*15+a.x)+'/'+a.d.x+','+a.d.y;if(seen.has(id))continue;seen.add(id);
    if(a.x===food.x&&a.y===food.y){chosen=a.key;break}
    for(const [key,[dx,dy]] of Object.entries(dirs)){if(a.d.x*dx+a.d.y*dy<0)continue;let x=a.x+dx,y=a.y+dy;if(level===3&&(x<0||x>=15||y<0||y>=24))continue;x=(x+15)%15;y=(y+24)%24;if(!blocked.has(y*15+x))todo.push({x,y,key:a.key||key,d:{x:dx,y:dy}})}
   }
   if(!chosen)break;m.act(chosen);m.step()
  }check(s.score===goal&&!s.end.length,'Snake real-input apple target, level '+level);
 }
 function rotate(a){return a[0].map((_,i)=>a.map(r=>r[i]).reverse())}
 function evaluateDrop(board,a,x){
  board=board.map(r=>r.slice());const hit=y=>a.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>=10||y+j>=16||board[y+j]?.[x+i])));
  if(hit(0))return null;let y=0;while(!hit(y+1))y++;
  a.forEach((r,j)=>r.forEach((v,i)=>{if(v)board[y+j][x+i]=1}));let rows=board.filter(r=>!r.every(Boolean)),n=16-rows.length;while(rows.length<16)rows.unshift(Array(10).fill(0));
  const height=[];let holes=0;for(let x=0;x<10;x++){let i=rows.findIndex(r=>r[x]);height[x]=i<0?0:16-i;if(i>=0)for(let y=i+1;y<16;y++)if(!rows[y][x])holes++}
  return {value:n*8-height.reduce((s,h)=>s+h,0)*.65-holes*4-height.slice(1).reduce((s,h,i)=>s+Math.abs(h-height[i]),0)*.2};
 }
 for(let level=1;level<=3;level++){
  const {model:m,state:s}=session(blocks,level),goal=[300,500,700][level-1];
  for(let turn=0;turn<100&&!s.end.length&&s.score<goal;turn++){const p=m.inspect();let a=p.piece.a,best;
   for(let r=0;r<4;r++,a=rotate(a))for(let x=0;x<=10-a[0].length;x++){const e=evaluateDrop(p.board,a,x);if(e&&(!best||e.value>best.value))best={...e,r,x}}
   if(!best)break;for(let r=0;r<best.r;r++)m.act('up');let old=m.inspect().piece;while(old.x!==best.x){m.act(old.x<best.x?'right':'left');const next=m.inspect().piece;if(next.x===old.x)break;old=next}m.act('fire')
  }check(s.score>=goal&&!s.end.length,'Block Rush real-input line target, level '+level);
 }
 for(let level=1;level<=3;level++){
  const {model:m,state:s}=session(maze,level),distance=(a,b)=>Math.min(Math.abs(a.x-b.x),15-Math.abs(a.x-b.x))+Math.abs(a.y-b.y);
  for(let tick=0;tick<3000&&!s.end.length;tick++){
   const {hero,maze:g,foes,power,grace}=m.inspect(),risk=q=>power||grace>1?0:Math.max(0,4-Math.min(...foes.filter(f=>!f.respawn).map(f=>distance(q,f))))*15;
   const todo=[{...hero,cost:0,key:null}],seen=new Map();let chosen;
   while(todo.length){todo.sort((a,b)=>b.cost-a.cost);const a=todo.pop(),id=a.y*15+a.x;if(seen.has(id))continue;seen.set(id,a.cost);
    if(a.key&&['.','o'].includes(g[a.y][a.x])){chosen=a.key;break}
    for(const [key,[dx,dy]] of Object.entries(dirs)){const x=(a.x+dx+15)%15,y=a.y+dy;if(g[y]?.[x]!==undefined&&g[y][x]!=='#'&&!seen.has(y*15+x))todo.push({x,y,key:a.key||key,cost:a.cost+1+risk({x,y})})}
   }if(!chosen)break;m.act(chosen);m.step()
  }check(m.inspect().remaining===0&&s.end[0]==='Maze complete!','Maze real-input complete, level '+level);
 }
 Math.random=()=>.2;
 for(let level=1;level<=3;level++){
  const {model:m,state:s}=session(dino,level),goal=[40,65,90][level-1];let ducked=false;m.act('down');
  for(let tick=0;tick<1000&&!s.end.length&&s.score<goal;tick++){const p=m.inspect(),obstacle=p.obstacles.find(o=>o.x+o.w>=43);
   if(obstacle&&obstacle.x<112&&obstacle.x>60&&p.dy===0){m.act(obstacle.air?'down':'up');if(obstacle.air)ducked=true}m.step()
  }check(s.score===goal&&!s.end.length,'Dino reaches real-input target, level '+level);
  if(level===3)check(ducked,'expert run includes flying-obstacle duck input');
 }Math.random=()=>.5;
 for(const spec of [brick,pong])for(let level=1;level<=3;level++){
  const {model:m,state:s}=session(spec,level);const line=spec===brick?360:369;m.act('up');
  for(let tick=0;tick<60000&&!s.end.length;tick++){const p=m.inspect(),half=spec===brick?p.paddleHalf:35;
   if(p.vy>0&&p.y>=line-20&&p.y<=line){const x=p.x+p.vx*(line-p.y)/p.vy;let target;
    if(spec===brick){const alive=p.bricks.filter(b=>b.alive).sort((a,b)=>b.y-a.y||Math.abs(a.x+a.w/2-x)-Math.abs(b.x+b.w/2-x));const b=alive[0],angle=Math.atan2(b.x+b.w/2-x,line-(b.y+b.h/2));target=x-angle/1.05*half}
    else target=x+(p.ai>150?28:-28);
    m.pointer('move',{x:Math.max(half,Math.min(300-half,target)),y:line},{})
   }m.step()
  }check(spec===brick?s.end[0]==='Brick rack cleared!'&&m.inspect().bricks.every(b=>!b.alive):s.end[0]==='You win!'&&s.score===[7,7,9][level-1],spec.title+' real paddle-input completion, level '+level);
 }
}finally{Math.random=origRandom}
console.log('PASS '+checks+' MPStack classic controller assertions (deterministic input/physics; not browser)');
