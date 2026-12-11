
const catalog22={rescue:"Casual",pong:"Skill",merge:"Puzzle",brick:"Arcade",snake:"Arcade",blocks:"Arcade",wing:"Arcade",dino:"Arcade",maze:"Arcade",candy:"Puzzle",bubble:"Puzzle",balloon:"Skill",fruit:"Skill",billu:"Casual",mole:"Casual"};let category22="All";const tiles22=[...document.querySelectorAll(".tiles button[onclick]")];for(const b of tiles22){const key=b.getAttribute("onclick").match(/start\(\x27(.*?)\x27\)/)?.[1];b.dataset.game=key;b.dataset.category=catalog22[key];const tag=document.createElement("small");tag.textContent=catalog22[key];b.append(tag)}for(const cat of ["All","Arcade","Puzzle","Skill","Casual"]){const b=document.createElement("button");b.textContent=cat;b.setAttribute("aria-pressed",String(cat==="All"));b.onclick=()=>{category22=cat;for(const a of document.querySelectorAll("#filters button"))a.setAttribute("aria-pressed",String(a===b));filterGames()};document.getElementById("filters").append(b)}function filterGames(){const q=document.getElementById("gameSearch").value.toLowerCase();for(const b of tiles22)b.hidden=!(b.textContent.toLowerCase().includes(q)&&(category22==="All"||b.dataset.category===category22))}function shuffleGame(){const available=tiles22.filter(b=>!b.hidden);if(available.length)start(available[Math.floor(Math.random()*available.length)].dataset.game)}
/* Use the dedicated registration, not navigator.serviceWorker.ready which can resolve an ancestor worker. */
function watchOffline25(reg,status){
 const expected=new URL('./',location.href).href;
 if(reg.scope!==expected)throw Error('Wrong offline scope');
 const report=()=>{
   if(reg.waiting&&reg.active?.state==='activated')status.textContent='Update ready · Close all Arcade One windows and reopen';
   else if(reg.active?.state==='activated')status.textContent='Offline ready · Install from browser menu';
   else if(reg.installing?.state==='redundant')status.textContent='Offline setup unavailable';
   else status.textContent='Preparing offline games…';
 };
 const watch=()=>{
   const worker=reg.installing||reg.waiting||reg.active;
   worker?.addEventListener('statechange',()=>{if(worker.state==='redundant'&&!reg.active)status.textContent='Offline setup unavailable';else report()});
   report();
 };
 reg.addEventListener('updatefound',watch);
 navigator.serviceWorker.addEventListener('controllerchange',report);
 watch();
}
(()=>{const b=document.getElementById('pwaInstall'),s=document.getElementById('pwaStatus');let prompt;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;b.hidden=false});
 b.onclick=async()=>{if(!prompt)return;try{await prompt.prompt();await prompt.userChoice}catch{ s.textContent='Use your browser menu to install' }finally{prompt=null;b.hidden=true}};
 window.addEventListener('appinstalled',()=>{b.hidden=true;s.textContent='Installed'});
 if('serviceWorker' in navigator&&location.protocol!=='file:'){
   navigator.serviceWorker.register('./sw.js').then(reg=>watchOffline25(reg,s)).catch(()=>{s.textContent='Offline setup unavailable'})
 }else{s.textContent='Host on HTTPS to enable installation and offline caching'}
})();
