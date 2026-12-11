import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const fruit = {id:"fruit",title:"Fruit Slash",width:300,height:420,interval:20,guide:"Swipe or tap the flying fruit to slice it. Avoid the round bombs. Use arrows and Space for keyboard slicing.",dpad:false,create(api){
const {g,ellipse,label8}=api;const challenge=api.challenge||1,maxMiss=[5,4,3][challenge-1],goal=[8,12,16][challenge-1];
let score=0,dead=false,tick=0,objects=[],particles=[],miss=0,combo=0,ready=false,blade=null,keyboard=false,cursor={x:150,y:220},launches=0;
function end(msg){if(dead)return;dead=true;api.end(msg)}
function begin(){if(!ready){ready=true;api.status='Slice '+goal+' fruit. Tap or swipe; avoid the bombs.'}}
function hitFraction(a,b,o){
 const x=a.x-o.x,y=a.y-o.y,dx=b.x-a.x,dy=b.y-a.y,r=o.bomb?22:29,c=x*x+y*y-r*r;if(c<=0)return 0;
 const v=dx*dx+dy*dy,d=x*dx+y*dy,disc=d*d-v*c;if(!v||disc<0)return Infinity;
 const t=(-d-Math.sqrt(disc))/v;return t>=0&&t<=1?t:Infinity
}
function slice(a,b){
 if(dead)return;
 blade={a:{...a},b:{...b},life:6};
 const hits=objects.filter(o=>!o.gone).map(o=>({o,t:hitFraction(a,b,o)})).filter(h=>h.t!==Infinity).sort((h,k)=>h.t-k.t);
 for(const {o} of hits){
  o.gone=true;
  if(o.bomb){api.sound(120);end('That was a bomb — try again!');break}
  score+=10;api.points(10);combo++;particles.push({x:o.x,y:o.y,e:o.e,life:30,vx:o.vx});
  api.status='Nice slice! '+combo+' / '+goal;
  if(combo>=goal){end('Level complete! '+goal+' fruit sliced.');break}
 }
 objects=objects.filter(o=>!o.gone);
}
function draw(){
 paintScene(g,300,420,'fruit','#20334f');
 for(const o of objects)api.fruit(o,o.x,o.y,44);
 for(const p of particles){
  const age=30-p.life,d=age*.65,col=p.e==='🍉'?'#d95a58':p.e==='🥝'?'#9ab363':'#ecc078';
  g.save();g.globalAlpha=p.life/30;for(let i=0;i<7;i++){const a=i*2*Math.PI/7;ellipse(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d+age*age*.025,2.5,4,col)}g.restore();
  label8('+10',p.x,p.y-age-16,18,'#ffe4a9');
 }
 if(blade&&blade.life){g.save();g.globalAlpha=blade.life/6;g.strokeStyle='#fff1c5';g.lineCap='round';g.lineWidth=4;g.beginPath();g.moveTo(blade.a.x,blade.a.y);g.lineTo(blade.b.x,blade.b.y);g.stroke();g.restore()}
 if(keyboard){g.strokeStyle='#ffe4a9';g.lineWidth=2;g.beginPath();g.arc(cursor.x,cursor.y,25,0,Math.PI*2);g.stroke()}
 api.metrics=['Missed '+miss+'/'+maxMiss,'Sliced '+combo+'/'+goal];
}
function step(){
 if(dead||!ready)return;
 tick++;
 if(tick%[46,43,40][challenge-1]===1){
  launches++;
  const x=40+Math.random()*220;const bomb=launches>3&&Math.random()<[.12,.16,.19][challenge-1]&&!objects.some(o=>!o.bomb&&Math.abs(o.x-x)<65&&o.y>260);
  // Bound the apex to the visible board: at most ~120 px from the top.
  objects.push({x,y:450,vx:(Math.random()-.5)*3,vy:-10-Math.random()*1.2,bomb,e:Math.random()<.5?'🍉':['🍊','🍓','🥝','🍍'][Math.floor(Math.random()*4)]});
 }
 let missed=false;
 for(const o of objects){
  o.x+=o.vx;if(o.x<23||o.x>277){o.x=Math.max(23,Math.min(277,o.x));o.vx=-o.vx}
  o.y+=o.vy;o.vy+=.19;
  if(o.y>465&&o.vy>0){o.gone=true;if(!o.bomb){miss++;missed=true}}
 }
 objects=objects.filter(o=>!o.gone);
 if(miss>=maxMiss)end('No more misses left — '+combo+' of '+goal+' sliced. Try again!');
 else if(missed)api.status='Watch the next fruit — '+(maxMiss-miss)+' misses left';
 particles=particles.filter(p=>--p.life>0);if(blade&&!--blade.life)blade=null;
}
function act(k){
 if(dead||!['left','right','up','down','fire'].includes(k))return;
 begin();keyboard=true;
 if(k==='fire'){slice(cursor,cursor);return}
 cursor.x=Math.max(25,Math.min(275,cursor.x+(k==='left'?-30:k==='right'?30:0)));
 cursor.y=Math.max(25,Math.min(395,cursor.y+(k==='up'?-30:k==='down'?30:0)));
}
function pointer(type,p,a){
 if(dead)return;
 if(type==='down'){keyboard=false;begin();slice(p,p)}
 if(type==='move'||type==='up')slice(a.last,p);
 if(type==='cancel')blade=null;
}
api.status='Tap the board to begin';
api.control('Slice','fire');
return {draw,step,act,pointer,inspect:()=>({objects:objects.map(o=>({...o})),miss,combo,score,ready,cursor:{...cursor},goal})};
}};
