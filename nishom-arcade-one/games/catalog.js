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
const howToPanel=el('details','how-to25'),howToTitle=el('summary'),howToText=el('p');
howToTitle.textContent='How to play';howToPanel.append(howToTitle,howToText);howToPanel.open=true;stage.before(howToPanel);
button('← Arcade',exit,top);top.append(title);
let current=null,controller=null,paused=false,finished=false,score=0,best=0,source=null,statusBeforePause='',modularLevel25=1;const modularChallenge25=makeChallengePanel25(n=>{modularLevel25=level25(current.id,n);rebuildChallenge25()});stage.before(modularChallenge25.root);
actions.classList.add('round-actions');stage.tabIndex=0;stage.before(actions);
const pause=button('Pause',()=>{if(finished)return;paused=!paused;audioPause25(paused);pause.textContent=paused?'Resume':'Pause';if(paused){statusBeforePause=status.textContent;status.textContent='Paused. Take your time.'}else status.textContent=statusBeforePause;stage.inert=paused;if(paused)controller?.pause?.();},actions);
const replay=button('Restart',restart,actions);
const audio=home.querySelector('.audio25');let speedLabel=el('label','modular-speed'),range=el('input'),speedOutput=el('output');range.type='range';range.min='40';range.max='100';range.step='5';range.value='40';range.setAttribute('aria-label','Game speed');speedLabel.append('Game speed ',range,speedOutput);screen.append(speedLabel);range.addEventListener('input',()=>{speedOutput.textContent=range.value+'%';try{localStorage.nishomDedicatedSpeed28=range.value}catch{}});
const soundPanel=mountAudio25(el('details','audio25'),()=>{if(current&&!paused&&!finished)pause.click()});screen.append(soundPanel);applyAudio25();
function updateScore(){scoreLine.textContent='Score '+score+' · Best '+best}
const host={get challenge(){return modularLevel25},stage,element:el,button,paused:()=>paused,speed:()=>Number(range.value)/100,restart,score(n){score=n;best=Math.max(best,score);try{localStorage.setItem('nishomBest_'+current.id,String(best))}catch{}updateScore()},sound(f){try{tone(f)}catch{}},finish(win,msg){finished=true;status.textContent=msg;pause.disabled=true;audioFinish25(win);modularChallenge25.finish(win);replay.textContent='Play again';replay.focus({preventScroll:true});}};
function open(game,tile){if(current)exit();source=tile;current=game;soundPanel.open=false;modularLevel25=selectedLevel25(game.id);modularChallenge25.show(game.id,modularLevel25);title.textContent=game.title;howToText.textContent=howTo25(game.id);howToPanel.open=true;home.style.display='none';oldPlay.style.display='none';screen.hidden=false;stage.replaceChildren();stage.dataset.game=game.id;try{best=Number(localStorage.getItem('nishomBest_'+game.id))||0;range.value=String(readSpeed25())}catch{best=0}speedLabel.hidden=game.id!=='stack'&&!game.timed;speedOutput.textContent=range.value+'%';score=0;paused=false;finished=false;stage.inert=false;pause.disabled=false;pause.textContent='Pause';replay.textContent='Restart';status.textContent='';updateScore();try{stopGameClock(timer);mode=game.id;audioScene25(game.id);unlock9()}catch{}controller=game.create(host);window.scrollTo(0,0);stage.focus({preventScroll:true})}
function rebuildChallenge25(){controller?.destroy?.();stage.replaceChildren();modularChallenge25.show(current.id,modularLevel25);score=0;paused=false;finished=false;stage.inert=false;pause.disabled=false;pause.textContent='Pause';replay.textContent='Restart';status.textContent='';audioScene25(current.id);updateScore();controller=current.create(host)}
function restart(){if(!controller)return;modularChallenge25.show(current.id,modularLevel25);audioScene25(current.id);score=0;paused=false;finished=false;stage.inert=false;pause.disabled=false;pause.textContent='Pause';replay.textContent='Restart';status.textContent='';updateScore();controller.reset()}
function exit(){audioScene25('home');controller?.destroy?.();controller=null;current=null;screen.hidden=true;stage.replaceChildren();home.style.display='block';if(source&&!source.hidden)source.focus();else document.getElementById('gameSearch').focus();source=null}
document.addEventListener('keydown',e=>{if(e.repeat&&[' ','Enter'].includes(e.key))return;if(!current||paused||finished||!controller?.key||gameKeyBlocked25(e))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','Enter','Backspace','Delete','1','2','3','4','5','6'].includes(e.key)){e.preventDefault();controller.key(e.key)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&current&&!paused&&!finished)pause.click()});
for(const game of games){const b=el('button');b.type='button';b.style.setProperty('--tile',game.color);b.dataset.game=game.id;b.dataset.category=game.category;const art=el('img','game-art');art.src='assets/game-art/'+game.id+'.svg';art.alt='';art.width=160;art.height=160;art.decoding='async';const name=el('span');name.textContent=game.title;b.append(art,name);b.addEventListener('click',()=>open(game,b));document.querySelector('.tiles').append(b);try{tiles22.push(b)}catch{}}
// The shared search/shuffle catalogue must launch both legacy and modular tiles.
shuffleGame=function(){const available=[...document.querySelectorAll('.tiles button:not([hidden])')];if(available.length)available[Math.floor(Math.random()*available.length)].click()};


