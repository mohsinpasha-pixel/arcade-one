/* Independent short challenges. All levels are available immediately; no locks, streaks or saved campaigns. Only local level preference and clear markers are retained. */
const challengeTable25={
 snake:[['Apple Meadow · 8 apples · wrap edges',80],['Olive Terrace · 12 apples · wrap edges and stone rows',120],['Moonlit Grove · 16 apples · solid edges and stone lanes',160]],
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
// Short, game-specific instructions shown before the first input. The changing
// challenge goal remains separate; this is the player's rulebook, not a gate.
const howToRules25={
 snake:'Swipe or tap an arrow to start and steer. Collect the apples; avoid your tail and stone obstacles. Meadow and Terrace wrap at the edges; Grove has solid edges.',
 blocks:'Move falling blocks left or right, rotate to fit, then tap Drop. Complete horizontal rows before blocks reach the top.',
 wing:'Tap the sky or FLAP to rise. Let the bird glide down through each gap; avoid the ground, sky edge and gate edges.',
 candy:'Tap or swipe two neighbouring candies to swap them. Match at least three identical shapes; use Show hint if stuck. Reach the goal before moves run out.',
 dino:'Tap Jump over ground obstacles and Duck under flying obstacles. Keep running until the distance goal; avoid collisions.',
 maze:'Swipe or use arrows to collect every pellet. Avoid the pursuing vegetables; golden pellets temporarily let you catch them.',
 rescue:'Drag or use arrows to fly to the highlighted chick. Carry it back to the nest, then rescue the next one.',
 balloon:'Drag to aim using the dotted path, then release to shoot. Or use Aim up/down and Fire. Pop enough balloons before the arrows run out.',
 billu:'Tap or stroke Milo, or choose Feed, Play, Meow, Purr, Talk or Sleep. Wake him to play again. No score, microphone or recording.',
 fruit:'Swipe through flying fruit or tap to slice it. Avoid bombs and do not miss too many fruit. Use the arrows and Slice for keyboard-accessible play.',
 bubble:'Aim along the dotted guide and release to shoot. Match three connected bubbles with the same symbol and colour before they reach the line.',
 mole:'Tap moles as they appear. Avoid red × decoys and reach the score goal before time runs out. Arrows and Space also work.',
 pong:'Drag or move your paddle left and right to return the ball. Earn points when the opponent misses; reach the match target first.',
 merge:'Swipe or tap an arrow to slide all tiles. Equal numbers merge into a larger number. Reach the target tile before the board fills up.',
 brick:'Tap Launch, then drag or move your paddle to return the ball. Break every brick. You have three lives.',
 mines:'Tap any square for a safe first reveal. Numbers count neighbouring mines. Choose Mark flag for suspected mines, then Reveal to uncover every safe square.',
 sudoku:'Choose an empty square, then tap a number. Fill every row, column and outlined box without repeats. Use Clear to correct a choice.',
 stack:'Tap Drop block when the moving block lines up with the tower. A poor overlap trims the next block; a complete miss ends the round.',
 space:'Move your ship left and right or drag; it fires automatically. Line up with drifting targets and clear the goal before your shields run out.',
 bounce:'Move the trampoline beneath the landing marker, then use its edges to steer the bouncing ball toward stars. Do not let the ball fall past it.',
 pin:'Tap Launch pin when the wheel shows a check mark. Fit every pin between the existing pins without touching one, then finish the remaining wheels.',
 road:'Tap a lane or use the arrows to steer around traffic. Pass the required cars without colliding; you have three chances.',
 sky:'Drag or use arrows to steer the bouncing hopper onto higher platforms. Land on the next platform and keep climbing; do not fall.',
 area:'Follow the green border, then cross unclaimed space and return to green to capture it. Avoid the rival and your own unfinished trail.',
 solitaire:'Tap a face-up card and then its destination. Build descending alternating-colour columns and same-suit piles from Ace to King. Draw stock when needed.'
};
function howTo25(id){return Object.hasOwn(howToRules25,id)?howToRules25[id]:''}
function level25(id,n=1){return Math.min(Object.hasOwn(challengeTable25,id)?challengeTable25[id].length:1,Math.max(1,Math.trunc(Number(n)||1)))}
const progressionKey25='nishomDedicatedChallenge25';
// Store only selected challenge and completed levels. No accounts, dates, playtime or analytics.
function cleanProgress25(raw){
 const data=Object.create(null);
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return data;
 for(const id of Object.keys(challengeTable25)){
  if(id==='billu'||!Object.hasOwn(raw,id))continue;
  const entry=raw[id];
  if(!entry||typeof entry!=='object'||Array.isArray(entry))continue;
  const selected=Number.isInteger(entry.selected)?level25(id,entry.selected):1;
  const cleared=Number.isInteger(entry.cleared)&&entry.cleared>=0&&entry.cleared<=7?entry.cleared:0;
  data[id]={selected,cleared};
 }
 return data;
}
let progress25=Object.create(null);
function refreshChallenge25(){
 try{
  const stored=cleanProgress25(JSON.parse(localStorage.getItem(progressionKey25)||'{}'));
  for(const id of Object.keys(stored)){
   const entry=stored[id];
   progress25[id]={selected:entry.selected,cleared:entry.cleared|(progress25[id]?.cleared||0)};
  }
 }catch{}
}
refreshChallenge25();
function selectedLevel25(id){refreshChallenge25();return progress25[id]?.selected||1}
function clearedLevel25(id,n){return !!((progress25[id]?.cleared||0)&(1<<(level25(id,n)-1)))}
function saveChallenge25(id,n,win=false){
 if(id==='billu'||!Object.hasOwn(challengeTable25,id))return;
 refreshChallenge25();
 const selected=level25(id,n),previous=progress25[id]||{selected:1,cleared:0};
 const cleared=previous.cleared|(win?1<<(selected-1):0);
 if(previous.selected===selected&&previous.cleared===cleared)return;
 progress25[id]={selected,cleared};
 try{localStorage.setItem(progressionKey25,JSON.stringify(progress25))}catch{}
}
function challenge25(id,n){return challengeTable25[id]?.[level25(id,n)-1]||['Free play']}
function makeChallengePanel25(onChoose){
 const root=document.createElement('div'),label=document.createElement('label'),select=document.createElement('select'),description=document.createElement('p'),next=document.createElement('button');
 root.className='challenge25';label.textContent='Level ';select.setAttribute('aria-label','Choose level (starts a new round)');label.append(select);description.setAttribute('aria-live','polite');next.type='button';next.textContent='Next level';next.hidden=true;root.append(label,description,next);
 let id='',n=1;
 function renderOptions(){
  select.replaceChildren();const options=challengeTable25[id]||[['Free play']];
  for(let i=0;i<options.length;i++){
   const o=document.createElement('option');o.value=String(i+1);
   o.textContent=(i+1)+' · '+['Starter','Challenge','Expert'][i]+(clearedLevel25(id,i+1)?' ✓ Cleared':'');
   select.append(o);
  }
  select.value=String(n);label.hidden=options.length===1;
 }
 select.addEventListener('change',()=>onChoose(Number(select.value)));
 next.addEventListener('click',()=>onChoose(n+1));
 return {root,show(game,level){
  id=game;n=level25(id,level);saveChallenge25(id,n);renderOptions();
  description.textContent=challenge25(id,n)[0];next.hidden=true;
 },finish(win){
  next.hidden=!win||n>=challengeTable25[id].length;
  if(win){saveChallenge25(id,n,true);renderOptions();description.textContent=(n===challengeTable25[id].length?'Challenge complete!':'Level '+n+' complete!')+' '+challenge25(id,n)[0]}
 }};
}

/* Form widgets retain their native keyboard behavior; never steer a game from a level or volume control. */
function gameKeyBlocked25(event){
 const t=event.target, key=event.key;
 return !!(event.defaultPrevented || t?.isContentEditable ||
   t?.matches?.('input,textarea,select,[contenteditable]:not([contenteditable=false])') ||
   ([' ','Enter'].includes(key) && t?.matches?.('button,summary,a[href]')));
}
