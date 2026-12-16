/* NISHOM original offline score and effects. No recordings, permissions or external assets. */
const tracks9={
 // bpm, root, lead voice, eight-note motif (semitones), chord family
 home:[96,60,'triangle',[0,4,7,9,7,4,2,0],0],
 snake:[104,60,'square',[0,4,7,4,9,7,2,4],0],
 blocks:[120,57,'triangle',[0,2,3,7,5,3,10,7],1],
 wing:[108,65,'sine',[0,4,7,9,12,9,7,4],0],
 candy:[100,65,'sine',[0,7,4,9,7,12,14,9],0],
 dino:[126,53,'triangle',[0,7,3,10,5,7,2,3],1],
 maze:[110,62,'square',[0,1,5,7,8,7,5,1],1],
 balloon:[110,62,'triangle',[0,4,7,12,9,7,4,2],0],
 billu:[82,60,'sine',[0,4,7,4,9,7,2,4],0],
 fruit:[126,62,'triangle',[0,2,5,7,9,7,5,2],0],
 bubble:[80,60,'sine',[0,7,12,4,9,7,2,4],0],
 mole:[124,60,'triangle',[0,4,2,7,4,9,7,2],0],
 rescue:[88,65,'sine',[0,2,4,7,9,12,7,4],0],
 brick:[116,53,'triangle',[0,7,10,7,3,5,7,2],1],
 pong:[100,55,'sine',[0,7,0,5,3,7,5,2],1],
 merge:[84,60,'triangle',[0,4,7,11,9,7,11,4],0],
 mines:[78,53,'sine',[0,3,7,5,10,7,3,2],1],
 sudoku:[74,60,'sine',[0,4,11,7,9,4,7,2],0],
 stack:[104,60,'triangle',[0,2,4,7,4,9,7,12],0],
 space:[116,48,'triangle',[0,7,10,12,5,3,7,2],1],
 bounce:[112,60,'triangle',[0,7,4,12,9,5,7,4],0],
 pin:[106,57,'triangle',[0,3,5,7,10,5,3,7],1],
 road:[120,50,'triangle',[0,5,7,10,7,3,5,2],1],
 sky:[92,65,'sine',[0,4,7,12,14,12,9,4],0],
 area:[90,55,'triangle',[0,4,2,7,9,5,4,2],0],
 solitaire:[72,60,'sine',[0,4,7,9,11,7,4,2],0]
};
// waveform, seconds, frequency sweep ratio, peak amplitude; each has a distinct signature.
const fxProfiles25={
 snake:['square',.085,1.14,.078],blocks:['triangle',.105,.78,.11],wing:['triangle',.10,1.65,.10],
 candy:['sine',.22,1.5,.12],dino:['square',.09,1.22,.055],maze:['square',.07,.64,.055],
 balloon:['triangle',.14,.30,.12],billu:['sine',.28,1.32,.09],fruit:['triangle',.09,.21,.11],
 bubble:['sine',.14,.32,.14],mole:['triangle',.12,.55,.13],rescue:['sine',.18,1.9,.10],
 brick:['triangle',.07,.84,.12],pong:['sine',.055,.94,.15],merge:['triangle',.16,1.5,.12],
 mines:['triangle',.12,.62,.09],sudoku:['sine',.16,1.25,.11],stack:['triangle',.13,.75,.13],
 space:['triangle',.10,.24,.13],bounce:['sine',.19,1.8,.13],pin:['triangle',.08,.66,.14],
 road:['triangle',.13,.47,.10],sky:['sine',.19,1.63,.11],area:['triangle',.10,1.12,.12],
 solitaire:['triangle',.11,.88,.08]
};
let soundOn=true,ac=null,masterBus9=null,musicBus9=null,fxBus9=null,auditionBus9=null,limiter9=null,musicTimer9=null,unlockPromise9=null;
let key9='home',next9=0,step9=0,audioPaused9=false,audioEnded9=false,lastFx9=-Infinity,voiceDuck9=0;
const voices9={music:new Set(),fx:new Set(),test:new Set()},voiceGains9=new WeakMap();
const audioPrefs25={master:85,music:75,fx:80};
// Calibrate the quiet synth mix while retaining independent user preferences.
const MIX25={music:1.65,fx:2};
const clampAudio25=v=>Number.isFinite(Number(v))?Math.max(0,Math.min(100,Number(v))):0;
try{const saved=JSON.parse(localStorage.nishomDedicatedAudio25||localStorage.arcadeAudio25||'{}');for(const k of Object.keys(audioPrefs25))if(Number.isFinite(saved[k]))audioPrefs25[k]=clampAudio25(saved[k]);if(!localStorage.nishomDedicatedAudio25)saveAudio25()}catch{}
function saveAudio25(){try{localStorage.nishomDedicatedAudio25=JSON.stringify(audioPrefs25)}catch{}}
function audio9(){
 if(ac)return ac;
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();masterBus9=ac.createGain();musicBus9=ac.createGain();fxBus9=ac.createGain();auditionBus9=ac.createGain();auditionBus9.gain.value=0;masterBus9.gain.value=0;musicBus9.gain.value=0;fxBus9.gain.value=0;musicBus9.connect(masterBus9);fxBus9.connect(masterBus9);limiter9=ac.createDynamicsCompressor();limiter9.threshold.value=-9;limiter9.knee.value=6;limiter9.ratio.value=20;limiter9.attack.value=.003;limiter9.release.value=.15;masterBus9.connect(limiter9);auditionBus9.connect(limiter9);limiter9.connect(ac.destination);applyAudio25();return ac}catch{ac=null;return null}
}
// Stop queued notes when a scene changes or the user mutes/backgrounds the app.
function stopVoices9(kind){for(const o of voices9[kind]){try{const t=ac.currentTime,gain=voiceGains9.get(o);if(gain){gain.cancelScheduledValues(t);gain.setTargetAtTime(.0001,t,.004)}o.stop(t+.025)}catch{}}voices9[kind].clear()}
function setBus9(bus,value,instant=false){if(!ac||!bus)return;const t=ac.currentTime;bus.gain.cancelScheduledValues(t);if(instant||value===0)bus.gain.setValueAtTime(value,t);else bus.gain.setTargetAtTime(value,t,.035)}
function applyAudio25(){
 for(const e of document.querySelectorAll('[data-audio25]')){const k=e.dataset.audio25;if(!(k in audioPrefs25))continue;e.value=String(audioPrefs25[k]);if(e.nextElementSibling)e.nextElementSibling.textContent=Number(e.value)===0?'Muted':e.value+'%'}
 if(!ac)return;const off=document.hidden||audioPaused9||audioPrefs25.master===0;
 setBus9(masterBus9,off?0:audioPrefs25.master/100);
 setBus9(musicBus9,off||audioEnded9?0:audioPrefs25.music/100*MIX25.music);
 setBus9(fxBus9,off||!soundOn?0:audioPrefs25.fx/100*MIX25.fx);
 if(off||audioPrefs25.music===0||audioEnded9){stopVoices9('music');next9=0}
 if(off||audioPrefs25.fx===0||!soundOn)stopVoices9('fx');
 // Explicit sound previews are isolated from paused game audio, but respect both mute sliders.
 const testOff=document.hidden||!audioPrefs25.master||!audioPrefs25.fx||!soundOn;
 setBus9(auditionBus9,testOff?0:audioPrefs25.master/100*audioPrefs25.fx/100*MIX25.fx);
 if(testOff)stopVoices9('test');
}
function setAudioVolume25(k,v){if(!(k in audioPrefs25))return;audioPrefs25[k]=clampAudio25(v);saveAudio25();applyAudio25()}
function voice9(kind,hz,t,d,w,peak,endHz=hz){
 if(!ac||ac.state!=='running'||document.hidden||(audioPaused9&&kind!=='test')||audioPrefs25.master===0||audioPrefs25[kind==='music'?'music':'fx']===0)return;
 if(voices9[kind].size>=(kind==='music'?48:kind==='test'?6:12))return;
 t=Math.max(ac.currentTime,t);hz=Math.max(50,Math.min(3000,Number(hz)||440));endHz=Math.max(50,Math.min(3000,Number(endHz)||hz));d=Math.max(.035,Math.min(2,d));
 const o=ac.createOscillator(),a=ac.createGain();o.type=w;o.frequency.setValueAtTime(hz,t);if(endHz!==hz)o.frequency.exponentialRampToValueAtTime(endHz,t+d*.86);
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(peak,t+Math.min(.012,d*.2));a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(kind==='music'?musicBus9:kind==='test'?auditionBus9:fxBus9);voices9[kind].add(o);voiceGains9.set(o,a.gain);
 o.onended=()=>{voices9[kind].delete(o);try{o.disconnect();a.disconnect()}catch{}};o.start(t);o.stop(t+d+.025)
}
const hz9=m=>440*Math.pow(2,(m-69)/12);
const major9=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],minor9=[[0,3,7],[8,12,15],[5,8,12],[7,10,14]];
function schedule9(){
 if(!ac||ac.state!=='running'||document.hidden||audioPaused9||audioEnded9||!audioPrefs25.master||!audioPrefs25.music)return;
 const [bpm,root,w,motif,family]=tracks9[key9],beat=30/bpm,t=ac.currentTime;
 if(next9<t||next9===0)next9=t+.045;
 // Reject catch-up storms after a sleeping or busy browser; at most two steps per tick.
 for(let count=0;next9<t+.13&&count<2;count++){
  const i=step9%8,bar=Math.floor(step9/8)%8,ch=(family?minor9:major9)[Math.floor(bar/2)];
  const chordRoot=ch[0],m=motif[(i+(bar%2?2:0))%8]+(bar===7?-2:0);
  if(i===0||i===4)for(const n of ch)voice9('music',hz9(root-12+n),next9,beat*3.6,'sine',.035);
  if([0,3,4,6].includes(i))voice9('music',hz9(root-24+chordRoot+(i===6?7:0)),next9,beat*1.6,'triangle',.09);
  if([0,1,3,4,6,7].includes(i))voice9('music',hz9(root+m),next9,beat*.87,w,w==='square'?.018:.055);
  if(i===0||i===4)voice9('music',80,next9,.11,'sine',.045,50);
  if(i===2||i===6)voice9('music',170,next9,.045,'sine',.018,90);
  next9+=beat;step9++;
 }
}
function audioStatus10(msg){for(const e of document.querySelectorAll('.audioStatus10'))e.textContent=msg}
function unlock9(){
 if(document.hidden)return Promise.resolve(false);
 if(unlockPromise9)return unlockPromise9;
 if(!audio9()){audioStatus10('Sound unavailable on this browser');return Promise.resolve(false)}
 if(ac.state==='running'){if(!musicTimer9)musicTimer9=setInterval(()=>{try{schedule9()}catch{}},35);schedule9();return Promise.resolve(true)}
 unlockPromise9=(async()=>{try{await ac.resume();if(ac.state!=='running')return false;if(!musicTimer9)musicTimer9=setInterval(()=>{try{schedule9()}catch{}},35);applyAudio25();schedule9();audioStatus10('Sound ready');return true}catch{return false}finally{unlockPromise9=null}})();return unlockPromise9
}
function audioScene25(id){if(!tracks9[id])id='home';if(ac){stopVoices9('music');stopVoices9('fx');stopVoices9('test')}key9=id;step9=0;next9=0;audioPaused9=false;audioEnded9=false;lastFx9=-Infinity;applyAudio25();schedule9()}
function audioPause25(paused){audioPaused9=!!paused;if(ac)stopVoices9('test');applyAudio25();if(!paused){next9=0;schedule9()}}
function tone(f=520){if(!soundOn||!ac||ac.state!=='running'||audioPaused9||audioEnded9||document.hidden||!audioPrefs25.master||!audioPrefs25.fx)return;const t=ac.currentTime;if(t-lastFx9<.035)return;lastFx9=t;let [w,d,s,p]=fxProfiles25[key9]||fxProfiles25.snake;if(key9==='space'&&f===350){d=.065;p=.042;s=.38;}f=Math.max(80,Math.min(1800,Number(f)||520));voice9('fx',f,t,d,w,p,f*s);if(['candy','merge','rescue','sky'].includes(key9)&&f>400)voice9('fx',f*1.5,t+.045,d*.8,'sine',p*.35)}
function audioFinish25(win){if(audioEnded9)return;audioEnded9=true;applyAudio25();if(!ac||!soundOn)return;const t=ac.currentTime,notes=win?[60,64,67,72]:[64,60,55];notes.forEach((n,i)=>voice9('fx',hz9(n),t+i*.12,.24,'triangle',.075))}
function catSound(mood){if(!soundOn||!ac||ac.state!=='running'||audioPaused9||audioEnded9||document.hidden||!audioPrefs25.master||!audioPrefs25.fx)return;const t=ac.currentTime;if(t-lastFx9<.035)return;lastFx9=t;if(mood==='sleep'||mood==='purr'){for(let i=0;i<3;i++)voice9('fx',120,t+i*.14,.18,'sine',.07,85)}else{voice9('fx',430,t,.16,'triangle',.09,680);voice9('fx',680,t+.12,.28,'sine',.075,250)}}
async function testAudio10(){if(!await unlock9())return;stopVoices9('test');const t=ac.currentTime,enabled=!!(audioPrefs25.master&&audioPrefs25.fx&&soundOn&&!document.hidden);if(enabled)[60,64,67].forEach((n,i)=>voice9('test',hz9(n),t+i*.20,.19,'triangle',.09));audioStatus10(enabled?'Sound test played':'Sound test muted')}
function mountAudio25(details,onOpen){
 details.className='audio25';const summary=document.createElement('summary');summary.textContent='Sound settings';details.append(summary);details.addEventListener('toggle',()=>{if(details.open){onOpen?.()}else if(ac)stopVoices9('test')});
 for(const [k,label] of [['master','Master volume'],['music','Music'],['fx','Effects']]){const row=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');input.type='range';input.min=0;input.max=100;input.step=1;input.dataset.audio25=k;input.setAttribute('aria-label',label);row.append(label,input,out);details.append(row);input.addEventListener('input',()=>{setAudioVolume25(k,input.value);unlock9()})}
 const test=document.createElement('button');test.type='button';test.textContent='Test sound';test.addEventListener('click',testAudio10);details.append(test);
 const status=document.createElement('small');status.className='audioStatus10';status.setAttribute('role','status');status.textContent='Sound begins after interaction';details.append(status);return details
}
for(const panel of document.querySelectorAll('.audioStatus10')){const inPlay=panel.closest('#play');panel.parentElement.replaceWith(mountAudio25(document.createElement('details'),inPlay?()=>{if(validInput())togglePause()}:undefined))}
document.getElementById('sound').hidden=true;applyAudio25();
// First genuine interaction is required; the score never starts at page load.
for(const event of ['pointerdown','click','keydown'])window.addEventListener(event,()=>{if(!ac||ac.state!=='running')unlock9()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{applyAudio25();if(!document.hidden){next9=0;schedule9()}});
