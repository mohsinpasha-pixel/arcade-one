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
export function moveCard(state,from,to){
 if(!from||!to||from.type===to.type&&from.col===to.col)return false;
 const source=from.type==='waste'?state.waste:from.type==='tableau'?state.columns[from.col]:null;if(!source?.length)return false;
 const start=from.type==='waste'?source.length-1:from.index,run=source.slice(start);
 if(!validRun(run))return false;
 let dest;
 if(to.type==='foundation'){const c=run[0];dest=state.foundations[to.col];if(run.length!==1||c.s!==to.col||c.r!==dest.length+1)return false}
 else if(to.type==='tableau'){dest=state.columns[to.col];const top=dest.at(-1);if(top?(!top.up||top.r!==run[0].r+1||!opposite(top,run[0])):run[0].r!==13)return false}
 else return false;
 dest.push(...source.splice(start));if(from.type==='tableau'&&source.length)source.at(-1).up=true;return true;
}
export function drawCard(s,count=1){if(s.stock.length){for(let i=0;i<count&&s.stock.length;i++){let c=s.stock.pop();c.up=true;s.waste.push(c)}}else if(s.waste.length){s.stock=s.waste.reverse().map(c=>({...c,up:false}));s.waste=[]}}
export const solitaire={id:'solitaire',title:'Solitaire',category:'Puzzle',color:'#4d6d5b',icon:'<g stroke="#e8dcc1" stroke-width="3"><rect x="18" y="15" width="46" height="70" rx="5" fill="#a4ac92" transform="rotate(-12 41 50)"/><rect x="42" y="12" width="43" height="73" rx="5" fill="#f1e2c8" transform="rotate(12 63 48)"/></g><text x="64" y="59" text-anchor="middle" font-size="32" fill="#a85a62">♥</text>',create(host){
 const challenge=host.challenge||1;let state,selected=null,done=false,easy=challenge===1;const hint=host.element('p','game-hint'),bar=host.element('div','solitaire-top'),table=host.element('div','solitaire-table');hint.textContent='Tap a face-up card, then its destination. Build alternating colours downward; move Aces up to the four suit piles.';const difficulty=host.element('div','puzzle-actions');const beginner=host.button('Easy deal',()=>{if(!host.paused()){easy=true;host.restart()}},difficulty),classic=host.button('Classic deal',()=>{if(!host.paused()){easy=false;host.restart()}},difficulty);host.stage.append(hint,difficulty,bar,table);if(host.challenge)difficulty.hidden=true;
 function reset(){state=deal(easy?makeEasyDeck():makeDeck());selected=null;done=false;beginner.setAttribute('aria-pressed',String(easy));classic.setAttribute('aria-pressed',String(!easy));draw()}
 function name(c){return RANK[c.r]+SUITS[c.s]}
 function card(c,action,parent,sel=false){let b=host.button(c?c.up?name(c):'◆':'—',action,parent);b.className='playing-card'+(c&&!c.up?' card-back':c&&red(c)?' red-card':'')+(sel?' selected':'');b.setAttribute('aria-label',c?(c.up?name(c):'Face-down card'):'Empty pile');return b}
 function attempt(to){if(selected&&moveCard(state,selected,to)){selected=null;let total=state.foundations.reduce((a,b)=>a+b.length,0);host.score(total);host.sound(520);if(total===52){done=true;host.finish(true,'All four suits completed!')}draw();return true}return false}
 function pick(from){if(done||host.paused())return;if(selected&&attempt(from))return;selected=selected&&JSON.stringify(selected)===JSON.stringify(from)?null:from;draw()}
 function draw(){bar.replaceChildren();table.replaceChildren();const stock=host.button(state.stock.length?'↻ '+state.stock.length:'↻',()=>{if(!done&&!host.paused()){drawCard(state,challenge===3?3:1);selected=null;draw()}},bar);stock.className='playing-card card-back';stock.setAttribute('aria-label','Draw or recycle stock');card(state.waste.at(-1),()=>{if(state.waste.length)pick({type:'waste'})},bar,selected?.type==='waste');
 for(let i=0;i<4;i++){const c=state.foundations[i].at(-1),b=card(c,()=>{if(!done&&!host.paused())attempt({type:'foundation',col:i})},bar);if(!c)b.textContent=SUITS[i]}
 for(let j=0;j<7;j++){let col=host.element('div','solitaire-col');table.append(col);let pile=state.columns[j];if(!pile.length)card(null,()=>{if(!done&&!host.paused())attempt({type:'tableau',col:j})},col);pile.forEach((c,i)=>{let b=card(c,()=>{if(c.up)pick({type:'tableau',col:j,index:i})},col,selected?.type==='tableau'&&selected.col===j&&selected.index===i);if(i>0)b.className+=' overlapping';b.disabled=!c.up})}}
 reset();return{reset};
}};
