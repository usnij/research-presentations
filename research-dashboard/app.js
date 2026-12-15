const knownRecords = window.RESEARCH_ARCHIVE;
let archive = window.RESEARCH_PUBLISHED;
const main = document.querySelector('main');
const baseline = {
  streaming: {track:'streaming',date:'2026-12-10',status:'초기 탐색',stage:'SOLV3R의 역할과 카메라 추정 병목 검토',result:'시험한 조건에서 pose·K 보정의 영향이 컸다. BA 이후 SOLV3R만의 이점은 아직 확인하지 못했다.',next:'낮은 뷰 겹침과 추적 실패 뒤 복구 구간의 강건성, 카메라 갱신을 PERF 지도에 반영하는 방법을 검증한다.',title:'SOLV3R 실시간 GS 적용 진단',url:'reports/6f4700c72b.html',source:'baseline',path:'report/[DIGLAB][261210][모진수]SOLV3R_실시간GS_적용이_어려운_이유.md'}
};
let researchState = DashboardState.validate(window.RESEARCH_STATE_SNAPSHOT);
let currentState = DashboardState.select(researchState,baseline);

const names = {overview:'현재와 흐름',sampling:'샘플링 · densification',streaming:'스트리밍 GS',history:'연구 여정',records:'전체 기록'};
const groupNames = {sampling:'샘플링 · densification',streaming:'스트리밍 GS',foundation:'기반 연구 · 학습',benchmark:'공통 벤치마크',other:'기타 연구'};
const escapeHTML = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const findRecord = key=>archive.find(r=>r.file.includes(key)) || knownRecords.find(r=>r.file.includes(key));
const link = (key,label)=>{const r=findRecord(key);return r?`<a class="source-link" href="${r.local}">${label||escapeHTML(r.title)}</a>`:''};
const sourceSet = keys=>`<div class="source-set">${keys.map(k=>link(k)).join('')}</div>`;
const header = (label,title,sub)=>`<div class="page-intro"><div class="eyebrow">${label}</div><h1>${title}</h1><p>${sub}</p></div>`;
const tag = (text,tone='')=>`<span class="tag ${tone}">${text}</span>`;
const stages = [
 {period:'2025.12 — 2026.03',group:'foundation',title:'카메라와 GS 렌더링 기반 익히기',what:'카메라·COLMAP, 3DGS·3DGUT를 학습하고 비핀홀 카메라 예제를 실행했다.',learn:'이후 렌더링 구조와 학습 파이프라인을 수정하기 위한 기반을 쌓았다.',keys:['Camera_study','COLMAP_Rig','3DGUT_Practice_v4']},
 {period:'2026.04 — 07',group:'foundation',title:'Gaussian의 겹침과 체적 렌더링',what:'GFB·LZT·Medium 계열을 구현하고, EVER의 overlap 처리·근사·실행 비용을 비교했다.',learn:'정교한 렌더링의 품질·비용을 함께 확인하며, ray 계산량을 줄이는 방향으로 탐색을 넓혔다.',keys:['260424][모진수]lzt_v2_결과','260520','260608','260707']},
 {period:'2026.08 초',group:'sampling',title:'적은 ray로 학습할 수 있는가?',what:'Sparse ray와 denoiser를 검토한 뒤, 직접 sparse 학습을 다중 씬으로 확장했다.',learn:'가속 가능성과 함께 고정 비용·해상도 의존성, densification 교란이 드러났다.',keys:['260804','260805][모진수]3DGRT_Sparse_Ray_학습','260807','260810']},
 {period:'2026.08 — 09',group:'sampling',title:'Gaussian 증가와 선택 문제를 분리',what:'Jensen inflation, split-half, RADC, 다중뷰, MCMC 교체를 비교했다.',learn:'개수 제어·순위 회복·품질 개선은 서로 다른 문제였다. MCMC와 다중뷰도 별도 대안으로 검토했다.',keys:['260818][모진수]Jensen','Split-half','260820','260824][모진수]RADC','260907][모진수]MCMC','260909']},
 {period:'2026.10 — 11',group:'sampling',title:'손실·예산·Gaussian 배치까지 확장',what:'좌표 기반 구조손실, beam·마이크로패치, ray 배분, 자동 cap과 donor 선택을 시험했다.',learn:'구조손실의 품질 개선은 관찰했지만, 속도와 배치 개선은 장면·조건에 따라 달랐다.',keys:['261002','261014','261022','261103','261108','261122','261125']},
 {period:'2026.12 초',group:'benchmark',title:'빠른 GS들과 비교하고 적용 장면 점검',what:'SAD-GS·ShorterSplatting·Instant-NGP·PERF-GS를 비교하고, PERF의 scene-centric 결과를 정리했다.',learn:'속도 경쟁력과 장면별 약점을 살피며 PERF를 온라인 GS 후단 후보로 검토했다.',keys:['261203'],presentation:'scene-centric-perf'},
 {period:'2026.12.07 — 10',group:'streaming',title:'SOLV3R 결과를 GS에 연결하고 병목 진단',what:'i3DGS 재현, SOLV3R→GUT/PERF, 카메라와 초기 기하를 분리한 비교를 수행했다.',learn:'시험한 조건에서는 카메라 정밀도가 핵심이었다. BA를 붙인 뒤 SOLV3R만의 역할은 남은 질문이다.',keys:['261207','261210']},
 {period:'2026.12.14',group:'sampling',title:'분산 설명에서 선택 복원 문제로',what:'Stochastic backward의 분산과 densification 교정 후보를 점검했다.',learn:'두 교정 후보가 선택 복원 기준에 미달했다. 교정 풀학습은 보류하고, 다음 교정 방식과 평가 기준을 검토한다.',keys:['261214']}
];
const presentation = key=>`<a class="source-link" href="https://usnij.github.io/research-presentations/${key}/" target="_blank" rel="noopener">${key==='scene-centric-perf'?'Scene-centric PERF 비교 발표':'SOLV3R · 온라인 GS 발표'}</a>`;
function reportSource(item){return `<div class="state-source"><span>${item.date.replaceAll('-','.')} 기준 · ${item.source==='report'?'리포트 자동 반영':'기존 정리 · 보존본'}</span><a href="${escapeHTML(item.url)}">근거 리포트 ↗</a></div>`}
function workCard(type){
  const sample=type==='sampling',item=currentState[type];
  return `<article class="work-card ${sample?'primary':'secondary'}"><div class="card-top"><span class="eyebrow">${sample?'SAMPLING & DENSIFICATION':'STREAMING GAUSSIAN SPLATTING'}</span>${tag(escapeHTML(item?.status||'현황 준비 중'),sample?'green':'blue')}</div><h2>${sample?'픽셀 샘플링에 따른 <br>densification 문제':'스트리밍 GS'}</h2><p class="goal">${sample?'계산을 줄이면서, 필요한 Gaussian을 제대로 늘릴 수 있을까?':'새 이미지가 들어올 때 빠르고 정확하게 GS 지도를 갱신할 수 있을까?'}</p>${item?`<dl class="work-status"><div><dt>지금</dt><dd>${escapeHTML(item.stage)}</dd></div><div><dt>최근 결과</dt><dd>${escapeHTML(item.result)}</dd></div><div><dt>다음 할 일</dt><dd>${escapeHTML(item.next)}</dd></div></dl>${reportSource(item)}`:'<p>현황 요약이 있는 보고서를 기다리고 있습니다.</p>'}<a class="button ${sample?'solid':''}" href="#${type}">연구 흐름 보기</a></article>`;
}
function currentPanel(track){
  const item=currentState[track]; if(!item) return '';
  return `<section class="now-panel ${track==='streaming'?'blue-panel':''}"><div>${tag(escapeHTML(item.status),track==='streaming'?'blue':'green')}<h2>${escapeHTML(item.stage)}</h2></div><div><p>${escapeHTML(item.result)}</p><h3>다음 할 일</h3><p>${escapeHTML(item.next)}</p>${reportSource(item)}</div></section>`;
}
function updates(track){
  const items=researchState.timeline.filter(r=>!track||r.track===track);
  if(!items.length)return '';
  return `<section class="section"><div class="section-title"><h2>리포트로 이어지는 연구 현황</h2><a href="#records">전체 기록</a></div><div class="history-list">${items.slice(0,20).map(r=>`<article class="history-item"><div class="history-date">${escapeHTML(r.date)}${currentState[r.track]?.path===r.path?tag('현재 기준'):tag('이전 기록')}</div><div><span class="category">${groupNames[r.track]}</span><h3>${escapeHTML(r.stage)}</h3><p>${escapeHTML(r.result)}</p><p class="takeaway">다음 계획 · ${escapeHTML(r.next)}</p><a class="source-link" href="${escapeHTML(r.url)}">${escapeHTML(r.title)} ↗</a></div></article>`).join('')}</div></section>`;
}

function overview(){return header('JINSU MO · RESEARCH DASHBOARD','지금 하는 일, 여기까지 온 과정','Gaussian Splatting의 학습 효율과 순차 재구성을 연구합니다.')+`<div class="asof">리포트의 현황 요약을 자동 반영 · 연구별 기준일과 근거를 함께 표시합니다.</div><section id="current-work" class="work-grid">${workCard('sampling')}${workCard('streaming')}</section><section class="section"><div class="section-title"><h2>최근에 정리한 것</h2><a href="#records">전체 기록</a></div><div class="recent-list">${recentReports()}</div></section><section class="section"><div class="section-title"><h2>연구는 이렇게 이어졌습니다</h2><a href="#history">전체 여정</a></div><div class="journey-strip">${[['04–07','렌더링·overlap'],['08–09','Sparse ray·개수 제어'],['10–11','구조손실·예산·배치'],['12','교정 검증 + 스트리밍']].map(([d,t])=>`<a href="#history"><span>${d}</span><strong>${t}</strong></a>`).join('')}</div><p class="footnote">이전 렌더링 연구와 기초 학습도 기록에 보존했습니다. 현재 연구 묶음은 두 축으로 유지합니다.</p></section>`}
function historyList(items){return `<div class="history-list">${items.map(s=>`<article class="history-item ${s.current?'current':''}"><div class="history-date">${s.period}${s.current?tag('현재') :''}</div><div><span class="category">${groupNames[s.group]}</span><h3>${s.title}</h3><p>${s.what}</p><p class="takeaway">${s.learn}</p><details><summary>관련 기록 ${s.keys.length}${s.presentation?' + 발표자료':''}</summary>${sourceSet(s.keys)}${s.presentation?presentation(s.presentation):''}</details></div></article>`).join('')}</div>`}
function sampling(){return header('RESEARCH TRACK','픽셀 샘플링과 densification','더 적은 관측으로 학습하되, Gaussian의 성장과 품질을 유지하는 방법.')+currentPanel('sampling')+updates('sampling')+`<section class="section"><h2>이전 연구 흐름</h2>${historyList(stages.filter(s=>s.group==='sampling'))}</section><p class="context-note">픽셀/ray 샘플링과 ray 내부 Gaussian 샘플링의 조건과 결과는 상세 기록에서 구분합니다.</p>`}
function streaming(){return header('RESEARCH TRACK','스트리밍 GS','순차 입력에서 카메라와 GS 지도를 빠르고 일관되게 갱신하는 것이 목표입니다.')+currentPanel('streaming')+updates('streaming')+`<section class="section"><h2>이전 연구 흐름</h2>${historyList(stages.filter(s=>s.group==='streaming'))}</section><section class="section"><h2>보고·발표자료</h2>${sourceSet(['261207','261210'])}${presentation('solv3r-online-gs')}</section>`}
function history(){return header('RESEARCH JOURNEY','시도와 전환의 기록','무엇을 해봤고, 어떤 질문이 다음 연구로 이어졌는지 정리했습니다.')+updates()+`<section class="section"><h2>연구의 출발과 전환</h2>${historyList(stages)}</section>`}
let recordGroup='all',recordQuery='',visibleCount=12;
function records(){return header('RESEARCH ARCHIVE','전체 연구 기록','핵심은 대시보드에서, 실험 조건과 수치는 원문에서 확인합니다.')+`<div class="archive-summary"><strong>${archive.length}개 기록</strong><span>실험·설계 보고와 기초 학습 기록</span><a href="https://github.com/usnij/Research_repo" target="_blank" rel="noopener">GitHub 연구 저장소</a></div><div class="record-tools"><div class="filters" aria-label="기록 분류">${[['all','전체'],['sampling','샘플링'],['streaming','스트리밍'],['foundation','기반 연구·학습'],['benchmark','벤치마크'],['other','기타']].map(([k,l])=>`<button data-filter="${k}" aria-pressed="${k===recordGroup}">${l}</button>`).join('')}</div><input type="search" id="search" class="search" placeholder="제목·날짜 검색" aria-label="연구 기록 검색"></div><div id="record-count" class="footnote" aria-live="polite"></div><div id="records-list"></div><button id="load-more" class="button more-button">기록 더 보기</button><p class="footnote">보고서는 작성 당시의 상태를 담고 있습니다. 현재 연구 상태와 구분해서 읽어주세요. 보고서 제목을 누르면 GitHub의 최신 원문이 열립니다.</p><div class="archive-extras"><a href="https://github.com/usnij/Research_repo/tree/main/report/code" target="_blank" rel="noopener">실험 코드</a><a href="https://github.com/usnij/Research_repo/tree/main/report/assets" target="_blank" rel="noopener">측정 근거·출처</a>${presentation('scene-centric-perf')}</div>`}
function renderRecords(){const results=archive.filter(r=>(recordGroup==='all'||r.group===recordGroup)&&`${r.title} ${r.date} ${r.file}`.toLowerCase().includes(recordQuery.toLowerCase()));document.querySelector('#record-count').textContent=`${results.length}개 기록 · 최신순`;document.querySelector('#records-list').innerHTML=results.slice(0,visibleCount).map(r=>`<article class="record-row"><time>${r.date}</time><div><span class="category">${groupNames[r.group]}</span><h3><a href="${r.local}">${escapeHTML(r.title)}</a></h3></div><a class="record-open" href="${r.local}" aria-label="${escapeHTML(r.title)} 읽기">읽기</a></article>`).join('')||'<p class="empty">일치하는 기록이 없습니다.</p>';document.querySelector('#load-more').hidden=results.length<=visibleCount}
function navigate(){const key=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'overview';main.innerHTML=({overview,sampling,streaming,history,records}[key])();document.querySelector('#breadcrumb').textContent=names[key];document.title=names[key]+' · 모진수 연구';document.querySelectorAll('[data-nav]').forEach(a=>{a.classList.toggle('active',a.dataset.nav===key);if(a.dataset.nav===key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});if(key==='records'){recordGroup='all';recordQuery='';visibleCount=12;renderRecords();document.querySelector('#search').addEventListener('input',e=>{recordQuery=e.target.value;visibleCount=12;renderRecords()})}window.scrollTo(0,0)}
main.addEventListener('click',e=>{const f=e.target.closest('[data-filter]');if(f){recordGroup=f.dataset.filter;visibleCount=12;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===f));renderRecords()}if(e.target.closest('#load-more')){visibleCount+=12;renderRecords()}});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus()});window.addEventListener('hashchange',navigate);navigate();

function recentReports(){
  return archive.filter(r=>r.kind==='report'&&r.sort!=='000000').slice(0,3).map(r=>{
    const update=researchState.timeline.find(u=>u.path===r.path);
    return `<a class="recent-item" href="${escapeHTML(r.url)}"><time>${escapeHTML(r.date.slice(5))}</time><div><h3>${escapeHTML(r.title)}</h3><p>${escapeHTML(update?.result||groupNames[r.group]+' · GitHub 원문')}</p></div><span class="read-label">기록 보기 ↗</span></a>`;
  }).join('');
}
const cacheKey='jinsu-research-tree-v1',stateKey='jinsu-research-state-v1';
let syncing=false;
const stateURL='https://raw.githubusercontent.com/usnij/Research_repo/dashboard-data/dashboard/state.json';
function renderSyncedContent(){
  const key=location.hash.slice(1)||'overview';
  if(key==='records'){
    document.querySelector('.archive-summary strong').textContent=archive.length+'개 기록';renderRecords();
  }else if(key==='overview'){
    document.querySelector('#current-work').innerHTML=workCard('sampling')+workCard('streaming');
    document.querySelector('.recent-list').innerHTML=recentReports();
  }else if(['sampling','streaming','history'].includes(key)){
    const scroll=window.scrollY;main.innerHTML=({sampling,streaming,history}[key])();window.scrollTo(0,scroll);
  }
}
function applyState(data){
  const valid=DashboardState.validate(data);
  researchState=valid;currentState=DashboardState.select(valid,baseline);
  // The workflow indexes reports and study records as well as current summaries.
  archive=ReportDiscovery.collect({tree:valid.report_paths.map(path=>({path,type:'blob'}))},knownRecords);
  for(const record of archive){const update=valid.timeline.find(r=>r.path===record.path);if(update)record.group=update.track;}
  renderSyncedContent();
}
try {const cached=JSON.parse(localStorage.getItem(stateKey));if(cached)applyState(cached);}catch{}
async function fetchJSON(url){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{const response=await fetch(url,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('HTTP '+response.status);return await response.json();}
  finally{clearTimeout(timer);}
}
async function syncReports(stateOnly=false){
  if(syncing)return;syncing=true;
  const status=document.querySelector('#sync-status'),button=document.querySelector('#refresh-reports');
  button.disabled=true;status.textContent='보고서와 연구 현황 확인 중…';
  try{
    const tasks=[fetchJSON(stateURL+'?v='+Math.floor(Date.now()/60000))];
    if(!stateOnly)tasks.push(fetchJSON(ReportDiscovery.endpoint));
    const [stateResult,treeResult]=await Promise.allSettled(tasks);
    let stateOK=false,treeOK=false;
    if(stateResult.status==='fulfilled'){
      try{applyState(stateResult.value);stateOK=true;try{localStorage.setItem(stateKey,JSON.stringify(stateResult.value));}catch{}}catch{}
    }
    if(treeResult?.status==='fulfilled'){
      try{
        archive=ReportDiscovery.collect(treeResult.value,knownRecords);
        for(const r of archive){const u=researchState.timeline.find(u=>u.path===r.path);if(u)r.group=u.track;}
        renderSyncedContent();treeOK=true;
        try{localStorage.setItem(cacheKey,JSON.stringify(treeResult.value));}catch{}
      }catch{}
    }
    const clock=new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
    if(stateOK){
      const missing=archive.filter(r=>r.kind==='report' && /^\d{6}$/.test(r.sort) && ['sampling','streaming'].includes(r.group) && r.sort > (currentState[r.group]?.date.replaceAll('-','').slice(2)||'000000') && !researchState.timeline.some(u=>u.path===r.path));
      const changed=archive.filter(r=>{const u=researchState.timeline.find(u=>u.path===r.path);return u?.git_blob_sha && r.blob_sha && u.git_blob_sha!==r.blob_sha;});
      status.textContent=`현황 자동 연결 · ${archive.length}개 기록 · ${clock} 확인`+(changed.length?` · 수정된 요약 ${changed.length}개 반영 대기 (자동 갱신 기록 확인)`:missing.length?` · 최신 보고서 ${missing.length}개는 현황 요약 미지정 또는 갱신 대기`:'');
    }else status.textContent=(treeOK?'보고서 목록 연결됨 · ':'')+'현황 연결 지연 · 마지막 정상 요약 유지 (Actions 확인)';
  }finally{syncing=false;button.disabled=false;}
}
document.querySelector('#refresh-reports').addEventListener('click',()=>syncReports());
setInterval(()=>{if(!document.hidden)syncReports(true);},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncReports(true);});
syncReports();
