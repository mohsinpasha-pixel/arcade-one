export const sudoku = {
 id:'sudoku',title:'Sudoku',category:'Puzzle',color:'#776746',icon:'<rect x="10" y="10" width="80" height="80" rx="8" fill="#f2e4c3"/><path d="M30 10v80M50 10v80M70 10v80M10 30h80M10 50h80M10 70h80" stroke="#8e775f" stroke-width="2"/><path d="M50 10v80M10 50h80" stroke="#4d5945" stroke-width="4"/><g font-size="17" font-weight="bold" text-anchor="middle" fill="#4d5945"><text x="20" y="26">1</text><text x="60" y="46">3</text><text x="40" y="66">4</text><text x="80" y="86">2</text></g>',
 create(host){
  let solution=[],given=[],values=[],selected=-1,n=4,br=2,bc=2,done=false;
  const info=host.element('p','game-hint'),board=host.element('div','puzzle-grid'),pad=host.element('div','puzzle-actions'),difficulty=host.element('div','puzzle-actions');
  host.stage.append(info,difficulty,board,pad);
  const easy=host.button('4 × 4',()=>change(4),difficulty), hard=host.button('6 × 6',()=>change(6),difficulty);
  let cells=[];
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  function change(size){n=size;br=2;bc=n/2;host.restart()}
  function candidates(a,i){let row=Math.floor(i/n),col=i%n;return Array.from({length:n},(_,k)=>k+1).filter(v=>!a.some((x,j)=>x===v&&(Math.floor(j/n)===row||j%n===col||(Math.floor(Math.floor(j/n)/br)===Math.floor(row/br)&&Math.floor((j%n)/bc)===Math.floor(col/bc)))))}
  function solutions(a,limit=2){let i=-1,options;for(let j=0;j<a.length;j++)if(!a[j]){let o=candidates(a,j);if(!o.length)return 0;if(i<0||o.length<options.length){i=j;options=o}}if(i<0)return 1;let total=0;for(let v of options){a[i]=v;total+=solutions(a,limit-total);a[i]=0;if(total>=limit)break}return total}
  function reset(){done=false;selected=-1;let nums=shuffle(Array.from({length:n},(_,i)=>i+1));solution=Array.from({length:n*n},(_,i)=>nums[(Math.floor(i/n)*bc+Math.floor(Math.floor(i/n)/br)+i%n)%n]);given=solution.slice();let removed=0;for(let i of shuffle(Array.from({length:n*n},(_,i)=>i))){let v=given[i];given[i]=0;if(solutions(given.slice())!==1)given[i]=v;else removed++;if(removed>=(n===4?8:18))break}values=given.slice();board.style.gridTemplateColumns='repeat('+n+',1fr)';board.replaceChildren();pad.replaceChildren();cells=values.map((_,i)=>host.button('',()=>{if(!done&&!host.paused()&&!given[i]){selected=i;draw()}},board));for(let v=1;v<=n;v++)host.button(String(v),()=>put(v),pad);host.button('Clear',()=>put(0),pad);easy.setAttribute('aria-pressed',String(n===4));hard.setAttribute('aria-pressed',String(n===6));draw()}
  function put(v){if(done||host.paused()||selected<0||given[selected])return;values[selected]=v;host.score(values.filter((x,i)=>x&&!given[i]&&x===solution[i]).length);if(values.every((x,i)=>x===solution[i])){done=true;host.finish(true,'Beautiful! Every square is correct.')}else host.sound(v===solution[selected]?520:290);draw()}
  function draw(){info.textContent='Fill each row, column and outlined box with 1–'+n+'.';cells.forEach((b,i)=>{const r=Math.floor(i/n),c=i%n;b.textContent=values[i]||'';b.className='puzzle-cell sudoku'+(given[i]?' given':'')+(i===selected?' selected':'')+(values[i]&&!given[i]&&values[i]!==solution[i]?' incorrect':'');b.style.borderRightWidth=(c+1)%bc===0&&c<n-1?'4px':'';b.style.borderBottomWidth=(r+1)%br===0&&r<n-1?'4px':'';b.disabled=!!given[i]||done;b.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+', '+(values[i]||'empty')+(given[i]?', given':''))})}
  reset();return{reset,key(k){if(/^[1-6]$/.test(k)&&Number(k)<=n)put(Number(k));if(k==='Backspace'||k==='Delete')put(0)}};
 }
};
