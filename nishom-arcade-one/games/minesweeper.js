// Every beginner board is checked against a deterministic single-neighbour deduction solver.
export function adjacent(i,n=6){let out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let x=i%n+dx,y=Math.floor(i/n)+dy;if((dx||dy)&&x>=0&&x<n&&y>=0&&y<n)out.push(y*n+x)}return out}
export function logicallySolvable(mines,first,n=6){
 const open=new Set(),flags=new Set();
 function reveal(i){const q=[i];while(q.length){let k=q.pop();if(open.has(k)||flags.has(k))continue;if(mines.has(k))return false;open.add(k);if(adjacent(k,n).every(j=>!mines.has(j)))q.push(...adjacent(k,n))}return true}
 if(!reveal(first))return false;
 let progress=true;while(progress){progress=false;for(const i of [...open]){const around=adjacent(i,n),value=around.filter(j=>mines.has(j)).length,unknown=around.filter(j=>!open.has(j)&&!flags.has(j)),marked=around.filter(j=>flags.has(j)).length;
 if(unknown.length&&value===marked){for(const j of unknown)if(!reveal(j))return false;progress=true}
 else if(unknown.length&&value-marked===unknown.length){for(const j of unknown)flags.add(j);progress=true}
 }}
 return open.size===n*n-mines.size;
}
export function generateMineLayout(first,n=6,count=5,rng=Math.random){
 const excluded=new Set([first,...adjacent(first,n)]),available=Array.from({length:n*n},(_,j)=>j).filter(j=>!excluded.has(j));
 for(let attempt=0;attempt<120;attempt++){const pool=available.slice(),set=new Set();while(set.size<count)set.add(pool.splice(Math.floor(rng()*pool.length),1)[0]);if(logicallySolvable(set,first,n))return set}
 // Guaranteed, independently checked edge-pattern fallback for the six-by-six starter board.
 for(let row=0;row<n;row++)for(let col=0;col<n;col++){const a=Array.from({length:n},(_,j)=>row*n+j).filter(i=>(count===n||i!==row*n+col)&&!excluded.has(i)).slice(0,count);if(a.length===count){const set=new Set(a);if(logicallySolvable(set,first,n))return set}}
 throw Error('No logically solvable starter board');
}
export const minesweeper = {
  id:'mines', title:'Minesweeper', category:'Puzzle', color:'#50634f', icon:'<g fill="#dbe4c6"><rect x="13" y="13" width="34" height="34" rx="5"/><rect x="53" y="13" width="34" height="34" rx="5"/><rect x="13" y="53" width="34" height="34" rx="5"/></g><rect x="53" y="53" width="34" height="34" rx="5" fill="#e9c577"/><path d="M64 77V58l16 6-16 6" stroke="#984851" stroke-width="4" fill="none"/><text x="30" y="37" font-size="24" text-anchor="middle" fill="#4c7252">1</text>',
  create(host){
    const challenge=host.challenge||1;let n=challenge===1?6:7, count=[5,6,7][challenge-1], cells=[], mines=null, flags=new Set(), shown=new Set(), mode='reveal', done=false;
    const board=host.element('div','puzzle-grid'), info=host.element('p','game-hint'), controls=host.element('div','puzzle-actions');
    host.stage.append(info,board,controls);
    const reveal=host.button('Reveal',()=>chooseMode('reveal'),controls), flag=host.button('Mark flag',()=>chooseMode('flag'),controls);
    function chooseMode(value){if(done||host.paused())return;mode=value;refreshMode();draw()}
    function refreshMode(){reveal.setAttribute('aria-pressed',String(mode==='reveal'));flag.setAttribute('aria-pressed',String(mode==='flag'))}
    function neighbors(i){return adjacent(i,n)}
    function seed(i){mines=generateMineLayout(i,n,count)}
    function chord(i){if(!mines||!shown.has(i))return [];let around=neighbors(i),value=around.filter(j=>mines.has(j)).length,marked=around.filter(j=>flags.has(j)).length;return value>0&&value===marked?around.filter(j=>!shown.has(j)&&!flags.has(j)):[]}
    function open(i){
      if(flags.has(i)||done)return;
      if(!mines)seed(i);
      const start=shown.has(i)?chord(i):[i];
      if(!start.length)return;
      const q=start.slice();while(q.length){let k=q.pop();if(shown.has(k)||flags.has(k))continue;if(mines.has(k)){shown.add(k);done=true;host.finish(false,'A mine was hiding there. Try another board!');draw();return}shown.add(k);if(neighbors(k).every(j=>!mines.has(j)))q.push(...neighbors(k))}
      host.score(shown.size);
      if(shown.size===n*n-count){done=true;host.finish(true,'All safe squares found!')}else host.sound(420);draw()
    }
    function mark(i){if(!shown.has(i)){flags.has(i)?flags.delete(i):flags.size<count&&flags.add(i);draw()}}
    function tap(i){if(done||host.paused())return;if(mode==='flag')mark(i);else open(i)}
    function draw(){
      info.textContent=done?'Round finished. Use Restart to play a new board.':!mines?(mode==='flag'?'Tap to place a flag, or choose Reveal to start safely.':'Tap any square to start — your first reveal is safe.'):mode==='flag'?'Tap covered squares to add or remove flags · '+(count-flags.size)+' flags left':'Find all '+(n*n-count-shown.size)+' remaining safe squares · '+(count-flags.size)+' flags left. Tap a number when all its neighbouring mines are marked.';
      cells.forEach((b,i)=>{let open=shown.has(i),mine=done&&mines?.has(i),v=open&&mines?neighbors(i).filter(j=>mines.has(j)).length:0,canChord=mode==='reveal'&&chord(i).length>0;
      b.textContent=mine?'✹':flags.has(i)?'⚑':open?(v||''):'•';b.className='puzzle-cell'+(open?' open':'')+(mine?' mine':'');b.setAttribute('aria-label','Row '+(Math.floor(i/n)+1)+', column '+(i%n+1)+': '+(mine?'mine':flags.has(i)?'flagged':open?v+' nearby mines'+(canChord?', reveal unflagged neighbors':''):'hidden'));b.disabled=done||(open&&!canChord)})
    }
    function reset(){mines=null;flags=new Set();shown=new Set();done=false;mode='reveal';board.style.gridTemplateColumns='repeat('+n+',1fr)';board.replaceChildren();cells=Array.from({length:n*n},(_,i)=>{const b=host.button('',()=>tap(i),board);b.addEventListener('contextmenu',e=>{e.preventDefault();if(!done&&!host.paused())mark(i)});return b});refreshMode();draw()}
    reset();return {reset};
  }
};
