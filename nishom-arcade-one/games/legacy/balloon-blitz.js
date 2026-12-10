import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const balloon = {id:"balloon",title:"Balloon Blitz",width:300,height:420,interval:16.666666666666668,guide:"Drag to aim the bow. Release to shoot. Pop balloons with 15 arrows.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
let arch33={y:210,angle:0,left:[15,13,12][(api.challenge||1)-1],t:0,balls:[{x:210,y:260,r:22,col:'#b82e39'},{x:155,y:340,r:19,col:'#729b77'}],arrows:[]};function aim33(p){let a=arch33;let angle=Math.atan2(p.y-a.y,Math.max(25,p.x-35));a.angle=Math.max(-1.15,Math.min(1.15,angle));}
function fire33(){let a=arch33;if(!a.left||dead||api.paused())return;a.left--;a.arrows.push({x:35,y:a.y,vx:Math.cos(a.angle)*7,vy:Math.sin(a.angle)*7});tone(440)}
function hit33(old,q,b){return segmentCircle({x:old.x,y:(old.y-b.y-.85)/1.15},{x:q.x,y:(q.y-b.y)/1.15},{x:b.x,y:0},b.r)}
function step33(){let a=arch33;a.t++;if(a.t%65===1)a.balls.push({x:110+Math.random()*165,y:450,r:16+Math.random()*8,col:['#b82e39','#729b77','#d6a65c','#a986a0'][a.t%4]});for(let b of a.balls)b.y-=.85;for(let q of a.arrows){let old={x:q.x,y:q.y};q.x+=q.vx;q.y+=q.vy;q.vy+=.045;for(let b of a.balls)if(!b.hit&&hit33(old,q,b)){b.hit=true;q.hit=true;points(10);tone(760);break}}a.balls=a.balls.filter(b=>!b.hit&&b.y>-30);a.arrows=a.arrows.filter(q=>!q.hit&&q.x<330&&q.y<450&&q.y>-50);if(!a.left&&!a.arrows.length){end('Well played! Try again?')}draw()}
function draw(){const paused=api.paused();let a=arch33;paintScene(g,300,420,'balloon','#e9dfc3');for(let i=0;i<5;i++)ellipse(i*80,430,75,50,'#a3b18a');for(let b of a.balls){g.strokeStyle='#8a8069';g.beginPath();g.moveTo(b.x,b.y+b.r);g.lineTo(b.x-4,b.y+b.r+22);g.stroke();ellipse(b.x,b.y,b.r,b.r*1.15,b.col);ellipse(b.x-6,b.y-8,4,7,'#ffffff88')}g.save();g.translate(35,a.y);g.rotate(a.angle);g.strokeStyle='#865d39';g.lineWidth=5;g.beginPath();g.arc(-20,0,36,-.95,.95);g.stroke();g.strokeStyle='#594b36';g.lineWidth=1.5;g.beginPath();g.moveTo(1,-29);g.lineTo(-9,0);g.lineTo(1,29);g.stroke();g.restore();g.save();g.fillStyle='#594b36';for(let n=2;n<=45;n+=3){const x=35+Math.cos(a.angle)*7*n,y=a.y+Math.sin(a.angle)*7*n+.045*n*(n-1)/2;if(x>299||y<0||y>419)break;ellipse(x,y,1.8,1.8,'#594b36')}g.restore();for(let q of a.arrows){g.save();g.translate(q.x,q.y);g.rotate(Math.atan2(q.vy,q.vx));g.strokeStyle='#68482f';g.lineWidth=2;g.beginPath();g.moveTo(-18,0);g.lineTo(0,0);g.lineTo(-5,-4);g.moveTo(0,0);g.lineTo(-5,4);g.stroke();g.restore()}api.metrics='Arrows remaining: '+a.left;if(dead)label8('WELL PLAYED!',150,170,22,'#34442f')
}
function step(){if(dead)return;step33();}
function act(k){if(dead)return;if(k==='up')arch33.angle=Math.max(-1.15,arch33.angle-.12);if(k==='down')arch33.angle=Math.min(1.15,arch33.angle+.12);if(k==='fire')fire33();}
function pointer(type,p,a){if(type==='down'||type==='move')aim33(p);if(type==='up'){aim33(p);fire33()}}
api.status='Aim and release';
api.control('Aim up','up');api.control('Fire','fire');api.control('Aim down','down');
return {draw,step,act,pointer,inspect:()=>({...arch33,balls:arch33.balls.map(q=>({...q})),arrows:arch33.arrows.map(q=>({...q}))}),hit33};
}};
