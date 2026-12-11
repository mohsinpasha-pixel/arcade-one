import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const balloon = {id:"balloon",title:"Balloon Blitz",width:300,height:420,interval:16.666666666666668,guide:"Drag to aim the bow along the dotted path. Release to shoot, or use Up/Down and Fire. Pop the target number of balloons before your arrows run out.",dpad:false,create(api){
const {g,ellipse,label8,segmentCircle}=api;
const challenge=api.challenge||1,goal=[5,7,9][challenge-1],rise=[.78,.85,.93][challenge-1],gravity=.045;
let score=0,dead=false,ready=false,bursts=[];
const a={y:210,angle:0,left:[15,13,12][challenge-1],t:0,balls:[{x:210,y:260,r:22,col:'#b82e39',anchorUntil:challenge===1?45:0},{x:155,y:340,r:19,col:'#729b77'}],arrows:[]};
function aim(p){a.angle=Math.max(-1.15,Math.min(1.15,Math.atan2(p.y-a.y,Math.max(25,p.x-35))))}
function end(msg){if(dead)return;dead=true;api.end(msg)}
function fire(){
 if(!a.left||dead||api.paused())return;
 ready=true;a.left--;a.arrows.push({x:35,y:a.y,vx:Math.cos(a.angle)*7,vy:Math.sin(a.angle)*7});
 api.status='Pop '+goal+' balloons • '+a.left+' arrows left';api.sound(440)
}
function hit33(old,q,b){return segmentCircle({x:old.x,y:(old.y-(b.previousY??(b.y+rise)))/1.15},{x:q.x,y:(q.y-b.y)/1.15},{x:b.x,y:0},b.r)}
// Elliptical swept intersection, including the balloon's vertical motion. Earlier contact wins.
function hitFraction(old,q,b){
 const x=old.x-b.x,y=(old.y-(b.previousY??(b.y+rise)))/1.15,dx=q.x-old.x,dy=((q.y-b.y)-(old.y-(b.previousY??(b.y+rise))))/1.15;
 const c=x*x+y*y-b.r*b.r;if(c<=0)return 0;
 const v=dx*dx+dy*dy,d=x*dx+y*dy,disc=d*d-v*c;
 if(!v||disc<0)return Infinity;
 const t=(-d-Math.sqrt(disc))/v;return t>=0&&t<=1?t:Infinity
}
function step(){
 if(dead||!ready)return;
 a.t++;
 // Keep targets on the visible stage instead of waiting for balloons below its edge.
 if(a.t%[84,76,68][challenge-1]===24&&a.balls.length<6)
  a.balls.push({x:110+Math.random()*165,y:398,r:16+Math.random()*8,col:['#b82e39','#729b77','#d6a65c','#a986a0'][Math.floor(Math.random()*4)]});
 // Starter's first target waits through the first shot, making direct aim teach the controls.
 for(const b of a.balls){b.previousY=b.y;if(a.t>(b.anchorUntil||0))b.y-=rise}
 for(const q of a.arrows){
  const old={x:q.x,y:q.y};q.x+=q.vx;q.y+=q.vy;q.vy+=gravity;
  const target=a.balls.filter(b=>!b.hit).map(b=>({b,t:hitFraction(old,q,b)})).filter(h=>h.t!==Infinity).sort((h,k)=>h.t-k.t)[0];
  if(target){const b=target.b;b.hit=true;q.hit=true;score+=10;api.points(10);bursts.push({x:b.x,y:b.y,col:b.col,life:24});api.sound(760);
   if(score>=goal*10){end('Level complete! '+goal+' balloons popped.');break}}
 }
 a.balls=a.balls.filter(b=>!b.hit&&b.y>-30);a.arrows=a.arrows.filter(q=>!q.hit&&q.x<330&&q.y<450&&q.y>-50);
 bursts=bursts.filter(b=>--b.life>0);
 if(!dead&&!a.left&&!a.arrows.length)end('Out of arrows — '+score/10+' of '+goal+' balloons popped. Try again!');
}
function draw(){
 paintScene(g,300,420,'balloon','#e9dfc3');
 for(let i=0;i<5;i++)ellipse(i*80,430,75,50,'#a3b18a');
 for(const b of a.balls){g.strokeStyle='#8a8069';g.beginPath();g.moveTo(b.x,b.y+b.r);g.lineTo(b.x-4,b.y+b.r+22);g.stroke();ellipse(b.x,b.y,b.r,b.r*1.15,b.col);ellipse(b.x-6,b.y-8,4,7,'#ffffff88')}
 g.save();g.translate(35,a.y);g.rotate(a.angle);g.strokeStyle='#865d39';g.lineWidth=5;g.beginPath();g.arc(-20,0,36,-.95,.95);g.stroke();g.strokeStyle='#594b36';g.lineWidth=1.5;g.beginPath();g.moveTo(1,-29);g.lineTo(-9,0);g.lineTo(1,29);g.stroke();g.restore();
 if(!dead&&a.left)for(let n=2;n<=45;n+=3){const x=35+Math.cos(a.angle)*7*n,y=a.y+Math.sin(a.angle)*7*n+gravity*n*(n-1)/2;if(x>299||y<0||y>419)break;ellipse(x,y,2,2,'#594b36')}
 for(const q of a.arrows){g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.vy,q.vx));g.strokeStyle='#68482f';g.lineWidth=2;g.beginPath();g.moveTo(-18,0);g.lineTo(0,0);g.lineTo(-5,-4);g.moveTo(0,0);g.lineTo(-5,4);g.stroke();g.restore()}
 for(const b of bursts){const d=(24-b.life)*1.2;g.save();g.globalAlpha=b.life/24;for(let i=0;i<8;i++){const t=i*Math.PI/4;ellipse(b.x+Math.cos(t)*d,b.y+Math.sin(t)*d,3,5,b.col)}g.restore();label8('+10',b.x,b.y-d-15,16,'#34442f')}
 api.metrics=['Popped '+score/10+'/'+goal,'Arrows '+a.left];
}
function act(k){if(dead)return;if(k==='up')a.angle=Math.max(-1.15,a.angle-.12);if(k==='down')a.angle=Math.min(1.15,a.angle+.12);if(k==='fire')fire()}
function pointer(type,p){if(dead)return;if(type==='down'||type==='move')aim(p);if(type==='up'){aim(p);fire()}}
api.status='Aim along the dots, then release to shoot';
api.control('Aim up','up');api.control('Fire','fire');api.control('Aim down','down');
return {draw,step,act,pointer,inspect:()=>({...a,score,ready,goal,balls:a.balls.map(q=>({...q})),arrows:a.arrows.map(q=>({...q}))}),hit33};
}};
