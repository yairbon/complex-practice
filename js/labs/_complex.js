import {Plane} from './plane.js';
import {tex,esc,fitMath} from '../math.js';
import {parse,evaluate,toTex,ops} from '../calc.js';
const {C,add,neg,mul,div,abs,exp,ln}=ops,{PI}=Math,arg=z=>Math.atan2(z.im===0?0:z.im,z.re),sub=(a,b)=>add(a,neg(b)),polar=(r,t)=>C(r*Math.cos(t),r*Math.sin(t));
const L=s=>`<span class="m" dir="ltr">${tex(s)}</span>`;
export const fx=(v,d=2)=>Number.isNaN(v)?'לא מוגדר':!Number.isFinite(v)?'∞':(Math.abs(v)<.5*10**-d?0:v).toFixed(d).replace('-','−');
/** A complex number as text. */
export const cx=(z,d=2)=>{if(!(abs(z)<1e6))return '∞';const a=Math.abs(z.re)<.5*10**-d?0:z.re,b=Math.abs(z.im)<.5*10**-d?0:z.im,n=fx(Math.abs(b),d);return !b?fx(a,d):!a?`${b<0?'−':''}${n}i`:`${fx(a,d)} ${b<0?'−':'+'} ${n}i`};
/** A typed function of z. Trees are read by calc.js, so there is no eval. */
export const fn=s=>{const t=parse(s,['z']);return Object.assign(z=>evaluate(t,{z:[z.re,z.im]}),{tex:toTex(t)})};
/** The distance from a centre, as text. */
const at=c=>abs(c)<.005?'|z|':`|z − (${cx(c)})|`;
const ltr=s=>`<span dir="ltr">${s}</span>`,kv=r=>`<dl class="kv">${r.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
const ctl=(id,label,min,max,step,v)=>`<label class="ctl"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><output id="${id}o"></output></label>`;
const seg=(id,items)=>`<div class="seg" id="${id}" role="group">${items.map(([k,n],i)=>`<button data-k="${k}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
const chips=(id,items)=>`<div class="pick" id="${id}" role="group">${items.map((n,i)=>`<button class="chip" data-k="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>`;
const on=(root,id,f)=>root.querySelector('#'+id).addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b);f(b.dataset.k)});
const $$=root=>id=>root.querySelector('#'+id);
const cv=(id,label,cap)=>`<figure><canvas id="${id}" role="img" aria-label="${label}"></canvas><figcaption>${cap}</figcaption></figure>`;
const guess=(q,b='הצגת התשובה')=>`<div class="card"><h3>נחשו לפני שמגלים</h3><p>${q}</p><button class="btn" id="rv">${b}</button><div id="a" aria-live="polite"></div></div>`;
let redraw=null;
/** The answer box: hidden until asked for, and hidden again when the question changes. */
const reveal=($,html)=>{let open=false;const put=()=>{$('a').innerHTML=open?`<div class="say">${html()}</div>`:'';$('rv').textContent=open?'הסתרה':'הצגת התשובה';fitMath($('a'))};$('rv').onclick=()=>{open=!open;put()};return{put,hide(){open=false;put()},get open(){return open}}};

const G='stroke="var(--time)"',O='stroke="var(--freq)"',M='stroke="var(--mute)" stroke-width="1.4"';
export const LABS=[
 {id:'residue',name:'מסלול, קטבים ושאריות',desc:'גוררים את המעגל על פני הקטבים, ורואים מתי האינטגרל קופץ ובכמה.',topics:['residue','cauchy','cauchy-der','sing'],freq:'residue',ico:`<path ${M} d="M4 34h88M48 4v56"/><circle ${O} cx="44" cy="32" r="21"/><path ${G} stroke-width="3" d="m34 20 8 8m0-8-8 8m16 12 8 8m0-8-8 8m24-36 8 8m0-8-8 8"/>`},
 {id:'laurent',name:'לורן: איזו טבעת, איזה טור',desc:'לאותה פונקציה יש טור אחר בכל טבעת. גוררים נקודה ורואים איפה הטור עובד ואיפה הוא מתפוצץ.',topics:['laurent','taylor'],freq:'taylor',ico:`<path ${M} d="M4 32h88M48 2v60"/><circle ${G} cx="48" cy="32" r="13"/><circle ${G} cx="48" cy="32" r="27"/><path ${O} stroke-width="3" d="m57 28 8 8m0-8-8 8"/>`},
 {id:'log',name:'ארגומנט, Log וקווי חתך',desc:'מסובבים נקודה סביב הראשית ורואים את הקפיצה, ומוצאים איפה Log של ביטוי לא אנליטית.',topics:['log','arg','power'],freq:'log',ico:`<path ${M} d="M4 34h88M48 4v56"/><path stroke="var(--freq)" stroke-width="4" d="M4 34h44"/><path ${G} d="M48 34 74 14"/><path ${G} d="M66 34a18 18 0 0 0-4-11"/>`},
 {id:'cr',name:'נגזרת מכל הכיוונים',desc:'מתקרבים לנקודה בכל זווית. אם המנה תלויה בכיוון, אין נגזרת, וזה בדיוק מה שקושי־רימן בודק.',topics:['cr','limits','analytic-const'],freq:'cr',ico:`<path ${M} d="M4 32h88M48 2v60"/><path ${G} d="M48 32 76 32M48 32 68 12M48 32V6M48 32 28 12M48 32H20M48 32 28 52M48 32v26M48 32l20 20"/><circle fill="var(--freq)" stroke="none" cx="48" cy="32" r="5"/>`},
 {id:'max',name:'עקרון המקסימום',desc:'צובעים את העיגול לפי |f|, ומחפשים איפה המקסימום ואיפה המינימום. גם לפונקציה שתכתבו.',topics:['maxmod','liouville'],freq:'maxmod',ico:`<circle ${G} cx="48" cy="32" r="26"/><circle ${M} cx="48" cy="32" r="16"/><circle fill="var(--freq)" stroke="none" cx="66" cy="14" r="6"/>`},
 {id:'map',name:'איך פונקציה מזיזה את המישור',desc:'קווים ומעגלים במישור z, והתמונה שלהם במישור w. גם לפונקציה שתכתבו.',topics:['elem','exp','cr'],freq:'exp',ico:`<path ${G} d="M6 14h32M6 32h32M6 50h32M8 10v44M22 10v44M36 10v44"/><path ${O} d="M56 54c0-22 12-38 34-42M66 56c2-18 10-28 26-32M78 56c2-10 6-14 14-18"/>`}
];

/* ---------- contour integral ---------- */
const RES=[
 {s:'1/(z^2+1)',p:[[C(0,1),C(0,-.5),'\\frac1{2i}'],[C(0,-1),C(0,.5),'-\\frac1{2i}']],w:'שני קטבים פשוטים ב־$\\pm i$, והשאריות נגדיות. לכן מעגל שמקיף את שניהם נותן 0.'},
 {s:'1/(z(z-1))',p:[[C(0),C(-1),'-1'],[C(1),C(1),'1']],w:'קטבים פשוטים ב־$0$ וב־$1$ עם שאריות $-1$ ו־$1$.'},
 {s:'e^z/z^2',p:[[C(0),C(1),'1']],w:'קוטב מסדר 2 ב־$0$. לפי נוסחת קושי לנגזרת השארית היא $(e^z)\'|_{0}=1$.'},
 {s:'(z+2)/(z^2(z-2))',p:[[C(0),C(-1),'-1'],[C(2),C(1),'1']],w:'ב־$0$ קוטב מסדר 2: $\\left(\\frac{z+2}{z-2}\\right)\'=\\frac{-4}{(z-2)^2}$, ובאפס יוצא $-1$. ב־$2$ קוטב פשוט: $\\frac{4}{4}=1$.'},
 {s:'z e^(1/z)',p:[[C(0),C(.5),'\\frac12']],w:'סינגולריות עיקרית ב־$0$. מהטור $z\\left(1+\\frac1z+\\frac1{2z^2}+\\cdots\\right)$ המקדם של $\\frac1z$ הוא $\\frac12$.'},
 {s:'sin(z)/z',p:[],mark:[C(0)],w:'ב־$0$ הסינגולריות סליקה, השארית היא $0$, ולכן כל מעגל נותן $0$.'}
];
/** Numeric integral over a circle. */
export const circ=(f,z0,r,n=720)=>{let s=C(0);for(let k=0;k<n;k++){const e=polar(r,2*PI*(k+.5)/n);s=add(s,mul(f(add(z0,e)),mul(C(0,1),e)))}return C(s.re*2*PI/n,s.im*2*PI/n)};
export const RESIDUES=RES;
const rtex=s=>s.replace(/\$([^$]+)\$/g,(_,t)=>L(t));
function residue(root){
  const F=RES.map(x=>Object.assign(fn(x.s),{o:x}));let f=F[0],c=C(0,.8),r=1;
  root.innerHTML=`${chips('fs',F.map(f=>L(f.tex)))}<div class="lab"><div>${cv('c','מישור z עם מעגל וקטבים','גררו את המרכז כדי להזיז, ואת הנקודה שעל המעגל כדי לשנות רדיוס.')}</div>
  <div><div id="r" aria-live="polite"></div>${guess('כמה יוצא האינטגרל על המעגל הזה?')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:3}),R=reveal($,()=>{const I=f.o.p.filter(q=>abs(sub(q[0],c))<r),s=I.reduce((a,q)=>add(a,q[1]),C(0));
    return edge()?'<p>המסלול עובר דרך נקודה סינגולרית. האינטגרל לא מוגדר, ומשפט השארית לא חל.</p>':`<p><span dir="ltr">${L('\\oint f\\,dz=2\\pi i')} · ${I.length?`(${cx(s)})`:'0'} = <b>${cx(mul(C(0,2*PI),s))}</b></span></p><p>חישוב נומרי ישיר על המעגל: ${ltr(cx(circ(f,c,r)))}</p><p>${rtex(f.o.w)}</p>`});
  const edge=()=>f.o.p.map(q=>q[0]).some(p=>Math.abs(abs(sub(p,c))-r)<.03);
  const draw=()=>{P.begin();const e=edge();P.circle(c,r,e?'--bad':'--freq',{w:3,fill:.08});
    const a=polar(r,2.2),t=add(c,a),d=mul(C(0,.001),a);P.arrow(sub(t,d),add(t,mul(C(0,.12/r),a)),e?'--bad':'--freq',3);
    for(const [p] of f.o.p)P.cross(p,abs(sub(p,c))<r?'--time':'--mute');for(const p of f.o.mark||[])P.dot(p,'--time',5,true);
    P.dot(c,'--freq',4).dot(add(c,C(r)),'--freq',8,true);
    const I=f.o.p.filter(q=>abs(sub(q[0],c))<r);
    $('r').innerHTML=kv([['המעגל',`${at(c)} = ${fx(r)}`],...f.o.p.map(q=>[`${L(`\\mathrm{Res}(f,${esc(tx(q[0]))})=${q[2]}`)}`,`<span dir="rtl">${abs(sub(q[0],c))<r?'<b>בפנים, נספר</b>':'בחוץ, לא נספר'}</span>`])])+(e?'<p class="note">המעגל עובר דרך נקודה סינגולרית.</p>':I.length?'':'<p>אין קוטב בפנים.</p>');R.put()};
  P.drag([{get:()=>c,set:z=>{c=z;draw()}},{get:()=>add(c,C(r)),set:z=>{r=Math.min(3,Math.max(.25,abs(sub(z,c))));draw()}}]);
  on(root,'fs',k=>{f=F[k];c=C(0,k==='0'?.8:0);r=1;R.hide();draw()});draw();redraw=draw;
}
const tx=z=>z.im?`${z.re||''}${z.im===1?'i':z.im===-1?'-i':z.im+'i'}`:String(z.re);

/* ---------- Laurent series ---------- */
const LAU=[
 {s:'1/((z-1)(z-2))',z0:C(0),R:[0,1,2,Infinity],w:['טיילור: שני הגורמים מפותחים ב־$z$.','$\\frac1{z-1}$ מפותח ב־$\\frac1z$, ו־$\\frac1{z-2}$ מפותח ב־$\\frac z2$.','שניהם מפותחים בחזקות של $\\frac1z$. אין חזקות אי־שליליות.']},
 {s:'1/((z-1)(z-2))',z0:C(1),R:[0,1,Infinity],w:['המרכז הוא קוטב, ולכן יש איבר $\\frac1{z-1}$ אחד. המקדם שלו, $-1$, הוא השארית.','כאן יש אינסוף חזקות שליליות, אבל זו לא טבעת מנוקבת סביב $1$, ולכן המקדם של $\\frac1{z-1}$ אינו השארית.']},
 {s:'1/(z^2+1)',z0:C(0),R:[0,1,Infinity],w:['$\\sum(-1)^nz^{2n}$. הרדיוס 1 הוא המרחק לקטבים $\\pm i$, למרות שעל הישר הממשי אין שום בעיה.','מוציאים $\\frac1{z^2}$: $\\sum(-1)^nz^{-2n-2}$.']},
 {s:'e^(1/z)',z0:C(0),R:[0,Infinity],w:['$\\sum\\frac1{n!z^n}$. אינסוף חזקות שליליות סביב $0$, ולכן הסינגולריות עיקרית. השארית היא $1$.']}
];
export const LAURENT=LAU;
/** Laurent coefficients n=-m..m in the ring that holds radius r, by the integral formula. */
export const coeffs=(f,z0,r,m=8,N=512)=>{const v=Array.from({length:N},(_,k)=>f(add(z0,polar(r,2*PI*k/N))));return Array.from({length:2*m+1},(_,i)=>{const n=i-m;let s=C(0);for(let k=0;k<N;k++)s=add(s,mul(v[k],polar(1,-n*2*PI*k/N)));return C(s.re/N/r**n,s.im/N/r**n)})};
export const ringR=(a,b)=>b===Infinity?(a?a*2:1):a?Math.sqrt(a*b):b/2;
function laurent(root){
  const F=LAU.map(x=>Object.assign(fn(x.s),{o:x})),M=30;let f=F[0],k=1,z=C(1.05,1.05),N=6,co;
  root.innerHTML=`${chips('fs',F.map((f,i)=>`${L(f.tex)} סביב ${L('z_0='+tx(f.o.z0))}`))}<div class="lab"><div>${cv('c','טבעות ההתכנסות במישור','גררו את הנקודה. הטבעת הצבועה היא זו שהטור שלה נבחר.')}</div>
  <div><h3>הטור של איזו טבעת?</h3><div id="rs"></div>${ctl('N','מספר איברים',1,M,1,N)}<div id="r" aria-live="polite"></div>${guess('אילו חזקות של '+L('z-z_0')+' מופיעות בטבעת הזו?')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:3.4}),ring=()=>[f.o.R[k],f.o.R[k+1]];
  const R=reveal($,()=>{const v=[-3,-2,-1,0,1,2,3].map(n=>[n,co[n+M]]).filter(x=>abs(x[1])>1e-6);return `<p>${rtex(f.o.w[k])}</p><p>המקדמים בין −3 ל־3: ${v.map(([n,c])=>`<span style="white-space:nowrap">${ltr(`c<sub>${String(n).replace('-','−')}</sub> = ${cx(c,3)}`)}</span>`).join(', ')}. השאר בתחום הזה אפס.</p>`});
  const name=i=>{const [a,b]=[f.o.R[i],f.o.R[i+1]],v=f.o.z0.re?`|z-${tx(f.o.z0)}|`:'|z|',in0=abs(f(f.o.z0))<1e6;return a===0?(in0?`${v}<${b}`:b===Infinity?`0<${v}`:`0<${v}<${b}`):b===Infinity?`${v}>${a}`:`${a}<${v}<${b}`};
  const calc=()=>{co=coeffs(f,f.o.z0,ringR(...ring()),M,1024);const m=Math.max(...co.map((c,i)=>abs(c)*ringR(...ring())**(i-M)));co=co.map((c,i)=>abs(c)*ringR(...ring())**(i-M)<1e-11*m?C(0):c)};
  const draw=()=>{const [a,b]=ring(),d=abs(sub(z,f.o.z0));
    P.under=p=>p.heat(q=>{const r=abs(sub(q,f.o.z0));return r>a&&r<b?.16:0},'--time');P.begin();for(const r of f.o.R)if(r&&r!==Infinity)P.circle(f.o.z0,r,'--time',{w:2});
    for(const p of {0:[C(1),C(2)],1:[C(1),C(2)],2:[C(0,1),C(0,-1)],3:[C(0)]}[F.indexOf(f)])P.cross(p,'--freq');P.dot(z,'--act',8);
    let s=C(0);const w=sub(z,f.o.z0),t=[];for(let n=0;n<=M;n++){t.push(n);if(n)t.push(-n)}
    let c=0;for(const n of t){const q=co[n+M];if(abs(q)<1e-14)continue;if(c++>=N)break;s=add(s,mul(q,polar(d**n,n*arg(w))))}
    const v=f(z),e=abs(sub(s,v)),ok=d>a&&d<b;
    $('No').textContent=N;$('r').innerHTML=kv([['הנקודה',cx(z)],['f(z)',cx(v,3)],['סכום חלקי',cx(s,3)],['ההפרש',e<1e5?fx(e,3):'ענק']])+`<p class="${ok?'':'note'}">${ok?'הנקודה בתוך הטבעת. הוסיפו איברים וההפרש ילך לאפס.':'הנקודה מחוץ לטבעת. הטור הזה לא מתכנס אליה, ותוספת איברים לא תעזור.'}</p>`;R.put()};
  const rings=()=>{$('rs').innerHTML=`<div class="pick" role="group">${f.o.w.map((_,i)=>`<button class="chip" data-g="${i}" aria-pressed="${i===k}">${L(name(i))}</button>`).join('')}</div>`;fitMath($('rs'))};
  $('rs').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;k=+b.dataset.g;rings();calc();R.hide();draw()};
  $('N').oninput=e=>{N=+e.target.value;draw()};P.drag([{get:()=>z,set:q=>{z=q;draw()}}]);
  on(root,'fs',i=>{f=F[i];k=0;rings();calc();R.hide();draw()});rings();calc();draw();redraw=draw;
}

/* ---------- arg and log ---------- */
const CUT=[
 {s:'z^2',w:'$z^2\\in(-\\infty,0]$ בדיוק כש־$z=iy$. החתך הוא כל הציר המדומה, וגם $0$.'},
 {s:'z-1',w:'$z-1\\in(-\\infty,0]$ בדיוק כש־$z$ ממשי ו־$z\\le1$.'},
 {s:'i z+1',w:'$iz+1=1-y+ix$. צריך $x=0$ ו־$y\\ge1$: קרן שיוצאת מ־$i$ למעלה.'},
 {s:'z^2+1',w:'$z^2+1\\le0$ בדיוק כש־$z=iy$ עם $|y|\\ge1$. שתי קרניים על הציר המדומה.'},
 {s:'(z-1)/(z+1)',w:'המנה ממשית ולא חיובית בדיוק על הקטע $(-1,1]$. ב־$-1$ היא לא מוגדרת. מחוץ לקטע הסגור הפונקציה אנליטית.'},
 {s:'e^z',w:'$e^z\\in(-\\infty,0)$ בדיוק כש־$y=\\pi+2\\pi k$. אינסוף ישרים אופקיים. בין הישרים $y=\\pm\\pi$ מתקיים $\\mathrm{Log}(e^z)=z$.'}
];
export const CUTS=CUT;
function log(root){
  root.innerHTML=`${seg('mode',[['spin','סיבוב סביב 0'],['cut','איפה החתך?']])}<div id="b" style="margin-top:14px"></div>`;
  const b=root.querySelector('#b'),go=k=>{({spin,cut})[k](b);fitMath(b)};on(root,'mode',go);spin(b);
}
function spin(root){
  let z=polar(1.5,.8),al=-PI,turn=.8;
  root.innerHTML=`<div class="lab"><div>${cv('c','נקודה במישור וקו החתך','גררו את הנקודה סביב הראשית. הקו הכתום הוא החתך של הענף שנבחר.')}</div><div>${ctl('al','תחילת הענף',-1,1,.25,-1)}<div id="r" aria-live="polite"></div>${guess(`מתי ${L('\\mathrm{Log}(z^2)=2\\mathrm{Log}z')}?`)}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:2.6});
  const R=reveal($,()=>{const a=arg(z),s=mul(z,z),k=Math.round((arg(s)-2*a)/2/PI);return `<p>כאן ${L('2\\mathrm{Arg}z')} הוא ${ltr(fx(2*a/PI)+'π')} ו־${L('\\mathrm{Arg}(z^2)')} הוא ${ltr(fx(arg(s)/PI)+'π')}. ${k?`ההפרש הוא ${ltr((k>0?'':'−')+'2π')}, ולכן השוויון נכשל.`:'הם שווים, ולכן השוויון מתקיים.'}</p><p>באופן כללי השוויון נכון רק כש־${L('2\\mathrm{Arg}z\\in(-\\pi,\\pi]')}, כלומר ${L('-\\frac\\pi2<\\mathrm{Arg}z\\le\\frac\\pi2')}.</p>`});
  const names={'-1':'−π','-0.75':'−3π/4','-0.5':'−π/2','-0.25':'−π/4','0':'0','0.25':'π/4','0.5':'π/2','0.75':'3π/4','1':'π'};
  const draw=()=>{const r=abs(z),A=arg(z);let b=A;while(b<=al+1e-9)b+=2*PI;while(b>al+2*PI+1e-9)b-=2*PI;
    P.begin().curve([C(0),polar(9,al)],'--freq',{w:4});P.curve(Array.from({length:60},(_,i)=>polar(.5,al+(b-al)*i/59)),'--freq',{w:2,dash:[4,4]});P.arrow(C(0),z,'--time',2.6).dot(z,'--time',8);
    $('alo').textContent=names[$('al').value];
    $('r').innerHTML=kv([['z',cx(z)],['Arg z, הערך הראשי',`${fx(A/PI)}π`],['arg z בענף שנבחר',`${fx(b/PI)}π`],['Log z',cx(ln(z))],['log z בענף',cx(C(Math.log(r),b))]])+`<p class="mute">הענף לוקח זוויות ב־${ltr(`(${names[$('al').value]}, ${(q=>{const g=q%4?q%2?4:2:1,n=q*g/4;return n?(n===1?'':n===-1?'−':String(n).replace('-','−'))+'π'+(g>1?'/'+g:''):'0'})(Math.round((al/PI+2)*4))}]`)}. כשחוצים את הקו הכתום הזווית קופצת ב־${ltr('2π')}.</p>`;R.put()};
  $('al').oninput=e=>{al=e.target.value*PI;draw()};P.drag([{get:()=>z,set:q=>{if(abs(q)>.05)z=q;draw()}}]);draw();redraw=draw;
}
function cut(root){
  const F=CUT.map(x=>Object.assign(fn(x.s),{o:x}));let f=F[0],z=C(1,.7);
  root.innerHTML=`<p>מתי ${L('\\mathrm{Log}(g(z))')} לא אנליטית? כש־${L('g(z)')} ממשי ולא חיובי, או כש־${L('g')} עצמה לא אנליטית.</p>${chips('fs',F.map(f=>L('g='+f.tex)))}<div class="lab"><div class="planes two">${cv('c','מישור z','מישור '+L('z')+'. גררו את הנקודה.')}${cv('d','מישור g של z','מישור '+L('g(z)')+'. הקו הכתום אסור.')}</div><div><div id="r" aria-live="polite"></div>${guess('ציירו על דף את החתך במישור '+L('z')+'.')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:4}),Q=new Plane($('d'),{r:6,name:'g'}),R=reveal($,()=>`<p>${rtex(f.o.w)}</p>`),S=R.put;
  const draw=()=>{const w=f(z);P.begin();if(R.open)for(const s of cutSegs(f,4))P.seg(s[0],s[1],'--freq',4);P.dot(z,'--time',8);
    Q.begin().curve([C(0),C(-20)],'--freq',{w:4}).dot(w,'--time',7);
    const bad=w.re<=0&&Math.abs(w.im)<.04*(1+abs(w));$('r').innerHTML=kv([['z',cx(z)],['g(z)',cx(w)],['Log g(z)',cx(ln(w))]])+`<p class="${bad?'note':''}">${bad?'g נמצאת כאן על החתך או ממש לידו.':'כאן g לא על החתך, ו־Log(g) אנליטית.'}</p>`};
  $('rv').addEventListener('click',draw);P.drag([{get:()=>z,set:q=>{z=q;draw()}}]);
  on(root,'fs',k=>{f=F[k];R.hide();draw()});draw();redraw=draw;
}
/** Pieces of the set where g is real and not positive: sign changes of Im g on a fine grid, with Re g below zero. */
export function cutSegs(g,r,n=81){
  const s=2*r/n,e=1e-3,v=[],out=[];// the small shift keeps grid points off the lines themselves
  for(let i=0;i<=n;i++){v[i]=[];for(let j=0;j<=n;j++)v[i][j]=g(C(-r+i*s+e,-r+j*s+e*1.7))}
  const P=(i,j)=>[-r+i*s+e,-r+j*s+e*1.7],hit=(a,b,p,q)=>{if(!(a.im*b.im<0))return null;const t=a.im/(a.im-b.im),x=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])],w=g(C(...x));return w.re<=0&&Math.abs(w.im)<=Math.min(Math.abs(a.im),Math.abs(b.im))+.05*(1+abs(w))?x:null};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],h=c.map((a,k)=>{const b=c[(k+1)%4];return hit(v[a[0]][a[1]],v[b[0]][b[1]],P(...a),P(...b))}).filter(Boolean);if(h.length>=2)out.push([h[0],h[1]]);if(h.length===4)out.push([h[2],h[3]])}
  return out;
}

/* ---------- derivative from every direction ---------- */
const CRF=[
 {t:'z^2',f:z=>mul(z,z),ok:()=>true,w:'גזירה בכל נקודה, והנגזרת היא $2z$.'},
 {t:'\\bar z',f:z=>C(z.re,-z.im),ok:()=>false,w:'$u_x=1$ אבל $v_y=-1$ בכל נקודה. לא גזירה באף נקודה.'},
 {t:'|z|^2',f:z=>C(z.re**2+z.im**2),ok:z=>abs(z)<.06,w:'$u=x^2+y^2$, $v=0$. קושי־רימן דורשות $2x=0$ ו־$2y=0$. גזירה רק ב־$0$, ולכן לא אנליטית באף נקודה.'},
 {t:'x^2+iy^2',f:z=>C(z.re**2,z.im**2),ok:z=>Math.abs(z.re-z.im)<.04,w:'$u_x=2x$, $v_y=2y$, והנגזרות המעורבות אפס. גזירה רק על הישר $y=x$. אין שם עיגול שלם, ולכן אין נקודת אנליטיות.'},
 {t:'z\\,\\mathrm{Re}z',f:z=>C(z.re**2,z.re*z.im),ok:z=>abs(z)<.06,w:'$u=x^2$, $v=xy$: צריך $2x=x$ ו־$0=-y$. גזירה רק ב־$0$.'},
 {t:'e^z',f:exp,ok:()=>true,w:'$u_x=v_y=e^x\\cos y$ ו־$u_y=-v_x=-e^x\\sin y$. גזירה בכל נקודה, והנגזרת היא $e^z$ עצמה.'}
];
export const CRFS=CRF;
/** Partial derivatives by central differences: [ux,uy,vx,vy]. */
export const partials=(f,z,h=1e-4)=>{const a=f(add(z,C(h))),b=f(add(z,C(-h))),c=f(add(z,C(0,h))),d=f(add(z,C(0,-h)));return[(a.re-b.re)/2/h,(c.re-d.re)/2/h,(a.im-b.im)/2/h,(c.im-d.im)/2/h]};
function cr(root){
  let o=CRF[0],z=C(1,.5),t=.6,h=.5;
  root.innerHTML=`${chips('fs',CRF.map(o=>L(o.t)))}<div class="lab"><div class="planes two">${cv('c','הנקודה והכיוון',`מישור ${L('z')}. גררו את ${L('z_0')} או את קצה החץ.`)}${cv('d','ערכי המנה מכל הכיוונים',`המנה ${L('\\frac{f(z_0+h)-f(z_0)}h')}. הקו הוא כל הכיוונים יחד.`)}</div>
  <div>${ctl('h','גודל הצעד',.01,1,.01,h)}<div id="r" aria-live="polite"></div>${guess('באילו נקודות הפונקציה גזירה, ואיפה היא אנליטית?')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:2.5}),Q=new Plane($('d'),{r:6,name:'w'}),R=reveal($,()=>`<p>${rtex(o.w)}</p>`);
  const draw=()=>{const q=a=>{const d=polar(h,a);return div(sub(o.f(add(z,d)),o.f(z)),d)},all=Array.from({length:181},(_,i)=>q(i*PI/90)),w=q(t),m=Math.max(...all.map(abs));Q.r=[2,3,6,12,24,48].find(r=>r>m*1.15)||96;
    P.begin().circle(z,h,'--mute',{w:1.4,dash:[4,4]}).arrow(z,add(z,polar(Math.max(h,.35),t)),'--time',3).dot(z,'--time',7);
    Q.begin().curve(all,'--freq',{w:3}).dot(w,'--freq',7);$('ho').textContent=fx(h);
    const [a,b,c,d]=partials(o.f,z),e1=Math.abs(a-d)<.02,e2=Math.abs(b+c)<.02;
    $('r').innerHTML=kv([[L('z_0'),cx(z)],['המנה בכיוון החץ',cx(w)],[L('u_x,\\ v_y'),`${fx(a)}, ${fx(d)} ${e1?'✓':'✗'}`],[L('u_y,\\ -v_x'),`${fx(b)}, ${fx(-c)} ${e2?'✓':'✗'}`]])+`<p>${e1&&e2?'קושי־רימן מתקיימות. הקטינו את הצעד והעקומה תתכווץ לנקודה אחת.':'קושי־רימן נכשלות. גם בצעד קטן העקומה נשארת מעגל, כי הערך תלוי בכיוון.'}</p>`;R.put()};
  $('h').oninput=e=>{h=+e.target.value;draw()};
  const snap=q=>o.ok(C(0))&&abs(q)<.12?C(0):o.t==='x^2+iy^2'&&Math.abs(q.re-q.im)<.12?C((q.re+q.im)/2,(q.re+q.im)/2):q;
  P.drag([{get:()=>z,set:q=>{z=snap(q);draw()}},{get:()=>add(z,polar(Math.max(h,.35),t)),set:q=>{t=arg(sub(q,z));draw()}}]);
  on(root,'fs',k=>{o=CRF[k];R.hide();draw()});draw();redraw=draw;
}

/* ---------- typed function ---------- */
const field=(v,id='f')=>`<label for="${id}">פונקציה של z</label><input id="${id}" class="fin" value="${esc(v)}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text"><p id="${id}m" class="mute" aria-live="polite"></p>`;
const typed=($,f)=>{$('f').oninput=()=>{try{const g=fn($('f').value);$('fm').innerHTML=L('f(z)='+g.tex);f(g)}catch(e){$('fm').textContent=e.message||'הביטוי לא מובן לי.'}}};

/* ---------- maximum modulus ---------- */
const MAX=['z^2+1','z^2-1','e^z','z+3','1/(z-3)','z^3+z+1'];
/** Largest and smallest |f| on a closed disk, from a polar grid that includes the edge, then refined around the best point. */
export const extremes=(f,c,r)=>{let hi=null,lo=null,bad=false;const see=z=>{const v=abs(f(z));if(!Number.isFinite(v)||v>1e6){bad=true;return}if(!hi||v>hi.v+1e-12)hi={z,v};if(!lo||v<lo.v-1e-12)lo={z,v}};
  see(c);for(let i=1;i<=24;i++)for(let k=0;k<96;k++)see(add(c,polar(r*i/24,2*PI*k/96)));
  for(let s=r/24;s>1e-6;s/=2)for(const b of [hi,lo])if(b){const o=sub(b.z,c),a=abs(o),t=arg(o);for(const [da,dt] of [[s,0],[-s,0],[0,s],[0,-s]]){const R=Math.min(r,Math.max(0,a+da));see(add(c,polar(R,t+dt/Math.max(a,.1))))}}
  // An analytic f never exceeds its edge maximum inside the disk, so a larger value inside means a singularity.
  if(hi){let edge=0;for(let k=0;k<4096;k++){const v=abs(f(add(c,polar(r,2*PI*k/4096))));if(v>edge)edge=v}if(hi.v>edge*(1+1e-3)+1e-9&&abs(sub(hi.z,c))<r*(1-1e-6))bad=true}
  return{hi,lo,bad}};
export const MAXF=MAX;
function max(root){
  let f=fn(MAX[0]),c=C(0),r=1,z=C(.3,.3);
  root.innerHTML=`${chips('fs',MAX.map(s=>L(fn(s).tex)))}<div class="lab"><div>${cv('c','עיגול צבוע לפי הערך המוחלט','צבע חזק יותר פירושו '+L('|f|')+' גדול יותר. גררו את הנקודה, את המרכז או את הרדיוס.')}</div>
  <div>${field(MAX[0])}<div id="r" aria-live="polite"></div>${guess('איפה בעיגול הסגור '+L('|f|')+' מקסימלי, ואיפה מינימלי?')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:3});let E;
  const R=reveal($,()=>E.bad?'<p>יש בעיגול נקודה שבה הפונקציה לא מוגדרת או לא חסומה. עקרון המקסימום לא חל עליה כאן.</p>':`<p>מקסימום: <b dir="ltr">${fx(E.hi.v,3)}</b> ב־${ltr(cx(E.hi.z))}. מינימום: <b dir="ltr">${fx(E.lo.v,3)}</b> ב־${ltr(cx(E.lo.z))}.</p>${flat()?'<p>הפונקציה קבועה בעיגול, ולכן כל נקודה היא מקסימום.</p>':`<p>פונקציה אנליטית לא קבועה מקבלת את המקסימום רק על השפה. ${E.lo.v<.003?'המינימום כאן הוא 0, וזה מותר גם בפנים: עקרון המינימום דורש שאין אפסים.':'אין אפס בעיגול, ולכן גם המינימום על השפה: מפעילים את עקרון המקסימום על '+L('\\frac1f')+'.'}</p>`}`);
  const flat=()=>E.hi.v-E.lo.v<1e-9;
  const draw=()=>{E=extremes(f,c,r);const m=E.hi?.v||1,l=E.lo?.v||0;P.under=p=>p.heat(q=>abs(sub(q,c))<=r?.06+.75*Math.max(0,Math.min(1,(abs(f(q))-l)/(m-l||1))):0,'--time');
    P.begin().circle(c,r,'--freq',{w:3}).dot(c,'--mute',4).dot(add(c,C(r)),'--freq',8,true);if(R.open&&!E.bad&&!flat()){P.dot(E.hi.z,'--freq',6).label(E.hi.z,'max','--ink',-12).dot(E.lo.z,'--act',6).label(E.lo.z,'min','--ink',22)}P.dot(z,'--ink',7);
    const i=abs(sub(z,c))<r;$('r').innerHTML=kv([['העיגול',`${at(c)} ≤ ${fx(r)}`],['הנקודה',cx(z)],['|f| בנקודה',fx(abs(f(z)),3)]])+(i?'':'<p class="mute">הנקודה מחוץ לעיגול.</p>');R.put()};
  $('rv').addEventListener('click',draw);const set=g=>{f=g;R.hide();draw()};typed($,set);
  on(root,'fs',k=>{$('f').value=MAX[k];$('fm').textContent='';set(fn(MAX[k]))});
  P.drag([{get:()=>z,set:q=>{z=q;draw()}},{get:()=>add(c,C(r)),set:q=>{r=Math.min(3,Math.max(.3,abs(sub(q,c))));draw()}},{get:()=>c,set:q=>{c=q;draw()}}]);draw();redraw=draw;
}

/* ---------- mapping ---------- */
const MAP=['z^2','1/z','e^z','(z-1)/(z+1)','(1+i)z+1','sin z'];
function map(root){
  let f=fn(MAP[0]),z=C(.9,.7),k='grid';
  root.innerHTML=`${chips('fs',MAP.map(s=>L(fn(s).tex)))}${seg('sh',[['grid','קווים ישרים'],['polar','מעגלים וקרניים']])}<div class="lab" style="margin-top:14px"><div class="planes two">${cv('c','מישור z',`מישור ${L('z')}. גררו את הנקודה.`)}${cv('d','מישור w',`מישור ${L('w=f(z)')}.`)}</div>
  <div>${field(MAP[0])}<div id="r" aria-live="polite"></div>${guess('שני הקווים המודגשים נפגשים ב־'+L('z')+' בזווית ישרה. באיזו זווית נפגשות התמונות שלהם?')}</div></div>`;
  const $=$$(root),P=new Plane($('c'),{r:2.2}),Q=new Plane($('d'),{r:4,name:'w'});
  const d1=()=>{const h=1e-4;return div(sub(f(add(z,C(h))),f(add(z,C(-h)))),C(2*h))};
  const R=reveal($,()=>{const d=d1(),a=abs(d);return !(a<1e5)?'<p>הפונקציה לא מוגדרת כאן.</p>':a<.02?'<p>כאן הנגזרת היא אפס, והזוויות לא נשמרות.</p>':`<p>גם בזווית ישרה. סביב הנקודה ${L('f')} פועלת כמו כפל ב־${L("f'(z)")}: סיבוב ב־${ltr(fx(arg(d)/PI)+'π')} ומתיחה פי ${ltr(fx(a))}. זו המשמעות של משוואות קושי־רימן.</p>`});
  const curves=()=>{const t=Array.from({length:161},(_,i)=>-2.2+4.4*i/160),o=[];
    if(k==='grid')for(let a=-2;a<=2;a+=.5){o.push(t.map(s=>C(a,s)),t.map(s=>C(s,a)))}
    else{for(let r=.5;r<=2;r+=.5)o.push(Array.from({length:181},(_,i)=>polar(r,-PI+i*PI/90)));for(let j=0;j<12;j++)o.push(Array.from({length:81},(_,i)=>polar(.02+2.2*i/80,j*PI/6)))}return o};
  const mine=()=>{const t=Array.from({length:401},(_,i)=>-2.2+4.4*i/400);if(k==='grid')return[t.map(s=>C(s,z.im)),t.map(s=>C(z.re,s))];const r=abs(z),a=arg(z);return[Array.from({length:361},(_,i)=>polar(r,-PI+i*PI/180)),Array.from({length:201},(_,i)=>polar(.02+3*i/200,a))]};
  const draw=()=>{const w=f(z),cs=curves(),me=mine();P.begin();for(const c of cs)P.curve(c,'--time',{w:1.2,alpha:.5});P.curve(me[0],'--time',{w:3}).curve(me[1],'--act',{w:3}).dot(z,'--ink',7);
    Q.r=[2,4,8,16].find(r=>r>abs(w)*1.2)||16;Q.begin();const j=Q.r*3;for(const c of cs)Q.curve(c.map(f),'--freq',{w:1.2,alpha:.5,jump:j});Q.curve(me[0].map(f),'--time',{w:3,jump:j}).curve(me[1].map(f),'--act',{w:3,jump:j}).dot(w,'--ink',7);
    $('r').innerHTML=kv([['z',cx(z)],['w',cx(w)],['|w|',abs(w)<1e6?fx(abs(w)):'∞'],['Arg w',abs(w)<1e6&&abs(w)>1e-9?fx(arg(w)/PI)+'π':'לא מוגדר']]);R.put()};
  const set=g=>{f=g;R.hide();draw()};typed($,set);on(root,'fs',i=>{$('f').value=MAP[i];$('fm').textContent='';set(fn(MAP[i]))});on(root,'sh',s=>{k=s;draw()});
  P.drag([{get:()=>z,set:q=>{z=q;draw()}}]);draw();redraw=draw;
}
export function openLab(id,root){redraw=null;({residue,laurent,log,cr,max,map})[id](root)}
export const closeLab=()=>{redraw=null};
export const refreshLab=()=>redraw?.();
