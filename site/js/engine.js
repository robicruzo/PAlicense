/* State, mastery levels, spaced review and question selection. No page code here. */
const KEY='pa-permit-v1', MIN=6e4, DAY=864e5;
const BOX=[10*MIN,DAY,3*DAY,7*DAY,16*DAY];            // spaced review intervals
const LEVEL=['Not started','Heard of it','Can follow along','Can do with help','Independent','Could teach it'];
const fresh=()=>({v:1,ans:[],cards:{},con:{},told:{},exams:[],sign:{},diag:0,final:0,diff:'mixed'});
let S=fresh();
/* Anything loaded from storage or pasted in is checked field by field. */
function clean(d){
 if(!d||typeof d!=='object'||d.v!==1)return null;
 const n=x=>Number.isFinite(x)?x:0,o=fresh(),sk=new Set(SKILLS.map(s=>s.id)),cs=new Set(SKILLS.flatMap(s=>s.cs.map(c=>c.id)));
 if(Array.isArray(d.ans))o.ans=d.ans.filter(a=>a&&QBY[a.q]).map(a=>({q:a.q,k:a.k?1:0,m:String(a.m||'practice').slice(0,9),t:n(a.t),u:a.u?1:0})).slice(-3000);
 for(const k in d.cards||{})if(QBY[k])o.cards[k]={b:Math.max(0,Math.min(4,n(d.cards[k].b)|0)),t:n(d.cards[k].t)};
 for(const k in d.con||{})if(cs.has(k)&&['clean','helped','shaky'].includes(d.con[k].r))o.con[k]={r:d.con[k].r,t:n(d.con[k].t)};
 for(const k in d.told||{})if(sk.has(k))o.told[k]=n(d.told[k]);
 for(const g of SIGNS){const x=(d.sign||{})[g[0]];if(x)o.sign[g[0]]={n:n(x.n),k:n(x.k),l:x.l?1:0}}
 if(Array.isArray(d.exams))o.exams=d.exams.filter(Boolean).map(e=>({t:n(e.t),s:n(e.s),n:n(e.n)||18})).slice(-60);
 o.diag=n(d.diag);o.final=n(d.final);o.diff=['easier','mixed','harder'].includes(d.diff)?d.diff:'mixed';return o;}
function load(){try{S=clean(JSON.parse(localStorage.getItem(KEY)))||fresh()}catch(e){S=fresh()}}
let canSave=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch(e){canSave=false}}

function record(q,ok,mode,unsure){
 const now=Date.now();
 S.ans.push({q,k:ok?1:0,m:mode,t:now,u:unsure?1:0});if(S.ans.length>3000)S.ans.shift();
 const c=S.cards[q],b=ok?(c?Math.min(4,c.b+1):0):0;S.cards[q]={b,t:now+(ok?BOX[b]:5*MIN)};save();}

/* Evidence for one skill. Lessons do not count here: only answers given without prompting. */
function evidence(id){
 const sk=SKILLS.find(s=>s.id===id),A=S.ans.filter(a=>QBY[a.q].s===id),last=A.slice(-8);
 const good=A.filter(a=>a.k),acc=last.length?last.filter(a=>a.k).length/last.length:0;
 let sittings=0,prev=0;for(const a of good){if(!prev||a.t-prev>20*MIN)sittings++;prev=a.t}
 const passed=sk.cs.filter(c=>S.con[c.id]&&S.con[c.id].r!=='shaky').length;
 return {n:A.length,known:A.some(a=>!a.u),distinct:new Set(good.map(a=>a.q)).size,window:last.length,right:last.filter(a=>a.k).length,acc,sittings,
  hard:new Set(good.filter(a=>QBY[a.q].d===3).map(a=>a.q)).size,passed,total:sk.cs.length,touched:sk.cs.some(c=>S.con[c.id]),told:!!S.told[id]};}
/* What each level needs. The same list drives the level and the checklist on the page. */
function needs(id){const e=evidence(id);return{
 4:[['Answer 6 different questions correctly on your own',e.distinct>=6,`${Math.min(e.distinct,6)} of 6`],
    ['Get at least 7 of your last 8 right',e.window>=8&&e.right>=7,`${e.right} of ${e.window}`],
    ['Get some right in a second sitting, 20 minutes or more later',e.sittings>=2,`${Math.min(e.sittings,2)} of 2`]],
 5:[['Answer 2 hard questions correctly',e.hard>=2,`${Math.min(e.hard,2)} of 2`],
    ['Explain the topic in your own words at the end of the lesson',e.told,e.told?'done':'not yet']]}}
function level(id){
 const e=evidence(id),k=needs(id);
 if(k[4].every(x=>x[1]))return k[5].every(x=>x[1])?5:4;
 if((e.passed===e.total&&e.distinct>=2&&e.acc>=.5)||(e.distinct>=4&&e.acc>=.7))return 3;
 if(e.distinct>=1||e.passed>=2)return 2;
 return e.known||e.touched?1:0;}
const overall=()=>Math.round(SKILLS.reduce((t,s)=>t+level(s.id),0)/SKILLS.length/5*100);
const allFour=()=>SKILLS.every(s=>level(s.id)>=4);

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Prefer unseen questions, then ones answered wrong, then ones seen long ago. */
function pick(pool,n){
 const last={};S.ans.forEach(a=>last[a.q]=a);const now=Date.now();
 const score=q=>{const l=last[q.id];return Math.random()+(l?(l.k?Math.min(1,(now-l.t)/(7*DAY)):.9):1.3)};
 return pool.map(q=>[score(q),q]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1]);}
const byDiff=q=>S.diff==='easier'?q.d<3:S.diff==='harder'?q.d>1:true;
const pool=(ids,any)=>BANK.filter(q=>q.s!=='mix'&&ids.includes(q.s)&&(any||byDiff(q)));
const EXAM={sig:2,reg:3,warn:3,lane:2,turn:2,speed:1,cond:1,share:2,emer:1,law:1};   // 18 in total
const examSet=()=>shuffle(Object.entries(EXAM).flatMap(([s,n])=>pick(pool([s],1),n)));
const diagSet=()=>SKILLS.map(s=>pick(pool([s.id],1).filter(q=>q.d===(s.id==='warn'||s.id==='speed'?1:2)),1)[0]);
const finalSet=()=>shuffle(SKILLS.flatMap(s=>{const h=pick(pool([s.id],1).filter(q=>q.d===3),1),e=pick(pool([s.id],1).filter(q=>q.d===2),1);return[...h,...e]})).concat(pick(BANK.filter(q=>q.s==='mix'),2));
const dueCards=()=>Object.entries(S.cards).filter(([q,c])=>QBY[q].s!=='mix'&&c.t<=Date.now()).sort((a,b)=>a[1].b-b[1].b||a[1].t-b[1].t).map(x=>QBY[x[0]]);
/* A surprise question during a lesson: something met earlier in a different skill. */
function surprise(skill){const seen=new Set(S.ans.map(a=>a.q)),due=dueCards().filter(q=>q.s!==skill);
 if(due.length)return due[0];
 const met=SKILLS.filter(s=>s.id!==skill&&(evidence(s.id).n||evidence(s.id).touched)).map(s=>s.id);
 return met.length?pick(pool(met,1).filter(q=>!seen.has(q.id)||S.cards[q.id].b<2),1)[0]:null;}

function mapText(){const w=34,bar=n=>'\u2588'.repeat(n*2)+'\u2591'.repeat(10-n*2);
 return 'Topic: Pennsylvania permit test   overall: '+overall()+'%\n'+'-'.repeat(58)+'\n'+SKILLS.map(s=>{const l=level(s.id);return s.t.padEnd(w+4)+'['+bar(l)+'] '+l+'/5'}).join('\n')+'\n'+'-'.repeat(58);}
const exportText=()=>mapText()+'\n\nresume from:\n'+btoa(JSON.stringify(S));
function importText(t){const m=/([A-Za-z0-9+/=]{40,})\s*$/.exec(t.trim());if(!m)return false;try{const d=clean(JSON.parse(atob(m[1])));if(!d)return false;S=d;save();return true}catch(e){return false}}
