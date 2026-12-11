const SUITS=['♠','♥','♣','♦'],RANK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const red=c=>c.s%2===1;
const opposite=(a,b)=>red(a)!==red(b);
export function makeDeck(){const d=Array.from({length:52},(_,i)=>({s:Math.floor(i/13),r:i%13+1,up:false}));for(let i=d.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return d}
// A beginner deck has a known foundation-only solution but remains a shuffled, 52-card deal.
export function makeEasyDeck(rng=Math.random){
 const rank=[1,1,1,1],order=[];
 while(order.length<52){const suits=[0,1,2,3].filter(i=>rank[i]<=13),s=suits[Math.min(suits.length-1,Math.floor(rng()*suits.length))];order.push({s,r:rank[s]++,up:false})}
 let i=0,columns=Array.from({length:7},(_,j)=>order.slice(i,i+=j+1));
 return [...order.slice(28).reverse(),...columns.map(pile=>pile.slice().reverse()).flat().reverse()];
}
export function deal(deck=makeDeck()){let d=deck.map(c=>({...c})),columns=Array.from({length:7},(_,j)=>Array.from({length:j+1},(_,k)=>({...d.pop(),up:k===j})));return{columns,stock:d,waste:[],foundations:[[],[],[],[]]}}
export function validRun(run){return run.length>0&&run.every((c,i)=>c.up&&(!i||(run[i-1].r===c.r+1&&opposite(run[i-1],c))))}
function movePlan(state,from,to){
 if(!from||!to||from.type===to.type&&from.col===to.col)return null;
 const source=from.type==='waste'?state.waste:from.type==='tableau'?state.columns[from.col]:null;if(!source?.length)return null;
 const start=from.type==='waste'?source.length-1:from.index;
 if(!Number.isInteger(start)||start<0||start>=source.length)return null;
 const run=source.slice(start);if(!validRun(run))return null;
 let dest;
 if(to.type==='foundation'){const c=run[0];dest=state.foundations[to.col];if(!dest||run.length!==1||c.s!==to.col||c.r!==dest.length+1)return null}
 else if(to.type==='tableau'){dest=state.columns[to.col];if(!dest)return null;const top=dest.at(-1);if(top?(!top.up||top.r!==run[0].r+1||!opposite(top,run[0])):run[0].r!==13)return null}
 else return null;
 return {source,start,dest};
}
export function moveCard(state,from,to){
 const plan=movePlan(state,from,to);if(!plan)return false;
 const {source,start,dest}=plan;dest.push(...source.splice(start));if(from.type==='tableau'&&source.length)source.at(-1).up=true;return true;
}
/* Suggest only a demonstrably legal move; never reveal concealed cards or change the deal. */
export function solitaireHint(s){
 const sources=[];
 if(s.waste.length)sources.push({type:'waste'});
 for(let col=0;col<7;col++)for(let index=0;index<s.columns[col].length;index++)if(s.columns[col][index].up)sources.push({type:'tableau',col,index});
 const cardFor=f=>f.type==='waste'?s.waste.at(-1):s.columns[f.col][f.index];
 for(const from of sources){const to={type:'foundation',col:cardFor(from).s};if(movePlan(s,from,to))return {from,to}}
 let fallback=null;for(const from of sources)for(let col=0;col<7;col++){const to={type:'tableau',col};if(!movePlan(s,from,to))continue;const opensHidden=from.type==='tableau'&&from.index>0&&!s.columns[from.col][from.index-1].up;if(opensHidden||from.type==='waste')return{from,to};if(s.columns[col].length&&!fallback)fallback={from,to}}
 if(s.stock.length)return {draw:true};
 if(fallback)return fallback;
 if(s.waste.length)return {draw:true};
 return null;
}
export function drawCard(s,count=1){if(s.stock.length){for(let i=0;i<count&&s.stock.length;i++){let c=s.stock.pop();c.up=true;s.waste.push(c)}}else if(s.waste.length){s.stock=s.waste.reverse().map(c=>({...c,up:false}));s.waste=[]}}
export const solitaire={id:'solitaire',title:'Solitaire',category:'Puzzle',color:'#4d6d5b',icon:'<g stroke="#e8dcc1" stroke-width="3"><rect x="18" y="15" width="46" height="70" rx="5" fill="#a4ac92" transform="rotate(-12 41 50)"/><rect x="42" y="12" width="43" height="73" rx="5" fill="#f1e2c8" transform="rotate(12 63 48)"/></g><text x="64" y="59" text-anchor="middle" font-size="32" fill="#a85a62">♥</text>',create(host){
 const challenge=host.challenge||1;let state,selected=null,done=false,easy=challenge===1,suggestion=null;
 const hint=host.element('p','game-hint'),bar=host.element('div','solitaire-top'),table=host.element('div','solitaire-table'),assist=host.element('div','puzzle-actions');
 const intro='Tap a face-up card, then its destination. Stack alternating colours downwards; start each suit pile with an Ace.';
 hint.textContent=intro;hint.setAttribute('aria-live','polite');
 const difficulty=host.element('div','puzzle-actions');const beginner=host.button('Easy deal',()=>{if(!host.paused()){easy=true;host.restart()}},difficulty),classic=host.button('Classic deal',()=>{if(!host.paused()){easy=false;host.restart()}},difficulty);host.stage.append(hint,difficulty,bar,table,assist);if(host.challenge)difficulty.hidden=true;
 const ask=host.button('Show a move',()=>{if(done||host.paused())return;selected=null;suggestion=solitaireHint(state);if(suggestion?.draw)hint.textContent='Try drawing another card from the stock.';else if(suggestion){hint.textContent='Try '+name(sourceCard(suggestion.from))+' to '+destinationName(suggestion.to)+'. Highlighted cards show the move.'}else hint.textContent='No legal move found. Restart for another deal.';draw('hint')},assist);
 const same=(a,b)=>a&&b&&a.type===b.type&&a.col===b.col&&(a.index===b.index||a.type!=='tableau');
 function reset(){state=deal(easy?makeEasyDeck():makeDeck());selected=null;suggestion=null;done=false;hint.textContent=intro;beginner.setAttribute('aria-pressed',String(easy));classic.setAttribute('aria-pressed',String(!easy));draw()}
 function name(c){return RANK[c.r]+SUITS[c.s]}
 function fullName(c){return (['','Ace',...Array.from({length:9},(_,i)=>String(i+2)),'Jack','Queen','King'][c.r])+' of '+['spades','hearts','clubs','diamonds'][c.s]}
 function sourceCard(f){return f.type==='waste'?state.waste.at(-1):state.columns[f.col][f.index]}
 function destinationName(to){return to.type==='foundation'?['spades','hearts','clubs','diamonds'][to.col]+' suit pile':state.columns[to.col].length?name(state.columns[to.col].at(-1)):'empty column '+(to.col+1)}
 function card(c,action,parent,highlighted=false){let b=host.button(c?c.up?name(c):'◆':'—',action,parent);b.className='playing-card'+(c&&!c.up?' card-back':c&&red(c)?' red-card':'')+(highlighted?' selected':'');b.setAttribute('aria-label',c?(c.up?fullName(c):'Face-down card'):'Empty pile');return b}
 function attempt(to){if(!selected){hint.textContent='Choose a face-up card first.';return false}if(moveCard(state,selected,to)){selected=null;suggestion=null;let total=state.foundations.reduce((a,b)=>a+b.length,0);host.score(total);host.sound(520);hint.textContent='Nice move! '+total+' of 52 cards sorted into suit piles.';if(total===52){done=true;host.finish(true,'All four suits completed!')}draw(to.type==='tableau'?{type:'tableau',col:to.col}:to);return true}hint.textContent=to.type==='foundation'?'That suit pile needs the next card of its own suit.':'Try one rank lower in the opposite colour, or a King in an empty column.';return false}
 function pick(from){if(done||host.paused())return;suggestion=null;if(same(selected,from)){selected=null;hint.textContent='Card deselected.';draw(from);return}if(selected&&attempt(from))return;selected=from;hint.textContent='Selected '+fullName(sourceCard(from))+'. Choose its destination.';draw(from)}
 function draw(focus){
  bar.replaceChildren();table.replaceChildren();let focusTarget=null;
  const stock=host.button(state.stock.length?'↻ '+state.stock.length:'↻',()=>{if(!done&&!host.paused()){drawCard(state,challenge===3?3:1);selected=null;suggestion=null;hint.textContent=state.waste.length?'New card: '+fullName(state.waste.at(-1))+'. Choose a card or draw again.':'Stock recycled — draw again.';draw('stock')}},bar);stock.className='playing-card card-back'+(suggestion?.draw?' selected':'');stock.setAttribute('aria-label',state.stock.length?'Draw from '+state.stock.length+' stock cards':'Recycle stock');stock.disabled=done||!state.stock.length&&!state.waste.length;if(focus==='stock')focusTarget=stock;
  const waste={type:'waste'},w=card(state.waste.at(-1),()=>{if(state.waste.length)pick(waste)},bar,same(selected,waste)||same(suggestion?.from,waste));w.disabled=done||!state.waste.length;if(same(focus,waste))focusTarget=w;
  for(let i=0;i<4;i++){const dest={type:'foundation',col:i},c=state.foundations[i].at(-1),b=card(c,()=>{if(!done&&!host.paused())attempt(dest)},bar,same(suggestion?.to,dest));if(!c)b.textContent=SUITS[i];b.setAttribute('aria-label',destinationName(dest)+(c?', top '+fullName(c):', empty'));b.disabled=done;if(same(focus,dest))focusTarget=b}
  for(let j=0;j<7;j++){let col=host.element('div','solitaire-col');table.append(col);let pile=state.columns[j],dest={type:'tableau',col:j};if(!pile.length){const b=card(null,()=>{if(!done&&!host.paused())attempt(dest)},col,suggestion?.to?.type==='tableau'&&suggestion.to.col===j);b.setAttribute('aria-label','Empty column '+(j+1)+', Kings only');b.disabled=done;if(focus?.type==='tableau'&&focus.col===j)focusTarget=b}pile.forEach((c,i)=>{const from={type:'tableau',col:j,index:i},b=card(c,()=>{if(c.up)pick(from)},col,same(selected,from)||same(suggestion?.from,from)||(i===pile.length-1&&suggestion?.to?.type==='tableau'&&suggestion.to.col===j));if(i>0)b.className+=' overlapping';b.disabled=done||!c.up;if(focus?.type==='tableau'&&focus.col===j&&(focus.index===undefined?i===pile.length-1:i===focus.index))focusTarget=b})}
  ask.disabled=done;if(focus==='hint')focusTarget=ask;if(focusTarget&&!focusTarget.disabled)focusTarget.focus?.({preventScroll:true});
 }
 reset();return{reset};
}};
