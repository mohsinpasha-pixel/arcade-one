const PREFIX='nishom-dedicated-';
const CACHE=PREFIX+'v014-snake';
const FILES=['./runtime/progression.js','./games/scene-art.js','./assets/game-art/area.svg','./assets/game-art/balloon.svg','./assets/game-art/billu.svg','./assets/game-art/blocks.svg','./assets/game-art/bounce.svg','./assets/game-art/brick.svg','./assets/game-art/bubble.svg','./assets/game-art/candy.svg','./assets/game-art/dino.svg','./assets/game-art/fruit.svg','./assets/game-art/maze.svg','./assets/game-art/merge.svg','./assets/game-art/mines.svg','./assets/game-art/mole.svg','./assets/game-art/pin.svg','./assets/game-art/pong.svg','./assets/game-art/rescue.svg','./assets/game-art/road.svg','./assets/game-art/sky.svg','./assets/game-art/snake.svg','./assets/game-art/solitaire.svg','./assets/game-art/space.svg','./assets/game-art/stack.svg','./assets/game-art/sudoku.svg','./assets/game-art/wing.svg','./','./index.html','./manifest.webmanifest','./icon.svg','./assets/brand-lockup.webp','./assets/icon-192.png','./assets/icon-512.png','./runtime/arcade.css','./runtime/legacy-games.js','./runtime/audio.js','./games/legacy/balloon-blitz.js','./games/legacy/bird-rescue.js','./games/legacy/block-rush.js','./games/legacy/brick-barrage.js','./games/legacy/bubble-blast.js','./games/legacy/candy-pop.js','./games/legacy/dino-run.js','./games/legacy/flippy.js','./games/legacy/fruit-slash.js','./games/legacy/index.js','./games/legacy/maze-munch.js','./games/legacy/merge-mania.js','./games/legacy/mole-smash.js','./games/legacy/pong.js','./games/legacy/snake.js','./games/legacy/talking-milo.js','./runtime/library.js','./runtime/refinements.js','./games/catalog.js','./games/catalog.css','./games/minesweeper.js','./games/sudoku.js','./games/stack-up.js','./games/action-core.js','./games/space-defender.js','./games/bounce-x.js','./games/pin-master.js','./games/road-rush.js','./games/sky-hopper.js','./games/area-capture.js','./games/solitaire.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  if(e.request.mode==='navigate'){
   // A worker serves its own complete version; never mix a new HTML shell with old cached scripts.
   return await c.match('./index.html')||Response.error();
  }
  return await c.match(e.request)||fetch(e.request);
 })());
});


