/* Public repository discovery. No token, build service or private data required. */
(function(root){
  const owner='usnij', repo='Research_repo', branch='main';
  const excluded=/^(?:README|리포트_작성_양식)\.md$/i;
  function eligible(path){
    const parts=path.split('/');
    if(!/\.md$/i.test(path)||excluded.test(parts.at(-1))) return false;
    if(parts[0]==='Study') return parts.length===2;
    if(parts[0]!=='report') return false;
    return parts.length===2||['cvpr2027','nerf-keras'].includes(parts[1])||(/^\d{4}$/.test(parts[1]));
  }
  function collect(tree,known){
    if(tree.truncated||!Array.isArray(tree.tree)) throw Error('Incomplete repository listing');
    const old=new Map(known.map(r=>[r.path,r]));
    return tree.tree.filter(e=>e.type==='blob'&&eligible(e.path)).map(e=>{
      const path=e.path, file=path.split('/').at(-1), prev=old.get(path);
      const match=file.match(/(?:^|\[)(\d{6})(?:\]|[_ -])/), dateCode=match?.[1];
      const title=file.replace(/\.md$/i,'').replace(/^(?:\[[^\]]+\])+\s*/,'').replaceAll('_',' ').replace(/^\s*#?\s*/,'').replaceAll('표집','샘플링');
      let group='other';
      if(path.startsWith('Study/')) group='foundation';
      else if(/solv3r|i3dgs|online|stream|온라인|스트리밍/i.test(title)) group='streaming';
      else if(/benchmark|벤치마크/i.test(title)) group='benchmark';
      else if(/sampl|sparse|ray|densif|adc|mcmc|샘플링|교정/i.test(title)) group='sampling';
      const url=`https://github.com/${owner}/${repo}/blob/${branch}/`+path.split('/').map(encodeURIComponent).join('/');
      return {...prev,path,file,blob_sha:e.sha,title:prev?.title||title,group:prev?.group||group,
        date:dateCode?`20${dateCode.slice(0,2)}.${dateCode.slice(2,4)}.${dateCode.slice(4,6)}`:prev?.date||'날짜 미표기',
        sort:dateCode||prev?.sort||'000000',url,local:url,kind:path.startsWith('Study/')?'study':'report'};
    }).sort((a,b)=>b.sort.localeCompare(a.sort)||a.path.localeCompare(b.path));
  }
  root.ReportDiscovery={eligible,collect,endpoint:`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`};
})(globalThis);
