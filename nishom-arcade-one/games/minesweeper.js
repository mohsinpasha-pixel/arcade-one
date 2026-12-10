export const minesweeper = {
  id:'mines', title:'Minesweeper', category:'Puzzle', color:'#50634f', icon:'<g fill="#dbe4c6"><rect x="13" y="13" width="34" height="34" rx="5"/><rect x="53" y="13" width="34" height="34" rx="5"/><rect x="13" y="53" width="34" height="34" rx="5"/></g><rect x="53" y="53" width="34" height="34" rx="5" fill="#e9c577"/><path d="M64 77V58l16 6-16 6" stroke="#984851" stroke-width="4" fill="none"/><text x="30" y="37" font-size="24" text-anchor="middle" fill="#4c7252">1</text>',
  create(host){
    let n=6, count=5, cells=[], mines=null, flags=new Set(), shown=new Set(), mode='reveal', done=false;
    const board=host.element('div','puzzle-grid'), info=host.element('p','game-hint'), controls=host.element('div','puzzle-actions');
    host.stage.append(info,board,controls);
    const reveal=host.button('Reveal',()=>{mode='reveal';refreshMode()},controls), flag=host.button('Mark flag',()=>{mode='flag';refreshMode()},controls);
    function refreshMode(){reveal.setAttribute('aria-pressed',String(mode==='reveal'));flag.setAttribute('aria-pressed',String(mode==='flag'))}
    function neighbors(i){let out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let x=i%n+dx,y=Math.floor(i/n)+dy;if((dx||dy)&&x>=0&&x<n&&y>=0&&y<n)out.push(y*n+x)}return out}
    function seed(i){const excluded=new Set([i,...neighbors(i)]), available=Array.from({length:n*n},(_,j)=>j).filter(j=>!excluded.has(j));mines=new Set();while(mines.size<count){const j=Math.floor(Math.random()*available.length);mines.add(available.splice(j,1)[0])}}
    function open(i){if(flags.has(i)||shown.has(i)||done)return;if(!mines)seed(i);if(mines.has(i)){shown.add(i);done=true;host.finish(false,'A mine was hiding there. Try another board!');draw();return}let q=[i];while(q.length){let k=q.pop();if(shown.has(k)||flags.has(k)||mines.has(k))continue;shown.add(k);if(neighbors(k).every(j=>!mines.has(j)))q.push(...neighbors(k))}host.score(shown.size);if(shown.size===n*n-count){done=true;host.finish(true,'All safe squares found!')}else host.sound(420);draw()}
    function tap(i){if(done||host.paused())return;if(mode==='flag'){if(!shown.has(i)){flags.has(i)?flags.delete(i):flags.size<count&&flags.add(i);draw()}}else open(i)}
    function draw(){info.textContent='Find the safe squares · '+(count-flags.size)+' flags left';cells.forEach((b,i)=>{let open=shown.has(i),mine=done&&mines?.has(i),v=open&&mines?neighbors(i).filter(j=>mines.has(j)).length:0;b.textContent=mine?'✹':flags.has(i)?'⚑':open?(v||''):'•';b.className='puzzle-cell'+(open?' open':'')+(mine?' mine':'');b.setAttribute('aria-label','Row '+(Math.floor(i/n)+1)+', column '+(i%n+1)+': '+(mine?'mine':flags.has(i)?'flagged':open?v+' nearby mines':'hidden'));b.disabled=done||open})}
    function reset(){mines=null;flags=new Set();shown=new Set();done=false;mode='reveal';board.style.gridTemplateColumns='repeat('+n+',1fr)';board.replaceChildren();cells=Array.from({length:n*n},(_,i)=>{const b=host.button('',()=>tap(i),board);b.addEventListener('contextmenu',e=>{e.preventDefault();if(!done&&!host.paused()&&!shown.has(i)){flags.has(i)?flags.delete(i):flags.size<count&&flags.add(i);draw()}});return b});refreshMode();draw()}
    reset();return {reset};
  }
};
