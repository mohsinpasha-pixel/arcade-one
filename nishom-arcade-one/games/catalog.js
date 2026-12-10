import {legacyGames} from './legacy/index.js';
registerLegacyGames(legacyGames);
import {spaceDefender} from './space-defender.js';
import {bounceX} from './bounce-x.js';
import {pinMaster} from './pin-master.js';
import {roadRush} from './road-rush.js';
import {skyHopper} from './sky-hopper.js';
import {areaCapture} from './area-capture.js';
import {solitaire} from './solitaire.js';
import {minesweeper} from './minesweeper.js';
import {sudoku} from './sudoku.js';
import {stackUp} from './stack-up.js';
const games=[minesweeper,sudoku,stackUp,spaceDefender,bounceX,pinMaster,roadRush,skyHopper,areaCapture,solitaire];
const home=document.getElementById('home'), oldPlay=document.getElementById('play');
function el(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e}
function button(label,action,parent){const b=el('button');b.type='button';b.textContent=label;b.addEventListener('click',action);parent.append(b);return b}
const screen=el('section','modular-game');screen.hidden=true;screen.id='modular-game';document.body.append(screen);
const top=el('header','modular-header'),title=el('strong'),scoreLine=el('div','modular-score'),stage=el('div','modular-stage'),status=el('p','modular-status'),actions=el('div','puzzle-actions');
status.setAttribute('role','status');screen.append(top,scoreLine,stage,status,actions);
button('← Arcade',exit,top);top.append(title);
let current=null,controller=null,paused=false,finished=false,score=0,best=0,source=null;
const pause=button('Pause',()=>{if(finished)return;paused=!paused;pause.textContent=paused?'Resume':'Pause';status.textContent=paused?'Paused. Take your time.':'';stage.inert=paused;if(paused)controller?.pause?.();},actions);
button('Restart',restart,actions);
const audio=home.querySelector('.audio25');let speedLabel=el('label','modular-speed'),range=el('input'),speedOutput=el('output');range.type='range';range.min='40';range.max='100';range.step='5';range.value='40';range.setAttribute('aria-label','Game speed');speedLabel.append('Game speed ',range,speedOutput);screen.append(speedLabel);range.addEventListener('input',()=>{speedOutput.textContent=range.value+'%';try{localStorage.arcadeSpeed28=range.value}catch{}});
const soundPanel=el('details','audio25'),summary=el('summary');summary.textContent='Sound settings';soundPanel.append(summary);for(const [key,label] of [['master','Master volume'],['music','Music'],['fx','Effects']]){const row=el('label'),slider=el('input'),out=el('output');slider.type='range';slider.min=0;slider.max=100;slider.setAttribute('aria-label',label);slider.dataset.audio25=key;row.append(label,slider,out);soundPanel.append(row);slider.addEventListener('input',()=>{audioPrefs25[key]=Number(slider.value);try{localStorage.arcadeAudio25=JSON.stringify(audioPrefs25)}catch{}applyAudio25()})}screen.append(soundPanel);
function updateScore(){scoreLine.textContent='Score '+score+' · Best '+best}
const host={stage,element:el,button,paused:()=>paused,speed:()=>Number(range.value)/100,restart,score(n){score=n;best=Math.max(best,score);try{localStorage.setItem('nishomBest_'+current.id,String(best))}catch{}updateScore()},sound(f){try{tone(f)}catch{}},finish(win,msg){finished=true;status.textContent=msg;pause.disabled=true;host.sound(win?780:260);}};
function open(game,tile){if(current)exit();source=tile;current=game;title.textContent=game.title;home.style.display='none';oldPlay.style.display='none';screen.hidden=false;stage.replaceChildren();stage.dataset.game=game.id;try{best=Number(localStorage.getItem('nishomBest_'+game.id))||0;range.value=String(Math.min(100,Math.max(40,Number(localStorage.arcadeSpeed28)||40)))}catch{best=0}speedLabel.hidden=game.id!=='stack'&&!game.timed;speedOutput.textContent=range.value+'%';score=0;paused=false;finished=false;stage.inert=false;pause.disabled=false;pause.textContent='Pause';status.textContent='';updateScore();try{stopGameClock(timer);mode=game.id;unlock9();applyAudio25()}catch{}controller=game.create(host);top.querySelector('button').focus()}
function restart(){if(!controller)return;score=0;paused=false;finished=false;stage.inert=false;pause.disabled=false;pause.textContent='Pause';status.textContent='';updateScore();controller.reset()}
function exit(){controller?.destroy?.();controller=null;current=null;screen.hidden=true;stage.replaceChildren();home.style.display='block';source?.focus();source=null}
document.addEventListener('keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))return;if(!current||paused||finished||!controller?.key||(e.target.matches('input')||(e.target.matches('button')&&[' ','Enter'].includes(e.key))))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter','Backspace','Delete','1','2','3','4','5','6'].includes(e.key)){e.preventDefault();controller.key(e.key)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current&&!paused&&!finished)pause.click()});
for(const game of games){const b=el('button');b.type='button';b.style.setProperty('--tile',game.color);b.dataset.game=game.id;b.dataset.category=game.category;const art=el('img','game-art');art.src='assets/game-art/'+game.id+'.svg';art.alt='';art.width=160;art.height=160;art.decoding='async';const name=el('span');name.textContent=game.title;b.append(art,name);b.addEventListener('click',()=>open(game,b));document.querySelector('.tiles').append(b);try{tiles22.push(b)}catch{}}
// The shared search/shuffle catalogue must launch both legacy and modular tiles.
shuffleGame=function(){const available=[...document.querySelectorAll('.tiles button:not([hidden])')];if(available.length)available[Math.floor(Math.random()*available.length)].click()};


