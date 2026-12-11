/* Local-only library preferences; no account, telemetry or external services. */
(() => {
  const read = key => { try { const v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v.filter(x=>typeof x==='string'):[]; } catch{return []} };
  const write = (key,v) => { try{localStorage.setItem(key,JSON.stringify(v))}catch{} };
  let favourites=read('nishomFavourites'),recent=read('nishomRecent'),current=null;
  const markPlayed=id=>{if(!id)return;current=id;recent=[id,...recent.filter(x=>x!==id)].slice(0,25);write('nishomRecent',recent);sync()};
  const sync=()=>{for(const b of document.querySelectorAll('.favourite')){const selected=favourites.includes(current);b.setAttribute('aria-pressed',String(selected));b.textContent=selected?'★ Favourited':'☆ Favourite'}};
  const oldStart=start;
  start=function(id,...args){if(!registry.has(id))return;oldStart(id,...args);markPlayed(id)};
  document.addEventListener('DOMContentLoaded',()=>{
    const filters=document.getElementById('filters');
    const note=document.createElement('p');note.className='library-note';note.textContent='25 games · No accounts, ads or tracking. Scores and settings stay on this device.';
    filters.before(note);
    const empty=document.createElement('p');empty.className='library-note';empty.hidden=true;empty.setAttribute('role','status');document.querySelector('.tiles').after(empty);
    filterGames=function(){
      const q=document.getElementById('gameSearch').value.trim().toLowerCase();
      let visible=0;for(const b of tiles22){
        const id=b.dataset.game;
        const matches=category22==='All'||(category22==='Favourites'?favourites.includes(id):category22==='Recent'?recent.includes(id):b.dataset.category===category22);
        b.hidden=!(matches&&b.textContent.toLowerCase().includes(q));if(!b.hidden)visible++;
      }
      empty.hidden=visible>0;empty.textContent=category22==='Favourites'&&!favourites.length?'Open a game and tap ☆ Favourite to save it here.':category22==='Recent'&&!recent.length?'Your played games will appear here.':'No games match. Try another search or category.';
    };
    for(const label of ['Favourites','Recent']){
      const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed','false');
      b.onclick=()=>{category22=label;for(const other of filters.querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));filterGames()};filters.append(b);
    }
    for(const header of document.querySelectorAll('#play header,.modular-header')){
      const b=document.createElement('button');b.type='button';b.className='favourite';
      b.onclick=()=>{if(!current)return;favourites=favourites.includes(current)?favourites.filter(x=>x!==current):[...favourites,current];write('nishomFavourites',favourites);sync();filterGames()};header.append(b);
    }
    document.querySelector('.tiles').addEventListener('click',e=>{const tile=e.target.closest('button[data-game]');if(tile)markPlayed(tile.dataset.game)},true);
    sync();filterGames();
  });
})();
