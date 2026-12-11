import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const brick = {id:"brick",title:"Brick Barrage",width:300,height:420,interval:8.333333333333334,guide:"Drag the paddle. Launch the ball and break every brick. Three lives.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const B={p:150,x:150,y:345,vx:110,vy:-200,lives:3,level:api.challenge||1,ready:false,bricks:[]};
const halfPaddle=()=>B.level===1?42:36;function rackB(){B.bricks=[];const starter=B.level===1,cols=starter?6:7,rows=starter?3:Math.min(6,3+B.level);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(starter||(i+j+B.level)%5!==0)B.bricks.push({x:starter?6+i*48:10+i*40,y:30+j*22,w:starter?44:36,h:16,row:j,col:i,alive:true})}
function serveB(){B.x=B.p;B.y=345;B.vx=105+B.level*8;B.vy=-190-B.level*12;B.ready=false}
function moveB(x){B.p=Math.max(halfPaddle(),Math.min(300-halfPaddle(),x));if(!B.ready)B.x=B.p}
function stepB(dt,award){if(!B.ready)return;const ox=B.x,oy=B.y;B.x+=B.vx*dt;B.y+=B.vy*dt;if(B.x<6){B.x=6;B.vx=Math.abs(B.vx)}if(B.x>294){B.x=294;B.vx=-Math.abs(B.vx)}if(B.y<6){B.y=6;B.vy=Math.abs(B.vy)}if(B.vy>0&&oy<=360&&B.y>=360){const contact=ox+(B.x-ox)*(360-oy)/(B.y-oy);if(Math.abs(contact-B.p)<=halfPaddle()+6){B.x=contact;B.y=360;let angle=Math.max(-1,Math.min(1,(contact-B.p)/halfPaddle()))*1.05;if(Math.abs(angle)<.04)angle=.04*(Math.sign(angle)||Math.sign(B.vx)||1);const speed=Math.min(420,Math.hypot(B.vx,B.vy)+3);B.vx=Math.sin(angle)*speed;B.vy=-Math.cos(angle)*speed}}for(const b of B.bricks){if(!b.alive||B.x+6<b.x||B.x-6>b.x+b.w||B.y+6<b.y||B.y-6>b.y+b.h)continue;b.alive=false;award(10);if(oy+6<=b.y||oy-6>=b.y+b.h){B.vy=-B.vy;B.y=oy}else{B.vx=-B.vx;B.x=ox}break}if(B.y>410){B.lives--;serveB();return B.lives?'lost':'over'}if(B.bricks.every(b=>!b.alive)){if(api.challenge)return 'clear';B.level++;rackB();serveB();return 'level'}}
function draw(){const paused=api.paused();paintScene(g,300,420,'brick','#35443e');const colors=['#141a18','#f5f3ed','#287653','#b82e39'];for(const b of B.bricks)if(b.alive){rr(b.x,b.y,b.w,b.h,4,colors[(b.col+b.row*3+Math.floor(b.row/2)+B.level-1)%4]);g.strokeStyle='#ffffff55';g.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1)}rr(B.p-halfPaddle(),366,halfPaddle()*2,11,5,'#f5f3ed');ellipse(B.x,B.y,6,6,'#fff3cb');label8('LEVEL '+B.level+'   •   LIVES '+B.lives,150,18,12);if(paused||dead||!B.ready){rr(35,185,230,48,10,'#141a18ee');label8(dead?'GAME OVER':paused?'PAUSED':'READY TO LAUNCH',150,214,17)}
api.metrics=['Level '+B.level,'Lives '+B.lives];}
function step(){if(dead)return;const result=stepB(1/120,n=>{points(n);tone(660)});if(result==='over')end();else if(result==='clear')end('Brick rack cleared!');else if(result)api.status=result==='level'?'Level cleared — launch again':'Ball lost — launch again';}
function act(k){if(dead)return;if(k==='left')moveB(B.p-20);if(k==='right')moveB(B.p+20);if(k==='up'&&!B.ready){B.ready=true;api.status='Aim the return with the paddle edges; keep the ball in play.'}}
function pointer(type,p,a){if(type==='down'||type==='move')moveB(p.x)}
rackB();serveB();api.status='Ready — press Launch';
api.control('←','left');api.control('Launch','up');api.control('→','right');
return {draw,step,act,pointer,inspect:()=>({...B,paddleHalf:halfPaddle(),bricks:B.bricks.map(b=>({...b}))})};
}};
