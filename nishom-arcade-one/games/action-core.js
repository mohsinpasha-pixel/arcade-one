export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export const rnd=(a,b)=>a+Math.random()*(b-a);
export const W=320,H=400;
export function circle(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
export function panel(g,x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
export function label(g,s,x,y,size=14,color='#343a30'){g.font='bold '+size+'px system-ui';g.fillStyle=color;g.textAlign='center';g.fillText(s,x,y)}
export function makeAction(spec){
 return {...spec,timed:true,create(host){
  const hint=host.element('p','game-hint');hint.textContent=spec.hint;
  const canvas=host.element('canvas','action-canvas');canvas.width=W;canvas.height=H;canvas.setAttribute('aria-label',spec.hint);
  const controls=host.element('div','puzzle-actions');host.stage.append(hint,canvas,controls);let g=canvas.getContext('2d'),model,frame,last=null,acc=0,done=false,pointer=null;
  const api={score:n=>host.score(n),sound:f=>host.sound(f),finish:(win,msg)=>{if(!done){done=true;host.finish(win,msg)}}};
  function reset(){done=false;last=null;acc=0;pointer=null;model=spec.model(api);model.draw(g)}
  function input(kind,point){if(!done&&!host.paused()){model.input(kind,point);model.draw(g)}}
  function pos(e){const b=canvas.getBoundingClientRect();return{x:clamp((e.clientX-b.left)*W/b.width,0,W),y:clamp((e.clientY-b.top)*H/b.height,0,H)}}
  canvas.addEventListener('pointerdown',e=>{if(pointer!==null)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture?.(pointer);input('tap',pos(e))});
  canvas.addEventListener('pointermove',e=>{if(e.pointerId===pointer)input('drag',pos(e))});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pointer===e.pointerId)pointer=null});
  for(const [text,kind] of spec.buttons||[])host.button(text,()=>input(kind),controls);
  function tick(t){if(last!==null&&!done&&!host.paused()){acc+=Math.min(.1,(t-last)/1000)*host.speed();let steps=0;while(acc>=1/60&&steps++<8&&!done){model.step(1/60);acc-=1/60}model.draw(g)}else acc=0;last=t;frame=requestAnimationFrame(tick)}
  reset();frame=requestAnimationFrame(tick);
  return{reset,key(k){const type={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'fire',Enter:'fire'}[k];if(type)input(type)},destroy(){cancelAnimationFrame(frame)}};
 }};
}
