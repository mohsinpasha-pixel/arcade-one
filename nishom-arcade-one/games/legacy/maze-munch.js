import {paintScene} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const maze = {id:"maze",title:"Maze Munch",width:300,height:380,interval:145,guide:"Eat pellets, avoid the vegetables, and use golden pellets for power.",dpad:true,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
const layout=['###############','#o....#.#....o#','#.###.#.#.###.#','#.............#','#.##.#####.##.#','#....#...#....#','####.#.#.#.####','.....#.#.#.....','#.##.......##.#','#....##.##....#','#.##.......##.#','.....#.#.#.....','####.#.#.#.####','#....#...#....#','#.##.#####.##.#','#.............#','#.###.#.#.###.#','#o....#.#....o#','###############'];
const challenge=api.challenge||1;let maze,hero,foes,heading,wanted,lives,stage,power,grace,remaining;
const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
function mazeReset(){maze=layout.map(r=>r.split(''));remaining=maze.flat().filter(v=>v==='.'||v==='o').length;mazeActors()}
function mazeActors(){hero={x:7,y:15};foes=[{x:7,y:8},{x:6,y:8},{x:8,y:8},{x:7,y:10}].slice(0,challenge+1);heading=wanted='left';power=0;grace=12}
function neighbor(a,k){let [dx,dy]=dirs[k],x=(a.x+dx+15)%15,y=a.y+dy;return maze[y]&&maze[y][x]!=='#'?{x,y}:null}
function same(a,b){return a.x===b.x&&a.y===b.y}
function mazeInfo(){api.status=`Lives ${lives} • Level ${stage}${power?' • Power mode!':''} — Swipe or use arrows.`}
function collide(){for(let i=0;i<foes.length;i++)if(!foes[i].respawn&&same(hero,foes[i])){if(power){points(200);foes[i]={x:6+(i%3),y:8,respawn:12}}else if(!grace){lives--;if(!lives){end();return true}mazeActors();return true}}return false}
let ready=false;
function draw(){const paused=api.paused();paintScene(g,300,380,'maze','#10121d');maze.forEach((r,y)=>r.forEach((v,x)=>{if(v==='#'){g.fillStyle='#426747';g.beginPath();g.roundRect(x*20+1,y*20+1,18,18,4);g.fill()}else if(v==='.'||v==='o'){g.fillStyle='#e8c97c';g.beginPath();g.arc(x*20+10,y*20+10,v==='o'?5:2,0,7);g.fill()}}));let angle={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[heading],mouth=.15+Math.abs(Math.sin(tick))* .45;g.fillStyle='#ffd45c';g.beginPath();g.moveTo(hero.x*20+10,hero.y*20+10);g.arc(hero.x*20+10,hero.y*20+10,8,angle+mouth,angle+2*Math.PI-mouth);g.closePath();g.fill();foes.forEach((a,i)=>{let x=a.x*20+10,y=a.y*20+10;g.fillStyle=a.respawn?'#858e9a':power?'#6c86ff':['#ff6584','#65d9ce','#b68aff','#ff9d58'][i];g.beginPath();g.roundRect(x-8,y-8,16,16,6);g.fill();rect(x-5,y-3,4,5,'white');rect(x+1,y-3,4,5,'white');rect(x-3,y-2,2,3,'#171a29');rect(x+3,y-2,2,3,'#171a29')});g.strokeStyle='#e6b95b';g.lineWidth=2;g.strokeRect(1,1,298,378);
api.metrics=['Lives '+lives,'Level '+stage,'Pellets '+remaining,power?'POWER!':'Normal'];}
function step(){if(dead)return;if(!ready)return;tick++;if(power)power--;if(grace)grace--;for(const foe of foes)if(foe.respawn)foe.respawn--;if(neighbor(hero,wanted))heading=wanted;hero=neighbor(hero,heading)||hero;let v=maze[hero.y][hero.x];if(v==='.'||v==='o'){maze[hero.y][hero.x]=' ';remaining--;points(v==='o'?50:10);if(v==='o')power=45}if(!collide()&&(tick%Math.max(1,4-Math.floor(stage/2))===0)){foes=foes.map((a,i)=>{if(a.respawn)return a;let opts=Object.keys(dirs).map(k=>neighbor(a,k)).filter(Boolean);let target=hero;let metric=b=>Math.min(Math.abs(b.x-target.x),15-Math.abs(b.x-target.x))+Math.abs(b.y-target.y);opts.sort((b,c)=>(power?-1:1)*(metric(b)-metric(c)));return Math.random()<.25?opts[Math.floor(Math.random()*opts.length)]:opts[0]||a});collide()}if(!dead&&!remaining){if(api.challenge)end('Maze complete!');else{stage++;mazeReset()}}if(!dead)mazeInfo();}
function act(k){if(dead)return;if(dirs[k]){if(!ready&&!neighbor(hero,k)){api.status='Choose an open path to begin.';return}if(!ready)heading=k;ready=true;wanted=k;api.status='Collect the pellets and avoid the chasers.'}}
function pointer(type,p,a){if(type==='move'&&!a.moved&&a.direction){a.moved=true;act(a.direction)}}
lives=3;stage=challenge;mazeReset();api.status='Ready — swipe or use the arrows.';
api.directions();
return {draw,step,act,pointer,inspect:()=>({hero:{...hero},maze:maze.map(r=>r.slice()),remaining,lives,stage,ready,power,grace,foes:foes.map(a=>({...a}))})};
}};
