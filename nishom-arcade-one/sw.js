const PREFIX='nishom-dedicated-';
const CACHE=PREFIX+'v004';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./games/catalog.js','./games/catalog.css','./games/minesweeper.js','./games/sudoku.js','./games/stack-up.js','./games/action-core.js','./games/space-defender.js','./games/bounce-x.js','./games/pin-master.js','./games/road-rush.js','./games/sky-hopper.js','./games/area-capture.js','./games/solitaire.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(e.request.mode==='navigate'){
   try{const response=await fetch(e.request);if(response.ok&&response.headers.get('content-type')?.includes('text/html'))await c.put('./index.html',response.clone());return response}
   catch{return await c.match('./index.html')||Response.error()}
  }
  return await c.match(e.request)||fetch(e.request);
 })());
});

