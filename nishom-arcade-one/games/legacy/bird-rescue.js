import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const rescue = {id:"rescue",title:"Bird Rescue",width:300,height:420,interval:16.666666666666668,guide:"Drag to fly. Collect five chicks and return them to the nest.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const challenge=api.challenge||1,goal=[5,6,8][challenge-1],pickup=[23,23,19][challenge-1];let rescue30={x:245,y:75,tx:245,ty:75,chick:{x:65,y:310},carry:false};function rescueStep30(){const a=rescue30;a.x+=(a.tx-a.x)*.045;a.y+=(a.ty-a.y)*.045;if(!a.carry&&Math.hypot(a.x-a.chick.x,a.y-a.chick.y)<pickup){a.carry=true;tone(660);api.status='Bring the chick home'}if(a.carry&&Math.hypot(a.x-245,a.y-75)<35){a.carry=false;points(10);tone(880);if(score>=goal*10){end('All chicks safely home!')}else{a.chick={x:35+Math.random()*[130,205,230][challenge-1],y:220+Math.random()*130};api.status='Find the next chick'}}draw()}
function bird30(x,y,r,col){ellipse(x,y,r,r*.72,col);ellipse(x+r*.55,y-r*.45,r*.65,r*.65,col);ellipse(x+r*.77,y-r*.58,r*.12,r*.12,'#29271f');g.fillStyle='#d6a65c';g.beginPath();g.moveTo(x+r,y-r*.5);g.lineTo(x+r*1.5,y-r*.25);g.lineTo(x+r,y-r*.12);g.fill();ellipse(x-r*.25,y+r*.1,r*.6,r*.35,'#a87845')}
function draw(){const paused=api.paused();const a=rescue30;paintScene(g,300,420,'rescue','#ded4b6');for(let i=0;i<5;i++){ellipse(i*80,365,85,95,'#9eae80');ellipse(i*80+30,400,70,60,'#657e53')}rect(238,70,12,350,'#806344');ellipse(245,72,35,13,'#8d6947');ellipse(245,66,29,8,'#c1a16d');if(!a.carry)bird30(a.chick.x,a.chick.y,11,'#e4b85e');bird30(a.x,a.y,18,'#b87945');if(a.carry)bird30(a.x,a.y+23,9,'#e4b85e');label8('RESCUED '+score/10+' / '+goal,150,22,14,'#34442f');if(dead)label8('ALL SAFE!',150,180,25,'#34442f')
api.metrics=['Rescued '+score/10+' / '+goal];}
function step(){if(dead)return;rescueStep30();}
function act(k){if(dead)return;const a=rescue30;if(k==='left')a.tx=Math.max(20,a.tx-35);if(k==='right')a.tx=Math.min(280,a.tx+35);if(k==='up')a.ty=Math.max(30,a.ty-35);if(k==='down')a.ty=Math.min(390,a.ty+35);}
function pointer(type,p,a){if(type==='down'||type==='move'){rescue30.tx=Math.max(20,Math.min(280,p.x));rescue30.ty=Math.max(30,Math.min(390,p.y))}}
api.status='Find the first chick';api.directions();

return {draw,step,act,pointer,inspect:()=>({...rescue30,chick:{...rescue30.chick}})};
}};
