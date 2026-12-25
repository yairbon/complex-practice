// A picture of the complex plane on a canvas, with handles that can be dragged. Points are {re,im}.
export const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export class Plane{
  /** r: half of the shown width. c: the center. ratio: height over width. */
  constructor(cv,{r=3,c=[0,0],ratio=1,name='z'}={}){Object.assign(this,{cv,r,c,ratio,name,handles:[]});this.g=cv.getContext('2d')}
  begin(){
    const w=this.cv.clientWidth||320,h=Math.round(w*this.ratio),d=Math.min(devicePixelRatio||1,3),g=this.g;this.w=w;this.h=h;this.k=w/2/this.r;
    this.cv.width=w*d;this.cv.height=h*d;this.cv.style.height=h+'px';g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
    g.font='13px Assistant,sans-serif';g.direction='ltr';this.under?.(this);
    const s=[.25,.5,1,2,5,10,20,50].find(s=>this.r/s<=3.6)||100,[a,b]=this.c,ry=this.r*this.ratio;g.lineWidth=1;g.fillStyle=css('--mute');
    for(let x=Math.ceil((a-this.r)/s)*s;x<=a+this.r;x+=s){this.seg([x,b-ry],[x,b+ry],'--line',1);if(Math.abs(x)>1e-9){g.textAlign='center';g.fillText(String(+x.toFixed(2)).replace('-','−'),Math.min(Math.max(this.X(x),12),w-12),Math.min(Math.max(this.Y(0)+15,14),h-5))}}
    for(let y=Math.ceil((b-ry)/s)*s;y<=b+ry;y+=s){this.seg([a-this.r,y],[a+this.r,y],'--line',1);if(Math.abs(y)>1e-9){g.textAlign='left';const n=+y.toFixed(2);g.fillText((n===1?'':n===-1?'−':String(n).replace('-','−'))+'i',Math.min(Math.max(this.X(0)+4,3),w-30),this.Y(y)-3)}}
    this.seg([a-this.r,0],[a+this.r,0],'--mute',1.4).seg([0,b-ry],[0,b+ry],'--mute',1.4);
    g.font='italic 700 16px Frank,serif';g.textAlign='right';g.fillText(this.name,w-8,20);g.font='13px Assistant,sans-serif';return this;
  }
  X(x){return this.w/2+(x-this.c[0])*this.k}
  Y(y){return this.h/2-(y-this.c[1])*this.k}
  at(px,py){return{re:(px-this.w/2)/this.k+this.c[0],im:-(py-this.h/2)/this.k+this.c[1]}}
  seg(p,q,col,w=2,dash=[]){const g=this.g;g.strokeStyle=css(col);g.lineWidth=w;g.setLineDash(dash);g.beginPath();g.moveTo(this.X(p[0]),this.Y(p[1]));g.lineTo(this.X(q[0]),this.Y(q[1]));g.stroke();g.setLineDash([]);return this}
  /** A curve through points; breaks at points that are not finite, or far away, or at a jump. */
  curve(ps,col,{w=2.4,dash=[],alpha=1,jump=Infinity,close=false,fill=0}={}){
    const g=this.g,far=60*this.r;g.strokeStyle=css(col);g.lineWidth=w;g.setLineDash(dash);g.lineJoin='round';g.globalAlpha=alpha;g.beginPath();let p=null;
    for(const z of ps){if(!(Math.hypot(z.re,z.im)<far)){p=null;continue}const x=this.X(z.re),y=this.Y(z.im);!p||Math.hypot(z.re-p.re,z.im-p.im)>jump?g.moveTo(x,y):g.lineTo(x,y);p=z}
    if(close)g.closePath();g.stroke();if(fill){g.globalAlpha=fill;g.fillStyle=css(col);g.fill()}g.globalAlpha=1;g.setLineDash([]);return this;
  }
  circle(z,r,col,o={}){return this.curve(Array.from({length:181},(_,i)=>({re:z.re+r*Math.cos(i*Math.PI/90),im:z.im+r*Math.sin(i*Math.PI/90)})),col,o)}
  dot(z,col,r=5,hollow=false){const g=this.g,x=this.X(z.re),y=this.Y(z.im);if(!Number.isFinite(x+y)||Math.abs(x)>1e4||Math.abs(y)>1e4)return this;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=css(hollow?'--card':col);g.strokeStyle=css(col);g.lineWidth=2.4;g.fill();g.stroke();return this}
  cross(z,col){const g=this.g,x=this.X(z.re),y=this.Y(z.im);g.strokeStyle=css(col);g.lineWidth=3;g.beginPath();g.moveTo(x-6,y-6);g.lineTo(x+6,y+6);g.moveTo(x+6,y-6);g.lineTo(x-6,y+6);g.stroke();return this}
  arrow(p,q,col,w=2.4){this.seg([p.re,p.im],[q.re,q.im],col,w);const g=this.g,a=Math.atan2(this.Y(q.im)-this.Y(p.im),this.X(q.re)-this.X(p.re)),x=this.X(q.re),y=this.Y(q.im);if(Math.hypot(this.X(q.re)-this.X(p.re),y-this.Y(p.im))<6)return this;
    g.fillStyle=css(col);g.beginPath();g.moveTo(x,y);g.lineTo(x-10*Math.cos(a-.45),y-10*Math.sin(a-.45));g.lineTo(x-10*Math.cos(a+.45),y-10*Math.sin(a+.45));g.fill();return this}
  label(z,s,col='--ink',dy=-10){const g=this.g;g.font='600 14px Assistant,sans-serif';g.fillStyle=css(col);const w=g.measureText(s).width/2;g.textAlign='center';g.fillText(s,Math.min(Math.max(this.X(z.re),w+4),this.w-w-4),Math.min(Math.max(this.Y(z.im)+dy,14),this.h-6));g.font='13px Assistant,sans-serif';return this}
  /** Paint a value 0..1 per cell under the axes. */
  heat(f,col,n=110){
    const m=Math.round(n*this.ratio),o=document.createElement('canvas');o.width=n;o.height=m;const x=o.getContext('2d'),d=x.createImageData(n,m),s=this.w/n;
    x.fillStyle=css(col);x.fillRect(0,0,1,1);const [r,g,b]=x.getImageData(0,0,1,1).data;
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const k=(j*n+i)*4;d.data[k]=r;d.data[k+1]=g;d.data[k+2]=b;d.data[k+3]=255*Math.min(1,Math.max(0,f(this.at((i+.5)*s,(j+.5)*s))||0))}
    x.putImageData(d,0,0);this.g.drawImage(o,0,0,this.w,this.h);return this}
  /** Handles are {get,set}. Dragging near a handle moves it; a finger anywhere else still scrolls the page. A tap moves the first handle. */
  drag(handles){
    const cv=this.cv,pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},
     near=([x,y],m)=>{let b=null,bd=m;for(const h of handles){const z=h.get(),d=Math.hypot(this.X(z.re)-x,this.Y(z.im)-y);if(d<bd){bd=d;b=h}}return b};
    let on=null,down=null,moved=false;
    const inside=z=>({re:Math.min(Math.max(z.re,this.c[0]-this.r),this.c[0]+this.r),im:Math.min(Math.max(z.im,this.c[1]-this.r*this.ratio),this.c[1]+this.r*this.ratio)});
    cv.addEventListener('touchstart',e=>{if(e.touches.length===1&&near(pos(e.touches[0]),36))e.preventDefault()},{passive:false});
    cv.addEventListener('pointerdown',e=>{down=pos(e);moved=false;on=near(down,e.pointerType==='mouse'?24:36);if(on)cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{const p=pos(e);if(down&&Math.hypot(p[0]-down[0],p[1]-down[1])>6)moved=true;if(on)on.set(inside(this.at(...p)))});
    cv.addEventListener('pointerup',e=>{if(!on&&down&&!moved)handles[0].set(inside(this.at(...pos(e))));on=down=null});
    cv.addEventListener('pointercancel',()=>{on=down=null});return this;
  }
}
