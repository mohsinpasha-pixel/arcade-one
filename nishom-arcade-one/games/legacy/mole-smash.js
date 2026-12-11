import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const mole = {id:"mole",title:"Mole Smash",width:300,height:420,interval:20,guide:"Tap the friendly moles before they hide. Avoid the red × decoys. Keyboard: arrows choose a hole, Space taps it.",dpad:false,create(api){
const {g,ellipse,label8}=api;const challenge=api.challenge||1,goal=[80,120,140][challenge-1],duration=30;
let score=0,dead=false,tick=0,activeHole=4,decoy=false,clock=duration,hits=0,cursor=4,keyboard=false,ready=false,nextSpawn=[48,43,38][challenge-1],lastHole=4,popup=null;
function end(msg){if(dead)return;dead=true;api.end(msg)}
function begin(){if(!ready){ready=true;api.status='Tap the friendly moles — avoid red × decoys.'}}
function roundWindow(){return Math.max(22,[48,43,38][challenge-1]-Math.floor(score/40)*3)}
function center(i){return{x:55+i%3*95,y:105+Math.floor(i/3)*100}}
function draw(){
 paintScene(g,300,420,'mole','#20334f');
 for(let i=0;i<9;i++){
  const {x,y}=center(i);ellipse(x,y+15,39,19,'#536b53');ellipse(x,y+10,32,13,'#101a25');
  if(i===activeHole){ellipse(x,y-5,27,31,decoy?'#dc5a64':'#bb855b');ellipse(x-12,y-12,4,5,'#18232f');ellipse(x+12,y-12,4,5,'#18232f');ellipse(x,y+1,7,5,'#f5b3a0');label8(decoy?'×':'•',x,y+17,17)}
 }
 if(popup){g.save();g.globalAlpha=popup.life/24;label8(popup.text,popup.x,popup.y-38-(24-popup.life)*.6,17,popup.text==='+10'?'#ffe4a9':'#f5aeb0');g.restore()}
 if(keyboard){g.strokeStyle='#e9cf8c';g.lineWidth=2;g.strokeRect(18+cursor%3*95,60+Math.floor(cursor/3)*100,74,80)}
 api.metrics=['Time '+clock+'s','Score '+score+'/'+goal,'Hits '+hits];
}
function step(){
 if(dead||!ready)return;
 tick++;clock=Math.max(0,duration-Math.floor(tick/50));
 // Stable dwell windows independent of modulo/tick phase or score changes.
 if(tick>=nextSpawn){
  activeHole=Math.floor(Math.random()*9);if(activeHole===lastHole)activeHole=(activeHole+1)%9;lastHole=activeHole;
  decoy=tick>150&&Math.random()<[.2,.28,.34][challenge-1];nextSpawn=tick+roundWindow();
 }
 if(popup&&!--popup.life)popup=null;
 if(!clock)end('Time is up — '+score+' of '+goal+' points. Try again!');
}
function act(k){
 if(dead||!['left','right','up','down','fire'].includes(k))return;
 begin();keyboard=true;
 if(k==='fire'){if(cursor===activeHole)hit(center(cursor));return}
 const col=cursor%3,row=Math.floor(cursor/3),dx=k==='left'?-1:k==='right'?1:0,dy=k==='up'?-1:k==='down'?1:0;
 cursor=Math.max(0,Math.min(2,row+dy))*3+Math.max(0,Math.min(2,col+dx));
}
function hit(p){
 if(activeHole<0)return;
 const {x,y}=center(activeHole);
 if(Math.hypot(p.x-x,p.y-y)>=40)return;
 const delta=decoy?-Math.min(5,score):10;
 if(!decoy)hits++;
 score+=delta;api.points(delta);api.sound(decoy?180:650);popup={x,y,text:decoy?(delta<0?'−'+(-delta):'Watch out!'):'+10',life:24};
 api.status=decoy?'That was a decoy. Look for a friendly mole!':'Great hit! '+score+' / '+goal;
 activeHole=-1;nextSpawn=tick+8;
 if(score>=goal)end('Level complete! '+score+' points.');
}
function pointer(type,p){if(dead||type!=='down')return;begin();keyboard=false;hit(p)}
api.status='Tap the first mole to start';
return {draw,step,act,pointer,inspect:()=>({activeHole,decoy,clock,hits,score,cursor,ready,nextSpawn,goal})};
}};
