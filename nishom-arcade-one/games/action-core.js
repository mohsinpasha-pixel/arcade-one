export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const rnd=(a,b)=>a+Math.random()*(b-a);
export const W=320,H=400;
export function circle(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
export function panel(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
export function label(g,s,x,y,size=14,color='#343a30'){g.font='bold '+size+'px system-ui';g.fillStyle=color;g.textAlign='center';g.fillText(s,x,y)}
export function makeAction(spec){
 return {...spec,timed:true,create(host){
  const hint=host.element('p','game-hint');hint.textContent=spec.hint;hint.hidden=true;
  const canvas=host.element('canvas','action-canvas');canvas.width=W;canvas.height=H;canvas.setAttribute('aria-label',spec.hint);
  const controls=host.element('div','puzzle-actions action-controls'+(spec.buttons?.length===4?' dpad':''));host.stage.append(hint,canvas,controls);let g=canvas.getContext('2d'),model,frame,last=null,acc=0,done=false,pointer=null,ready=false;
  const api={get challenge(){return host.challenge||1},score:n=>host.score(n),sound:f=>host.sound(f),finish:(win,msg)=>{if(!done){done=true;host.finish(win,msg)}}};
  function release(){const id=pointer;pointer=null;if(id!==null){try{canvas.releasePointerCapture?.(id)}catch{}}}
  function render(){model.draw(g);if(!ready&&!done){panel(g,23,178,274,44,'#f2e7c9ee');label(g,'Tap or use a control to begin',160,205,14)}}
  function reset(){if(frame!=null)cancelAnimationFrame(frame);release();done=false;ready=false;last=null;acc=0;model=spec.model(api);render();frame=requestAnimationFrame(tick)}
  function input(kind,point){if(!done&&!host.paused()){ready=true;model.input(kind,point);render()}}
  function pos(e){const b=canvas.getBoundingClientRect();if(!b.width||!b.height)return null;return{x:clamp((e.clientX-b.left)*W/b.width,0,W),y:clamp((e.clientY-b.top)*H/b.height,0,H)}}
  canvas.addEventListener('pointerdown',e=>{if(pointer!==null||done||host.paused()||e.button>0)return;const p=pos(e);if(!p)return;e.preventDefault();pointer=e.pointerId;try{canvas.setPointerCapture?.(pointer)}catch{}input('tap',p)});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer){const p=pos(e);if(p)input('drag',p)}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pointer===e.pointerId)release()});
  for(const [text,kind] of spec.buttons||[]){const b=host.button(text,()=>input(kind),controls);b.setAttribute('data-action',kind);if(['left','right','up','down'].includes(kind))b.setAttribute('aria-label','Move '+kind)}
  function tick(t){if(last!==null&&ready&&!done&&!host.paused()){acc+=Math.max(0,Math.min(.1,(t-last)/1000))*host.speed();let steps=0;while(acc>=1/60&&steps++<8&&!done){model.step(1/60);acc-=1/60}render()}else{acc=0;if(host.paused()||done)release()}last=t;if(!done)frame=requestAnimationFrame(tick)}
  reset();
  return{reset,pause:release,key(k){const type={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'fire',Enter:'fire'}[k];if(type)input(type)},destroy(){release();cancelAnimationFrame(frame);frame=null}};
 }};
}
