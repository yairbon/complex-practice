// Guides, formula sheet, quick drill and the exam simulation. Every screen gets the shared context from app.js.
import {COURSE} from './course.js';
import * as S from './store.js';
import {rich,para,esc,fitMath} from './math.js';
import {fig} from './fig.js';
const HEB='אבגדהו';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- the course path and the guides ---------- */
/** Week label. Weeks with no homework sheet are marked as estimated. */
export const wk=x=>`שבוע ${x.week}${x.est?' (משוער)':''}`;
export const PRI={high:'חשיבות גבוהה',medium:'חשיבות בינונית',low:'חשיבות נמוכה'};const pri=t=>`<span class="pri ${t.frequency}">${PRI[t.frequency]}</span>`;
const often=(c,t)=>{const N=c.topics.exams.length;return !N?'אין בחינות בחומרים':t.exam_count?`הופיע ב־${t.exam_count} מתוך ${N} בחינות`:`לא הופיע ב־${N} הבחינות שנסרקו`};
const done=t=>!!S.state().path[t.id]?.done;
/** The first topic that was not marked as studied, in the order of the course. */
export const nextTopic=c=>c.topics.topics.find(t=>!done(t));
/** Week of the running semester, or 0 outside it. */
export const thisWeek=(c,now=Date.now())=>{const n=Math.floor((now-new Date(c.topics.start+'T00:00'))/6048e5)+1;return n>=1&&n<=COURSE.weeks?n:0};
export const guideHTML=(c,id)=>{const t=c.TD[id],g=c.G.guides[id];if(!g)return '';const ex=g.ex&&c.byId[g.ex],n=c.qs.filter(q=>q.topics.includes(id)).length,th=c.G.theorems.filter(x=>x.topics.includes(id));
  return `<div class="meta"><span>${wk(t)}</span>${pri(t)}<span>${often(c,t)}</span></div><div class="imp box"><b>למה זה חשוב</b><p>${rich(g.imp)}</p></div><p class="lead box">${rich(g.idea)}</p>
  <h3>איך מזהים בשאלה</h3><ul class="box">${g.see.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>
  <h3>המתכון</h3><ol class="recipe box">${g.do.map(x=>`<li>${rich(x)}</li>`).join('')}</ol>
  <h3>איפה מאבדים נקודות</h3><ul class="pits box"><li>${rich(t.trap)}</li>${g.pit.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>
  ${th.length?`<h3>${th.length>1?'המשפטים':'המשפט'} לציטוט</h3>${th.map(thmHTML).join('')}`:''}
  ${g.sec?`<p class="mute">בחומרי הקורס: ${esc(g.sec)}.</p>`:''}
  <div class="row">${ex?`<a class="btn" href="#/q/${g.ex}"><span>דוגמה מלאה: ${rich(ex.title)}</span></a>`:''}${n?`<button class="btn" data-topic="${id}">תרגול הנושא (${n})</button>`:''}</div>`};
export function guide(c,id){
  const t=c.TD[id];if(!t)return learn(c,'path');const T=c.topics.topics,i=T.indexOf(t),nx=T[i+1],pv=T[i-1],d=done(t);
  c.view.className='';
  c.view.innerHTML=`<div class="row sp"><span class="mute">נושא ${i+1} מתוך ${T.length}</span><a class="btn text" href="#/path">למסלול הקורס</a></div><h1>${esc(t.name)}</h1><section class="panel">${guideHTML(c,id)}</section>
  <div class="row sp move">${pv?`<a class="btn text" href="#/guide/${pv.id}">הקודם: ${esc(pv.name)}</a>`:'<span></span>'}${d?'<button class="btn text" data-undo>ביטול הסימון</button>':nx?`<a class="btn text" href="#/guide/${nx.id}">לדלג</a>`:''}</div>
  <div class="go">${d&&nx?`<a class="btn main" href="#/guide/${nx.id}">הבא: ${esc(nx.name)}</a>`:d?'<a class="btn main" href="#/path">למסלול הקורס</a>':`<button class="btn main" data-done>${nx?`למדתי. הבא: ${esc(nx.name)}`:'למדתי, סוף המסלול'}</button>`}</div>`;
  c.view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.topic)c.topic(b.dataset.topic);else if('done' in b.dataset){S.setPath(id,true);location.hash=nx?'#/guide/'+nx.id:'#/path'}else if('undo' in b.dataset){S.setPath(id,false);guide(c,id);fitMath(c.view)}};
  for(const x of c.view.querySelectorAll('details'))x.ontoggle=()=>fitMath(x);
}
function pathHTML(c){
  const T=c.topics.topics,n=T.filter(done).length,nx=nextTopic(c),now=thisWeek(c),P=S.state().progress;
  // A question sits in the week where the last of its topics is taught, under every topic of that week it needs.
  const mark=q=>P[q.id]?`<span class="qs ${P[q.id].last==='good'?'ok':'half'}">${P[q.id].last==='good'?'נפתר':'לחזור'}</span>`:'';
  const ask=q=>`<li><button class="qlink" data-q="${q.id}"><span>${rich(q.title)}<small>${esc(q.source.label)}</small></span>${mark(q)}</button></li>`;
  const kind=new Proxy({homework:0,exam:1},{get:(o,k)=>o[k]??2}),inWeek=w=>c.qs.filter(q=>q.week===w).sort((a,b)=>kind[a.source.type]-kind[b.source.type]||a.id.localeCompare(b.id));
  const row=(t,W)=>{const q=W.filter(x=>x.topics.includes(t.id)),later=c.qs.filter(x=>x.topics.includes(t.id)&&x.week>t.week).length;
    const more=later?`${later===1?'עוד שאלה אחת':`עוד ${later} שאלות`} עם הנושא הזה מחכות בשבועות הבאים, כי צריך בהן גם חומר מאוחר יותר.`:'';
    return `<li class="${done(t)?'on':t===nx?'cur':''}"><a href="#/guide/${t.id}"><h3>${esc(t.name)}</h3><div class="meta">${pri(t)}<span>${often(c,t)}</span></div><p class="box">${rich(c.G.guides[t.id].imp)}</p></a>${q.length?`<details class="wq"><summary>${q.length===1?'שאלה אחת':`${q.length} שאלות`} לשבוע הזה</summary><ol>${q.map(ask).join('')}</ol>${more?`<p class="mute">${more}</p>`:''}</details>`:c.qs.length?`<p class="mute wn">${more||'במאגר אין שאלה על הנושא הזה.'}</p>`:''}</li>`};
  const sheet=(w,W)=>{const n=W.filter(q=>q.id.startsWith(`HW-${w.w}-`)).length;return !w.src?'':` ${w.src}.${w.nosol?` השאלות שלו לא באפליקציה, כי אין להן פתרון רשמי בחומרים.`:n?` ${n===1?'שאלה אחת ממנו נמצאת':`${n} שאלות ממנו נמצאות`} כאן.`:''}`};
  return `<p>כל הקורס לפי הסדר, משבוע 1 עד ${COURSE.weeks}. בכל נושא כתוב כמה הוא חשוב ולמה. קוראים את המדריך, מתרגלים, ומסמנים.</p>
  <section class="focal"><h2>${!nx?'עברת על כל הקורס':n?'הנושא הבא':'מתחילים כאן'}</h2>${nx?`<h3>${esc(nx.name)}</h3><p class="mute">${wk(nx)}. ${often(c,nx)}.</p>`:'<p>עכשיו כדאי לפתור בחינה מלאה, ולחזור על מה שלא יצא.</p>'}<div class="track thin" role="img" aria-label="${n} מתוך ${T.length} נושאים"><i style="width:${n/T.length*100}%"></i></div><p class="mute">${n} מתוך ${T.length} נושאים</p>${nx?`<a class="btn main" href="#/guide/${nx.id}">${n?'להמשיך':'להתחיל'}</a>`:'<a class="btn main" href="#/exam">לבחינה מלאה</a>'}</section>
  ${c.G.weeks.map(w=>{const l=T.filter(t=>t.week===w.w),W=inWeek(w.w),th=c.G.theorems.filter(x=>x.week===w.w),all=l.length&&l.every(done),hi=l.filter(t=>t.frequency==='high').length;
    return `<details class="week" data-w="${w.w}" ${openW.get(w.w)??nx?.week===w.w?'open':''}><summary><span class="no ${all?'on':''}">${all?'✓':w.w}</span><span><b>${esc(w.name)}</b><small>שבוע ${w.w}${w.est?', משוער':''}${w.w===now?', השבוע בקורס':''}${hi?`. ${hi===1?'נושא אחד':`${hi===2?'שני':hi} נושאים`} בחשיבות גבוהה`:''}</small></span></summary>
     <div><p class="mute">${w.sec?`בחומרי הקורס: ${esc(w.sec)}.`:''}${sheet(w,W)}</p><h4>הנושאים והשאלות</h4><ol class="topics">${l.map(t=>row(t,W)).join('')}</ol>${W.length?`<button class="btn main" data-week="${w.w}">לתרגל את השבוע (${W.length===1?'שאלה אחת':`${W.length} שאלות`})</button>`:''}${th.length?`<h4>${th.length>1?`${th.length} משפטים`:'המשפט'} של השבוע</h4>${th.map(thmHTML).join('')}`:''}</div></details>`}).join('')}
  <p class="mute">${esc(c.topics.weeks_note)}</p>`;
}
export const sheetHTML=c=>`<div class="sheet">${COURSE.conventions.length?`<section class="panel"><h2>המוסכמות בקורס</h2><table>${COURSE.conventions.map(([a,b])=>`<tr><td style="width:34%">${rich(a)}</td><td style="max-width:0" class="box">${rich(b)}</td></tr>`).join('')}</table></section>`:''}${c.G.sheet.map(({h,rows,note:w,on})=>`<section class="panel"><div class="bar"><h2>${rich(h)}</h2>${on?'<span class="tag">בדף</span>':''}</div><table>${rows.map(([a,b])=>`<tr><td style="width:26%">${rich(a)}</td><td style="max-width:0" class="box">${rich(b)}</td></tr>`).join('')}</table>${w?`<div class="note box">${rich(w)}</div>`:''}</section>`).join('')}</div>`;
const thmHTML=x=>{const g=x.cases.find(a=>a.ok),b=x.cases.find(a=>!a.ok);return `<details class="thm"><summary><span>${rich(x.name)}</span><small>${wk(x)}</small></summary><p class="box">${rich(x.say)}</p><h4>מה חייבים לבדוק</h4><ul class="box">${x.cond.map(a=>`<li>${rich(a)}</li>`).join('')}</ul><h4>מה מקבלים</h4><p class="box">${rich(x.then)}</p>
  ${x.split?`<h4>לפי המקרה: ${rich(x.split.h)}</h4><dl class="split2">${x.split.r.map(a=>`<div><dt class="box">${rich(a.w)}</dt><dd class="box">${rich(a.r)}</dd></div>`).join('')}</dl>`:''}
  <h4>דוגמה תקינה</h4><p class="box exm ok">${rich(g.t)} <span class="mute">${rich(g.w)}</span></p><h4>כאן זה לא עובד</h4><p class="box exm no">${rich(b.t)} <span class="mute">${rich(b.w)}</span></p>
  <h4>איך כותבים בבחינה</h4><p class="box cite">${rich(x.cite)}</p><h4>מה לא צריך</h4><ul class="box">${x.no.map(a=>`<li><b>${rich(a.t)}.</b> ${rich(a.w)}</li>`).join('')}</ul>${x.src?`<p class="mute">בחומרי הקורס: ${esc(x.src)}. הניסוח כאן מקוצר.</p>`:''}</details>`};
let tab='path';const openW=new Map();
/** #/path always opens the path; #/sheet returns to the tab that was open. */
export function learn(c,to){
  if(to)tab=to;c.view.className='wide';
  const body={path:()=>pathHTML(c),
    clues:()=>`<p>הרמז בנוסח השאלה, ולידו הכלי שפותח אותה. לחיצה פותחת את המדריך.</p><div class="clues">${c.G.clues.map(([a,b,t])=>`<a href="#/guide/${t}"><span class="box">${rich(a)}</span><span class="box"><b>${rich(b)}</b><small>${wk(c.TD[t])}</small></span></a>`).join('')}</div>`,
    thms:()=>`<p>כל המשפטים לפי סדר הקורס: מה הם אומרים, מה בודקים ומה מקבלים בכל מקרה. <a href="#/drill">לתרגול המשפטים</a></p>${c.G.gloss.length?`<details class="fold gloss"><summary><span>מילים וסימונים שחוזרים במשפטים</span></summary><dl class="split2">${c.G.gloss.map(x=>`<div><dt class="box">${rich(x.a)}</dt><dd class="box">${rich(x.b)}</dd></div>`).join('')}</dl></details>`:''}${c.G.weeks.map(w=>{const l=c.G.theorems.filter(x=>x.week===w.w);return l.length?`<section class="panel"><h2>שבוע ${w.w}${w.est?' (משוער)':''}: ${esc(w.name)}</h2>${l.map(thmHTML).join('')}</section>`:''}).join('')}`,
    sheet:()=>`<p class="mute">מה שמסומן „בדף” מופיע בדף הנוסחאות שמחולק בבחינה. את השאר צריך לדעת.</p>${sheetHTML(c)}`}[tab]();
  c.view.innerHTML=`<h1>לימוד</h1><div class="seg wideseg">${[['path','מסלול'],['thms','משפטים'],['clues','איזה כלי'],['sheet','נוסחאות']].filter(([k])=>k==='path'||c.G[{thms:'theorems'}[k]||k].length).map(([k,n])=>`<button data-tab="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>${body}`;
  c.view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.tab){tab=d.tab;learn(c);fitMath(c.view);c.view.querySelector(`[data-tab="${tab}"]`).focus({preventScroll:true})}
    else if(d.week||d.q){const w=+d.week||c.byId[d.q].week,ids=c.qs.filter(q=>q.week===w).map(q=>q.id),P=S.state().progress;c.start(d.q?[d.q,...ids.filter(i=>i!==d.q&&!P[i])]:[...ids].sort((x,y)=>!!P[x]-!!P[y]),`שבוע ${w}`)}};
  for(const t of c.view.querySelectorAll('details'))t.ontoggle=()=>{if(t.dataset.w)openW.set(+t.dataset.w,t.open);fitMath(t)};
}

/** The three ways to practise share one switch. */
export const modes=k=>`<nav class="seg wideseg modes" aria-label="סוג התרגול">${[['practice','שאלות'],['drill','בזק'],['exam','בחינה מלאה']].filter(([h])=>h!=='exam'||COURSE.exams).map(([h,n])=>`<a href="#/${h}" ${h===k?'aria-current="page"':''}>${n}</a>`).join('')}</nav>`;

/** Theorems for a question: the ones its solution names, and then the others of its topics. */
export function related(c,q){
  const f=q.first_step,text=JSON.stringify([f?.options[f.answer],f?.explanation,q.solution,q.full]),mine=t=>t.topics.some(x=>q.topics.includes(x));
  // Theorems carry the words by which a solution names them (said); a general one may help in any topic. A question may list its theorems itself.
  const said=c.G.theorems.filter(t=>t.week<=q.week&&(mine(t)||t.general)&&t.said&&new RegExp(t.said).test(text));
  const first=said.some(t=>t.topics.includes(q.topic))?[]:c.G.theorems.filter(t=>t.topics[0]===q.topic).slice(0,2),A=q.theorems?c.G.theorems.filter(t=>q.theorems.includes(t.id)):[...new Set([...first,...said])];
  const by=t=>Math.min(...t.topics.map((x,i)=>q.topics.includes(x)?q.topics.indexOf(x)+i/9:99)),B=c.G.theorems.filter(t=>mine(t)&&t.week<=q.week&&!A.includes(t)).sort((a,b)=>by(a)-by(b));
  return A.length||q.theorems?[A,B]:[B.slice(0,2),B.slice(2)];
}
/** The material behind a question, from the guides: the idea, how to recognise it, and the theorems. Nothing here is the solution. */
export function intuition(c,q){
  const G=c.G.guides,[a,b]=related(c,q),[id,...more]=q.topics,t=c.TD[id];
  return `<div class="intu"><section class="panel ${c.side(t.archetype)}"><p class="mute">הנושא, ${wk(t)}</p><h3>${esc(t.name)}</h3>${q.intuition?`<p class="lead box">${rich(q.intuition)}</p>`:''}<p class="lead box">${rich(G[id].idea)}</p><h4>איך מזהים בשאלה</h4><ul class="box">${G[id].see.map(x=>`<li>${rich(x)}</li>`).join('')}</ul></section>
  ${more.length?`<h3>${more.length>1?'עוד נושאים שנכנסים כאן':'עוד נושא שנכנס כאן'}</h3>${more.map(i=>`<details class="thm"><summary><span>${esc(c.TD[i].name)}</span><small>${wk(c.TD[i])}</small></summary><p class="box">${rich(G[i].idea)}</p></details>`).join('')}`:''}
  ${a.length?`<h3>${a.length>1?'המשפטים שקשורים':'המשפט שקשור'}</h3>${a.map(thmHTML).join('')}`:'<p class="mute">אין כאן משפט מיוחד. עובדים ישר מההגדרה.</p>'}
  ${b.length?`<details class="fold"><summary><span>${b.length>1?`עוד ${b.length} משפטים`:'עוד משפט'} מהנושאים האלה</span></summary>${b.map(thmHTML).join('')}</details>`:''}
  <div class="row"><a class="btn" href="#/guide/${id}">למדריך המלא</a></div></div>`;
}
// Drill items: the idea in plain words. The conditions and the examples are what is being asked, so they stay out.
const idea=(c,ids,say)=>`<div class="intu">${say?`<section class="panel"><h3>במילים פשוטות</h3><p class="lead box">${rich(say)}</p></section>`:''}${ids.map(i=>`<section class="panel ${c.side(c.TD[i].archetype)}"><p class="mute">הנושא, ${wk(c.TD[i])}</p><h3>${esc(c.TD[i].name)}</h3><p class="lead box">${rich(c.G.guides[i].idea)}</p></section>`).join('')}</div>`;
const INT='<button class="btn text" data-why>אינטואיציה</button>';

/** The hints that were asked for, and a button for the next one. */
export const hintBox=(l,n)=>`<div class="hints">${l.slice(0,n).map((h,i)=>`<div class="hint box" tabindex="-1"><b>רמז${l.length>1?` ${i+1}`:''}</b><p>${rich(h)}</p></div>`).join('')}${n<l.length?`<button class="btn text" data-hint>${!n?l.length>1?`רמז (1 מתוך ${l.length})`:'רמז':'עוד רמז'}</button>`:''}</div>`;

/* ---------- quick drill ---------- */
let D=null;
export function drill(c){
  c.view.className='';
  if(!D){
    c.view.innerHTML=`<h1>תרגול</h1>${modes('drill')}<div class="kinds">${[['tool','איזה כלי פותח?','עשר שאלות מהנושאים השכיחים. רק בוחרים את הצעד הראשון, בלי לפתור. בערך חמש דקות.'],['trap','איפה המלכודת?','אותו רעיון, על הטעות הנפוצה בכל שאלה.'],['thm','משפטים ותנאים','אילו תנאים חייבים לבדוק, והאם השימוש במשפט תקין. עשר שאלות קצרות מתוך '+c.G.theorems.length+' המשפטים של הקורס.'],['cards','כרטיסיות נוסחאות','רואים צד אחד, אומרים בקול את השני, ומגלים. מה שלא ידעתם חוזר ראשון.']].map(([k,h,p])=>`<button data-d="${k}" ${(k==='thm'?c.G.theorems.length:k==='cards'?c.G.sheet.some(s=>s.cards!==false):c.qs.length)?'':'disabled'}><b>${h}</b><span>${p}</span></button>`).join('')}</div>${c.qs.length?'':'<p class="mute">שני התרגולים הראשונים ייפתחו אחרי טעינת השאלות.</p>'}`;
  }else if(D.k==='cards'){
    const x=D.l[D.i];if(!x)return end(c);
    c.view.innerHTML=`${bar()}<section class="panel fr flash"><p class="mute">${rich(x.h)}</p><div class="big box">${rich(x.a)}</div>${D.open?`<div class="back box">${rich(x.b)}</div><div class="row"><button class="btn main" data-kn="1">ידעתי</button><button class="btn" data-kn="0">עוד לא</button></div>`:'<button class="btn main" data-open>לגלות</button>'}</section>`;
  }else if(D.k==='thm'){
    const x=D.l[D.i];if(!x)return end(c);c.view.innerHTML=bar()+thmItem(c,x);for(const t of c.view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);
  }else{
    const q=c.byId[D.l[D.i]];if(!q)return end(c);const o=D.k==='tool'?q.first_step:q.trap;
    c.view.innerHTML=`${bar()}<section class="panel ${c.side(q.exam_archetype)}"><h2>${rich(q.title)}</h2><p class="mute">${esc(q.source.label)}</p><div class="box">${rich(q.body)}${q.mc?`<div class="mute gap">${q.mc.options.map((t,i)=>`<div class="box"><b>${HEB[i]}.</b> ${rich(t)}</div>`).join('')}</div>`:''}</div></section>${q.hints&&D.a==null?hintBox(q.hints.slice(0,1),D.hint||0):''}
    <section class="stage live"><p class="mute">${D.k==='tool'?'הכלי הפותח':'המלכודת'}</p><h2>${rich(o.question)}</h2>${o.options.map((t,i)=>`<button class="opt ${D.a==null?'':i===o.answer?'ok':i===D.a?'no':''}" data-o="${i}" ${D.a==null?'':'disabled'}><span class="k">${HEB[i]}</span><span>${rich(t)}</span></button>${D.a!=null&&i===D.a&&i!==o.answer&&o.why?`<div class="why no box"><b>למה לא:</b> ${rich(o.why[i])}</div>`:''}`).join('')}
    ${D.a==null?'':`<div class="say box ${D.a===o.answer?'ok':'bad'}">${D.a===o.answer?`<b>נכון.</b> ${rich(o.explanation)}`:`<b>התשובה: ${HEB[o.answer]}.</b> ${rich(o.options[o.answer])}<div class="gap">${rich(o.explanation)}</div>`}</div><div class="row"><button class="btn main" data-next>הבאה</button><button class="btn text" data-full>לפתור את כל השאלה</button></div>`}</section>`;
  }
  c.view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.d){const P=S.state();
      if(d.d==='thm')D={k:'thm',i:0,ok:0,l:thmPick(c,P.cards)};
      else if(d.d==='cards'){const l=c.G.sheet.flatMap(({h,rows,topic,cards},i)=>cards===false?[]:rows.map(([a,b,own],j)=>({id:`c${i}-${j}`,h,a,b,topic:own||topic})));D={k:'cards',i:0,ok:0,l:shuffle(l).sort((x,y)=>(P.cards[x.id]?.box??.5)-(P.cards[y.id]?.box??.5)).slice(0,12)}}
      else{const k=d.d==='tool'?'first':'trap',has=c.qs.filter(q=>k==='first'?q.first_step:q.trap),hi=has.filter(q=>q.exam_frequency==='high'),h=shuffle(hi.length<10?has:hi).sort((x,y)=>(P.steps[x.id]?.[k]??.5)-(P.steps[y.id]?.[k]??.5));D={k:d.d,i:0,ok:0,l:h.slice(0,10).map(q=>q.id)}}}
    else if(d.c!=null){D.p=new Set(D.p);D.p.has(+d.c)?D.p.delete(+d.c):D.p.add(+d.c)}
    else if('done' in d||d.u!=null){const x=D.l[D.i];D.u=d.u!=null?d.u==='1':null;D.fin=1;D.good=x.j<0?x.o.every((a,i)=>a.ok===!!D.p?.has(i)):x.t.cases[x.j].ok===D.u;D.ok+=D.good;S.card(x.id,D.good)}
    else if('why' in d){const x=D.l[D.i];return c.pane('אינטואיציה',D.k==='cards'?idea(c,[x.topic]):D.k==='thm'?idea(c,[x.t.topics[0]],x.t.say):intuition(c,c.byId[x]))}
    else if('hint' in d)D.hint=1;
    else if('open' in d)D.open=1;
    else if(d.kn){S.card(D.l[D.i].id,+d.kn);D.ok+=+d.kn;D.open=0;D.i++}
    else if(d.o){D.a=+d.o;const q=c.byId[D.l[D.i]],k=D.k==='tool'?'first':'trap',ok=D.a===(k==='first'?q.first_step:q.trap).answer;D.ok+=ok;S.recordStep(q.id,k,ok);if(!ok)S.logError(q.id,k)}
    else if('next' in d){D.a=null;D.p=null;D.fin=0;D.hint=0;D.i++}
    else if('full' in d){const id=D.l[D.i];c.seed(id,D.k==='tool'?'first':'trap',D.a);location.hash='#/q/'+id;return}
    else if('stop' in d)D=null;else return;
    const y=scrollY;drill(c);fitMath(c.view);scrollTo(0,d.o||'hint' in d||d.c!=null||d.u!=null||'done' in d?y:0);c.due();if(d.o||d.u!=null||'done' in d)for(const s of ['[data-next]','.say'])c.view.querySelector(s)?.scrollIntoView({block:'nearest'});
    if(!e.detail)(c.view.querySelector(d.c!=null?`[data-c="${d.c}"]`:'[data-next],[data-kn],[data-open],.opt:not([disabled]),[data-u]:not([disabled]),[data-d]')||c.view).focus({preventScroll:true})};
}
/** Weak cards first; a frequent topic pulls its theorem forward. At most four of ten ask for the conditions. */
function thmPick(c,B){
  const all=c.G.theorems.flatMap(t=>[-1,...t.cases.keys()].map(j=>({t,j,id:`t:${t.id}:${j}`,s:(B[`t:${t.id}:${j}`]?.box??.5)*12-(B[`t:${t.id}:${j}`]?.box===0?100:0)+(B[`t:${t.id}:${j}`]?.box>0?100:0)-Math.random()*(4+c.TD[t.topics[0]].exam_count)}))).sort((a,b)=>a.s-b.s),l=[],n={};
  let q=0;for(const x of all){if(l.length===10)break;if((n[x.t.id]||0)>=2||x.j<0&&q>=4)continue;n[x.t.id]=(n[x.t.id]||0)+1;if(x.j<0){q++;x.o=shuffle([...x.t.cond.map(t=>({t,ok:true})),...x.t.no.map(a=>({t:a.t,w:a.w,ok:false}))])}l.push(x)}
  return shuffle(l);
}
function thmItem(c,x){
  const t=x.t,f=D.fin,nx=`<div class="row"><button class="btn main" data-next>הבאה</button></div>`;
  if(x.j<0)return `<section class="panel"><h2>${rich(t.name)}</h2><p class="mute">${wk(t)}. המסקנה:</p><div class="box">${rich(t.then)}</div></section>${f?'':hintBox([t.say],D.hint||0)}<section class="stage live"><h2>מה חייבים לבדוק כדי לקבל אותה?</h2><p class="mute">מסמנים את כל התנאים הדרושים, ורק אותם.</p>${x.o.map((a,i)=>{const p=!!D.p?.has(i);return `<button class="opt ck ${f?a.ok?'ok':p?'no':'':p?'pick1':''}" data-c="${i}" aria-pressed="${p}" ${f?'disabled':''}><span class="k">${p?'✓':''}</span><span>${rich(a.t)}</span></button>${f&&a.ok&&!p?'<div class="why no"><b>חסר.</b> זה תנאי שחייבים לבדוק.</div>':f&&!a.ok?`<div class="why ${p?'no':'na'} box"><b>לא נדרש.</b> ${rich(a.w)}</div>`:''}`}).join('')}
    ${f?`<div class="say box ${D.good?'ok':'bad'}"><b>${D.good?'בדיוק.':'לא מדויק.'}</b> כך כותבים בבחינה: ${rich(t.cite)}</div>${nx}`:`<button class="btn main" data-done ${D.p?.size?'':'disabled'}>בדיקה</button>`}</section>`;
  const k=t.cases[x.j];
  return `<section class="panel"><p class="mute">${rich(t.name)}, ${wk(t)}</p><div class="box case">${rich(k.t)}</div></section>${f?'':hintBox(['התנאים שצריך לבדוק: '+t.cond.join('; ')+'.'],D.hint||0)}<section class="stage live"><h2>השימוש במשפט תקין?</h2><div class="grade two">${[[1,'תקין'],[0,'לא תקין']].map(([v,l])=>`<button class="btn ${f?(k.ok===!!v?'right':D.u===!!v?'wrong':''):''}" data-u="${v}" ${f?'disabled':''}>${l}</button>`).join('')}</div>${f?`<div class="say box ${D.good?'ok':'bad'}"><b>${D.good?'נכון.':k.ok?'השימוש דווקא תקין.':'השימוש לא תקין.'}</b> ${rich(k.w)}</div>${thmHTML(t)}${nx}`:''}</section>`;
}
const bar=()=>`<div class="row sp"><span class="mute">${D.i+1} מתוך ${D.l.length}</span><span>${INT}<button class="btn text" data-stop>סיום</button></span></div><div class="track thin"><i style="width:${D.i/D.l.length*100}%"></i></div>`;
function end(c){const {ok,l}=D;D=null;c.view.innerHTML=`<h1>${ok} מתוך ${l.length}</h1><section class="panel"><p>${ok===l.length?'הכול נכון.':'מה שלא יצא נשמר, ויחזור בסבב הבא.'}</p><div class="row"><a class="btn main" href="#/drill" data-again>עוד סבב</a><a class="btn" href="#/">לדף הבית</a></div></section>`;c.view.onclick=e=>{if(e.target.closest('[data-again]')){e.preventDefault();drill(c);scrollTo(0,0)}}}

/* ---------- exam simulation ---------- */
const XK=S.NS+'exam';let X=null,C=null;const readX=()=>{try{X=JSON.parse(localStorage.getItem(XK));if(!X?.id||!X.mc||!X.pt)X=null}catch{X=null}};readX();
globalThis.addEventListener?.('storage',e=>{if(e.key===XK||e.key===null){readX();const m=location.hash.match(/^#\/exam(?:\/(.+))?$/);if(m&&C){const y=scrollY;exam(C,m[1]);fitMath(C.view);scrollTo(0,y)}}});
/** A page that must not be reloaded for an update: a drill round or an open exam. */
export const busy=()=>!!D||!!X&&!X.done&&/^#\/exam\//.test(location.hash);
export const reset=()=>{D=X=null;keepX()};
/** The exam that is open, if any, for the home screen. */
export const openExam=(c)=>X&&!(X.done&&X.best!=null)&&{id:X.id,done:X.done,label:X.id===MIX?MIXEX.label:'בחינה '+(c.topics.exams.find(e=>e.id===X.id)?.label||'')};
const keepX=()=>{try{X?localStorage.setItem(XK,JSON.stringify(X)):localStorage.removeItem(XK)}catch{}};
let tick;export const stopTick=()=>clearInterval(tick);
/** Questions of one exam in order. A question that returned from another exam comes with the wording, points and solution it had there. */
const pt=(r,q)=>q.points??4,asIn=(q,r)=>q.var?.[r]?{...q,fig:null,note:null,check:null,solution:[],...q.var[r]}:q;
// Question numbers in exams[].extra were not asked of everyone, so they are not part of the grade.
export const examQs=(qs,e,extra=false)=>qs.flatMap(q=>q.source.exam===e.id?[[q.id,q]]:(q.also_in||[]).filter(r=>r.startsWith(e.id+'-')).map(r=>[r,asIn(q,r)])).filter(([r])=>(e.extra||[]).includes(r.split('-')[1].match(/^\d+/)[0])===extra).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}));
/* A new paper in the structure the syllabus announces: part A multiple choice, part B open questions. */
const MIX='MIX',MIXEX={id:MIX,label:'סימולציה במבנה החדש',minutes:180,aids:'לפי הסילבוס של תשפ״ז: חלק א שאלות רב־ברירה וחלק ב שאלות פתוחות, עם דף נוסחאות ומחשבון פשוט.',note:'הסילבוס לא אומר כמה שאלות יש בכל חלק. ההרכב כאן, 10 שאלות של 4 נקודות ו־3 שאלות פתוחות של 20, הוא הערכה.'};
/** Ten American questions on ten topics, frequent topics first, and three whole open questions from 2022-23 and 2023-24. Unseen ones come first. */
export function mixIds(qs,TD,P={}){
  const w=q=>(P[q.id]?0:20)+TD[q.topic].exam_count+Math.random()*9,by=l=>l.map(q=>[w(q),q]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
  const mc=[],T=new Set();for(const q of by(qs.filter(q=>q.source.type==='american')))if(mc.length<10&&!T.has(q.topic)){T.add(q.topic);mc.push(q)}
  const G={};for(const q of qs)if(/^E(0[789]|10)-/.test(q.id))(G[q.id.slice(0,5)]??=[]).push(q);
  const open=[],A=new Set();for(const [,l] of shuffle(Object.entries(G)).sort((a,b)=>a[1].filter(q=>P[q.id]).length-b[1].filter(q=>P[q.id]).length)){const a=l[0].exam_archetype;if(A.size<3&&!A.has(a)){A.add(a);open.push(...l.sort((x,y)=>x.id.localeCompare(y.id)))}}
  return [...mc.sort((a,b)=>a.week-b.week),...open].map(q=>q.id);
}
/** The score. Where only some questions have to be answered (pick), blank ones are dropped first and then the lowest. An American question in the simulation is worth 4. */
export function tally(pick,l,pts){
  const g={};for(const [r,q] of l){const x=g[q.mc?r:r.replace(/[a-d]$/,'')]??={got:0,of:0,left:0},p=pts([r,q]);x.of+=pt(r,q);p==null?x.left++:x.got+=p}
  const G=Object.values(g).sort((a,b)=>!!a.left-!!b.left||b.got-a.got).slice(0,pick||999),f=k=>G.reduce((a,x)=>a+x[k],0);
  return{got:f('got'),of:f('of'),left:f('left')};
}
export function exam(c,id){
  C=c;
  const {view}=c;
  if(!c.qs.length){view.innerHTML=`<h1>תרגול</h1>${modes('exam')}${c.noPack()}`;view.onclick=e=>{const a=e.target.closest('[data-a]');a&&c.act(a.dataset.a)};return}
  const mix=id===MIX;
  if(!id||!mix&&!c.topics.exams.some(e=>e.id===id))return examList(c);
  const ex=mix?MIXEX:c.topics.exams.find(e=>e.id===id),l=mix?(X?.id===id?X.ids.map(i=>[i,c.byId[i]]).filter(x=>x[1]):[]):examQs(c.qs,ex),name=ex.label,num=r=>r.split('-')[1].replace(/([a-d])$/,(_,x)=>' '+{a:'א',b:'ב',c:'ג',d:'ד'}[x]),sum=mix?100:tally(ex.pick,l,()=>null).of,more=mix?[]:examQs(c.qs,ex,true);
  if(X?.id!==id){
    view.innerHTML=`<h1>${mix?'':'בחינה '}${esc(name)}</h1><section class="panel tm"><p><b>${mix?'10 שאלות רב־ברירה ו־3 שאלות פתוחות':`${l.length} חלקים לניקוד`}, ${sum} נקודות.</b> השאלות מופיעות בלי רמזים. לחצן „אינטואיציה” מראה את הנושא ואת המשפטים, ובסוף רואים בכמה סעיפים נעזרתם בו. פותרים על דף, ובסוף מקבלים פתרון מלא לכל שאלה ונותנים לעצמכם ניקוד.</p>
    ${X?`<p class="note">יש בחינה אחרת פתוחה. התחלה כאן תסגור אותה. מה שכבר ניקדתם בה נשמר בבנק הטעויות ובהתקדמות, אבל ציון כולל לא יירשם.</p>`:''}<h3>כמה זמן?</h3><div class="seg mins" id="mins">${[[Math.round(ex.minutes*2/3),'קצר'],[ex.minutes,'רגיל'],[ex.minutes*1.25,'תוספת 25%'],[ex.minutes*1.5,'תוספת 50%']].map(([m,l])=>[Math.round(m),l]).map(([m,l])=>`<button data-m="${m}" data-l="${l}" aria-pressed="${l===(S.state().settings.mins||'רגיל')}"><b>${m}</b><span>${l}</span></button>`).join('')}</div><p class="mute">בדקות. הבחינה עצמה נמשכת ${ex.minutes} דקות, והבחירה נשמרת לפעם הבאה.</p>${ex.aids||ex.note?`<p class="note">${esc([ex.aids,ex.note].filter(Boolean).join(' '))}</p>`:''}${more.length?`<p class="mute">${esc(ex.extra_note||'בבחינה הזו יש שאלה שלא נדרשה מכל הנבחנים')}, ולכן היא לא נכללת בציון.</p><details class="sol"><summary>השאלה הזו והפתרון שלה</summary>${more.map(([r,q])=>`<div class="box">${rich(q.body)}</div><details class="sol"><summary>הפתרון המלא</summary>${solution(q)}</details>`).join('')}</details>`:''}<div class="row"><button class="btn main" data-begin>להתחיל</button><a class="btn text" href="#/exam">לכל הבחינות</a></div></section>`;
    view.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){S.setSetting('mins',b.dataset.l);for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x===b)}else if('begin' in b.dataset){if(X&&!(X.done&&X.best!=null)&&!b.dataset.sure){b.dataset.sure=1;b.textContent='הבחינה הפתוחה תיסגר. לחיצה נוספת להתחלה';return}X={id,start:Date.now(),min:+(view.querySelector('#mins [aria-pressed=true]')?.dataset.m||ex.minutes),mc:{},pt:{},done:false,...mix?{ids:mixIds(c.qs,c.TD,S.state().progress)}:{}};keepX();exam(c,id);fitMath(view);scrollTo(0,0)}};for(const t of view.querySelectorAll('details'))t.ontoggle=()=>fitMath(t);return}
  const pts=([r,q])=>q.mc?(X.mc[r]===q.mc.answer?pt(r,q):0):X.pt[r],rest=()=>l.filter(([r,q])=>!q.mc&&X.pt[r]==null).length;
  const mc=(r,q)=>q.mc.options.map((o,i)=>`<button class="opt ${!X.done?(X.mc[r]===i?'pick1':''):i===q.mc.answer?'ok':X.mc[r]===i?'no':''}" data-r="${r}" data-i="${i}" aria-pressed="${X.mc[r]===i}" ${X.done?'disabled':''}><span class="k">${HEB[i]}</span><span>${rich(o)}</span></button>${X.done&&q.mc.why[i]?`<div class="why box ${i===q.mc.answer?'':'no'}">${rich(q.mc.why[i])}</div>`:''}`).join('');
  const head=()=>{const left=rest(),got=tally(ex.pick,l,pts).got;return `<section class="panel ${left?'':'tm'}" id="sum"><h1>${got} מתוך ${sum}</h1><p>${left?`${left===1?'נשאר חלק אחד':`נשארו ${left} חלקים`} בלי ניקוד. פתחו את הפתרון, השוו לדף שלכם ובחרו כמה קיבלתם.`:'הניקוד נשמר. סעיפים שלא קיבלו ניקוד מלא נכנסו לבנק הטעויות.'}${ex.pick?` נספרות ${ex.pick} השאלות הטובות.`:''}</p>${X.look?`<p class="mute">${(n=>n===1?'נעזרתם באינטואיציה בסעיף אחד.':`נעזרתם באינטואיציה ב־${n} סעיפים.`)(Object.keys(X.look).length)}</p>`:''}</section>`};
  // In the simulation the questions are numbered afresh; the parts of one open question share a number.
  const mixNo=i=>{const r=l[i][0],keys=[...new Set(l.slice(0,i+1).map(([x,q])=>q.mc?x:x.replace(/[a-d]$/,'')))],p=l[i][1].mc?null:r.match(/[a-d]$/);return keys.length+(p?' '+{a:'א',b:'ב',c:'ג',d:'ד'}[p[0]]:'')};
  view.innerHTML=`<div class="clock" id="clock"><b>${esc(name)}</b><span id="tm" dir="ltr"></span></div>${X.done?head():''}
  ${l.map(([r,q],i)=>`${mix&&(!i||!q.mc&&l[i-1][1].mc)?`<h2 class="cut">${q.mc?'חלק א: רב־ברירה':'חלק ב: שאלות פתוחות'}</h2>`:''}<section class="panel ${c.side(q.exam_archetype)}"><div class="bar"><h2>שאלה ${mix?mixNo(i):num(r)}</h2><b>${pt(r,q)} נקודות</b></div>${mix&&X.done?`<p class="mute">${esc(q.source.label)}</p>`:''}<div class="box">${rich(q.body)}</div>${q.mc?mc(r,q):''}<button class="btn text" data-why="${r}">אינטואיציה</button>
   ${X.done?`<details class="sol" ${X.op===r?'open':''} data-op="${r}"><summary>הפתרון המלא</summary>${solution(q)}</details>${q.mc?'':`<h3>כמה נקודות?</h3><div class="grade five">${[0,.25,.5,.75,1].map(k=>{const v=Math.round(pt(r,q)*k*2)/2;return `<button class="btn ${X.pt[r]===v?'main':''}" data-r="${r}" data-p="${v}">${v}</button>`}).join('')}</div>`}`:''}</section>`).join('')}
  <div class="go">${X.done?`<button class="btn ${rest()?'':'main'}" data-close>${rest()?'לצאת, ולנקד אחר כך':'סיום'}</button>`:'<button class="btn main" data-end>סיימתי, לפתרונות</button><button class="btn" data-quit>ביטול</button>'}</div>`;
  const clock=()=>{const e=document.querySelector('#tm');if(!e||!X)return stopTick();const s=X.done?0:X.start+X.min*6e4-Date.now(),a=Math.abs(s)/1e3|0;e.textContent=X.done?'':`${s<0?'+':''}${a/3600|0}:${String((a/60|0)%60).padStart(2,'0')}:${String(a%60).padStart(2,'0')}`;e.className=s<0?'late':''};
  stopTick();clock();if(!X.done)tick=setInterval(clock,1000);
  // Each scored part is recorded at once, so an exam that is left half scored keeps what was scored.
  const bankParts=()=>{X.log??={};X.had??=l.map(x=>x[1].id).filter(i=>S.state().errors[i]?.status==='open');
    for(const x of l){const [r,q]=x;if(!q.mc&&X.pt[r]==null)continue;const k=pts(x)/pt(...x),g=k===1?'good':k>=.5?'partial':'bad',was=X.log[r];if(g===was)continue;X.log[r]=g;if(g==='good'){if(was&&!X.had.includes(q.id))S.closeError(q.id)}else if(!was||was==='good')S.logError(q.id,'solve');S.grade(q.id,g);S.recordStep(q.id,'solve',k===1)}};
  view.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;let top=false;
    if(d.why){if(!X.done){(X.look??={})[d.why]=1;keepX()}return c.pane('אינטואיציה',intuition(c,l.find(x=>x[0]===d.why)[1]))}
    if(!X)return exam(c,id);if(d.i){if(X.done)return;X.mc[d.r]=+d.i}
    else if(d.p!=null){X.pt[d.r]=+d.p;
      bankParts();
      if(l.every(([r,q])=>q.mc||X.pt[r]!=null)){const s=tally(ex.pick,l,pts).got;
      // Changing a score later corrects this attempt; it is not a new one.
      if(X.best==null){X.best=S.state().exams[id]?.best||0;S.saveExam(id,s,sum)}else S.saveExam(id,s,sum,X.best)}c.due()}
    else if('close' in d&&rest()){location.hash='#/exam';return}
    else if(('end' in d||'quit' in d)&&!d.sure){d.sure=1;const n='end' in d?l.filter(([r,q])=>q.mc&&X.mc[r]==null).length:0;b.textContent=(n?n===1?'שאלה אחת בלי תשובה. ':`${n} שאלות בלי תשובה. `:'')+'לחיצה נוספת לאישור';return}
    else if('end' in d){X.done=true;top=true;bankParts();c.due()}
    else{X=null;keepX();location.hash='#/exam';return}
    keepX();
    // A score changes only its own buttons and the sum. Drawing the whole exam again takes seconds on a slow phone.
    if(d.p!=null){for(const x of b.parentNode.children)x.classList.toggle('main',x===b);const t=document.createElement('div');t.innerHTML=head();view.querySelector('#sum').replaceWith(t.firstElementChild);const z=view.querySelector('[data-close]');z.classList.toggle('main',!rest());z.textContent=rest()?'לצאת, ולנקד אחר כך':'סיום';return}
    const y=scrollY;exam(c,id);fitMath(view);scrollTo(0,top?0:y);if(!e.detail)(d.r?view.querySelector(`[data-r="${d.r}"]${d.i?`[data-i="${d.i}"]`:`[data-p="${d.p}"]`}`):view)?.focus({preventScroll:true})};
  for(const t of view.querySelectorAll('details'))t.ontoggle=()=>{fitMath(t);if(t.open&&t.dataset.op)X.op=t.dataset.op};
}
function examList(c){
  const E=S.state().exams;
  const mixCard=`<div class="exams mix"><a class="panel" href="#/exam/MIX"><h2>${MIXEX.label}</h2><span class="mute">רב־ברירה ושאלות פתוחות, הרכב חדש בכל פעם</span>${X?.id===MIX&&!(X.done&&X.best!=null)?'<b>פתוחה, להמשיך</b>':E.MIX?`<b>${E.MIX.score} מתוך ${E.MIX.of}</b>`:'<span class="mute">עוד לא נפתרה</span>'}</a></div>`;
  c.view.innerHTML=`<h1>תרגול</h1>${modes('exam')}${mixCard}<p>${c.topics.exams.length===1?'בחינה אחת':`${c.topics.exams.length} בחינות`} מהקורס, עם הניקוד ועם שעון.${c.topics.exams.length>3?' כדאי לשמור את שתי האחרונות לשבוע שלפני הבחינה.':''}</p><div class="exams">${[...c.topics.exams].reverse().map(e=>{const l=examQs(c.qs,e),r=E[e.id];return `<a class="panel ${X?.id===e.id?'fr':'tm'}" href="#/exam/${e.id}"><h2>${esc(e.label)}</h2><span class="mute">${l.length} חלקים לניקוד</span>${X?.id===e.id&&!(X.done&&X.best!=null)?'<b>פתוחה, להמשיך</b>':r?`<b>${r.score} מתוך ${r.of}</b>${r.n>1?`<span class="mute"> הטוב ביותר: ${r.best}</span>`:''}`:'<span class="mute">עוד לא נפתרה</span>'}</a>`}).join('')}</div>`;c.view.className='wide';c.view.onclick=null;
}
/** How many steps can be revealed one by one. */
// This course has no short summaries beside the full solutions, so there is nothing to add under them.
export const why=()=>'';
export const total=q=>q.full.reduce((a,x)=>a+x.s.length,0);
// The complete solution, part by part: the idea of the part, then short numbered steps, each with a title. n limits how many steps are shown.
const cut=s=>{const m=s.match(/^\*\*((?:\$[^$]*\$|[^*$])+)\*\*\s*([\s\S]*)$/);return [m?m[1].replace(/[.:]$/,''):'',(m?m[2]:s).replace(/^[,.:]\s*/,'')]};
const step=(s,i)=>{const [t,b]=cut(s);return `<li class="st box"><h4><span class="no">${i+1}</span><span>${rich(t)}</span></h4>${para(b)}</li>`};
/** The part that holds step n (counted from 0 over the whole solution). */
export const partOf=(q,n)=>{let s=0;const i=q.full.findIndex(x=>(s+=x.s.length)>n);return i<0?q.full.length-1:i};
/** The solution inside a question: one part at a time, and in it only the newest step open. A.all opens every step. */
export function guided(q,A){
  const F=q.full,all=A.all||!!q.mc,n=all?1e3:A.steps,now=all?0:partOf(q,n-1),pick=A.part??now;let at=0;
  const L=F.map((x,i)=>{const a=at;at+=x.s.length;return {x,i,a,k:Math.max(0,Math.min(x.s.length,n-a))}}),sel=L[pick]?.k?pick:now;
  return `<div class="guided">${F.length>1?`<div class="seg wideseg ptabs">${L.map(({x,i,k})=>`<button data-part="${i}" aria-pressed="${i===sel}" ${k?'':'disabled'}>${F.length>3?x.h||i+1:`סעיף ${x.h||i+1}`}</button>`).join('')}</div>`:''}
  ${L.map(({x,i,a,k})=>`<section class="part" ${i===sel?'':'hidden'}><p class="mute">${[all||k===x.s.length?x.s.length===1?'צעד אחד':`${x.s.length} צעדים`:`צעד ${k} מתוך ${x.s.length}${F.length>1?' בסעיף':''}`,x.p?`${x.p} נקודות`:''].filter(Boolean).join(', ')}</p>${k&&x.plan?`<details class="plan box" ${all||k===1?'open':''}><summary>הרעיון</summary>${para(x.plan)}</details>`:''}<ol class="sts">${x.s.slice(0,k).map((s,j)=>{const [t,b]=cut(s),o=all||a+j===n-1||i!==now&&j===k-1;return `<li class="st box"><details ${o?'open':''}><summary><h4><span class="no">${j+1}</span><span>${rich(t)}</span></h4></summary><div>${para(b)}</div></details></li>`}).join('')}</ol></section>`).join('')}</div>`;
}
export const full=(q,n=1e3)=>q.full.map(x=>{const k=Math.min(n,x.s.length);n-=k;return k>0?`<section class="part">${x.h||x.p?`<h3>${x.h?`סעיף ${x.h} `:''}${x.p?`<span class="mute">${x.p} נקודות</span>`:''}</h3>`:''}${x.plan?`<div class="plan box"><b>הרעיון</b>${para(x.plan)}</div>`:''}<ol class="sts">${x.s.slice(0,k).map(step).join('')}</ol></section>`:''}).join('');
export const solution=q=>`${full(q)}<div class="say box"><b>תשובה סופית</b>${para(q.answer.replace(/\$;\s+/g,"$$\n"))}</div>${q.note?`<div class="note box"><b>שימו לב:</b> ${rich(q.note)}</div>`:''}`;
