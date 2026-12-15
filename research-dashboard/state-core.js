/* Pure report-state validation and selection. Text remains authored in Markdown. */
(function(root){
  const statuses=new Set(['진행 중','검토 중','보류','완료','초기 탐색']);
  const tracks=new Set(['sampling','streaming']);
  const sourceURL=path=>'https://github.com/usnij/Research_repo/blob/main/'+path.split('/').map(encodeURIComponent).join('/');
  function validate(data){
    if(data?.schema_version!==1||!Array.isArray(data.timeline)||!Array.isArray(data.report_paths)||!Array.isArray(data.without_update)||!/^([a-f0-9]{40}|[a-f0-9]{64})$/.test(data.source_commit)) throw Error('Invalid research state');
    const report_paths=data.report_paths.map(path=>{
      if(typeof path!=='string'||!ReportDiscovery.eligible(path)||path.split('/').some(p=>p==='..'||p==='.')||/[\r\n]/.test(path)) throw Error('Invalid report path');
      return path;
    });
    const seen=new Set();
    const timeline=data.timeline.map(item=>{
      if(!tracks.has(item.track)||!statuses.has(item.status)||!report_paths.includes(item.path)||seen.has(item.path)) throw Error('Invalid report update');
      seen.add(item.path);
      for(const key of ['date','title','stage','result','next','path','sha256']) if(typeof item[key]!=='string'||!item[key]||item[key].length>600) throw Error('Invalid summary text');
      if(!/^\d{4}-\d{2}-\d{2}$/.test(item.date)||new Date(item.date).toISOString().slice(0,10)!==item.date) throw Error('Invalid report date');
      return {...item,url:sourceURL(item.path),source:'report'};
    }).sort((a,b)=>b.date.localeCompare(a.date)||a.path.localeCompare(b.path));
    const without_update=data.without_update.filter(p=>report_paths.includes(p));
    return {...data,timeline,report_paths,without_update};
  }
  function select(data,baseline){
    const current={...baseline};
    for(const track of tracks){
      const latest=data?.timeline.find(r=>r.track===track);
      if(latest&&(!current[track]||latest.date>=current[track].date)) current[track]=latest;
    }
    return current;
  }
  root.DashboardState={validate,select,sourceURL};
})(globalThis);
