import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const wing = {id:"wing",title:"Flippy",width:300,height:480,interval:20,guide:"Tap the sky or FLAP to fly through gaps.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const level=(api.challenge||1)-1,gap=[84,72,60][level],drift=[65,90,115][level];let bird={y:220,v:0},pipes=[{x:320,y:220,passed:false}],ready=false;function flippyArt(x,y){g.save();g.globalAlpha=1;g.translate(x,y);g.rotate(Math.max(-.35,Math.min(.45,bird.v*.05)));ellipse(-5,0,19,14,'#efc354');ellipse(8,-8,12,12,'#efc354');ellipse(-8,3+Math.sin(tick*.6)*4,11,7,'#d69a35');ellipse(12,-10,6,7,'#fff');ellipse(14,-10,3,4,'#29312a');g.fillStyle='#d69a35';g.beginPath();g.moveTo(18,-6);g.lineTo(28,0);g.lineTo(18,4);g.fill();g.restore()}
function draw(){const paused=api.paused();paintScene(g,300,480,'wing','#bce5f7');pipes.forEach(p=>{for(let [y,h] of [[0,p.y-gap],[p.y+gap,480-p.y-gap]]){rect(p.x,y,48,h,'#27895b');rr(p.x-2,y===0?h-12:y,52,12,3,'#2b9d65');}});flippyArt(78,bird.y);
api.metrics=['Gates '+score+' / '+[5,8,12][level]];}
function step(){if(dead)return;if(!ready)return;tick++;bird.v+=.32;bird.y+=bird.v;if(bird.y<10||bird.y>470){end('Game over — stay in the sky. Try again.');return}for(let p of pipes){p.x-=2.4;if(p.x-2<100&&p.x+50>62&&(bird.y-12<p.y-gap||bird.y+12>p.y+gap)){end('Game over — avoid the gate edges. Try again.');return}if(p.x+50<=62&&!p.passed){p.passed=true;points(1)}}if(pipes.at(-1).x<145){const prior=pipes.at(-1);pipes.push({x:320,y:Math.max(110,Math.min(370,prior.y+(Math.random()*2-1)*drift)),passed:false})};pipes=pipes.filter(p=>p.x>-50)}
function act(k){if(dead||k!=='up')return;ready=true;bird.v=-5.5;api.status='Fly through each opening.';tone(350);}
function pointer(type,p,a){if(type==='down')act('up')}
api.status='Ready — tap FLAP to begin.';
api.control('FLAP','up');
return {draw,step,act,pointer,inspect:()=>({bird:{...bird},pipes:pipes.map(p=>({...p})),gap,score,ready,dead})};
}};
