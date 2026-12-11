import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const pong = {id:"pong",title:"Pong",width:300,height:420,interval:8.333333333333334,guide:"Drag your paddle. Reach the selected match target.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const challenge=api.challenge||1,winAt=challenge===3?9:7,aiStep=[.55,.73,.86][challenge-1];let ready=false,P26={x:150,y:210,vx:90,vy:170,p:150,ai:150,you:0,cpu:0};function pong26(){let p=P26;p.aiTick=(p.aiTick||0)+1;if(p.aiTick%36===1)p.aiTarget=p.vy<0?p.x+Math.sin(p.aiTick*.19)*65:150;p.ai+=Math.max(-aiStep,Math.min(aiStep,(p.aiTarget??150)-p.ai));p.ai=Math.max(35,Math.min(265,p.ai));const oldY=p.y,oldX=p.x;p.x+=p.vx/120;p.y+=p.vy/120;if(p.x<6||p.x>294){p.x=Math.max(6,Math.min(294,p.x));p.vx=-p.vx}if(p.vy>0&&oldY<=369&&p.y>=369){const contact=oldX+(p.x-oldX)*(369-oldY)/(p.y-oldY);if(Math.abs(contact-p.p)<=41){p.x=contact;p.y=368;p.vy=-Math.min(350,p.vy+9);const aim=(contact-p.p)*5;p.vx=Math.abs(aim)<42?42*(Math.sign(aim)||Math.sign(p.vx)||1):aim;tone(420)}}else if(p.vy<0&&oldY>=51&&p.y<=51){const contact=oldX+(p.x-oldX)*(51-oldY)/(p.y-oldY);if(Math.abs(contact-p.ai)<=41){p.x=contact;p.y=52;p.vy=Math.abs(p.vy);const aim=(contact-p.ai)*4;p.vx=Math.abs(aim)<42?42*(Math.sign(aim)||Math.sign(p.vx)||1):aim;tone(260)}}if(p.y<0||p.y>420){if(p.y<0){p.you++;points(1)}else p.cpu++;p.x=150;p.y=210;p.vx=(p.you+p.cpu)%2?-90:90;p.vy=(p.you+p.cpu)%2?-170:170;if(p.you>=winAt||p.cpu>=winAt){end(p.you>=winAt?'You win!':'Good game!')}}}
function draw(){const paused=api.paused();paintScene(g,300,420,'pong','#242921');let p=P26;for(let i=0;i<300;i+=20)rect(i,209,10,2,'#827b68');rr(p.ai-35,35,70,10,4,'#b82e39');rr(p.p-35,375,70,10,4,'#87ad78');ellipse(p.x,p.y,6,6,'#ede5d5');label8(p.cpu+'  •  '+p.you,150,195,24)
api.metrics=['You '+P26.you,'Opponent '+P26.cpu];}
function step(){if(dead||!ready)return;pong26();}
function act(k){if(dead||!['left','right','up'].includes(k))return;ready=true;api.status='First to '+winAt+' points';P26.p=Math.max(35,Math.min(265,P26.p+(k==='left'?-24:k==='right'?24:0)));}
function pointer(type,p,a){if(type==='down'||type==='move'){ready=true;api.status='First to '+winAt+' points';P26.p=Math.max(35,Math.min(265,p.x))}}
api.status='Ready — drag your paddle or use an arrow';
api.control('←','left');api.control('→','right');
return {draw,step,act,pointer,inspect:()=>({...P26,ready})};
}};
