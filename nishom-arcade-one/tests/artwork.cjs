const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const ids='snake blocks wing candy dino maze rescue balloon billu fruit bubble mole pong merge brick mines sudoku stack space bounce pin road sky area solitaire'.split(' '),hashes=new Set();let checks=0;
function check(v,msg){assert.ok(v,msg);checks++}
const html=read('index.html'),sw=read('sw.js'),catalog=read('games/catalog.js'),css=read('runtime/arcade.css');
check(fs.readdirSync(path.join(root,'assets/game-art')).length===25,'exactly 25 illustrations');
for(const id of ids){const f='assets/game-art/'+id+'.svg',s=read(f),hash=crypto.createHash('sha256').update(s).digest('hex');check(s.length<10000&&/<svg\b/.test(s)&&/viewBox=/.test(s)&&/<\/svg>\s*$/.test(s),id+' SVG bounds');check(!/<script\b|<foreignObject\b|\bon\w+=|(?:href|src)=["']https?:/i.test(s),id+' self-contained inert art');check(!hashes.has(hash),id+' distinct art');hashes.add(hash);check(sw.includes("'./"+f+"'"),id+' cached');if(ids.indexOf(id)<15)check(html.includes('src="'+f+'"'),id+' referenced');}
check(catalog.includes("art.src='assets/game-art/'+game.id+'.svg'"),'module tiles reference artwork');check(css.includes('grid-template-columns:repeat(3,minmax(0,1fr))'),'three-column layout preserved');
check(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'assets/brand-lockup.webp'))).digest('hex')==='e7fbe821807c64828ccfda827e9bb488aa24e1565bda0ac7907e1c987727f05c','exact approved brand bytes');
console.log('PASS '+checks+' artwork source assertions');
