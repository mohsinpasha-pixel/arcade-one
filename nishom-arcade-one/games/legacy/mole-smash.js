import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const mole = {id:"mole",title:"Mole Smash",width:300,height:420,interval:20,guide:"Tap the moles before they hide. Avoid red decoys.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const challenge=api.challenge||1;let activeHole=4,holes=[false],clock=30,hits=0,cursor=4,keyboard=false,ready=false;
function draw(){const paused=api.paused();paintScene(g,300,420,'mole','#20334f');for(let i=0;i<9;i++){let x=55+i%3*95,y=105+Math.floor(i/3)*100;ellipse(x,y+15,39,19,'#536b53');ellipse(x,y+10,32,13,'#101a25');if(i===activeHole){ellipse(x,y-5,27,31,holes[0]?'#dc5a64':'#bb855b');ellipse(x-12,y-12,4,5,'#18232f');ellipse(x+12,y-12,4,5,'#18232f');ellipse(x,y+1,7,5,'#f5b3a0');label8(holes[0]?'×':'•',x,y+17,17)}}if(keyboard){g.strokeStyle='#e9cf8c';g.lineWidth=2;g.strokeRect(18+cursor%3*95,60+Math.floor(cursor/3)*100,74,80)}api.metrics=['Time '+clock+'s','Hits '+hits]
}
function step(){if(dead||!ready)return;tick++;clock=Math.max(0,30-Math.floor(tick/50));if(tick%Math.max(20,45-Math.floor(score/40))===1){activeHole=Math.floor(Math.random()*9);holes=[tick>150&&Math.random()<[.2,.28,.34][challenge-1]]}if(!clock)end('Time is up! Well played.')}
function act(k){if(dead)return;ready=true;keyboard=true;api.status='Tap the moles — avoid red decoys.';const dx=k==='left'?-1:k==='right'?1:0,dy=k==='up'?-1:k==='down'?1:0;if(k==='fire'){if(cursor===activeHole)pointer('down',{x:55+cursor%3*95,y:105+Math.floor(cursor/3)*100},{});return}cursor=Math.max(0,Math.min(8,cursor+dx+dy*3))}
function pointer(type,p,a){if(type!=='down')return;ready=true;api.status='Tap the moles — avoid red decoys.';if(activeHole<0)return;let hx=55+activeHole%3*95,hy=105+Math.floor(activeHole/3)*100;if(Math.hypot(p.x-hx,p.y-hy)<40){if(!holes[0])hits++;points(holes[0]?-Math.min(5,score):10);activeHole=-1}}
api.status='Tap the first mole to start';

return {draw,step,act,pointer,inspect:()=>({activeHole,decoy:holes[0],clock,hits})};
}};
