import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const fruit = {id:"fruit",title:"Fruit Slash",width:300,height:420,interval:20,guide:"Swipe through flying fruit. Avoid bombs; five misses ends the run.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const maxMiss=[5,4,3][(api.challenge||1)-1];let objects=[],particles=[],miss=0,combo=0,ready=false;function slice17(a,b){let dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;for(const o of objects){let t=l?Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/l)):0;if(!o.gone&&Math.hypot(o.x-a.x-t*dx,o.y-a.y-t*dy)<29){o.gone=true;if(o.bomb){end();tone(120);break}points(10);particles.push({x:o.x,y:o.y,life:30});combo++}}objects=objects.filter(o=>!o.gone)}
function draw(){const paused=api.paused();paintScene(g,300,420,'fruit','#20334f');for(let o of objects)api.fruit(o,o.x,o.y,44);for(let p of particles)label8('+10',p.x,p.y-(30-p.life),18,'#ffdf70');api.metrics=['Missed '+miss+'/'+maxMiss,'Sliced '+combo]
}
function step(){if(dead||!ready)return;tick++;if(tick%45===1)objects.push({x:40+Math.random()*220,y:450,vx:(Math.random()-.5)*3,vy:-10-Math.random()*4,bomb:tick>150&&Math.random()<.16,e:Math.random()<.5?'🍉':['🍊','🍓','🥝','🍍'][Math.floor(Math.random()*4)]});for(let o of objects){o.x+=o.vx;if(o.x<23||o.x>277){o.x=Math.max(23,Math.min(277,o.x));o.vx=-o.vx}o.y+=o.vy;o.vy+=.19;if(o.y>465&&o.vy>0){o.gone=true;if(!o.bomb)miss++}}objects=objects.filter(o=>!o.gone);if(miss>=maxMiss)end();particles=particles.filter(p=>--p.life>0);}
function act(k){if(dead)return;}
function pointer(type,p,a){if(type==='down'){ready=true;api.status='Swipe to slice fruit';slice17(p,p)};if(type==='move'||type==='up')slice17(a.last,p)}
api.status='Tap the board to begin';

return {draw,step,act,pointer,inspect:()=>({objects:objects.map(o=>({...o})),miss,combo})};
}};
