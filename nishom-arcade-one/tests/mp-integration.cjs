// MPStack integration/upgrade checks against the actual registration and keyboard code.
// This does not simulate a physical browser installation.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
let n=0;const check=(value,message)=>{assert.ok(value,message);n++};
const source=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
class Events {
 constructor(){this.events={};this.state='installing'}
 addEventListener(name,fn){(this.events[name]??=[]).push(fn)}
 fire(name){for(const fn of this.events[name]||[])fn()}
}
async function test(){
 const status={textContent:''},install={},filters={append(){}};
 const sw=new Events(),registration=new Events(),fresh=new Events();
 const href='https://example.test/arcade-one/nishom-arcade-one/';
 Object.assign(registration,{scope:href,installing:fresh,active:null,waiting:null});
 let registrations=0;sw.register=async script=>{check(script==='./sw.js','scoped SW filename');registrations++;return registration};
 Object.defineProperty(sw,'ready',{get(){throw Error('must not use ancestor worker readiness')}});
 const document={querySelectorAll:()=>[],getElementById:id=>({pwaStatus:status,pwaInstall:install,filters}[id]),createElement:()=>({setAttribute(){}})};
 const win=new Events(),ctx=vm.createContext({document,window:win,navigator:{serviceWorker:sw},location:{href,protocol:'https:'},URL,console});
 vm.runInContext(source('runtime/library.js'),ctx);
 await new Promise(setImmediate);
 check(registrations===1&&status.textContent.startsWith('Preparing'),'fresh dedicated registration stays preparing before activation');
 fresh.state='activated';registration.active=fresh;registration.installing=null;fresh.fire('statechange');
 check(status.textContent.startsWith('Offline ready'),'dedicated activation reports offline ready');
 const update=new Events();registration.installing=update;registration.fire('updatefound');
 check(status.textContent.startsWith('Offline ready'),'old complete cache stays usable during upgrade');
 update.state='installed';registration.waiting=update;registration.installing=null;update.fire('statechange');
 check(status.textContent.startsWith('Update ready'),'waiting worker advertises safe upgrade');
 update.state='activated';registration.active=update;registration.waiting=null;update.fire('statechange');sw.fire('controllerchange');
 check(status.textContent.startsWith('Offline ready'),'upgrade activated successfully');
 check(vm.runInContext("(()=>{try{watchOffline25({scope:'https://example.test/arcade-one/'},{});return false}catch{return true}})()",ctx),'reject ancestor scope');
 const files=['index.html','runtime/arcade.css','runtime/audio.js','runtime/library.js','runtime/refinements.js','runtime/progression.js','runtime/legacy-games.js','games/catalog.js','games/action-core.js',...fs.readdirSync(path.join(__dirname,'../games/legacy')).filter(f=>f.endsWith('.js')).map(f=>'games/legacy/'+f)];
 for(const f of files){const code=source(f);
  check(!/getUserMedia|MediaRecorder|navigator\.geolocation|XMLHttpRequest|navigator\.sendBeacon|https?:\/\/(?!www\.w3\.org)/.test(code),'no recording, tracking or external service URLs: '+f);
 }
 console.log('PASS '+n+' MPStack registration, upgrade and privacy integration assertions');
}
test().catch(e=>{console.error(e);process.exitCode=1});
