import {paintScene} from './scene-art.js';
import {makeAction,circle,panel,label,W,H} from './action-core.js';
const TAU=Math.PI*2, angleGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const pinMaster=makeAction({id:'pin',title:'Pin Master',category:'Skill',color:'#67604b',icon:'<circle cx="50" cy="40" r="27" fill="#e9c98c"/><g stroke="#f3e4c7" stroke-width="5" stroke-linecap="round"><path d="M50 66v25M23 40H8M69 21l13-13"/></g><circle cx="50" cy="40" r="8" fill="#8b7356"/>',hint:'Tap Launch when the sight on the wheel shows a check mark. Leave room between every pin.',buttons:[['Launch pin','fire']],model(api){
 const challenge=api.challenge||1,goal=[15,20,25][challenge-1],perWheel=5,clearance=[.24,.29,.34][challenge-1];let angle=0,pins=[0,Math.PI],fly=null,score=0,level=1,done=false;
 const speed=()=> (level===2?-1:1)*(1+level*.2),flightTime=(335-241)/350;
 function forecast(){const lead=speed()*flightTime,insertion=Math.PI/2-angle-lead;
 // Reserve one fixed step of rotation so a green sight remains safely clear on arrival.
 return{where:Math.PI/2-lead,safe:pins.every(p=>angleGap(p,insertion)>=clearance+Math.abs(speed())/60)}}
 function launch(){if(!done&&fly===null)fly=335}
 function pin(g,a){let cx=160,cy=155;g.strokeStyle='#6b6050';g.lineWidth=4;g.beginPath();g.moveTo(cx+Math.cos(a)*53,cy+Math.sin(a)*53);g.lineTo(cx+Math.cos(a)*86,cy+Math.sin(a)*86);g.stroke();circle(g,cx+Math.cos(a)*86,cy+Math.sin(a)*86,7,'#b66a6a')}
 return{inspect:()=>({angle,pins:[...pins],fly,score,level,done,forecast:forecast()}),input(k){if(k==='fire'||k==='tap')launch()},step(dt){if(done)return;angle=(angle+dt*speed())%TAU;if(fly!==null){fly-=350*dt;if(fly<=241){const a=Math.PI/2-angle;if(pins.some(p=>angleGap(p,a)<clearance)){done=true;api.finish(false,'Two pins met. Try another wheel!')}else{pins.push(a);api.score(++score);api.sound(600);if(score>=goal){done=true;api.finish(true,goal/perWheel+' wheels completed!')}else if(score%5===0){level++;pins=[0,Math.PI]}}fly=null}}},draw(g){paintScene(g,W,H,'pin','#e5dbc1');circle(g,160,155,55,'#d2b47e');circle(g,160,155,43,'#e7cb98');for(const p of pins)pin(g,p+angle);if(!done&&fly===null){const {where,safe}=forecast();circle(g,160+86*Math.cos(where),155+86*Math.sin(where),9,safe?'#456d4f':'#a35e60');label(g,safe?'✓':'×',160+86*Math.cos(where),159+86*Math.sin(where),13,'#fff4dc')}label(g,String(score===goal?0:5-score%5),160,166,30,'#6b5946');if(!done){const y=fly??335;panel(g,158,y-24,4,24,'#6b6050');circle(g,160,y,7,'#b66a6a')}label(g,'WHEEL '+level+' • PINS '+score+'/'+goal,160,24)}}
}});
