/* Game controller: all mutable gameplay state is scoped to this session. */
export const candy = {id:"candy",title:"Candy Pop",width:300,height:340,interval:0,guide:"Tap two neighbouring candies or swipe. Match three or more shapes.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
let candies,selected=null,moves=25,level=1,target=500,hint=[];const colors=['#ff6584','#ffd45c','#64d8a0','#65b7ff','#b68aff','#ff9d58'];const rand=()=>Math.floor(Math.random()*6);
function matches(){let a=new Set();for(let y=0;y<8;y++)for(let x=0;x<8;x++){let v=candies[y][x];if(x<6&&v===candies[y][x+1]&&v===candies[y][x+2])for(let j=0;j<3;j++)a.add(y*8+x+j);if(y<6&&v===candies[y+1][x]&&v===candies[y+2][x])for(let j=0;j<3;j++)a.add((y+j)*8+x)}return a}
function swap(a,b){let y=a>>3,x=a%8,Y=b>>3,X=b%8;[candies[y][x],candies[Y][X]]=[candies[Y][X],candies[y][x]]}
function possible(){for(let i=0;i<64;i++)for(let j of [i%8<7?i+1:-1,i<56?i+8:-1])if(j>=0){swap(i,j);let ok=matches().size;swap(i,j);if(ok)return true}return false}
function fill(){do{candies=Array.from({length:8},()=>Array(8).fill(0));for(let y=0;y<8;y++)for(let x=0;x<8;x++){let v;do{v=rand()}while((x>1&&v===candies[y][x-1]&&v===candies[y][x-2])||(y>1&&v===candies[y-1][x]&&v===candies[y-2][x]));candies[y][x]=v}}while(!possible())}
function info(){ api.status=`Level ${level} • ${moves} moves • Target ${target}. Tap two adjacent candies or swipe.` }
function choose(i){hint=[];if(dead||i<0||i>=64)return;if(selected===null){selected=i;return}let a=selected;selected=null;if(Math.abs((a>>3)-(i>>3))+Math.abs(a%8-i%8)!==1){selected=i;return}swap(a,i);let m=matches();if(!m.size){swap(a,i);api.status="No match! Swap two neighbors to form a line of 3 or more.";return}moves--;let combo=1;while(m.size){points(m.size*10*combo++);for(let j of m)candies[j>>3][j%8]=-1;for(let x=0;x<8;x++){let col=candies.map(r=>r[x]).filter(v=>v>=0);while(col.length<8)col.unshift(rand());for(let y=0;y<8;y++)candies[y][x]=col[y]}m=matches()}if(score>=target){level++;target=score+500+level*150;moves=25;fill()}else if(!moves){end();return}else if(!possible())fill();info()}
function candyShape(v,x,y){g.save();g.translate(x,y);g.fillStyle=colors[v];g.beginPath();if(v===0)g.arc(0,0,12,0,7);if(v===1)g.roundRect(-12,-12,24,24,5);if(v===2){g.moveTo(0,-14);g.lineTo(13,0);g.lineTo(0,14);g.lineTo(-13,0);g.closePath()}if(v===3)g.ellipse(0,0,9,14,-.65,0,7);if(v===4){for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2?7:14;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath()}if(v===5){g.moveTo(0,-13);g.lineTo(12,9);g.lineTo(-12,9);g.closePath()}g.fill();g.strokeStyle='#ffffff88';g.lineWidth=1.5;g.stroke();ellipse(-4,-5,4,2,'#ffffff99');g.restore()}
function hintPair(){for(let i=0;i<64;i++)for(let j of [i%8<7?i+1:-1,i<56?i+8:-1])if(j>=0){swap(i,j);let ok=matches().size;swap(i,j);if(ok)return [i,j]}return []}
function cell(p){let a=Math.floor((p.x-6)/36),b=Math.floor((p.y-26)/36);return a>=0&&a<8&&b>=0&&b<8?b*8+a:-1}
function draw(){const paused=api.paused();rect(0,0,300,340,'#37264f');for(let i=0;i<64;i++){let x=6+i%8*36,y=26+(i>>3)*36;rr(x,y,34,34,7,selected===i?'#fff1b0':hint.includes(i)?'#8cf4d5':'#624879');candyShape(candies[i>>3][i%8],x+17,y+17)}g.fillStyle='#fff';g.font='bold 12px system-ui';g.fillText('MATCH 3 OR MORE',8,17);rr(6,320,288,10,5,'#20182e');rr(6,320,Math.max(1,288*Math.min(1,score/target)),10,5,'#f6c96c')
api.metrics=['Level '+level,'Moves '+moves,'Goal '+target,'Need '+Math.max(0,target-score)];}
function step(){if(dead)return;}
function act(k){if(dead)return;}
function pointer(type,p,a){if(type==='down')a.cell=cell(p);if(type==='up'&&a.cell>=0){const dir=a.direction;if(dir){let x=a.cell%8,y=a.cell>>3;let v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[dir];x+=v[0];y+=v[1];if(x>=0&&x<8&&y>=0&&y<8){selected=a.cell;choose(y*8+x)}}else choose(a.cell)}}
fill();info();
api.control('Show hint',()=>{hint=hintPair()});
return {draw,step,act,pointer,inspect:()=>({board:candies.map(r=>r.slice()),selected,moves,level,target}),choose};
}};
