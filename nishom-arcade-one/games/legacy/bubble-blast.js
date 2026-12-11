import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const bubble = {id:"bubble",title:"Bubble Blast",width:300,height:420,interval:20,guide:"Drag to aim, release to shoot. Match three connected bubbles with the same colour and symbol.",dpad:false,create(api){
const {g,ellipse}=api;let score=0,dead=false;
function points(n){score+=n;api.points(n)}
function end(msg){dead=true;aim=null;shot=null;api.end(msg)}
const challenge=api.challenge||1,target=[120,240,360][challenge-1],startBubbles=30+10*challenge;
let grid8=Array(120).fill(-1),shot=null,nextColor=0,combo=0,aim=null,preview=null,lastLanding=null;
const bc=['#ff627f','#54c8f5','#ffd24f','#79dc80','#ba92ff'],symbols=['●','+','◆','▲','★'];
function bx(i){return 15+i%10*30}
function by(i){return 20+Math.floor(i/10)*29}
function neighbors8(i){return [i%10?i-1:-1,i%10<9?i+1:-1,i-10,i+10].filter(j=>j>=0&&j<grid8.length)}
function bubbleArt(x,y,v){ellipse(x,y,13,13,bc[v]);ellipse(x-4,y-5,4,3,'#ffffffaa');g.strokeStyle='#ffffff55';g.stroke();g.save();g.fillStyle='#182536';g.font='bold 13px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(symbols[v],x,y+1);g.restore()}
function makeShot(p){const dx=Math.max(0,Math.min(300,p.x))-150,dy=Math.min(-65,p.y-390),len=Math.hypot(dx,dy);return{x:150,y:390,vx:dx/len*7,vy:dy/len*7,col:nextColor}}
function advance(s){s.x+=s.vx;s.y+=s.vy;if(s.x<14){s.x=28-s.x;s.vx*=-1}else if(s.x>286){s.x=572-s.x;s.vx*=-1}}
/* Use exactly the same motion, collision and landing rules for the visual aim and live shot. */
function landing(s){
 const hits=[];grid8.forEach((v,i)=>{if(v>=0&&Math.hypot(bx(i)-s.x,by(i)-s.y)<27)hits.push(i)});
 if(!hits.length&&s.y>=20)return null;
 const free=[...new Set(hits.length?hits.flatMap(neighbors8):Array.from({length:10},(_,i)=>i))].filter(i=>grid8[i]<0);
 free.sort((a,b)=>Math.hypot(bx(a)-s.x,by(a)-s.y)-Math.hypot(bx(b)-s.x,by(b)-s.y));
 return free.length?free[0]:-1;
}
function setAim(p){aim=p;preview=null;if(!p||shot||dead)return;const s=makeShot(p),path=[{x:s.x,y:s.y}];let dest=null;for(let i=0;i<160;i++){advance(s);path.push({x:s.x,y:s.y});dest=landing(s);if(dest!==null)break}preview={path,dest}}
function shoot(p){if(!shot&&!dead){shot=makeShot(p);setAim(null);api.sound(320);api.status='Bubble launched!'}}
function refill(){for(let j=0;j<startBubbles;j++)grid8[j]=Math.floor(Math.random()*5);const i=startBubbles-6;grid8[i]=grid8[i+1];nextColor=grid8[i]}
function availableColors(){const exposed=grid8.filter((v,i)=>v>=0&&neighbors8(i).some(j=>grid8[j]<0));return [...new Set(exposed.length?exposed:grid8.filter(v=>v>=0))]}
function draw(){
 paintScene(g,300,420,'bubble','#20334f');grid8.forEach((v,i)=>{if(v>=0)bubbleArt(bx(i),by(i),v)});
 g.strokeStyle='#f8d475';g.setLineDash([5,5]);g.beginPath();g.moveTo(0,350);g.lineTo(300,350);g.stroke();g.setLineDash([]);
 if(preview&&!shot){g.strokeStyle='#f8d475';g.setLineDash([4,5]);g.beginPath();preview.path.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.setLineDash([]);if(preview.dest>=0){g.beginPath();g.arc(bx(preview.dest),by(preview.dest),13,0,Math.PI*2);g.stroke()}}
 bubbleArt(150,390,nextColor);if(shot)bubbleArt(shot.x,shot.y,shot.col);
 api.metrics=['Need '+Math.max(0,target-score),'Bubbles '+grid8.filter(v=>v>=0).length,'Cleared boards '+combo];
}
function step(){
 if(dead||!shot)return;advance(shot);let i=landing(shot);if(i===null)return;lastLanding=i;
 if(i<0){end('No space for another bubble — try again.');return}
 const col=shot.col;shot=null;grid8[i]=col;let group=new Set([i]),q=[i];
 while(q.length){for(let j of neighbors8(q.pop()))if(grid8[j]===col&&!group.has(j)){group.add(j);q.push(j)}}
 if(group.size>=3){group.forEach(j=>grid8[j]=-1);points(group.size*10);let connected=new Set(),queue=[];for(let j=0;j<10;j++)if(grid8[j]>=0){connected.add(j);queue.push(j)}while(queue.length){for(let j of neighbors8(queue.pop()))if(grid8[j]>=0&&!connected.has(j)){connected.add(j);queue.push(j)}}grid8.forEach((v,j)=>{if(v>=0&&!connected.has(j)){grid8[j]=-1;points(10)}});api.status='Great match! Aim for the next group.'}
 else api.status='That bubble is in place. Match three with the same symbol.';
 if(api.challenge&&score>=target){end('Bubble goal complete!');return}
 if(!grid8.some(v=>v>=0)){combo++;refill();api.status='Board cleared! A fresh one is ready.';return}
 if(grid8.slice(110).some(v=>v>=0)){end('Bubbles reached the line — try again.');return}
 const available=availableColors();nextColor=available[Math.floor(Math.random()*available.length)]??0;
}
function act(k){if(dead||shot)return;const p=aim||{x:150,y:200};if(k==='left'||k==='right')setAim({x:Math.max(15,Math.min(285,p.x+(k==='left'?-25:25))),y:p.y});if(k==='up'||k==='fire')shoot(p)}
function pointer(type,p,a){if(type==='down'||type==='move')setAim(p);if(type==='up')shoot(p);if(type==='cancel')setAim(null)}
refill();api.status='Aim then release. Follow the dotted guide.';api.control('Aim left','left');api.control('Shoot','up');api.control('Aim right','right');
return {draw,step,act,pointer,inspect:()=>({grid:grid8.slice(),shot:shot&&{...shot},nextColor,combo,preview:preview&&{dest:preview.dest,path:preview.path.map(p=>({...p}))},score,dead,lastLanding})};
}};
