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
