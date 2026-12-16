/* NISHOM Snake X — three handcrafted garden arenas, deterministic grid physics.
   Every session owns its state. Rendering never changes game physics or score. */
const COLS=15,ROWS=24,SIZE=20,W=COLS*SIZE,H=ROWS*SIZE;
const DIRS={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}};
const id=(x,y)=>y*COLS+x, mod=(n,m)=>(n%m+m)%m, same=(a,b)=>a.x===b.x&&a.y===b.y;
const line=(x,y,dx,dy,n)=>Array.from({length:n},(_,i)=>[x+dx*i,y+dy*i]);
const arenas=[
 {name:'Apple Meadow',goal:8,wrap:true,walls:[],ground:'#d9e8bc',grid:'#a3ba8f',border:'#57734d',leaf:'#7da36a',stone:'#657858',body:'#46794d',head:'#578d54',shine:'#9cc77a',eye:'#193e32',fruit:'#bb4347',fruitLight:'#ec8a75',ink:'#284934'},
 {name:'Olive Terrace',goal:12,wrap:true,walls:[...line(3,5,1,0,5),...line(10,15,0,1,4),...line(3,20,1,0,4)],ground:'#e5d6ad',grid:'#bbad81',border:'#84754e',leaf:'#8b9e66',stone:'#897657',body:'#497653',head:'#64894f',shine:'#b7d08c',eye:'#223e2e',fruit:'#ad4243',fruitLight:'#ec9272',ink:'#493e2f'},
 {name:'Moonlit Grove',goal:16,wrap:false,walls:[...line(3,4,1,0,7),...line(3,7,0,1,4),...line(10,7,0,1,4),...line(4,16,1,0,7),...line(6,19,0,1,3)],ground:'#294c46',grid:'#43665b',border:'#dfbd86',leaf:'#527f69',stone:'#ac9b79',body:'#83b883',head:'#aed894',shine:'#d6edb4',eye:'#244338',fruit:'#e87b6b',fruitLight:'#f4b59b',ink:'#f8e2b5'}
];
const oval=(g,x,y,rx,ry,fill)=>{g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
const rounded=(g,x,y,w,h,r,fill)=>{g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function move(p,d,wrap){
 const x=p.x+d.x,y=p.y+d.y;
 return wrap?{x:mod(x,COLS),y:mod(y,ROWS)}:x>=0&&x<COLS&&y>=0&&y<ROWS?{x,y}:null;
}
function paintGround(g,a,walls){
 g.fillStyle=a.ground;g.fillRect(0,0,W,H);
 // A subtle lattice marks cell boundaries without creating additional hazards.
 g.lineWidth=.65;g.strokeStyle=a.grid;g.beginPath();
 for(let x=SIZE;x<W;x+=SIZE){g.moveTo(x,0);g.lineTo(x,H)}
 for(let y=SIZE;y<H;y+=SIZE){g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
 for(let k=0;k<26;k++){const x=(k*97+7)%W,y=(k*143+13)%H;oval(g,x,y,2.3,1.1,a.leaf)}
 // Recognizable, consistent obstacles, visually the full size of their cells.
 for(const [x,y] of walls){const l=x*SIZE,t=y*SIZE;
  rounded(g,l+1,t+1,18,18,4,'#5c584b');rounded(g,l+1,t+1,18,16,4,a.stone);
  rounded(g,l+3,t+3,14,4,2,'#ffffff38');g.fillStyle='#292c2450';g.fillRect(l+3,t+15,14,2);
 }
 g.strokeStyle=a.border;g.lineWidth=a.wrap?1.5:4;g.strokeRect(0,0,W,H);
 // Portal marks distinguish wraparound from a solid boundary.
 if(a.wrap){g.strokeStyle=a.border;g.lineWidth=2;for(const [x,y,dx,dy] of [[0,H/2,1,0],[W,H/2,-1,0],[W/2,0,0,1],[W/2,H,0,-1]]){g.beginPath();g.moveTo(x-dy*8,y+dx*8);g.lineTo(x+dx*8,y+dy*8);g.lineTo(x+dy*8,y-dx*8);g.stroke()}}
}
function paintApple(g,p,a){
 const x=p.x*SIZE+10,y=p.y*SIZE+10;
 oval(g,x,y+6,8,3,'#26352b45');oval(g,x-3,y+1,5.5,6.5,a.fruit);oval(g,x+3,y+1,5.5,6.5,a.fruit);
 oval(g,x-4,y-2,2.1,2.6,a.fruitLight);g.strokeStyle='#6d523b';g.lineWidth=1.6;g.beginPath();g.moveTo(x,y-4);g.lineTo(x+1,y-9);g.stroke();
 oval(g,x+4,y-7,4,2,a.leaf);
}
function interp(old,p,t,wrap){let dx=p.x-old.x,dy=p.y-old.y;if(wrap){if(dx>COLS/2)dx-=COLS;if(dx<-COLS/2)dx+=COLS;if(dy>ROWS/2)dy-=ROWS;if(dy<-ROWS/2)dy+=ROWS}return{x:(old.x+dx*t)*SIZE+10,y:(old.y+dy*t)*SIZE+10}}
function copies(p,wrap,fn){const xs=wrap?[-W,0,W]:[0],ys=wrap?[-H,0,H]:[0];for(const dx of xs)for(const dy of ys){const x=p.x+dx,y=p.y+dy;if(x>=-12&&x<=W+12&&y>=-12&&y<=H+12)fn(x,y)}}
export const snake={id:'snake',title:'Snake X',width:W,height:H,interval:135,guide:'Steer with swipes or arrows. Collect apples. Avoid stone obstacles, your own tail and the solid boundary in Moonlit Grove.',dpad:true,create(api){
 const {g,label8}=api,a=arenas[(api.challenge||1)-1]||arenas[0],walls=a.walls.map(p=>[...p]),blocked=new Set(walls.map(([x,y])=>id(x,y)));
 let body=[{x:7,y:12},{x:6,y:12},{x:5,y:12}],prev=body.map(p=>({...p})),d={...DIRS.right},turns=[],food={x:9,y:12},ready=false,dead=false,score=0,tick=0,effect=null,alpha=1,lastReason='';
 let reducedMotion=false;try{reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches}catch{}
 function metrics(){api.metrics=[a.name+' · '+(score/10)+'/'+a.goal+' apples',a.wrap?'Wraparound':'Solid edge',...(walls.length?['Stone obstacles']:[])]}
 function finish(reason,msg){if(dead)return;dead=true;lastReason=reason;turns=[];alpha=1;api.status=msg;api.sound(220);api.end(msg)}
 // Reachable free cells only. Avoid occupied segments and obstacles. If the
 // snake temporarily encloses itself, choose a safe free cell reachable from
 // the tail when it moves rather than declaring an artificial defeat.
 function spawnFood(){
  const occupied=new Set(body.map(p=>id(p.x,p.y))),front=body[0],seen=new Set(),queue=[front],free=[];
  for(let i=0;i<queue.length;i++){const p=queue[i],k=id(p.x,p.y);if(seen.has(k))continue;seen.add(k);
   if(!same(p,front)&&(occupied.has(k)||blocked.has(k)))continue;
   if(!same(p,front))free.push(p);
   for(const dir of Object.values(DIRS)){const next=move(p,dir,a.wrap);if(next&&!seen.has(id(next.x,next.y)))queue.push(next)}
  }
  if(!free.length)for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!occupied.has(id(x,y))&&!blocked.has(id(x,y)))free.push({x,y});
  if(!free.length){finish('cleared','Board complete! You win!');return}
  // Favor an approachable range, but never sacrifice reachability.
  const distance=p=>{let x=Math.abs(p.x-front.x),y=Math.abs(p.y-front.y);if(a.wrap){x=Math.min(x,COLS-x);y=Math.min(y,ROWS-y)}return x+y};
  const near=free.filter(p=>distance(p)>=3&&distance(p)<=(a.wrap?10:13));const candidates=near.length?near:free;
  food={...candidates[Math.min(candidates.length-1,Math.floor(Math.random()*candidates.length))]};
 }
 function paint(t=alpha){
  paintGround(g,a,walls);
  if(food)paintApple(g,food,a);
  const positions=body.map((p,i)=>interp(prev[i]||prev.at(-1)||p,p,t,a.wrap));
  // Round connected body follows turns; edge crossings are drawn without
  // strokes across the board. Draw shadow, body, and highlight in that order.
  for(let i=positions.length-1;i>0;i--){const p=positions[i],q=positions[i-1];
   copies(p,a.wrap,(x,y)=>oval(g,x,y+2,8.2,8.2,'#243e3240'));
   copies(p,a.wrap,(x,y)=>oval(g,x,y,8,8,a.body));
   let dx=q.x-p.x,dy=q.y-p.y;if(a.wrap){if(dx>W/2)dx-=W;if(dx<-W/2)dx+=W;if(dy>H/2)dy-=H;if(dy<-H/2)dy+=H}
   if(Math.hypot(dx,dy)<=SIZE*1.6)copies({x:p.x+dx/2,y:p.y+dy/2},a.wrap,(x,y)=>{g.strokeStyle=a.body;g.lineWidth=15;g.lineCap='round';g.beginPath();g.moveTo(x-dx/2,y-dy/2);g.lineTo(x+dx/2,y+dy/2);g.stroke()});
  }
  for(let i=positions.length-1;i>0;i--)copies(positions[i],a.wrap,(x,y)=>oval(g,x-2,y-3,2.7,1.6,a.shine));
  copies(positions[0],a.wrap,(x,y)=>{
   oval(g,x,y+2,9.2,9.2,'#243e3240');oval(g,x,y,9,9,a.head);oval(g,x-d.x*2,y-d.y*2,5.5,5.5,a.shine);
   for(const side of [-1,1]){let ex=x+d.x*3-d.y*side*4,ey=y+d.y*3+d.x*side*4;oval(g,ex,ey,2.6,2.8,'#fff7da');oval(g,ex+d.x*.7,ey+d.y*.7,1.4,1.6,a.eye)}
   oval(g,x+d.x*7,y+d.y*7,1.1,1.1,a.eye);
  });
  // Apple pickup sparkle, bounded to one event and omitted for reduced motion.
  if(effect&&!reducedMotion&&tick-effect.tick<=1){const age=Math.min(1,(tick-effect.tick+t)/1.5),x=effect.x*SIZE+10,y=effect.y*SIZE+10;g.save();g.globalAlpha=1-age;for(let i=0;i<6;i++){const k=i*Math.PI/3;oval(g,x+Math.cos(k)*(5+age*13),y+Math.sin(k)*(5+age*13),2,2,'#f4c66b')}g.restore()}
  if(!ready&&!dead){rounded(g,21,115,258,64,13,a.wrap?'#f7f1ddea':'#1b3734e8');label8('Choose a direction',150,141,17,a.ink);label8('Swipe or use the arrows',150,161,12,a.ink)}
  if(dead&&lastReason!=='cleared'){rounded(g,24,211,252,58,12,a.wrap?'#f7f1ddef':'#1b3734ed');label8('Try another route',150,234,17,a.ink);label8('Play again whenever you like',150,253,11,a.ink)}
  if(score/10>=a.goal){rounded(g,24,207,252,64,12,a.wrap?'#f7f1ddef':'#1b3734ed');label8('Garden cleared!',150,232,19,a.ink);label8(a.goal+' apples collected',150,254,13,a.ink)}
 }
 function draw(){paint(reducedMotion||score/10>=a.goal?1:alpha);metrics()}
 function animate(fraction){if(!ready||dead||score/10>=a.goal)return;alpha=reducedMotion?1:Math.min(1,Math.max(0,fraction)*2.5);paint(alpha)}
 function step(){
  if(dead||!ready||api.paused()||score/10>=a.goal)return;
  tick++;if(turns.length)d=turns.shift();
  const h=move(body[0],d,a.wrap);
  if(!h){finish('edge','Game over — the grove has solid edges. Try again.');return}
  if(blocked.has(id(h.x,h.y))){finish('stone','Game over — steer around the stones. Try again.');return}
  const eat=same(h,food);
  if(body.slice(0,eat?body.length:-1).some(p=>same(p,h))){finish('tail','Game over — watch your tail. Try again.');return}
  prev=body.map(p=>({...p}));alpha=reducedMotion?1:0;body.unshift(h);
  if(eat){score+=10;api.points(10);effect={...food,tick};api.status='Apple '+score/10+' of '+a.goal+' collected!';if(score/10<a.goal)spawnFood()}
  else body.pop();
 }
 function act(key){
  if(dead||api.paused()||score/10>=a.goal)return false;
  const turn=DIRS[key];if(!turn)return false;
  const last=turns.at(-1)||d,dot=turn.x*last.x+turn.y*last.y;
  if(dot<0){if(!ready)api.status='Choose Up, Right or Down to begin.';return false}
  if(turns.length>=2)return false;
  if(dot===0)turns.push({...turn});
  if(!ready){ready=true;api.status='Eat apples and keep moving.';api.sound(420)}
  return true;
 }
 function pointer(type,p,gesture){
  if(type==='move'&&gesture.direction){const accepted=act(gesture.direction);if(accepted){gesture.moved=true;gesture.rebase?.()}}
 }
 api.status='Ready — swipe or tap an arrow to begin.';api.directions();metrics();
 return {draw,animate,step,act,pointer,inspect:()=>({snake:body.map(p=>({...p})),direction:{...d},food:{...food},ready,arena:a.name,goal:a.goal,wrap:a.wrap,obstacles:walls.map(([x,y])=>({x,y})),score,dead,lastReason,queued:turns.map(t=>({...t}))})};
}};
