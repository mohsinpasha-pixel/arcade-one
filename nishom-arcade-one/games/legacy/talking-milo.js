import {paintMilo} from '../scene-art.js';
/* Game controller: all mutable gameplay state is scoped to this session. */
export const milo = {id:"billu",title:"Talking Milo",width:300,height:420,interval:20,guide:"Tap Milo, feed him, play, talk, or let him sleep.",dpad:false,create(api){
const {g,rect,rr,ellipse,label8,emoji,segmentCircle}=api;let score=0,dead=false,tick=0;function points(n){score+=n;api.points(n)}function end(msg){dead=true;api.end(msg)}function tone(f){api.sound(f)}
let catMood='Hello! I am Milo!',catUntil=220,billuUntil=0,billuMood='happy',lastScore=-100;function mood(t){catMood=t;catUntil=tick+220;billuUntil=tick+26;if(tick-lastScore>=12){points(1);lastScore=tick}api.catSound(t==='Purr!'?'purr':billuMood)}
function draw(){const paused=api.paused();paintMilo(g,tick,billuMood==='sleep'&&tick>=billuUntil,tick<billuUntil);rr(35,18,230,36,14,'#fff8e5');label8(tick<catUntil?catMood:'Tap me!',150,41,15,'#57372a');api.metrics=['No recording','Interactions '+score];if(billuMood==='sleep'&&tick>=billuUntil)label8('Z z z',235,100,22,'#673c2b');
}
function step(){if(dead)return;tick++;}
function act(k){if(dead)return;}
function pointer(type,p,a){if(type==='move'&&!a.moved&&a.direction){a.moved=true;mood('Hehehe! That tickles!')}if(type==='up'&&!a.moved)mood(['Meow!','Hello!','Hey!'][Math.floor(Math.random()*3)])}
api.status='Milo is ready to play. No microphone access.';
api.control('Feed',()=>{billuMood='happy';mood('Yummy! More fish please!')});api.control('Play',()=>{billuMood='happy';mood('Ha ha! Catch me if you can!')});api.control('Meow',()=>mood('Meow!'));api.control('Purr',()=>mood('Purr!'));api.control('Talk',()=>mood(['Hello, my friend!','What are you doing?','I am the boss around here!','Where is my fish?'][Math.floor(Math.random()*4)]));api.control('Sleep',()=>{billuMood='sleep';mood('Good night!')});api.control('Wake up',()=>{billuMood='happy';mood('Hey! I was dreaming!')});
return {draw,step,act,pointer,inspect:()=>({mood:catMood,sleeping:billuMood==="sleep"})};
}};
