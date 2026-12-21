/* Pages and interaction. */
{
const $=(s,r=document)=>r.querySelector(s), main=$('#main');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SK=id=>SKILLS.find(s=>s.id===id);
const fig=img=>img?`<div class="pic">${pic(img)}</div>`:'';
const dash=l=>`<span class="dash" role="img" aria-label="Level ${l} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'on':''}"></i>`).join('')}</span>`;
const page=q=>q.pg?`Manual, page ${q.pg}.`:'Newer than the printed manual.';
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
let cleanup=null;                         // stops a running quiz or lesson when the page changes
const show=(h,focus=true)=>{main.innerHTML=h;scrollTo(0,0);if(focus)main.focus({preventScroll:true});$('#nosave').hidden=canSave};
const on=(sel,fn,r=main)=>r.querySelectorAll(sel).forEach(e=>e.addEventListener('click',()=>fn(e)));
const calm=matchMedia('(prefers-reduced-motion:reduce)');

/* ---------- next step ---------- */
function next(){
 if(!S.diag)return{h:'Pennsylvania permit test',p:'Learn the rules by reasoning them out, then prove it with practice tests. The real test has 18 questions, and you need 15 right. Start with ten questions that find out what you already know.',b:'Find my starting point',to:'#start'};
 const due=dueCards().length,lv=SKILLS.map(s=>[level(s.id),s]);
 if(allFour())return S.final?{h:'You are ready',p:'Every topic is at level 4 and you passed the final check. Keep it fresh with short reviews until test day.',b:'Take a practice test',to:'#test'}:{h:'Next: final check',p:'All ten topics are at level 4 or higher. One last mixed test covers everything.',b:'Start the final check',to:'#final'};
 if(due>=8)return{h:'Next: quick review',p:`${due} questions are due. Reviewing them now, just as they start to fade, is what makes them stick.`,b:'Review now',to:'#review'};
 const lesson=lv.filter(x=>evidence(x[1].id).passed<x[1].cs.length).sort((a,b)=>a[0]-b[0])[0];
 if(lesson)return{h:'Next: '+lesson[1].t,p:`This is your weakest topic with ideas left to work through. You are at level ${lesson[0]} of 5.`,b:Object.keys(S.con).some(k=>lesson[1].cs.some(c=>c.id===k))?'Continue the lesson':'Start the lesson',to:'#lesson-'+lesson[1].id};
 const w=lv.sort((a,b)=>a[0]-b[0])[0];
 return{h:'Next: practice '+w[1].t.toLowerCase(),p:'You have finished the lesson. Level 4 comes from answering on your own, in more than one sitting.',b:'Practice this topic',to:'#practice-'+w[1].id,id:w[1].id};}

const SCENE=`<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="930" cy="112" r="44" fill="light-dark(#fff4cf,#dfe7ec)"/><path d="M0 262q120-66 260-34t250-26 270 18 220-30 200 36v234H0z" fill="var(--r1)"/><path d="M0 312q150-70 320-30t300-20 290 14 290-24v208H0z" fill="var(--r2)"/><path d="M0 352q200-50 400-14t420-10 380 6v126H0z" fill="var(--r3)"/><path d="M0 384q300-22 600-10t600 4v82H0z" fill="var(--grass)"/><path d="M584 374h32l330 86H254z" fill="var(--road)"/><path d="M584 374L254 460h22l314-86zM616 374l330 86h-22l-314-86z" fill="#fff" opacity=".85"/><path d="M598 376h4l1 8h-6zM596 392h8l2 14h-12zM592 418h16l4 30h-24z" fill="#ffc72c"/></svg>`;

function home(){
 const n=next(),due=dueCards().length,cur=n.to.replace(/^#(lesson|practice)-/,'');
 show(`<section class="hero">${SCENE}<div class="gantry"><div class="guide"><div><h1>${n.h}</h1><p>${n.p}</p><div class="row"><a class="btn go" href="${n.to}">${n.b}</a>${S.diag?'':'<a class="btn alt" href="#test">Skip to a practice test</a>'}</div></div></div></div></section>
 <section class="wrap"><h2>Your skill map</h2><p style="margin-top:8px">${S.diag||S.ans.length?`You are ${overall()}% of the way. A level goes up only when you answer correctly on your own, and it comes down if you slip in review.`:'Each topic has five levels. A level goes up only when you answer correctly on your own, more than once.'}</p>
 <ol class="map">${SKILLS.map(s=>{const l=level(s.id);return`<li><a class="${S.diag&&cur===s.id?'now':''}" href="#skill-${s.id}"><span><b>${s.t}</b><small>${s.s}</small></span>${dash(l)}<span class="lv">${LEVEL[l]}</span></a></li>`}).join('')}</ol>
 ${due?`<p style="margin-top:22px">${plural(due,'question')} due for review. <a href="#review">Review now</a></p>`:''}</section>`);}

function skillPage(id){
 const s=SK(id),l=level(id),nd=needs(id),e=evidence(id),mark={clean:'Reasoned out',helped:'Understood with help',shaky:'Needs another look'};
 const goal=l>=5?null:l>=4?5:4;
 show(`<div class="wrap stack"><p><a href="#learn">All topics</a></p><h1>${s.t}</h1><p>${s.s}</p>
 <div style="max-width:320px">${dash(l)}</div><p><b>Level ${l}: ${LEVEL[l]}</b></p>
 <div class="row"><a class="btn" href="#lesson-${id}">${e.passed===e.total?'Repeat the lesson':e.touched?'Continue the lesson':'Start the lesson'}</a><a class="btn alt" href="#practice-${id}">Practice questions</a></div>
 <div class="cols" style="margin-top:34px"><section><h2>Ideas in this lesson</h2><ul class="ideas">${s.cs.map((c,i)=>`<li><button data-i="${i}">${c.t}</button><em>${S.con[c.id]?mark[S.con[c.id].r]:'Not started'}</em></li>`).join('')}</ul></section>
 <section>${goal?`<h2>To reach level ${goal}</h2><ul class="needs">${nd[goal].map(x=>`<li class="${x[1]?'y':''}"><span>${x[0]}</span><span>${x[1]?'Done':x[2]}</span></li>`).join('')}</ul>`:'<h2>Top level reached</h2><p style="margin-top:10px">Keep it there with reviews. Two mistakes in a row will bring it down.</p>'}</section></div>
 <section style="margin-top:34px"><h2>What to remember</h2><ul>${s.keys.map(k=>`<li>${esc(k)}</li>`).join('')}</ul></section></div>`);
 on('.ideas button',b=>lesson(id,+b.dataset.i));}

/* ---------- one question block, shared by lessons and quizzes ---------- */
function options(opts,{letters=1,cls=''}={}){return`<div class="opts ${cls}">${opts.map((o,i)=>`<button data-k="${o.k}">${letters?`<kbd>${i+1}</kbd>`:''}<span>${o.h||esc(o.t)}</span></button>`).join('')}</div>`}
const mix=(arr,skip=[])=>shuffle(arr.map((t,k)=>({t,k})).filter(o=>!skip.includes(o.k)));
const mark=(b,c,t)=>{b.classList.add(c);b.insertAdjacentHTML('beforeend',`<span class="mk">${t}</span>`)};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName)||!/^[1-5]$/.test(e.key))return;
 const g=[...main.querySelectorAll('.opts')].filter(o=>o.querySelector('button:not([disabled])')).pop();const b=g&&g.querySelectorAll('button')[e.key-1];if(b&&!b.disabled)b.click()});

/* ---------- Socratic lesson ---------- */
function lesson(id,from){
 const s=SK(id);let alive=true,ci=from??s.cs.findIndex(c=>!S.con[c.id]||S.con[c.id].r==='shaky');if(ci<0)ci=0;
 cleanup=()=>{alive=false};
 const solo=from!==undefined;                    // opened from the idea list: do just that one
 show(`<div class="wrap narrow"><p><a href="#skill-${id}">${s.t}</a></p><h1 id="ct" style="margin-top:10px"></h1><div class="bar" style="margin-top:16px"><i id="pb"></i></div><div class="talk" id="talk" aria-live="polite"></div></div>`);
 const talk=$('#talk');
 const add=h=>{const d=document.createElement('div');d.innerHTML=h;talk.append(d);return d};
 /* Keep the tutor's last remark in view together with the new question. */
 const bring=d=>{const p=d.previousElementSibling,to=p&&p.querySelector('.say,.rule')?p:d;if(talk.children.length>1)to.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'})};
 const say=(b,t)=>add(`<div class="say">${b?`<b>${b}</b>`:''}${t?`<p>${esc(t)}</p>`:''}</div>`);
 const rule=t=>add(`<p class="rule" style="max-width:none">${esc(t)}</p>`);
 /* Ask one question and resolve with the chosen option number. 0 is correct, -1 means "just tell me". */
 const ask=({tag,q,o,img,push,skip,tell=true})=>new Promise(res=>{
  const d=add(`<div class="ask ${push?'push':''}">${tag?`<p class="tag">${tag}</p>`:''}${fig(img)}<h3>${esc(q)}</h3>${options(mix(o,skip))}${tell?'<button class="tell">Just tell me</button>':''}</div>`);bring(d);
  const end=k=>{d.querySelectorAll('button').forEach(b=>b.disabled=true);const t=d.querySelector('.tell');if(t)t.remove();res(k)};
  d.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;mark(b,k?'bad':'good',k?'Not this':'Correct');end(k)});
  if(tell)d.querySelector('.tell').onclick=()=>end(-1)});
 const cont=t=>new Promise(res=>{const d=add(`<button class="btn">${t}</button>`);const b=d.firstChild;b.onclick=()=>{d.remove();res()};b.focus({preventScroll:true})});

 async function concept(c){
  $('#ct').textContent=c.t;$('#pb').style.width=(solo?0:ci/s.cs.length*100)+'%';talk.innerHTML='';
  let out='helped';
  const explain=async lead=>{say(lead,'');rule(c.x);await cont('Check that I understood');if(!alive)return;
   const k=await ask({tag:'Same idea, new angle',q:c.r[0],o:c.r[1],tell:false});if(!alive)return;
   if(k===0){say('That is right.',c.r[2]);return'helped'}
   say('The answer is: '+esc(c.r[1][0])+'.',c.r[2]+' This idea will come back.');return'shaky'};
  const k1=await ask({q:c.q,o:c.o,img:c.img});if(!alive)return;
  if(k1===0){
   say('Yes. Now defend it.','');
   const k=await ask({tag:'Are you sure?',q:c.c[0],o:c.c[1],push:1});if(!alive)return;
   if(k===0){say('Your reasoning holds.',c.c[2]);rule(c.x);out='clean'}
   else{if(k>0)say('That one does not hold up.',c.c[2]);out=await explain('Here is the whole idea.')}
  }else if(k1<0)out=await explain('Here is the idea.');
  else{
   say('Think about this.',c.p[k1-1]);
   const k=await ask({tag:'A smaller question',q:c.n[0],o:c.n[1],push:1});if(!alive)return;
   if(k===0){
    say('Right. Use that to try the first question again.','');
    const k2=await ask({tag:'Second try',q:c.q,o:c.o,img:c.img,skip:[k1]});if(!alive)return;
    if(k2>0)say('Think about this.',c.p[k2-1]);
    out=await explain(k2===0?'You worked it out. The whole idea:':'Here is the idea.');
   }else out=await explain('Let us step back. Here is the idea.');
  }
  if(!alive||!out)return;
  S.con[c.id]={r:out,t:Date.now()};save();return out;}

 async function pop(){
  const q=surprise(id);if(!q)return;
  $('#ct').textContent='Quick check';talk.innerHTML='';
  const k=await ask({tag:'From an earlier topic: '+SK(q.s).t.toLowerCase(),q:q.q,o:q.o,img:q.img,tell:false});if(!alive)return;
  record(q.id,k===0,'review');say(k===0?'Still there.':'That one slipped. The answer is: '+esc(q.o[0])+'.',q.w);await cont('Back to the lesson');}

 async function teach(){
  $('#ct').textContent='Explain it yourself';$('#pb').style.width='100%';talk.innerHTML='';
  const d=add(`<div class="ask"><h3>Imagine a friend takes the test tomorrow. In your own words, what must they know about ${s.t.toLowerCase()}?</h3><p style="margin-top:10px">Write from memory. If you cannot explain it, you do not own it yet.</p><textarea id="own" aria-label="Your explanation" style="margin-top:16px"></textarea><div class="row" style="margin-top:14px"><button class="btn" id="cmp">Compare with the key points</button><a class="btn alt" href="#skill-${id}">Skip</a></div></div>`);
  await new Promise(r=>{$('#cmp').onclick=()=>{if($('#own').value.trim().length<40){if(!$('#more'))d.firstChild.insertAdjacentHTML('beforeend','<p id="more" class="no" style="margin-top:10px">Write a little more first. Two or three sentences are enough.</p>');$('#own').focus()}else r()}});
  $('#cmp').parentNode.remove();$('#own').readOnly=true;
  const f=add(`<div class="ask push"><fieldset><legend>Tick only what you actually wrote</legend>${s.keys.map((k,i)=>`<label class="ck"><input type="checkbox" id="key${i}"><span>${esc(k)}</span></label>`).join('')}</fieldset><button class="btn" id="fin" style="margin-top:10px">Finish the lesson</button></div>`);bring(f);
  await new Promise(r=>$('#fin').onclick=r);if(!alive)return;
  if([...f.querySelectorAll('input')].every(x=>x.checked)){S.told[id]=Date.now();save()}
  end();}

 function end(){
  const l=level(id),r=s.cs.map(c=>S.con[c.id]&&S.con[c.id].r),sh=s.cs.filter((c,i)=>r[i]==='shaky');
  $('#ct').textContent='Lesson finished';talk.innerHTML='';
  add(`<div class="stack"><p>You reasoned out ${r.filter(x=>x==='clean').length} of ${s.cs.length} ideas without help${sh.length?`, and ${sh.length} still ${sh.length===1?'needs':'need'} another look: ${sh.map(c=>c.t.toLowerCase()).join(', ')}`:''}.</p><div style="max-width:320px">${dash(l)}</div><p><b>Level ${l}: ${LEVEL[l]}</b></p>${S.told[id]?'':'<p>Your explanation missed at least one key point. You can try it again by repeating the lesson.</p>'}<p>A lesson shows that you can follow the idea. Practice questions show that you can do it alone.</p><div class="row"><a class="btn" href="#practice-${id}">Practice this topic</a><a class="btn alt" href="#learn">Back to the map</a></div></div>`);}

 (async()=>{
  for(let n=0;ci<s.cs.length;ci++,n++){
   await concept(s.cs[ci]);if(!alive)return;
   if(solo){const d=add(`<div class="row"><a class="btn" href="#skill-${id}">Back to ${esc(s.t.toLowerCase())}</a></div>`);$('a',d).focus({preventScroll:true});return}
   await cont(ci<s.cs.length-1?'Next idea':'Last step');if(!alive)return;
   if(n%2===1&&ci<s.cs.length-1){await pop();if(!alive)return}
  }
  teach();})();}

/* ---------- quiz runner ---------- */
/* feedback: answer is checked at once, with a second try. Otherwise results come at the end. */
function quiz({title,intro,qs,mode,feedback,unsure,done,back='#learn'}){
 if(!qs.length){show(`<div class="wrap narrow stack"><h1>Nothing to do here yet</h1><p>There are no questions ready. Practice a topic first, and questions will come back here for review.</p><a class="btn" href="#practice">Practice</a></div>`);return}
 let i=0,alive=true;const ans=[],order=qs.map(q=>mix(q.o));cleanup=()=>{alive=false};
 const draw=()=>{const q=qs[i];
  show(`<div class="wrap narrow"><div class="row" style="justify-content:space-between"><p class="tag" style="margin:0">${title}</p><p class="tag" style="margin:0">Question ${i+1} of ${qs.length}</p></div><div class="bar" style="margin:8px 0 22px"><i style="width:${i/qs.length*100}%"></i></div>${i===0&&intro?`<p style="margin-bottom:18px">${intro}</p>`:''}
  <div class="ask">${fig(q.img)}<h2>${esc(q.q)}</h2>${options(order[i])}${unsure?'<button class="tell" id="un">I do not know</button>':''}</div><div id="fb" aria-live="polite"></div><div class="row" id="ctl" style="margin-top:18px"></div></div>`,i>0);
  feedback?withFeedback(q):silent(q);};
 const forward=()=>{if(!alive)return;if(++i<qs.length)draw();else{cleanup=null;done(ans)}};
 function withFeedback(q){let first=true;
  on('.opts button',b=>{const k=+b.dataset.k,fb=$('#fb');
   if(first){record(q.id,k===0,mode);ans[i]=k}
   if(k&&first){first=false;mark(b,'bad','Not this');b.disabled=true;fb.innerHTML='<p style="margin-top:18px"><b>Not that one.</b> What does that choice miss? Try once more.</p>';return}
   main.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.k===0)mark(x,'good','Correct')});if(k)mark(b,'bad','Not this');
   fb.innerHTML=`<div class="say" style="margin-top:18px"><b>${ans[i]===0?'Correct.':k===0?'You found it on the second try. It counts as a miss, so it will come back.':'The answer is marked above. It will come back.'}</b><p>${esc(q.w)} ${page(q)}</p></div>`;
   $('#ctl').innerHTML=`<button class="btn">${i+1<qs.length?'Next question':'See results'}</button>`;const n=$('#ctl button');n.onclick=forward;n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})});}
 function silent(q){
  const ctl=()=>{$('#ctl').innerHTML=(i&&!unsure?'<button class="btn alt" id="pv">Back</button>':'')+`<button class="btn" id="nx" ${ans[i]===undefined?'disabled':''}>${i+1<qs.length?'Next':'Finish'}</button>`;$('#nx').onclick=forward;const p=$('#pv');if(p)p.onclick=()=>{i--;draw()}};
  const paint=()=>main.querySelectorAll('.opts button').forEach(b=>{const s=+b.dataset.k===ans[i];b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s)});
  paint();ctl();on('.opts button',b=>{ans[i]=+b.dataset.k;paint();ctl()});
  const u=$('#un');if(u)u.onclick=()=>{ans[i]=-1;forward()}}
 draw();}

const missed=(qs,ans)=>qs.map((q,i)=>[q,ans[i]]).filter(x=>x[1]!==0).map(([q,a])=>`<div class="review">${fig(q.img)}<h3>${esc(q.q)}</h3><p class="no" style="margin-top:8px">${a<0?'You did not know':'Your answer: '+esc(q.o[a])}</p><p class="yes">Correct: ${esc(q.o[0])}</p><p>${esc(q.w)} ${page(q)}</p></div>`).join('');
const bySkill=(qs,ans)=>{const m={};qs.forEach((q,i)=>{(m[q.s]=m[q.s]||[0,0])[1]++;if(ans[i]===0)m[q.s][0]++});return m};
const weak=(qs,ans)=>Object.entries(bySkill(qs,ans)).filter(([s,x])=>s!=='mix'&&x[0]<x[1]).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
const studyNext=w=>w.length?`<section><h2>Study these next</h2><ul class="ideas">${w.map(([s,x])=>`<li><a href="#lesson-${s}">${SK(s).t}</a><em>${x[0]} of ${x[1]} right</em></li>`).join('')}</ul></section>`:'';

function diagnostic(){
 const qs=diagSet();
 quiz({title:'Starting point',intro:'One question per topic. There is no teaching yet, and guessing only hides what you need to learn, so say so if you do not know.',qs,mode:'diag',unsure:1,done:a=>{
  qs.forEach((q,i)=>record(q.id,a[i]===0,'diag',a[i]===-1));S.diag=Date.now();save();
  const r=a.filter(x=>x===0).length,n=next();
  show(`<div class="wrap stack"><h1>You knew ${r} of 10</h1><p>${r>=8?'That is a strong start. The lessons will test whether you can defend what you know.':r>=5?'You have a base to build on. The map below shows where to begin.':'Now we know where to begin. Every idea starts from questions you can reason through.'}</p><p>One question cannot prove much, so nobody starts above level 2.</p><div class="row"><a class="btn" href="${n.to}">${n.b}</a><a class="btn alt" href="#learn">See my skill map</a></div>
  <section>${missed(qs,a)?'<h2 style="margin-top:20px">What you missed</h2>'+missed(qs,a):''}</section></div>`)}});}

function exam(){
 const qs=examSet();
 quiz({title:'Practice test',intro:'You need 15 of 18. You see results at the end, and you can go back and change an answer.',qs,mode:'exam',done:a=>{
  qs.forEach((q,i)=>record(q.id,a[i]===0,'exam'));const r=a.filter(x=>x===0).length;S.exams.push({t:Date.now(),s:r,n:18});save();
  const ok=r>=15,streak=S.exams.slice(-3).filter(e=>e.s>=15).length;
  show(`<div class="wrap stack"><div class="score"><strong class="${ok?'yes':'no'}">${r}/18</strong><div><h1>${ok?'Pass':'Not yet'}</h1><p>${ok?(r===18?'A perfect score.':`You can miss 3, and you missed ${18-r}.`):`You needed ${15-r} more. The pass mark is 15.`}</p></div></div>
  <p>${ok?(streak>=3?'That is three passes in a row. You are in good shape for the real test.':'One pass can be luck. Aim for three in a row before test day.'):'Go through the misses below, then take the lesson for your weakest topic before you try again.'}</p>
  <div class="row"><a class="btn" href="#test" data-again>Take another test</a><a class="btn alt" href="#learn">Skill map</a></div>${studyNext(weak(qs,a))}<section>${r<18?'<h2>What you missed</h2>'+missed(qs,a):''}</section></div>`);
  on('[data-again]',()=>testPage())}});}

function finalCheck(){
 if(!allFour()){const lo=SKILLS.filter(s=>level(s.id)<4);show(`<div class="wrap narrow stack"><h1>Final check</h1><p>This opens when all ten topics are at level 4. ${10-lo.length} of 10 are there. Still to go: ${lo.map(s=>s.t.toLowerCase()).join(', ')}.</p><a class="btn" href="#learn">Back to the map</a></div>`);return}
 const qs=finalSet();
 quiz({title:'Final check',intro:'Two questions from every topic, then two that combine several rules at once. You need 20 of 22, with no topic fully missed.',qs,mode:'final',done:a=>{
  qs.forEach((q,i)=>record(q.id,a[i]===0,'final'));const r=a.filter(x=>x===0).length,w=weak(qs,a),ok=r>=20&&!w.some(x=>x[1][0]===0);if(ok)S.final=Date.now();save();
  show(`<div class="wrap stack"><div class="score"><strong class="${ok?'yes':'no'}">${r}/22</strong><div><h1>${ok?'You are ready':'Not yet'}</h1><p>${ok?'You have shown every topic on your own. Book the test.':'Some topics slipped, and the map has been updated to match.'}</p></div></div>${studyNext(w)}<ol class="map">${SKILLS.map(s=>`<li><a href="#skill-${s.id}"><b>${s.t}</b>${dash(level(s.id))}<span class="lv">${LEVEL[level(s.id)]}</span></a></li>`).join('')}</ol><section>${r<22?'<h2>What you missed</h2>'+missed(qs,a):''}</section></div>`)}});}

function summary(title,qs,again){return a=>{const r=a.filter(x=>x===0).length,ids=[...new Set(qs.map(q=>q.s))];
 show(`<div class="wrap stack"><div class="score"><strong>${r}/${qs.length}</strong><div><h1>${title}</h1><p>Correct on the first try.</p></div></div><ol class="map">${ids.map(s=>`<li><a href="#skill-${s}"><b>${SK(s).t}</b>${dash(level(s))}<span class="lv">${LEVEL[level(s)]}</span></a></li>`).join('')}</ol><div class="row"><button class="btn" id="ag">Go again</button><a class="btn alt" href="#learn">Skill map</a></div></div>`);$('#ag').onclick=again}}
function review(){const qs=dueCards().slice(0,12);quiz({title:'Review',qs,mode:'review',feedback:1,done:summary('Review finished',qs,()=>review())});}
function runPractice(ids,n){let qs=pick(pool(ids),n);quiz({title:ids.length===1?SK(ids[0]).t:'Mixed practice',qs,mode:'practice',feedback:1,done:summary('Practice finished',qs,()=>runPractice(ids,n))});}

function practicePage(id){
 const due=dueCards().length,sel=id?[id]:SKILLS.map(s=>s.id);
 show(`<div class="wrap stack"><h1>Practice</h1><p>Each answer is checked at once. If you miss, you get one more try before the explanation. Misses return later for review.</p>
 ${due?`<div class="panel row" style="justify-content:space-between"><p><b>${plural(due,'question')} due for review</b></p><a class="btn" href="#review">Review now</a></div>`:''}
 <fieldset><legend>Topics</legend><div class="chips">${SKILLS.map(s=>`<label><input type="checkbox" name="sk" id="sk-${s.id}" value="${s.id}" ${sel.includes(s.id)?'checked':''}><span>${s.t}</span></label>`).join('')}</div><p class="row" style="margin-top:6px"><button class="tell" style="margin:0" id="all">Select all</button><button class="tell" style="margin:0" id="none">Clear</button></p></fieldset>
 <div class="cols"><fieldset><legend>Difficulty</legend><div class="chips">${[['easier','Easier'],['mixed','Mixed'],['harder','Harder']].map(([v,t])=>`<label><input type="radio" name="df" id="df-${v}" value="${v}" ${S.diff===v?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>
 <fieldset><legend>Questions</legend><div class="chips">${[5,10,20].map(v=>`<label><input type="radio" name="ct" id="ct-${v}" value="${v}" ${v===10?'checked':''}><span>${v}</span></label>`).join('')}</div></fieldset></div>
 <div class="row"><button class="btn" id="go">Start practice</button><span id="msg" class="no" role="status"></span></div></div>`);
 const bx=()=>[...main.querySelectorAll('[name=sk]')];
 $('#all').onclick=()=>bx().forEach(x=>x.checked=true);$('#none').onclick=()=>bx().forEach(x=>x.checked=false);
 $('#go').onclick=()=>{const ids=bx().filter(x=>x.checked).map(x=>x.value);if(!ids.length){$('#msg').textContent='Choose at least one topic.';return}
  S.diff=$('[name=df]:checked').value;save();runPractice(ids,+$('[name=ct]:checked').value)};}

function testPage(){
 const b=S.exams.length?Math.max(...S.exams.map(e=>e.s)):0;
 show(`<div class="wrap stack"><h1>Practice test</h1><p>Same format as the PennDOT knowledge test: 18 multiple-choice questions, 15 to pass. Every test is a new mix of signs, laws and safe driving. PennDOT does not publish the exact mix, so this one is an estimate.</p><div class="row"><button class="btn" id="go">Start the test</button><a class="btn alt" href="#final">${S.final?'Final check passed':'Final check'}</a></div>
 ${S.exams.length?`<section><h2 style="margin-top:20px">Your results</h2><p style="margin-top:8px">Best score ${b} of 18. Passed ${S.exams.filter(e=>e.s>=15).length} of ${S.exams.length}.</p><div class="hist" role="img" aria-label="Scores: ${S.exams.slice(-12).map(e=>e.s).join(', ')}" style="padding-top:28px;height:160px">${S.exams.slice(-12).map(e=>`<i class="${e.s>=15?'p':''}" style="height:${e.s/18*100}%"><span>${e.s}</span></i>`).join('')}</div></section>`:''}
 <section><h2 style="margin-top:20px">On test day</h2><ul><li>Bring your completed DL-180 form, proof of date of birth and identity, your Social Security card and the fee.</li><li>If you are under 18, also bring the DL-180TD consent form.</li><li>Bring your glasses or contacts. Your vision may be tested there.</li><li>If you do not pass, you may try again the next business day.</li><li>The test is offered in many languages, in writing or as audio. Ask at the center.</li></ul></section></div>`);
 $('#go').onclick=exam;}

/* ---------- signs ---------- */
const signImg=(n,alt)=>`<img src="${signSrc(n)}" alt="${alt}" loading="lazy">`;
function signDrill(rev){
 let i=0,r=0,alive=true;cleanup=()=>{alive=false};
 const set=SIGNS.map(g=>{const x=S.sign[g[0]];return[Math.random()+(x?(x.l?0:1.2):1),g]}).sort((a,b)=>b[0]-a[0]).slice(0,12).map(x=>x[1]);const miss=[];
 const step=()=>{if(!alive)return;if(i>=set.length)return end();const g=set[i];
  const o=shuffle([g,...shuffle(SIGNS.filter(x=>x!==g&&x[3]===g[3])).slice(0,3)]).map(x=>({k:x===g?0:x[0],t:x[1],h:rev?signImg(x[0],'Sign option'):0}));
  show(`<div class="wrap narrow"><div class="row" style="justify-content:space-between"><p class="tag" style="margin:0">Sign drill</p><p class="tag" style="margin:0">${i+1} of ${set.length}</p></div><div class="bar" style="margin:8px 0 22px"><i style="width:${i/set.length*100}%"></i></div><div class="ask">${rev?'':`<div class="pic">${signImg(g[0],'Road sign')}</div>`}<h2>${rev?'Which sign means: '+esc(g[1].toLowerCase())+'?':'What does this sign mean?'}</h2>${options(o,{cls:rev?'signs':''})}</div><div id="fb" aria-live="polite"></div></div>`,i>0);
  on('.opts button',b=>{const ok=b.dataset.k==='0',x=S.sign[g[0]]||(S.sign[g[0]]={n:0,k:0,l:0});x.n++;x.l=ok?1:0;if(ok){x.k++;r++}else miss.push(g);save();
   main.querySelectorAll('.opts button').forEach(y=>{y.disabled=true;if(y.dataset.k==='0')mark(y,'good','Correct')});if(!ok)mark(b,'bad','Not this');
   $('#fb').innerHTML=`<div class="say" style="margin:18px 0"><b>${esc(g[1])}</b><p>${esc(g[2])}</p></div><button class="btn">${i+1<set.length?'Next sign':'See results'}</button>`;const n=$('#fb button');n.onclick=()=>{i++;step()};n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})})};
 const end=()=>{cleanup=null;show(`<div class="wrap stack"><div class="score"><strong>${r}/${set.length}</strong><h1>Sign drill finished</h1></div>${miss.length?`<h2>Look at these again</h2><div class="gallery">${miss.map(card).join('')}</div>`:'<p>You knew every one.</p>'}<div class="row"><button class="btn" id="ag">Another 12</button><a class="btn alt" href="#signs" id="all">All signs</a></div></div>`);$('#ag').onclick=()=>signDrill(rev);$('#all').onclick=()=>signsPage()};
 step();}
const card=g=>`<figure data-s="${esc((g[1]+' '+g[2]).toLowerCase())}">${signImg(g[0],'')}<figcaption><b>${esc(g[1])}</b>${esc(g[2])}</figcaption></figure>`;
function signsPage(){
 const known=SIGNS.filter(g=>S.sign[g[0]]&&S.sign[g[0]].l).length;
 show(`<div class="wrap stack"><h1>Road signs</h1><p>${known?`You got ${known} of ${SIGNS.length} right the last time you saw them.`:`${SIGNS.length} signs from the manual.`} The drill shows new signs and the ones you missed first.</p><div class="row"><button class="btn" id="d1">Sign to meaning</button><button class="btn alt" id="d2">Meaning to sign</button></div>
 <input type="search" id="find" placeholder="Search signs" aria-label="Search signs"><p id="nf" hidden>No sign matches that.</p>
 ${[...new Set(SIGNS.map(g=>g[3]))].map(t=>`<section class="grp"><h2 style="margin-top:22px">${t}</h2><div class="gallery">${SIGNS.filter(g=>g[3]===t).map(card).join('')}</div></section>`).join('')}</div>`);
 $('#d1').onclick=()=>signDrill(0);$('#d2').onclick=()=>signDrill(1);
 $('#find').oninput=e=>{const v=e.target.value.trim().toLowerCase();let any=0;main.querySelectorAll('.grp').forEach(s=>{let n=0;s.querySelectorAll('figure').forEach(f=>{f.hidden=!f.dataset.s.includes(v);f.style.display=f.hidden?'none':'';if(!f.hidden)n++});s.hidden=!n;any+=n});$('#nf').hidden=!!any};}

/* ---------- facts and law changes ---------- */
const FACTS=[
['Distance',[['Following, dry road','4 seconds'],['Following, wet road','5 to 6 seconds'],['Look ahead','12 to 15 seconds'],['Signal below 35 mph','100 feet'],['Signal at 35 mph or more','300 feet'],['No passing near intersections, crossings, bridges, tunnels','100 feet'],['Behind an emergency vehicle','500 feet'],['Stop for a school bus','10 feet'],['Pass a bicyclist','4 feet']]],
['Speed',[['State maximum','70 mph'],['School zone, lights flashing','15 mph'],['Slower on wet roads','5 to 10 mph'],['Slower on packed snow','half'],['Hydroplaning can start at','35 mph'],['Move Over, if you cannot change lanes','20 mph below the limit'],['With people in an open truck bed','35 mph at most']]],
['Lights',[['Headlights when you cannot see','1,000 feet'],['Low beams, oncoming car within','500 feet'],['Low beams, following within','300 feet'],['Low beams reach about','250 feet']]],
['Parking',[['From the curb, at most','12 inches'],['Fire hydrant','15 feet'],['Crosswalk at an intersection','20 feet'],['Fire station driveway','20 feet'],['Stop sign, yield sign or signal','30 feet'],['Railroad crossing','50 feet']]],
['Alcohol',[['DUI under 21','.02'],['DUI at 21 or older','.08'],['Time to process one drink','about 1 hour'],['Refusing a chemical test','1-year suspension'],['First DUI under 21','1-year suspension'],['Underage drinking','fine up to $500']]],
['License',[['Points that start action','6'],['Points removed per clean year','3'],['Under 18: 6 points or 26 mph over','90 days'],['Passing a stopped school bus','60 days, 5 points'],['Ignoring a railroad gate','30 days'],['Practice hours under 18','65 (10 night, 5 bad weather)'],['Junior license curfew','11 p.m. to 5 a.m.'],['Report a new address','15 days'],['New resident gets a PA license','60 days']]]];
const L=(u,t)=>`<a href="https://www.pa.gov/agencies/${u}" target="_blank" rel="noopener">${t}</a>`;
function factsPage(){
 show(`<div class="wrap stack"><h1>Key facts</h1><p>The numbers worth knowing by heart. Cover the right side and see what you can recall.</p><div class="cols">${FACTS.map(([t,r])=>`<table><caption>${t}</caption><tbody>${r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table>`).join('')}</div>
 <section id="law"><h2 style="margin-top:26px">Where the study papers are out of date</h2><p style="margin-top:8px">The chapter question sheets date from 2012 and 2013, and the manual from April 2021. These rules have changed since.</p>
 <div class="law"><h3>Maximum speed is 70, not 65</h3><p>The Chapter 3 sheet lists 65 as the answer. The 2021 manual gives 70.</p></div>
 <div class="law"><h3>Holding a phone is now illegal</h3><p>The manual describes only a texting ban. Paul Miller's Law bans holding a device while driving, even when stopped in traffic. It took effect on June 5, 2025, and the $50 fine began on June 5, 2026.</p><p>${L('penndot/traveling-in-pa/safety/traffic-safety-driver-topics/distracted-driving','PennDOT: distracted driving')}</p></div>
 <div class="law"><h3>Underage drinking no longer suspends your license by itself</h3><p>Questions 2, 3 and 14 in Chapter 4 still give a suspension as the answer for underage drinking or a false ID when you were not driving. Act 107 of 2022 ended those suspensions. The fine remains, and an under-21 DUI still brings a one-year suspension. This site does not ask those three questions. If an old version ever appears on your test, the printed answer is a suspension: 90 days for a first offense.</p><p>${L('dmv/resources/laws-and-regulations/act-107-of-2022','PennDOT: Act 107 of 2022')}</p></div>
 <div class="law"><h3>Under 18: two new steps before the road test</h3><p>A parent or guardian must certify that you have reviewed materials on distracted driving (Act 18 of 2024) and on work zone safety (Act 82 of 2026, in effect from December 21, 2026).</p><p>${L('dmv/resources/laws-and-regulations/act-82-of-2026','PennDOT: Act 82 of 2026')}</p></div>
 <div class="law"><h3>One question was added</h3><p>The flashing yellow arrow is in the 2021 manual's review questions, but missing from the older Chapter 2 sheet.</p></div></section></div>`);}

/* ---------- progress ---------- */
function progressPage(){
 const A=S.ans,r=A.filter(a=>a.k).length,tough=Object.entries(A.reduce((m,a)=>{(m[a.q]=m[a.q]||[0,0])[a.k?0:1]++;return m},{})).filter(x=>x[1][1]>=2&&x[1][1]>=x[1][0]).sort((a,b)=>b[1][1]-a[1][1]).slice(0,6);
 show(`<div class="wrap stack"><h1>Progress</h1><p>${A.length?`${overall()}% overall. ${r} of ${A.length} answers right, ${plural(dueCards().length,'question')} due for review.`:'Nothing yet. Answer some questions and your record appears here.'}</p>
 <ol class="map">${SKILLS.map(s=>{const l=level(s.id),e=evidence(s.id);return`<li><a href="#skill-${s.id}"><span><b>${s.t}</b><small>${e.passed} of ${e.total} ideas${e.window?`, last ${e.window} answers: ${e.right} right`:''}</small></span>${dash(l)}<span class="lv">${l}/5 ${LEVEL[l]}</span></a></li>`}).join('')}</ol>
 ${tough.length?`<section><h2 style="margin-top:16px">Questions that keep catching you</h2>${tough.map(([q])=>`<div class="review">${fig(QBY[q].img)}<h3>${esc(QBY[q].q)}</h3><p style="margin-top:8px">${esc(QBY[q].w)}</p></div>`).join('')}</section>`:''}
 <section class="stack"><h2 style="margin-top:16px">Save or move your progress</h2><p>Progress is stored in this browser only. Copy this text to continue on another device, or paste saved text here and load it.</p><textarea id="st" aria-label="Saved state" spellcheck="false" style="font:14px/1.4 ui-monospace,Menlo,monospace;min-height:220px;white-space:pre;overflow:auto">${esc(exportText())}</textarea><div class="row"><button class="btn" id="cp">Copy</button><button class="btn alt" id="ld">Load pasted text</button><button class="btn alt" id="rs">Start over</button><span id="msg" role="status"></span></div></section></div>`);
 const m=t=>$('#msg').textContent=t;let arm=0;
 $('#cp').onclick=async()=>{const t=$('#st');try{await navigator.clipboard.writeText(t.value);m('Copied.')}catch(e){t.focus();t.select();m('Press Cmd+C or Ctrl+C to copy.')}};
 $('#ld').onclick=()=>{if(importText($('#st').value)){progressPage();$('#msg').textContent='Loaded.'}else m('That text could not be read. Paste all of it, including the last long line.')};
 $('#rs').onclick=e=>{if(!arm){arm=1;e.target.textContent='Yes, erase everything';m('This erases all progress in this browser.');return}S=fresh();save();location.hash='#learn'};}

/* ---------- routes ---------- */
const R={learn:home,start:diagnostic,practice:practicePage,test:testPage,signs:signsPage,facts:factsPage,progress:progressPage,review,final:finalCheck,skill:skillPage,lesson:id=>lesson(id)};
function route(){
 if(location.hash==='#main'){main.focus();return}
 if(cleanup){cleanup();cleanup=null}
 let [n,id]=location.hash.slice(1).split('-');if(!R[n]||((n==='skill'||n==='lesson')&&!SK(id))){n='learn';id=undefined}
 if(id&&!SK(id))id=undefined;
 const tab={start:'learn',skill:'learn',lesson:'learn',review:'practice',final:'test'}[n]||n;
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+tab?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 const cur=$('nav [aria-current]',document),nv=$('nav');if(cur)nv.scrollLeft=cur.offsetLeft-nv.offsetLeft-60;
 R[n](id);}
/* Clicking the link of the page you are on starts it afresh. */
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&!a.classList.contains('skip')){e.preventDefault();route()}});
addEventListener('hashchange',route);
load();save();route();
}
