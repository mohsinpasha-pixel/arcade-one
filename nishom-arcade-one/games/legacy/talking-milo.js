import {paintMilo} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const milo = {id:"billu",title:"Talking Milo",width:300,height:420,interval:20,guide:"Tap or gently stroke Milo. Feed, play, talk or let him sleep. Milo never records your voice.",dpad:false,create(api){
const {g,rr,ellipse,label8}=api;
let score=0,tick=0,catMood='Hello! I am Milo!',catUntil=220,billuUntil=0,billuMood='happy',lastScore=-100,activity='',activityUntil=0;
function mood(text,action='talk',sound=billuMood){
 catMood=text;catUntil=tick+220;billuUntil=tick+26;activity=action;activityUntil=tick+80;
 if(tick-lastScore>=12){score++;api.points(1);lastScore=tick}
 api.catSound(sound);api.status=text+' · No microphone access.'
}
function wake(text='Good morning, friend!'){billuMood='happy';mood(text,'heart','happy')}
function pet(stroke=false){
 if(billuMood==='sleep'){wake('Oh! I am awake!');return}
 mood(stroke?'That tickles!':'Purr!','heart','purr')
}
function draw(){
 const sleeping=billuMood==='sleep';
 paintMilo(g,tick,sleeping,tick<billuUntil&&!sleeping);
 rr(12,18,276,36,14,'#fff8e5');label8(tick<catUntil?catMood:'Tap me!',150,41,14,'#57372a');
 if(sleeping)label8('Z z z',235,100,22,'#673c2b');
 if(tick<activityUntil){
  const age=80-(activityUntil-tick);
  if(activity==='feed'){
   ellipse(57,359,35,13,'#ad7957');ellipse(57,354,29,10,'#fff3cb');
   if(age<52){const x=57,y=352;ellipse(x,y,12,5,'#8aaba5');g.fillStyle='#8aaba5';g.beginPath();g.moveTo(x-10,y);g.lineTo(x-19,y-7);g.lineTo(x-19,y+7);g.closePath();g.fill();ellipse(x+6,y-1,1.5,1.5,'#324c4a')}
   else label8('Yum!',57,330,13,'#673c2b')
  }else if(activity==='play'){
   const x=240+Math.sin(age*.09)*20,y=340-Math.abs(Math.sin(age*.17))*35;ellipse(x,y,15,15,'#a95664');ellipse(x-4,y-5,6,4,'#e6a6a2');g.strokeStyle='#f8deae';g.lineWidth=3;g.beginPath();g.arc(x,y,10,-.9,1.4);g.stroke()
  }else if(activity==='heart'){
   g.save();g.globalAlpha=Math.min(1,(80-age)/25);const y=134-age*.6,x=245;g.fillStyle='#b96a76';g.beginPath();g.moveTo(x,y+12);g.bezierCurveTo(x-28,y-5,x-10,y-18,x,y-5);g.bezierCurveTo(x+10,y-18,x+28,y-5,x,y+12);g.fill();g.restore()
  }
 }
 api.metrics=['No recording',sleeping?'Resting':'Ready to play'];
}
function step(){tick++}
function act(k){if(k==='fire')pet()}
function contact(p){return (p.x-150)**2/95**2+(p.y-205)**2/145**2<=1}
function pointer(type,p,a){
 if(type==='down'){a.miloContact=contact(p);return}
 if(!a.miloContact)return;
 if(type==='move'&&!a.moved&&a.direction){a.moved=true;pet(true)}
 if(type==='up'&&!a.moved&&contact(p))pet()
}
api.status='Milo is ready to play. No microphone access.';
api.control('Feed',()=>{billuMood='happy';mood('Yummy fish!','feed','happy')});
api.control('Play',()=>{billuMood='happy';mood('Catch the ball!','play','happy')});
api.control('Meow',()=>{if(billuMood==='sleep')wake('Meow! I am awake!');else mood('Meow!')});
api.control('Purr',()=>{if(billuMood==='sleep')mood('Z z z...','sleep','sleep');else mood('Purr!','heart','purr')});
api.control('Talk',()=>{if(billuMood==='sleep')wake('Hello, my friend!');else mood(['Hello, my friend!','What are you doing?','Would you like to play?','Where is my fish?'][Math.floor(Math.random()*4)])});
api.control('Sleep',()=>{billuMood='sleep';mood('Good night!','sleep','sleep')});api.control('Wake up',()=>wake('Hey! I was dreaming!'));
return {draw,step,act,pointer,inspect:()=>({mood:catMood,sleeping:billuMood==='sleep',activity,score})};
}};
