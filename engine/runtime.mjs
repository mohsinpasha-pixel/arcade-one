// NISHOM Arcade One: independent game lifecycle and deterministic simulation.
export class Runtime {
  constructor({update,render,step=1/60,maxSteps=8,request=globalThis.requestAnimationFrame?.bind(globalThis),cancel=globalThis.cancelAnimationFrame?.bind(globalThis)}={}) {
    if(typeof update!=='function'||typeof render!=='function'||!Number.isFinite(step)||step<=0||!Number.isInteger(maxSteps)||maxSteps<1) throw new TypeError('Invalid runtime configuration');
    Object.assign(this,{update,render,step,maxSteps,request,cancel});
    this.running=false;this.frame=null;this.last=null;this.acc=0;
    this.loop=(now)=>{if(!this.running)return;this.frame=null;try{this.advance(now)}catch(e){this.stop();throw e}if(this.running)this.frame=this.request(this.loop)};
  }
  advance(now){
    if(!Number.isFinite(now))return;
    if(this.last===null){this.last=now;this.render(0);return}
    this.acc+=Math.max(0,Math.min((now-this.last)/1000,this.step*this.maxSteps));this.last=now;
    let n=0;while(this.acc+1e-10>=this.step&&n<this.maxSteps){this.update(this.step);this.acc=Math.max(0,this.acc-this.step);n++}
    this.render(Math.min(1,this.acc/this.step));
  }
  start(){if(this.running)return;if(!this.request||!this.cancel)throw new Error('Animation scheduler unavailable');this.running=true;this.last=null;this.acc=0;this.frame=this.request(this.loop)}
  stop(){this.running=false;if(this.frame!==null)this.cancel?.(this.frame);this.frame=null;this.last=null;this.acc=0}
  pause(){this.stop()}
  resume(){this.start()}
}
export function canvasPoint(canvas,event){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return null;return {x:(event.clientX-r.left)*canvas.width/r.width,y:(event.clientY-r.top)*canvas.height/r.height}}
export function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((c.x-a.x)*dx+(c.y-a.y)*dy)/l)):0;return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r}
export class InputQueue {
  constructor(limit=4){if(!Number.isInteger(limit)||limit<1)throw new TypeError('Invalid queue limit');this.limit=limit;this.items=[]}
  push(value){if(this.items.length>=this.limit)return false;this.items.push(value);return true}
  take(){return this.items.shift()}
  clear(){this.items.length=0}
}
