import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const snake = {id:"snake",title:"Snake X",width:300,height:480,interval:135,guide:"Swipe or use arrows. Eat apples. Avoid your tail and check the level’s edge rules.",dpad:true,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const challenge=api.challenge||1;let s,d,turns=[],food,ready=false;function spawnFood(){let free=[];for(let y=0;y<24;y++)for(let x=0;x<15;x++)if(!s.some(a=>a.x===x&&a.y===y))free.push({x,y});if(!free.length){end('Board complete! You win!');return}food=free[Math.floor(Math.random()*free.length)]}
function draw(){const paused=api.paused();paintScene(g,300,480,'snake','#173a32');for(let x=0;x<15;x++)for(let y=0;y<24;y++)rr(x*20+1,y*20+1,18,18,3,(x+y)%2?'#245144':'#285b4a');if(food)api.apple(food.x*20+10,food.y*20+10);s.forEach((a,i)=>{rr(a.x*20+1,a.y*20+1,18,18,6,i?'#73c94d':'#b8f575');if(!i){ellipse(a.x*20+7,a.y*20+7,2,3,'#18382b');ellipse(a.x*20+13,a.y*20+7,2,3,'#18382b')}})
api.metrics=['Length '+s.length,challenge===3?'Solid edges':'Wraparound ON'];}
function step(){if(dead)return;if(!ready)return;tick++;if(turns.length)d=turns.shift();let rawX=s[0].x+d.x,rawY=s[0].y+d.y;if(challenge===3&&(rawX<0||rawX>=15||rawY<0||rawY>=24)){end();return}let h={x:(rawX+15)%15,y:(rawY+24)%24};let eat=h.x===food.x&&h.y===food.y;if(s.slice(0,eat?s.length:-1).some(a=>a.x===h.x&&a.y===h.y)){end();return}s.unshift(h);if(eat){points(10);spawnFood()}else s.pop()}
function act(k){if(dead)return;let a={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}}[k];if(!a)return;const last=turns.at(-1)||d,alignment=a.x*last.x+a.y*last.y;if(alignment<0){if(!ready)api.status='Choose Up, Right or Down to begin.';return}if(turns.length>=2)return;if(alignment===0)turns.push(a);ready=true;api.status='Eat apples and keep moving.'}
function pointer(type,p,a){if(type==='move'&&!a.moved&&a.direction){a.moved=true;act(a.direction)}}
s=[{x:7,y:12},{x:6,y:12},{x:5,y:12}];d={x:1,y:0};if(challenge===1)food={x:9,y:12};else spawnFood();api.status='Ready — swipe or tap an arrow to begin.';
api.directions();
return {draw,step,act,pointer,inspect:()=>({snake:s.map(x=>({...x})),direction:{...d},food:{...food},ready})};
}};
