import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const merge = {id:"merge",title:"Merge Mania",width:300,height:300,interval:0,guide:"Swipe to combine matching numbers.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
let goal=[128,256,512][(api.challenge||1)-1],M26=Array(16).fill(0);function mergeLine26(a){let b=a.filter(Boolean),out=[],gain=0;for(let i=0;i<b.length;i++){if(b[i]===b[i+1]){out.push(b[i]*2);gain+=b[i]*2;i++}else out.push(b[i])}while(out.length<4)out.push(0);return {out,gain}}
function spawn26(){let free=M26.map((v,i)=>v? -1:i).filter(i=>i>=0);if(free.length)M26[free[Math.floor(Math.random()*free.length)]]=Math.random()<.9?2:4}
function move26(k){let old=M26.join(),gain=0;for(let j=0;j<4;j++){let ids=Array.from({length:4},(_,i)=>k==='left'?j*4+i:k==='right'?j*4+3-i:k==='up'?i*4+j:(3-i)*4+j);let q=mergeLine26(ids.map(i=>M26[i]));ids.forEach((id,i)=>M26[id]=q.out[i]);gain+=q.gain}
 if(old!==M26.join()){spawn26();if(gain){points(gain);tone(330);api.status='Nice merge! Keep matching equal numbers.'}else api.status='Tiles moved — line up matching numbers.';
 if(Math.max(...M26)>=goal){if(api.challenge){end('Tile goal complete!');return}api.status='Milestone '+goal+' reached! Play on or take a break.';goal*=2;tone(660)}}else api.status='No tiles can move that way. Try another direction.';
 if(M26.every(Boolean)&&!M26.some((v,i)=>(i%4<3&&v===M26[i+1])||(i<12&&v===M26[i+4])))end('Board is full — try again.')}
function draw(){const paused=api.paused();paintScene(g,300,300,'merge','#242921');for(let i=0;i<16;i++){let v=M26[i],x=6+i%4*74,y=6+Math.floor(i/4)*74;rr(x,y,68,68,7,v?['#d6a65c','#92745d','#476d45','#b82e39'][Math.max(0,Math.log2(v)-1)%4]:'#353b32');if(v)label8(String(v),x+34,y+41,24)}
api.metrics=['Largest '+Math.max(...M26),'Next goal '+goal];}
function step(){if(dead)return;}
function act(k){if(dead)return;if(['left','right','up','down'].includes(k))move26(k);}
function pointer(type,p,a){if(type==='up'&&a.direction)act(a.direction)}
spawn26();spawn26();api.status='Swipe or use arrows to combine equal numbers. A new tile appears after each move.';
api.directions();
return {draw,step,act,pointer,inspect:()=>M26.slice()};
}};
