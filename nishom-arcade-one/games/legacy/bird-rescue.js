import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const rescue = {id:"rescue",title:"Bird Rescue",width:300,height:420,interval:16.666666666666668,guide:"Tap or drag to fly to a chick, then fly back to the nest. Use the arrow buttons or keyboard if you prefer.",dpad:false,create(api){
const {g,rect,ellipse,label8}=api;
const challenge=api.challenge||1,goal=[5,6,8][challenge-1],pickup=[23,23,19][challenge-1],nest={x:245,y:75};
let score=0,dead=false,tick=0,homeFlash=0;
const a={x:nest.x,y:nest.y,tx:nest.x,ty:nest.y,chick:{x:65,y:310},carry:false};
function end(){if(dead)return;dead=true;api.end('All '+goal+' chicks safely home!')}
function step(){
 if(dead)return;tick++;
 const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
 // Arrive precisely at the chosen point; never drift asymptotically or overshoot.
 if(d){const speed=Math.min(d,11,2.2+d*.035);a.x+=dx/d*speed;a.y+=dy/d*speed}
 if(!a.carry&&Math.hypot(a.x-a.chick.x,a.y-a.chick.y)<pickup){a.carry=true;api.sound(660);api.status='Chick aboard! Fly to the highlighted nest.'}
 if(a.carry&&Math.hypot(a.x-nest.x,a.y-nest.y)<35){
  a.carry=false;score+=10;api.points(10);api.sound(880);homeFlash=40;
  if(score>=goal*10)end();
  else{a.chick={x:35+Math.random()*[130,205,230][challenge-1],y:220+Math.random()*130};api.status='Safe! Find chick '+(score/10+1)+' of '+goal+'.'}
 }
 if(homeFlash>0)homeFlash--;
}
function bird(x,y,r,col,fly=false){
 ellipse(x,y,r,r*.72,col);ellipse(x+r*.55,y-r*.45,r*.65,r*.65,col);ellipse(x+r*.77,y-r*.58,r*.12,r*.12,'#29271f');
 g.fillStyle='#d6a65c';g.beginPath();g.moveTo(x+r,y-r*.5);g.lineTo(x+r*1.5,y-r*.25);g.lineTo(x+r,y-r*.12);g.fill();
 g.save();g.translate(x-r*.25,y+r*.1);g.rotate(fly?Math.sin(tick*.22)*.45:0);ellipse(0,0,r*.6,r*.35,'#a87845');g.restore()
}
function ring(x,y,r,col){g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
function draw(){
 paintScene(g,300,420,'rescue','#ded4b6');
 for(let i=0;i<5;i++){ellipse(i*80,365,85,95,'#9eae80');ellipse(i*80+30,400,70,60,'#657e53')}
 rect(238,70,12,350,'#806344');ellipse(nest.x,72,35,13,'#8d6947');ellipse(nest.x,66,29,8,'#c1a16d');
 if(score)for(let i=0;i<Math.min(score/10,8);i++){const x=nest.x-21+(i%4)*13;ellipse(x,63+Math.floor(i/4)*8,5,5,'#e4b85e')}
 if(!dead){
  const target=a.carry?nest:a.chick;
  ring(target.x,target.y,a.carry?38:25,'#45664e');
  const markerY=target.y-(a.carry?41:29);label8(a.carry?'HOME':'CHICK',target.x,markerY,12,'#34442f');
 }
 if(!a.carry&&!dead)bird(a.chick.x,a.chick.y,11,'#e4b85e');
 bird(a.x,a.y,18,'#b87945',Math.hypot(a.x-a.tx,a.y-a.ty)>2);
 if(a.carry)bird(a.x,a.y+23,9,'#e4b85e');
 if(homeFlash){g.save();g.globalAlpha=homeFlash/40;label8('+1 safe!',Math.min(nest.x,235),nest.y-50-(40-homeFlash)*.3,16,'#34442f');g.restore()}
 label8('RESCUED '+score/10+' / '+goal,150,22,14,'#34442f');
 if(dead)label8('ALL SAFE!',150,180,25,'#34442f');
 api.metrics=['Rescued '+score/10+' / '+goal,dead?'All safe!':a.carry?'Chick aboard':'Find a chick'];
}
function act(k){if(dead)return;if(k==='left')a.tx=Math.max(20,a.tx-35);if(k==='right')a.tx=Math.min(280,a.tx+35);if(k==='up')a.ty=Math.max(30,a.ty-35);if(k==='down')a.ty=Math.min(390,a.ty+35)}
function pointer(type,p){if(dead)return;if(type==='down'||type==='move'){a.tx=Math.max(20,Math.min(280,p.x));a.ty=Math.max(30,Math.min(390,p.y))}}
api.status='Fly to the highlighted chick';api.directions();
return {draw,step,act,pointer,inspect:()=>({...a,score,goal,chick:{...a.chick}})};
}};
