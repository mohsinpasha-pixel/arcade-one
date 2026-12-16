// Original scene decorations. Drawing only: never change hitboxes, timing or state.
const themes={
 snake:['#9bce8a','grid'],blocks:['#b4b5ef','grid'],wing:['#fff7dd','cloud'],maze:['#e2d1a1','grid'],
 dino:['#8b8c83','cloud'],brick:['#d8c9a0','grid'],pong:['#d6c29b','grid'],merge:['#e5c795','grid'],
 fruit:['#8dc9a2','leaf'],bubble:['#a7d8e5','stars'],candy:['#f1c5d7','stars'],mole:['#b5d3a3','leaf'],
 billu:['#fff6dc','cloud'],rescue:['#f9f1ce','cloud'],balloon:['#fff7dc','cloud'],
 space:['#dbc9a8','stars'],bounce:['#fff4d7','cloud'],pin:['#b29b7d','grid'],road:['#e6e1bd','leaf'],
 sky:['#fffbe8','cloud'],area:['#70916e','grid'],stack:['#fff7d9','cloud']
};
function oval(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
export function paintScene(g,w,h,id,base){
 const [accent,kind]=themes[id]||['#ffffff','grid'];
 g.save();g.fillStyle=base;g.fillRect(0,0,w,h);g.globalAlpha=.13;
 if(kind==='cloud'){for(let i=0;i<4;i++){let x=(i*83+18)%w,y=30+i*48;oval(g,x,y,35,14,accent);oval(g,x+12,y-8,20,14,accent)}}
 else if(kind==='stars'){for(let i=0;i<30;i++){let x=(i*97+13)%w,y=(i*59+23)%h;oval(g,x,y,i%5===0?3:1.4,i%5===0?3:1.4,accent)}}
 else if(kind==='leaf'){for(let i=0;i<12;i++){let x=i%2?8:w-8,y=24+i*33;oval(g,x,y,12,6,accent);oval(g,x+(i%2?5:-5),y+9,8,4,accent)}}
 else{g.strokeStyle=accent;g.lineWidth=1;g.strokeRect(5,5,w-10,h-10);for(let i=1;i<5;i++){g.fillStyle=accent;g.fillRect(0,i*h/5,w,1)}}
 g.restore();
}
export function paintMilo(g,tick,sleep,talk){
 paintScene(g,300,420,'billu','#f4d5b8');
 g.save();g.fillStyle='#d6ad91';g.fillRect(0,352,300,68);
 oval(g,150,356,102,24,'#bc967c');oval(g,150,350,91,18,'#f5e5c8');oval(g,150,358,67,8,'#c9a88b');
 g.translate(0,sleep?3:Math.sin(tick/15)*1.4);
 // Curved tail, seated body and cream bib.
 g.strokeStyle='#ab5d35';g.lineWidth=24;g.lineCap='round';g.beginPath();g.moveTo(194,315);g.bezierCurveTo(270,338,276,266,241,247);g.stroke();
 g.strokeStyle='#e99b52';g.lineWidth=17;g.stroke();
 oval(g,150,277,62,79,'#bf753c');oval(g,150,272,57,72,'#e89a50');oval(g,150,291,40,53,'#ffe8bb');
 for(const x of [111,189]){oval(g,x,339,28,16,'#ad6536');oval(g,x,335,26,15,'#f0b76e');for(let j=-1;j<=1;j++)oval(g,x+j*8,343,1.4,3,'#b77546')}
 for(const x of [100,200]){
  g.fillStyle='#b36a38';g.beginPath();g.moveTo(x-29,147);g.quadraticCurveTo(x-27,75,x-13,64);g.quadraticCurveTo(x+2,63,x+31,126);g.closePath();g.fill();
  g.fillStyle='#e3a47c';g.beginPath();g.moveTo(x-16,132);g.quadraticCurveTo(x-15,87,x-10,81);g.lineTo(x+18,124);g.closePath();g.fill()
 }
 oval(g,150,174,84,75,'#ac6737');oval(g,150,169,80,71,'#f0a458');
 oval(g,123,140,30,25,'#f9ba72');oval(g,179,140,30,25,'#f9ba72');
 for(let i=0;i<3;i++){g.strokeStyle='#c97a3e';g.lineWidth=5;g.beginPath();g.moveTo(135+i*15,108);g.quadraticCurveTo(140+i*10,126,141+i*9,131);g.stroke()}
 for(const x of [118,182]){
  if(sleep||tick%150<6){g.strokeStyle='#673c2b';g.lineWidth=3;g.beginPath();g.moveTo(x-15,160);g.quadraticCurveTo(x,172,x+15,160);g.stroke()}
  else{oval(g,x,160,21,27,'#a96637');oval(g,x,158,19,24,'#fff9e9');oval(g,x+2,160,12,19,'#507456');oval(g,x+2,160,7,15,'#253c30');oval(g,x-2,150,5,5,'#fff');oval(g,x+6,169,2,2,'#fff')}
 }
 oval(g,99,190,15,7,'#e88d79');oval(g,201,190,15,7,'#e88d79');
 oval(g,139,198,25,21,'#ffe8bc');oval(g,161,198,25,21,'#ffe8bc');oval(g,150,202,22,14,'#ffe8bc');
 oval(g,150,185,10,7,'#a95354');oval(g,147,183,3,2,'#f7b0a1');
 g.strokeStyle='#72442d';g.lineWidth=2;for(const x of [126,174])for(let i=0;i<3;i++){g.beginPath();g.moveTo(x,194+i*5);g.lineTo(x+(x<150?-35:35),188+i*8);g.stroke()}
 if(talk){oval(g,150,207,12,5+Math.abs(Math.sin(tick*.65))*10,'#673c2b');oval(g,150,211,6,3,'#e98e87')}
 else{g.beginPath();g.moveTo(150,192);g.lineTo(150,200);g.quadraticCurveTo(141,211,134,202);g.moveTo(150,200);g.quadraticCurveTo(159,211,166,202);g.stroke()}
 g.restore();
}

// Original canvas sprites and stage art for the action games. The artwork is
// bounded by the existing model hit areas; decorative effects never score hits.
const roadThemes25=[
 {verge:'#93ad83',road:'#505b55',edge:'#e1d3a6',line:'#e8dfc4',tree:'#53795c',shadow:'#6f8d6d',car:'#d9ac69'},
 {verge:'#d2b78d',road:'#655e54',edge:'#a78e68',line:'#f0dfb9',tree:'#9b8b59',shadow:'#b6a17b',car:'#8ba7a4'},
 {verge:'#758b7d',road:'#414e50',edge:'#bba77c',line:'#e4dcc6',tree:'#506f69',shadow:'#627b70',car:'#c9aa77'}
];
export function roadScene25(g,w,h,elapsed,challenge){
 const p=roadThemes25[(challenge||1)-1]||roadThemes25[0],shift=(elapsed*100)%64;
 g.fillStyle=p.verge;g.fillRect(0,0,w,h);
 g.fillStyle=p.shadow;g.fillRect(15,0,12,h);g.fillRect(w-27,0,12,h);
 g.fillStyle=p.road;g.fillRect(25,0,w-50,h);
 g.fillStyle=p.edge;g.fillRect(29,0,3,h);g.fillRect(w-32,0,3,h);
 g.fillStyle=p.line;for(const x of [115,205])for(let i=-1;i<8;i++)g.fillRect(x-1.5,i*64+shift,3,27);
 for(let i=-1;i<8;i++){
  const y=i*64+shift,side=i%2===0?8:w-8;
  oval(g,side+2,y+4,9,5,p.shadow);
  oval(g,side,y-2,9,9,p.tree);
  oval(g,side-2,y-5,5,5,p.verge);
 }
 return p;
}
export function roadCar25(g,x,y,body,player=false){
 g.save();g.translate(x,y);
 oval(g,1,4,25,31,'#29363366');
 g.fillStyle='#263230';for(const xx of [-22,16])for(const yy of [-24,15])g.fillRect(xx,yy,6,12);
 g.fillStyle=body;g.beginPath();g.roundRect(-22,-30,44,60,9);g.fill();
 g.fillStyle='#f2e7c633';g.beginPath();g.roundRect(-19,-27,38,14,6);g.fill();
 g.fillStyle='#253b40';g.beginPath();g.roundRect(-15,-15,30,18,4);g.fill();
 g.fillStyle='#afd0cd';g.beginPath();g.roundRect(-12,-13,24,12,2);g.fill();
 g.fillStyle='#ffffff40';g.fillRect(-10,-12,3,10);
 g.fillStyle='#263a3d';g.beginPath();g.roundRect(-15,13,30,8,3);g.fill();
 g.fillStyle=player?'#f1db9d':'#e8dfc2';g.fillRect(-15,-25,8,4);g.fillRect(7,-25,8,4);
 g.fillStyle='#9e4949';g.fillRect(-15,25,7,3);g.fillRect(8,25,7,3);
 g.restore();
}
const spaceThemes25=[
 ['#202e3b','#3e5360','#bdc6b2','#dbc8a0'],
 ['#313545','#525064','#d6c9bb','#c5a4a7'],
 ['#233b3c','#365b54','#c3d2b3','#d6bc84']
];
export function spaceScene25(g,w,h,t,challenge){
 const p=spaceThemes25[(challenge||1)-1]||spaceThemes25[0];
 g.fillStyle=p[0];g.fillRect(0,0,w,h);
 // Static planetary silhouettes and gently moving stars are subordinate to targets.
 g.save();g.globalAlpha=.26;oval(g,260,93,68,68,p[1]);oval(g,248,81,49,49,p[0]);
 g.lineWidth=2;g.strokeStyle=p[2];g.beginPath();g.ellipse(258,95,84,19,-.35,0,Math.PI*2);g.stroke();g.restore();
 for(let i=0;i<44;i++){const x=(i*97+24)%w,y=(i*59+t*(i%3+1)*3)%h;oval(g,x,y,i%9===0?1.8:.75,i%9===0?1.8:.75,p[2]);}
 return p;
}
export function spaceTarget25(g,x,y,t,kind=0){
 g.save();g.translate(x,y);g.rotate(Math.sin(t*1.6+x*.04)*.13);
 oval(g,0,2,17,15,'#86765a');oval(g,0,-1,16,13,kind?'#a8bea0':'#d7b58b');
 oval(g,0,0,10,8,'#536b64');oval(g,0,-2,8,6,'#d8e2c9');
 oval(g,-11,4,3,3,'#f1dfae');oval(g,11,4,3,3,'#f1dfae');
 g.fillStyle='#7d806c';g.fillRect(-3,10,6,4);g.restore();
}
export function spaceShip25(g,x,t){
 g.save();g.translate(x,350);
 // Small exhaust and cockpit detail; ship hull retains original 36px span.
 oval(g,-8,16,3,4+Math.sin(t*20)*2,'#e4ba76');oval(g,8,16,3,4+Math.cos(t*21)*2,'#e4ba76');
 g.fillStyle='#6e9b8d';g.beginPath();g.moveTo(0,-18);g.lineTo(18,18);g.lineTo(0,10);g.lineTo(-18,18);g.closePath();g.fill();
 g.fillStyle='#d4dfba';g.beginPath();g.moveTo(0,-15);g.lineTo(8,9);g.lineTo(0,5);g.lineTo(-8,9);g.closePath();g.fill();
 oval(g,0,-2,4,7,'#38545f');oval(g,-1,-4,1.4,2.5,'#bed6c9');
 g.fillStyle='#d6b577';g.fillRect(-16,11,4,4);g.fillRect(12,11,4,4);g.restore();
}
