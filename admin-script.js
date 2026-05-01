if(sessionStorage.getItem("sufaraaAdmin")!=="1") location.href="login.html";
const STORE="sufaraaFullState", TEAM="sufaraaTeamSession", HISTORY="sufaraaCompetitionHistory";
const stageNames={stage1:"اجمعوا الكنوز",stage2:"فتشوا الكتب",stage3:"على المحك",stage4:"اثبتوا بالحق",final:"النهائي",intro1:"شرح 1",intro2:"شرح 2",intro3:"شرح 3",intro4:"شرح 4"};
let lastLiveOrder="";
function load(){return JSON.parse(localStorage.getItem(STORE)||'{"teams":[]}')}
function save(s){localStorage.setItem(STORE,JSON.stringify(s))}
function loadHistory(){return JSON.parse(localStorage.getItem(HISTORY)||'[]')}
function saveHistory(h){localStorage.setItem(HISTORY,JSON.stringify(h))}
function logout(){sessionStorage.removeItem("sufaraaAdmin");location.href="login.html"}
function esc(x){return String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function showAdmin(id,btn){document.querySelectorAll('.admin-page').forEach(p=>p.classList.add('hidden'));document.getElementById(id).classList.remove('hidden');document.querySelectorAll('.admin-tabs .stage').forEach(b=>b.classList.remove('active'));if(btn)btn.classList.add('active');render()}
function render(){
  const state=load(); const teams=[...(state.teams||[])].sort((a,b)=>(b.score||0)-(a.score||0)); const max=Math.max(1,...teams.map(t=>t.score||0));
  const sel=document.getElementById('teamSelect'); const prev=sel?.value||''; if(sel){sel.innerHTML='<option value="">اختر فريقًا</option>'+teams.map(t=>`<option value="${esc(t.name)}">${esc(t.name)}</option>`).join(''); if(prev&&teams.some(t=>t.name===prev))sel.value=prev;}
  const live=document.getElementById('liveList');
  if(!teams.length){if(live)live.innerHTML='<p>لا توجد فرق بعد.</p>';document.getElementById('finalTable').innerHTML='<p>لا توجد نتائج.</p>';document.getElementById('answerLogBox').innerHTML='<p>اختر فريقًا لعرض الإجابات.</p>';renderPlayers();renderHistory();return}
  const order=teams.map(t=>t.name).join('|'); const changed=lastLiveOrder && lastLiveOrder!==order; lastLiveOrder=order;
  live.innerHTML=teams.map((t,i)=>`<div class="live-row ${changed?'rank-changed':''}"><div class="rank-badge">${i+1}</div><div><h3>${esc(t.name)}</h3><p>المرحلة الحالية: ${stageNames[t.current]||esc(t.current)||'-'} ${t.finished?' - انتهى':''}</p><div class="bar-track"><div class="bar-fill" style="width:${Math.round((t.score||0)/max*100)}%"></div></div></div><div class="score-number">${t.score||0}<br><small>نقطة</small></div></div>`).join('');
  document.getElementById('finalTable').innerHTML=`<table class="table"><thead><tr><th>الترتيب</th><th>الفريق</th><th>المرحلة 1</th><th>المرحلة 2</th><th>المرحلة 3</th><th>المرحلة 4</th><th>المجموع</th></tr></thead><tbody>${teams.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t.name)}</td><td>${t.stageScores?.stage1||0}</td><td>${t.stageScores?.stage2||0}</td><td>${t.stageScores?.stage3||0}</td><td>${t.stageScores?.stage4||0}</td><td><b>${t.score||0}</b></td></tr>`).join('')}</tbody></table>`;
  renderPlayers();renderAnswerLog();renderHistory();
}
function renderPlayers(){const state=load();const name=document.getElementById('teamSelect')?.value;const t=name?(state.teams||[]).find(x=>x.name===name):null;const box=document.getElementById('playersBox');if(!box)return;if(!t){box.innerHTML='اختر فريقًا لعرض أسماء اللاعبين وأرقامهم.';return}const players=t.players||[];box.innerHTML=`<h3>لاعبو الفريق</h3>${players.length?players.map(p=>`<span class="badge green">${esc(p.name)} | رقم ${esc(p.number)}</span>`).join(' '):'<p>لا يوجد لاعبون مسجلون بعد.</p>'}`;}
function renderAnswerLog(){
  const state=load(); const name=document.getElementById('teamSelect')?.value; const t=name?(state.teams||[]).find(x=>x.name===name):null; const box=document.getElementById('answerLogBox'); if(!box)return; renderPlayers();
  if(!t){box.innerHTML='<p>اختر فريقًا لعرض الإجابات.</p>';return}
  const filter=document.getElementById('logStageFilter')?.value||'all'; let logs=t.answerLog||[]; if(filter!=='all')logs=logs.filter(l=>l.stage===filter);
  if(!logs.length){box.innerHTML='<p>لا توجد إجابات مسجلة حسب الاختيار الحالي.</p>';return}
  box.innerHTML=`<table class="table"><thead><tr><th>#</th><th>اللاعب</th><th>المرحلة</th><th>السؤال</th><th>إجابة الفريق</th><th>الصحيح</th><th>النتيجة</th><th>النقاط</th></tr></thead><tbody>${logs.map((l,i)=>`<tr><td>${i+1}</td><td>${esc(l.playerName||'-')}<br><small>رقم ${esc(l.playerNumber||'-')}</small></td><td>${esc(l.stage)}<br><small>${esc(l.meta)}</small></td><td>${esc(l.question)}</td><td>${esc(l.selected)}</td><td>${esc(l.correct)}</td><td>${l.ok?'✅ صحيح':'❌ خطأ'}</td><td>${l.points}</td></tr>`).join('')}</tbody></table>`;
}
function setTeamStage(){const s=load();const name=document.getElementById('teamSelect').value;const st=document.getElementById('stageSelect').value;const t=s.teams.find(x=>x.name===name);if(!t)return alert('اختر فريقًا أولًا');t.current=st;t.finished=st==='final';save(s);render();alert('تم تحديث مرحلة الفريق')}
function resetAll(){if(confirm('هل تريد تصفير كل النتائج وإعادة المتسابقين للبداية؟')){localStorage.removeItem(STORE);localStorage.removeItem(TEAM);localStorage.setItem('sufaraaResetAt',String(Date.now()));render();alert('تم التصفير. صفحات المتسابقين ستعود للبداية تلقائيًا.')}}
function exportResults(){document.getElementById('exportBox').textContent=JSON.stringify(load(),null,2)}
function saveFinalResults(){const state=load();const teams=[...(state.teams||[])].sort((a,b)=>(b.score||0)-(a.score||0));if(!teams.length)return alert('لا توجد نتائج لحفظها');const h=loadHistory();h.unshift({date:new Date().toLocaleString('ar'),teamCount:teams.length,teams});saveHistory(h);renderHistory();alert('تم حفظ النتائج في تاريخ المسابقة')}
function deleteHistory(idx){const h=loadHistory();if(!confirm('حذف هذا السجل من تاريخ المسابقة؟'))return;h.splice(idx,1);saveHistory(h);renderHistory()}
function renderHistory(){const box=document.getElementById('historyList');if(!box)return;const h=loadHistory();if(!h.length){box.innerHTML='<p>لا توجد نتائج محفوظة بعد. المعلومات هنا لا تتغير إلا بعد الضغط على حفظ النتائج.</p>';return}box.innerHTML=h.map((r,idx)=>{const teams=r.teams||[];return `<details class="mini-card history-card"><summary><b>مسابقة بتاريخ: ${esc(r.date)}</b> <span class="badge green">عدد الفرق: ${teams.length}</span></summary><button class="btn danger history-delete" onclick="deleteHistory(${idx})">حذف السجل</button><table class="table"><thead><tr><th>الترتيب</th><th>الفريق</th><th>اللاعبون</th><th>المرحلة 1</th><th>المرحلة 2</th><th>المرحلة 3</th><th>المرحلة 4</th><th>المجموع</th></tr></thead><tbody>${teams.map((t,i)=>`<tr><td>${i+1}</td><td>${esc(t.name)}</td><td>${(t.players||[]).map(p=>`${esc(p.name)} | ${esc(p.number)}`).join('<br>')}</td><td>${t.stageScores?.stage1||0}</td><td>${t.stageScores?.stage2||0}</td><td>${t.stageScores?.stage3||0}</td><td>${t.stageScores?.stage4||0}</td><td><b>${t.score||0}</b></td></tr>`).join('')}</tbody></table></details>`}).join('')}
document.addEventListener('DOMContentLoaded',()=>{render();setInterval(render,1000)})
