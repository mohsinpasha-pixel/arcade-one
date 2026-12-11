// Executes the real browser audio controller using a deterministic Web Audio test double.
// Tests scheduling/routing/state, not subjective acoustic quality or actual device output.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ids='snake blocks wing candy dino maze rescue balloon billu fruit bubble mole pong merge brick mines sudoku stack space bounce pin road sky area solitaire'.split(' ');
let checks=0;function check(v,m){assert.ok(v,m);checks++}
const events={},windowEvents={};let timers=[],contexts=[],oscillators=[],gains=[];
class Param{constructor(v=0){this.value=v;this.events=[]}setValueAtTime(v,t){assert.ok(Number.isFinite(v)&&Number.isFinite(t));this.value=v;this.events.push(['set',v,t])}setTargetAtTime(v,t,d){assert.ok(d>0);this.value=v;this.events.push(['target',v,t,d])}linearRampToValueAtTime(v,t){assert.ok(v>=0);this.events.push(['linear',v,t])}exponentialRampToValueAtTime(v,t){assert.ok(v>0);this.events.push(['exp',v,t])}cancelScheduledValues(t){this.events.push(['cancel',t])}}
class Gain{constructor(){this.gain=new Param();gains.push(this)}connect(next){this.next=next}disconnect(){this.disconnected=true}}
class Compressor{constructor(){for(const k of ['threshold','knee','ratio','attack','release'])this[k]=new Param()}connect(next){this.next=next}}
class Osc{constructor(){this.frequency=new Param(440);oscillators.push(this)}connect(next){this.next=next}disconnect(){this.disconnected=true}start(t){this.started=t}stop(t){this.stopped=t}}
class AC{constructor(){this.state='suspended';this.currentTime=0;this.destination={};contexts.push(this)}createGain(){return new Gain()}createOscillator(){return new Osc()}createDynamicsCompressor(){return new Compressor()}async resume(){this.state='running'}}
const slides=['master','music','fx'].flatMap(k=>[0,1,2].map(()=>({dataset:{audio25:k},value:'',nextElementSibling:{textContent:''}})));
const document={hidden:false,getElementById:()=>({hidden:false}),querySelectorAll:s=>s==='[data-audio25]'?slides:[],addEventListener:(e,f)=>events[e]=f};
const localStorage={arcadeAudio25:'{"master":75,"music":65,"fx":75}'};
const sandbox={window:{AudioContext:AC,addEventListener:(e,f)=>windowEvents[e]=f},document,localStorage,console,setInterval:f=>(timers.push(f),timers.length),clearInterval(){}};
const ctx=vm.createContext(sandbox),run=s=>vm.runInContext(s,ctx);
run(read('runtime/audio.js'));
function advance(dt){contexts[0].currentTime+=dt;for(const o of oscillators)if(!o.ended&&o.stopped<=contexts[0].currentTime){o.ended=true;o.onended?.()}for(const f of timers)f()}
(async()=>{
check(contexts.length===0&&oscillators.length===0,'no autoplay/audio context on load');
check(run('Object.keys(tracks9).length')===26,'home plus 25 tracks');check(run('Object.keys(fxProfiles25).length')===25,'25 effect profiles');
check(run('new Set(Object.values(tracks9).map(x=>JSON.stringify(x))).size')===26,'distinct musical arrangements');
check(run('new Set(Object.values(fxProfiles25).map(x=>JSON.stringify(x))).size')===25,'distinct effect profiles');
check(localStorage.nishomDedicatedAudio25===localStorage.arcadeAudio25,'migrate existing volume without changing old edition key');check(slides.every(x=>x.value===String(JSON.parse(localStorage.arcadeAudio25)[x.dataset.audio25])),'all nine sliders restored');
await run('unlock9()');check(contexts.length===1&&timers.length===1,'one context and scheduler');
await run('unlock9()');check(contexts.length===1&&timers.length===1,'repeat gesture idempotent');
check(run('musicBus9.next===masterBus9&&fxBus9.next===masterBus9&&masterBus9.next===limiter9&&limiter9.next===ac.destination'),'separate output buses into master');
check(run('musicBus9.gain.value===.65*1.65&&fxBus9.gain.value===.75*2'),'existing preferences receive louder calibrated mix');
check(run('limiter9.threshold.value===-9&&limiter9.ratio.value===20&&limiter9.attack.value===.003'),'shared compression limits concurrent peaks');
run("setAudioVolume25('master',100);setAudioVolume25('music',100);setAudioVolume25('fx',100)");
check(run('masterBus9.gain.value===1&&musicBus9.gain.value===1.65&&fxBus9.gain.value===2'),'max levels use calibrated buses');
run("setAudioVolume25('master',75);setAudioVolume25('music',65);setAudioVolume25('fx',75)");
for(const id of ids){
 run('audioScene25('+JSON.stringify(id)+')');check(run('key9')===id,id+' scene');check(run('voices9.music.size')>0,id+' schedules score');const before=oscillators.length;
 run('tone(650)');check(oscillators.length>before,id+' effect emitted');
 const fx=oscillators.slice(before);check(fx.every(o=>o.next.next===run('fxBus9')),id+' FX routing');check(fx.every(o=>o.stopped>o.started),id+' finite voices');
 advance(.4);
}
run("audioScene25('home')");check(run('key9')==='home','home restored');check(run('voices9.fx.size')===0,'scene clears FX');
run("setAudioVolume25('master',0)");let before=oscillators.length;run('tone(600);schedule9()');advance(.5);check(oscillators.length===before&&run('masterBus9.gain.value')===0,'master zero prevents music and FX');
check(slides.filter(s=>s.dataset.audio25==='master').every(s=>s.nextElementSibling.textContent==='Muted'),'mute synchronized');
run("setAudioVolume25('master',75);setAudioVolume25('music',0)");before=oscillators.length;advance(.5);check(oscillators.length===before&&run('musicBus9.gain.value')===0,'music only muted');
run("audioScene25('pong');tone(500)");check(oscillators.length>before,'FX independent of music');
run("setAudioVolume25('fx',0);setAudioVolume25('music',65)");advance(.5);before=oscillators.length;run('tone(500)');check(oscillators.length===before&&run('fxBus9.gain.value')===0,'FX independent mute');
run("setAudioVolume25('fx',75);audioPause25(true)");before=oscillators.length;advance(2);run('tone(500)');check(oscillators.length===before&&run('masterBus9.gain.value')===0,'pause silences');
await run('testAudio10()');check(run('voices9.test.size')===3&&run('voices9.music.size')===0&&run('masterBus9.gain.value')===0&&run('auditionBus9.gain.value')>0,'explicit sound preview while paused, no game music');
check(oscillators.slice(-3).every(o=>o.next.next===run('auditionBus9')),'preview has its own compressed bus');
run("setAudioVolume25('master',0)");check(run('voices9.test.size')===0&&run('auditionBus9.gain.value')===0,'preview respects master mute');
await run('testAudio10()');check(run('voices9.test.size')===0,'muted preview is silent');
run("setAudioVolume25('master',75)");await run('testAudio10()');check(run('voices9.test.size')===3,'unmuted preview works without resuming game');
run('audioPause25(false)');check(run('voices9.test.size')===0,'resuming clears preview');check(run('masterBus9.gain.value')>0,'resume restores');
document.hidden=true;events.visibilitychange();before=oscillators.length;advance(20);run('tone(500)');check(oscillators.length===before&&run('masterBus9.gain.value')===0,'background silent and no backlog');
document.hidden=false;events.visibilitychange();check(oscillators.length-before<10,'foreground resumes without note storm');
run("audioScene25('billu');catSound('happy')");check(run('voices9.fx.size')===2,'Milo expressive meow synthesis');
advance(.8);run("catSound('sleep')");check(run('voices9.fx.size')===3,'Milo purr synthesis');
run("audioScene25('space');audioFinish25(true)");check(run('voices9.music.size')===0&&run('voices9.fx.size')===4,'win cue and music stop');
before=oscillators.length;advance(1);run('schedule9();tone(400)');check(oscillators.length===before,'finished session stays quiet');
run("audioScene25('space');audioFinish25(false)");check(run('voices9.fx.size')===3,'loss cue');
run("setAudioVolume25('master',-1);setAudioVolume25('music',200);setAudioVolume25('fx',NaN)");const prefs=JSON.parse(localStorage.nishomDedicatedAudio25);check(prefs.master===0&&prefs.music===100&&prefs.fx===0,'preferences clamped and persisted');check(localStorage.arcadeAudio25==='{"master":75,"music":65,"fx":75}','stable or beta volume key not overwritten');
check(!/getUserMedia|MediaRecorder|\bfetch\(|speechSynthesis|new Audio\(/.test(read('runtime/audio.js')),'no recording or external audio dependencies');
const sw=read('sw.js');check(sw.includes("'./runtime/audio.js'")&&/v0[0-9]+/.test(sw),'engine included in offline version');
console.log('PASS '+checks+' audio profile, routing, lifecycle, preference and privacy assertions');
})().catch(e=>{console.error(e);process.exitCode=1});
