/* Independent short challenges. All levels are available immediately; no locks, streaks or saved campaigns. */
const challengeTable25={
 snake:[['Eat 8 apples (wraparound)',80],['Eat 12 apples (wraparound)',120],['Eat 16 apples (solid edges)',160]],
 blocks:[['Clear 3 rows',300],['Clear 5 rows with starter blocks',500],['Clear 7 rows with more starter blocks',700]],
 wing:[['Pass 5 gates, wide openings',5],['Pass 8 gates, narrower openings',8],['Pass 12 gates, tight openings',12]],
 dino:[['Run to 40 points',40],['Run to 65 points; flying obstacles',65],['Run to 90 points; varied obstacles',90]],
 maze:[['Collect every pellet, 2 chasers'],['Collect every pellet, 3 chasers'],['Collect every pellet, 4 chasers']],
 brick:[['Break the full brick rack'],['Break a staggered rack'],['Break a deeper rack']],
 pong:[['Win a 7-point match'],['Win a 7-point match against a stronger rival'],['Win a 9-point match against a stronger rival']],
 merge:[['Build a 128 tile'],['Build a 256 tile'],['Build a 512 tile']],
 fruit:[['Slice 8 fruit, 5 misses allowed',80],['Slice 12 fruit, 4 misses allowed',120],['Slice 16 fruit, 3 misses allowed',160]],
 bubble:[['Score 120 with a 4-row board',120],['Score 240 with a 5-row board',240],['Score 360 with a 6-row board',360]],
 candy:[['Score 500 within 25 moves'],['Score 650 within 22 moves'],['Score 800 within 20 moves']],
 mole:[['Score 80 in 30 seconds',80],['Score 120 in 30 seconds',120],['Score 140 in 30 seconds',140]],
 balloon:[['Pop 5 balloons with 15 arrows',50],['Pop 7 balloons with 13 arrows',70],['Pop 9 balloons with 12 arrows',90]],
 billu:[['Free play: feed, talk, play and rest']],
 rescue:[['Bring 5 chicks home'],['Bring 6 chicks home; wider search'],['Bring 8 chicks home; smaller pickup radius']],
 mines:[['6 × 6 board, 5 mines'],['7 × 7 board, 6 mines'],['7 × 7 board, 7 mines']],
 sudoku:[['4 × 4 starter puzzle'],['6 × 6 puzzle'],['6 × 6 puzzle, fewer clues']],
 stack:[['Build a 15-block tower'],['Build 18 blocks, narrower base'],['Build 20 blocks, narrower base']],
 space:[['Clear 20 targets, 3 shields'],['Clear 25 targets, 3 shields'],['Clear 30 targets, 2 shields']],
 bounce:[['Collect 10 stars, wide trampoline'],['Collect 12 stars, smaller trampoline'],['Collect 15 stars, smaller trampoline']],
 pin:[['Finish 3 wheels'],['Finish 4 wheels with tighter spacing'],['Finish 5 wheels with tighter spacing']],
 road:[['Pass 20 cars safely'],['Pass 25 cars, denser traffic'],['Pass 30 cars, denser traffic']],
 sky:[['Climb 12 platforms'],['Climb 14 narrower platforms'],['Climb 16 narrower platforms']],
 area:[['Capture 70% of the field'],['Capture 75% with an agile rival'],['Capture 80% with an agile rival']],
 solitaire:[['Practice deal, draw one card'],['Classic deal, draw one card'],['Classic deal, draw three cards']]
};
function level25(id,n=1){return Math.min(challengeTable25[id]?.length||1,Math.max(1,Math.trunc(Number(n)||1)))}
function challenge25(id,n){return challengeTable25[id]?.[level25(id,n)-1]||['Free play']}
function makeChallengePanel25(onChoose){
 const root=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select'),description=document.createElement('p'),next=document.createElement('button');
 root.className='challenge25';label.textContent='Level ';select.setAttribute('aria-label','Choose level (starts a new round)');label.append(select);description.setAttribute('aria-live','polite');next.type='button';next.textContent='Next level';next.hidden=true;root.append(label,description,next);
 let id='',n=1;select.addEventListener('change',()=>onChoose(Number(select.value)));next.addEventListener('click',()=>onChoose(n+1));
 return {root,show(game,level){id=game;n=level25(id,level);select.replaceChildren();const options=challengeTable25[id]||[['Free play']];for(let i=0;i<options.length;i++){const o=document.createElement('option');o.value=String(i+1);o.textContent=(i+1)+' · '+['Starter','Challenge','Expert'][i];select.append(o)}select.value=String(n);label.hidden=options.length===1;description.textContent=options[n-1][0];next.hidden=true},finish(win){next.hidden=!win||n>=challengeTable25[id].length;if(win)description.textContent=(n===challengeTable25[id].length?'Challenge complete!':'Level '+n+' complete!')+' '+challenge25(id,n)[0]}};
}

/* Form widgets retain their native keyboard behavior; never steer a game from a level or volume control. */
function gameKeyBlocked25(event){
 const t=event.target, key=event.key;
 return !!(event.defaultPrevented || t?.isContentEditable ||
   t?.matches?.('input,textarea,select,[contenteditable]:not([contenteditable=false])') ||
   ([' ','Enter'].includes(key) && t?.matches?.('button,summary,a[href]')));
}
