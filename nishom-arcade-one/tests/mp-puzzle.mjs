import assert from 'node:assert/strict';
import {candy} from '../games/legacy/candy-pop.js';
import {bubble} from '../games/legacy/bubble-blast.js';
import {merge} from '../games/legacy/merge-mania.js';
import {minesweeper,generateMineLayout,adjacent} from '../games/minesweeper.js';
import {sudoku} from '../games/sudoku.js';
import {solitaire,solitaireHint,makeEasyDeck,deal,drawCard,moveCard} from '../games/solitaire.js';
let checks=0;function check(value,message){assert.ok(value,message);checks++}
const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const random=Math.random;
const g=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
function legacy(spec,n){let points=0,ended=[],controls={};const api={challenge:n,g,rect(){},rr(){},ellipse(){},label8(){},emoji(){},points:n=>points+=n,end:m=>ended.push(m),sound(){},paused:()=>false,control:(name,fn)=>controls[name]=fn,directions(){}};return{session:spec.create(api),api,ended,controls,score:()=>points}}
const hasMatch=b=>b.some((v,i)=>(i%8<6&&v===b[i+1]&&v===b[i+2])||(i<48&&v===b[i+8]&&v===b[i+16]));
const findPair=(b,wants)=>{for(let i=0;i<64;i++)for(const j of [i%8<7?i+1:-1,i<56?i+8:-1])if(j>=0){let a=b.slice();[a[i],a[j]]=[a[j],a[i]];if(hasMatch(a)===wants)return [i,j]}return null};
class El{
 constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.style={};this.attrs={};this.textContent='';this.disabled=false}
 append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.listeners[k]=v}
 click(){if(!this.disabled)this.listeners.click?.()}focus(){this.focused=true}
}
function modular(spec,n){let score=0,ended=[],paused=false;const host={challenge:n,stage:new El('stage'),element:(t,cls)=>Object.assign(new El(t),{className:cls}),button:(text,fn,p)=>{let b=new El('button');b.textContent=text;b.listeners.click=fn;p.append(b);return b},score:n=>score=n,finish:(...args)=>ended.push(args),sound(){},paused:()=>paused,restart:()=>game.reset()};const game=spec.create(host);return{host,game,ended,score:()=>score,pause:v=>paused=v}}
try{
 for(let level=1;level<=3;level++){
  Math.random=seeded(77+level);let a=legacy(candy,level),b=a.session.inspect().board.flat(),moves=a.session.inspect().moves;
  let invalid=findPair(b,false);check(!!invalid,'invalid neighbouring move exists');a.session.choose(invalid[0]);a.session.choose(invalid[1]);check(a.session.inspect().moves===moves&&a.score()===0&&a.session.inspect().board.flat().join()===b.join(),'invalid match preserves move, score, grid');
  check(a.api.status.includes('keep your move'),'invalid swap explains no penalty');
  a.session.choose(0);a.session.choose(0);check(a.session.inspect().selected===null,'same candy deselects');
  a.controls['Show hint']();const coords=[...a.api.status.matchAll(/row (\d), column (\d)/g)].map(m=>(Number(m[1])-1)*8+Number(m[2])-1);check(coords.length===2,'hint describes accessible pair coordinates');
  let swap=b.slice();[swap[coords[0]],swap[coords[1]]]=[swap[coords[1]],swap[coords[0]]];check(hasMatch(swap),'hint is actual matching swap');
  a.session.choose(coords[0]);a.session.choose(coords[1]);check(a.score()>=30&&a.session.inspect().moves===moves-1,'suggested swap awards points and consumes one move');check(a.ended.length||a.api.status.includes('candies matched'),'valid match acknowledges result');
 }
 for(let level=1;level<=3;level++)for(let seed=1;seed<=12;seed++){
  Math.random=seeded(seed+level*20);let a=legacy(bubble,level),start=30+level*10,b=a.session.inspect();check(b.grid[start-6]===b.grid[start-5]&&b.nextColor===b.grid[start-6],'matched pair and launcher color reachable on bottom row');
  let p={x:150,y:200};a.session.pointer('down',p,{});let expected=a.session.inspect().preview.dest;check(Number.isInteger(expected)&&expected>=start,'preview predicts exposed lower landing');
  a.session.pointer('cancel',p,{});check(a.session.inspect().shot===null&&a.session.inspect().preview===null,'cancel clears aim and no shot');
  a.session.pointer('down',p,{});a.session.pointer('up',p,{});for(let i=0;i<160&&a.session.inspect().shot;i++)a.session.step();check(a.session.inspect().lastLanding===expected,'center aim predicts actual landing exactly');check(a.score()>=30,'first straight shot matches at every level and tested seed');
 }
 // Follow only legal Candy hints to complete all three targets through the real controller.
 for(let level=1;level<=3;level++){
  Math.random=seeded(181+level);let a=legacy(candy,level);
  for(let i=0;i<25&&!a.ended.length;i++){a.controls['Show hint']();let pair=[...a.api.status.matchAll(/row (\d), column (\d)/g)].map(m=>(Number(m[1])-1)*8+Number(m[2])-1);a.session.choose(pair[0]);a.session.choose(pair[1]);}
  check(a.ended[0]==='Candy goal complete!'&&a.score()>=[500,650,800][level-1],'Candy target completed through actual legal matches at level '+level);
 }
 // Reflected shots, shallow drag and deterministic completion on monochrome board.
 for(let x of [0,25,75,150,225,275,300]){Math.random=seeded(452);let a=legacy(bubble,1),p={x,y:390};a.session.pointer('down',p,{});let expected=a.session.inspect().preview.dest;a.session.pointer('up',p,{});for(let i=0;i<160&&a.session.inspect().shot;i++)a.session.step();check(expected===a.session.inspect().lastLanding,'shallow reflected preview/landing '+x)}
 for(let level=1;level<=3;level++){Math.random=()=>0;let a=legacy(bubble,level);a.session.act('up');for(let i=0;i<160&&a.session.inspect().shot;i++)a.session.step();check(a.ended[0]==='Bubble goal complete!'&&a.score()>=[120,240,360][level-1],'bubble level reaches explicit goal');let before=a.score();a.session.act('up');a.session.step();check(before===a.score()&&a.session.inspect().shot===null,'finished bubble rejects late input')}
 Math.random=()=>0;let a=legacy(merge,1);a.session.act('left');check(a.score()===4&&a.api.status.includes('Nice merge'),'merge gives score and concrete feedback');let before=a.session.inspect().join();a.session.act('left');check(a.score()===4&&a.session.inspect().join()===before&&a.api.status.includes('No tiles'),'ineffective direction neither scores nor spawns');
 // Find a deterministic mine layout with a chordable numbered square, then exercise real cell handlers.
 let chordCases=0;
 for(let level=1;level<=3;level++)for(let seed=1;seed<=10;seed++){
  const n=level===1?6:7,count=[5,6,7][level-1],first=(seed*7)%(n*n);let mines=generateMineLayout(first,n,count,seeded(seed));
  Math.random=seeded(seed);let a=modular(minesweeper,level),[info,board,controls]=a.host.stage.children;check(info.textContent.includes('first reveal is safe'),'safe reveal instruction');board.children[first].click();check(!a.ended.some(x=>!x[0]),'safe first reveal handlers');
  let choice=board.children.findIndex((b,i)=>b.className.includes('open')&&Number(b.textContent)>0&&adjacent(i,n).some(j=>!mines.has(j)&&!board.children[j].className.includes('open')));
  if(choice<0||a.ended.length)continue;let neighbors=adjacent(choice,n),flagged=neighbors.filter(j=>mines.has(j)),safe=neighbors.filter(j=>!mines.has(j));controls.children[1].click();for(let j of flagged)board.children[j].click();controls.children[0].click();
  check(!board.children[choice].disabled&&board.children[choice].attrs['aria-label'].includes('reveal unflagged neighbors'),'number chord enabled only matching flag count');let score=a.score();a.pause(true);board.children[choice].click();check(a.score()===score&&!a.ended.length,'paused chord ignored');a.pause(false);board.children[choice].click();check(safe.every(j=>board.children[j].className.includes('open'))&&a.score()>score&&!a.ended.some(x=>!x[0]),'correct flags chord opens every safe neighbor');chordCases++;
 }
 check(chordCases>=10,'diverse actual chord cases tested');
 // Controller-level win/loss/restart with known deterministic legal Mine layouts.
 for(let level=1;level<=3;level++){
  const n=level===1?6:7,count=[5,6,7][level-1],first=0;
  Math.random=seeded(90+level);let mines=generateMineLayout(first,n,count,seeded(90+level)),a=modular(minesweeper,level),board=a.host.stage.children[1];board.children[first].click();
  for(let i=0;i<n*n;i++)if(!mines.has(i)&&!a.ended.length)board.children[i].click();
  check(a.ended[0]?.[0]===true&&a.score()===n*n-count,'all safe cells real handler completion level '+level);
  a.game.reset();check(board.children.every(b=>b.textContent==='•'),'completed mine board resets');
  Math.random=seeded(90+level);a=modular(minesweeper,level);board=a.host.stage.children[1];board.children[first].click();if(!a.ended.length){board.children[[...mines][0]].click();check(a.ended[0]?.[0]===false&&board.children.every(b=>b.disabled),'mine failure explicit and terminal')}
 }
 for(let level=1;level<=3;level++){
  Math.random=seeded(100+level);let a=modular(sudoku,level),[info,difficulty,board,pad]=a.host.stage.children,n=level===1?4:6;const initial=board.children.map(b=>Number(b.textContent)||0),first=initial.indexOf(0);
  a.game.key('ArrowDown');check(board.children[first].attrs['aria-pressed']==='true','first keyboard arrow selects first editable cell rather than skipping it');
  let row=Math.floor(first/n),col=first%n,idx=first;a.game.key('ArrowRight');let next=board.children.findIndex(b=>b.attrs['aria-pressed']==='true');check(Math.floor(next/n)===row,'horizontal navigation stays within row');a.game.key('ArrowDown');let down=board.children.findIndex(b=>b.attrs['aria-pressed']==='true');check(down%n===next%n,'vertical navigation stays within column');
  // Choose a number already present in the same row, necessarily incorrect.
  let invalid=initial.find((v,i)=>v&&((Math.floor(i/n)===Math.floor(down/n))||i%n===down%n));check(!!invalid,'can identify visible conflicting number');a.game.key(String(invalid));check(board.children[down].attrs['aria-invalid']==='true'&&info.textContent.includes('try another'),'explicit error feedback for wrong number');a.game.key('Delete');check(board.children[down].textContent===''&&board.children[down].attrs['aria-invalid']==='false','keyboard clear removes invalid state');
 }
 for(let seed=1;seed<=40;seed++){
  let s=deal(makeEasyDeck(seeded(seed))),steps=0,moves=0;while(moves<52&&steps++<200){const h=solitaireHint(s);check(h!==null,'hint exists in practice deal');if(h.draw)drawCard(s);else{check(moveCard(s,h.from,h.to),'hint is always legal');moves=s.foundations.reduce((a,b)=>a+b.length,0)}}
  check(moves===52,'practice deal solved via hints seed '+seed);
 }
 let s=deal(makeEasyDeck(seeded(40))),copy=JSON.stringify(s);check(!moveCard(s,{type:'tableau',col:0,index:-1},{type:'foundation',col:5})&&JSON.stringify(s)===copy,'invalid index/destination rejected without mutation');solitaireHint(s);check(JSON.stringify(s)===copy,'hint never mutates cards');
 Math.random=seeded(15);let sol=modular(solitaire,1),[info,difficulty,bar,table,assist]=sol.host.stage.children,ask=assist.children[0];ask.click();check(info.textContent.startsWith('Try ')&&ask.focused,'solitaire hint explains legal action and restores focus');
 sol.pause(true);let hint=info.textContent;ask.click();check(info.textContent===hint,'paused solitaire hint ignored');sol.pause(false);bar.children[0].click();check(bar.children[0].focused&&info.textContent.includes('New card:'),'draw keeps keyboard focus and names card');
 // Actual UI hint-following playthrough. The independent model mirrors each demonstrated legal move.
 const seed=621;Math.random=seeded(seed);let ui=modular(solitaire,1),model=deal(makeEasyDeck(seeded(seed))),[, ,b,t,as]=ui.host.stage.children;
 let moves=0,steps=0;while(moves<52&&steps++<200){const h=solitaireHint(model);as.children[0].click();if(h.draw){drawCard(model);b.children[0].click()}else{check(moveCard(model,h.from,h.to),'mirrored UI hint legal');(h.from.type==='waste'?b.children[1]:t.children[h.from.col].children[h.from.index]).click();(h.to.type==='foundation'?b.children[2+h.to.col]:t.children[h.to.col].children.at(-1)).click();moves=model.foundations.reduce((n,f)=>n+f.length,0);check(ui.score()===moves,'UI hint move scores actual foundation count')}}
 check(moves===52&&ui.ended[0]?.[0]===true&&as.children[0].disabled,'full hint-assisted UI deal completes and seals controls');
 console.log('PASS '+checks+' MPStack puzzle assertions; '+chordCases+' actual Minesweeper chording cases; deterministic Bubble trajectory/match/finish; Candy hints; Merge no-op; Sudoku navigation; 40 Solitaire hint solutions.');
}finally{Math.random=random}
