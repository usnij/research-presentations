'use strict';
const ASSETS=window.PRESENTATION?.assets||JSON.parse(document.getElementById('asset-data').textContent);
const DATA=window.PRESENTATION?.data||JSON.parse(document.getElementById('deck-data').textContent);
const slides=[...document.querySelectorAll('.slide')];
const stage=document.getElementById('stage');
const imageDialog=document.getElementById('image-dialog');
const indexDialog=document.getElementById('index-dialog');
const cache=new Map();
let current=0;
function loadImage(key){
 if(!cache.has(key)) cache.set(key,new Promise((resolve,reject)=>{const im=new Image(); im.onload=()=>resolve(im); im.onerror=()=>reject(Error('이미지 읽기 실패: '+key)); im.src=ASSETS[key];}));
 return cache.get(key);
}
function resize(){let k=Math.min(innerWidth/1280,(innerHeight-56)/720);stage.style.transform=`translate(-50%,calc(-50% - 23px)) scale(${k})`;}
function modal(src,caption){imageDialog.dataset.gallery='false';document.getElementById('gallery-controls').hidden=true;imageDialog.querySelector('img').src=src;imageDialog.querySelector('.modal-head span').textContent=caption;imageDialog.showModal();}
function hydrateImages(){document.querySelectorAll('img[data-asset]').forEach(im=>{im.src=ASSETS[im.dataset.asset];});}
function drawCrop(canvas,im,b){const [x0,y0,x1,y1]=b;canvas.width=x1-x0;canvas.height=y1-y0;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,x0,y0,canvas.width,canvas.height,0,0,canvas.width,canvas.height);}
function currentQualBox(el,c){return el.dataset.customBox?JSON.parse(el.dataset.customBox):c.box;}
async function renderQual(el,index=0){
 delete el.dataset.ready;
 if(el.dataset.currentCase!==undefined&&+el.dataset.currentCase!==index)delete el.dataset.customBox;
 el.dataset.currentCase=String(index);
 const request=String(+(el.dataset.renderRequest||0)+1);el.dataset.renderRequest=request;
 const config=DATA.qual[el.dataset.qual],c=config.cases[index],scene=c.scene||config.scene,v=DATA.lookup[scene][c.name];
 const mode=el.dataset.viewMode||'full';
 const ims=await Promise.all(['gt','gs','q','uf'].map(m=>loadImage(v.images[m])));
 if(el.dataset.renderRequest!==request||el.dataset.currentCase!==String(index)||(el.dataset.viewMode||'full')!==mode)return;
 const roi=currentQualBox(el,c);
 el.querySelectorAll('[data-case]').forEach(b=>b.classList.toggle('selected',+b.dataset.case===index));
 el.querySelectorAll('[data-view-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.viewMode===mode));
 el.querySelector('.view-name').textContent=c.name+' · 원본 '+v.width+'×'+v.height+' px';
 el.querySelector('.crop-coords').textContent=mode==='crop'?'확대 '+(roi[2]-roi[0])+'×'+(roi[3]-roi[1])+' px · 드래그 이동 · 휠 확대/축소':'드래그: 네 이미지 영역 확대 · 휠: 동시 확대 · 클릭: 개별 보기';
 el.querySelectorAll('[data-psnr]').forEach(b=>{b.textContent=v.psnr[b.dataset.psnr].toFixed(2)+' dB';});
 ['gt','gs','q','uf'].forEach((m,j)=>{
  const panel=el.querySelector('.compare-panel[data-method="'+m+'"]'),canvas=panel.querySelector('canvas');
  const b=mode==='crop'?roi:[0,0,v.width,v.height];
  drawCrop(canvas,ims[j],b);
  if(mode==='full'){
   const ctx=canvas.getContext('2d');ctx.strokeStyle='#f0d386';ctx.lineWidth=Math.max(3,v.width/260);
   const[x0,y0,x1,y1]=roi;ctx.strokeRect(x0,y0,x1-x0,y1-y0);
  }
  panel.querySelector('.compare-image').onclick=()=>{if(!el.dataset.ready||performance.now()<+(el.dataset.suppressClickUntil||0))return;openComparison(el,m);};
 });
 el.dataset.ready='true';
}
async function renderCounters(){await Promise.all([...document.querySelectorAll('[data-counter]')].map(async el=>{const v=DATA.lookup[el.dataset.counter][el.dataset.name],b=el.dataset.box.split(',').map(Number);await Promise.all(['gt','gs','q','uf'].map(async m=>{const im=await loadImage(v.images[m]);drawCrop(el.querySelector('[data-method="'+m+'"] canvas'),im,b);}));el.dataset.ready='true';}));}
function go(n,updateHash=true){current=Math.max(0,Math.min(slides.length-1,n));slides.forEach((s,i)=>s.classList.toggle('active',i===current));document.getElementById('count').textContent=(current+1)+' / '+slides.length;document.querySelector('#top-progress>div').style.width=((current+1)/slides.length*100)+'%';document.querySelectorAll('[data-section-target]').forEach(b=>b.classList.toggle('selected',b.dataset.sectionTarget===slides[current].dataset.section));document.getElementById('prev').disabled=current===0;document.getElementById('next').disabled=current===slides.length-1;if(updateHash)history.replaceState(null,'','#s'+(current+1));const q=slides[current].querySelector('[data-qual]');if(q && !q.dataset.ready)renderQual(q,+(q.dataset.currentCase||0));const ds=slides[current].querySelector('[data-dataset]');if(ds&&ds.dataset.mode==='cameras'&&window.DECK?.drawCamera)requestAnimationFrame(()=>window.DECK.drawCamera(ds.dataset.dataset));}
function sectionGo(n){const i=slides.findIndex(s=>+s.dataset.section===n);go(i);}
function toggleFullscreen(){if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{});}
function fromHash(){const m=location.hash.match(/^#s(\d+)$/);go(m?+m[1]-1:0,false);}
hydrateImages();
document.querySelectorAll('.photo').forEach(im=>im.addEventListener('click',()=>modal(im.src,im.alt)));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(+b.dataset.goto-1));
document.querySelectorAll('[data-qual-scene]').forEach(b=>b.onclick=()=>{const i=slides.findIndex(s=>{const q=s.querySelector('[data-qual]');return q&&DATA.qual[q.dataset.qual].scene===b.dataset.qualScene;});if(i>=0)go(i);});
document.querySelectorAll('[data-section-target]').forEach(b=>b.onclick=()=>sectionGo(+b.dataset.sectionTarget));
document.querySelectorAll('[data-view-mode]').forEach(b=>b.onclick=()=>{const el=b.closest('[data-qual]');el.dataset.viewMode=b.dataset.viewMode;renderQual(el,+(el.dataset.currentCase||0));});
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{const el=b.closest('[data-qual]');delete el.dataset.customBox;renderQual(el,+b.dataset.case);});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
for(const d of [imageDialog,indexDialog])d.addEventListener('click',e=>{if(e.target===d)d.close();});
document.getElementById('prev').onclick=()=>go(current-1);
document.getElementById('next').onclick=()=>go(current+1);
document.getElementById('fullscreen').onclick=toggleFullscreen;
document.getElementById('index-toggle').onclick=()=>indexDialog.showModal();
slides.forEach((s,i)=>{const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+'  '+s.querySelector('h1').textContent;b.onclick=()=>{go(i);indexDialog.close();};document.getElementById('slide-index').appendChild(b);});
document.addEventListener('keydown',e=>{
 if(imageDialog.open||indexDialog.open||document.getElementById('compare-dialog').open)return;
 if(e.target.matches('input,select,textarea'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();go(current+1);}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();go(current-1);}else if(e.key==='Home'){go(0);}else if(e.key==='End'){go(slides.length-1);}else if(e.key.toLowerCase()==='f'){toggleFullscreen();}else if(e.key.toLowerCase()==='i'){indexDialog.showModal();}
});
window.addEventListener('resize',resize);window.addEventListener('hashchange',fromHash);
resize();fromHash();
window.DECK={go,renderQual,slides,metrics:DATA.metrics,ready:Promise.all([...document.querySelectorAll('[data-qual]')].map(e=>renderQual(e,0)).concat([renderCounters()]))};
window.DECK.ready.catch(e=>{console.error(e);document.querySelector('.active .source').textContent='이미지 오류: '+e.message;});

/* Real COLMAP geometry. Orthographic display only; no inferred temporal path. */
const DATASETS=DATA.geometry.scenes;
const galleryState={scene:null,index:0};
const cameraStates=new Map();
const trainByScene={};
for(const item of DATA.train)(trainByScene[item.scene]??=[]).push(item);
function trainModal(scene,index){
 const a=trainByScene[scene];galleryState.scene=scene;galleryState.index=(index+a.length)%a.length;
 const v=a[galleryState.index];imageDialog.dataset.gallery='true';imageDialog.querySelector('img').src=ASSETS[v.asset];
 imageDialog.querySelector('.modal-head span').textContent=scene+' · TRAIN '+String(galleryState.index+1).padStart(2,'0')+' / '+a.length+' · '+v.name;
 document.getElementById('gallery-controls').hidden=false;document.getElementById('gallery-count').textContent=(galleryState.index+1)+' / '+a.length;
 if(!imageDialog.open)imageDialog.showModal();
}
function trainMode(root,mode){root.querySelectorAll('[data-dataset-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.datasetMode===mode));root.querySelector('.train-grid').hidden=mode!=='photos';root.querySelector('.camera-panel').hidden=mode!=='cameras';root.dataset.mode=mode;if(mode==='cameras')requestAnimationFrame(()=>drawCamera(root.dataset.dataset));}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const unit=a=>{const n=Math.hypot(...a);return a.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function cameraState(scene){
 if(cameraStates.has(scene))return cameraStates.get(scene);
 const g=DATASETS[scene],v=g.view,root=document.querySelector('[data-dataset="'+scene+'"]');
 const up=unit(v.world_up||v.up),right=unit(v.right.map((x,i)=>x-dot(v.right,up)*up[i])),front=unit(cross(right,up));
 const st={scene,root,canvas:root.querySelector('[data-camera-scene]'),g,center:v.center,radius:v.radius,right,up,front,yaw:0,pitch:.65,zoom:1,selected:0,points:true,frusta:true,frustumScale:1,drawRequest:0};
 st.base=p=>{const d=sub(p,st.center).map(x=>x/st.radius);return[dot(d,st.right),dot(d,st.up),dot(d,st.front)];};
 st.pointData=g.points.map(p=>({p:st.base(p.slice(0,3)),color:`rgb(${p[3]},${p[4]},${p[5]})`}));
 st.cameraData=g.cameras.map(c=>({...c,p:st.base(c.center)}));
 st.chosen=new Map(trainByScene[scene].map((v,i)=>[v.name,i]));
 if(st.chosen.size!==10||[...st.chosen.keys()].some(n=>!g.cameras.some(c=>c.name===n)))throw Error('선택 사진-COLMAP 이름 불일치: '+scene);
 const cv=st.canvas;let drag=null;
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};cv.setPointerCapture(e.pointerId);});
 cv.addEventListener('pointermove',e=>{if(!drag)return;st.yaw+=(e.clientX-drag.x)*.007;st.pitch=Math.max(-1.55,Math.min(1.55,st.pitch+(e.clientY-drag.y)*.007));drag.x=e.clientX;drag.y=e.clientY;scheduleCamera(scene);});
 cv.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<4){const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*cv.clientWidth/r.width,py=(e.clientY-r.top)*cv.clientHeight/r.height;let hit=null,best=25;for(const p of st.pickPoints||[]){const d=Math.hypot(px-p.x,py-p.y);if(d<best){best=d;hit=p.i;}}if(hit!==null)chooseCamera(scene,hit);}drag=null;});
 cv.addEventListener('pointercancel',()=>drag=null);
 cv.addEventListener('wheel',e=>{e.preventDefault();st.zoom=Math.max(.25,Math.min(8,st.zoom*Math.exp(-e.deltaY*.001)));scheduleCamera(scene);},{passive:false});
 root.querySelectorAll('[data-camera-preset]').forEach(b=>b.onclick=()=>{st.zoom=1;[st.yaw,st.pitch]=b.dataset.cameraPreset==='top'?[0,Math.PI/2-.01]:b.dataset.cameraPreset==='front'?[0,0]:[.2,.65];drawCamera(scene);});
 root.querySelector('[data-show-points]').onchange=e=>{st.points=e.target.checked;drawCamera(scene);};
 root.querySelector('[data-show-frusta]').onchange=e=>{st.frusta=e.target.checked;drawCamera(scene);};
 root.querySelector('[data-frustum-scale]').oninput=e=>{st.frustumScale=+e.target.value;drawCamera(scene);};
 root.querySelectorAll('[data-camera-view]').forEach(b=>b.onclick=()=>chooseCamera(scene,+b.dataset.cameraView));
 root.querySelector('.camera-open-photo').onclick=()=>trainModal(scene,st.selected);
 root.querySelector('.camera-selected-image').onclick=()=>trainModal(scene,st.selected);
 cameraStates.set(scene,st);chooseCamera(scene,0,false);return st;
}
function chooseCamera(scene,i,draw=true){const st=cameraStates.get(scene)||cameraState(scene);st.selected=i;const v=trainByScene[scene][i];st.root.querySelector('.camera-selected-label').textContent=String(i+1).padStart(2,'0')+' · '+v.name;st.root.querySelector('.camera-selected-image').src=ASSETS[v.asset];st.root.querySelectorAll('[data-camera-view]').forEach(b=>b.classList.toggle('selected',+b.dataset.cameraView===i));const nTrain=st.g.cameras.filter(c=>c.split==='train').length,nTest=st.g.cameras.filter(c=>c.split==='test').length;st.root.querySelector('.camera-counts').textContent=`실제 카메라 ${st.g.cameras.length.toLocaleString()}개 · train ${nTrain.toLocaleString()} / test ${nTest}\n희소점 표본 ${st.g.points.length.toLocaleString()}개`;if(draw)drawCamera(scene);}
function scheduleCamera(scene){const st=cameraState(scene);if(st.drawRequest)return;st.drawRequest=requestAnimationFrame(()=>{st.drawRequest=0;drawCamera(scene);});}
function drawCamera(scene){
 const st=cameraState(scene),cv=st.canvas;if(st.root.querySelector('.camera-panel').hidden)return;
 const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#f4f7f5';ctx.fillRect(0,0,w,h);
 const cy=Math.cos(st.yaw),sy=Math.sin(st.yaw),cp=Math.cos(st.pitch),sp=Math.sin(st.pitch);
 const rotate=p=>{const x=cy*p[0]+sy*p[2],z=-sy*p[0]+cy*p[2],y=cp*p[1]-sp*z;return{x,y,z:sp*p[1]+cp*z};};
 const cr=st.cameraData.map(c=>rotate(c.p)),xs=cr.map(p=>p.x),ys=cr.map(p=>p.y);const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),xc=(xmin+xmax)/2,yc=(ymin+ymax)/2;
 const scale=Math.min(w*.73/Math.max(.05,xmax-xmin),h*.66/Math.max(.05,ymax-ymin))*st.zoom;
 const project=p=>{const r=rotate(p);return{x:w/2+(r.x-xc)*scale,y:h/2-(r.y-yc)*scale,z:r.z};};
 if(st.points){const pts=st.pointData.map(q=>({...q,v:project(q.p)})).filter(q=>q.v.x>=0&&q.v.x<=w&&q.v.y>=0&&q.v.y<=h).sort((a,b)=>a.v.z-b.v.z);ctx.globalAlpha=.52;for(const q of pts){ctx.fillStyle=q.color;ctx.fillRect(q.v.x,q.v.y,1.6,1.6);}ctx.globalAlpha=1;}
 const strokeFrustum=(c,color,lw,alpha,chosen)=>{
  const p=project(c.p);if(p.x<-20||p.x>w+20||p.y<-20||p.y>h+20)return;
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=lw;ctx.globalAlpha=alpha;
  if(st.frusta){const size=.018*(st.g.view.focus_radius||st.radius)*st.frustumScale*(chosen?1.7:1);const rays=c.corner_rays;const pts=rays.map(ray=>{const k=size/Math.max(.1,dot(ray,c.forward));return project(st.base(c.center.map((v,i)=>v+ray[i]*k)));});ctx.beginPath();pts.forEach((q,j)=>{ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.moveTo(q.x,q.y);ctx.lineTo(pts[(j+1)%4].x,pts[(j+1)%4].y);});ctx.stroke();}else{ctx.fillRect(p.x-1.3,p.y-1.3,2.6,2.6);}
  ctx.globalAlpha=1;return p;
 };
 for(const c of st.cameraData)if(!st.chosen.has(c.name))strokeFrustum(c,c.split==='test'?'#4383cc':'#d9473d',.65,c.split==='test'?.65:.28,false);
 st.pickPoints=[];
 for(const c of st.cameraData)if(st.chosen.has(c.name)){
  const i=st.chosen.get(c.name),active=i===st.selected,p=strokeFrustum(c,active?'#006641':'#087e5b',active?2:1.25,1,true);if(!p)continue;
  st.pickPoints.push({x:p.x,y:p.y,i});ctx.beginPath();ctx.arc(p.x,p.y,active?7:3.5,0,2*Math.PI);ctx.fillStyle=active?'#fff4a8':'#087e5b';ctx.fill();ctx.strokeStyle='#006641';ctx.lineWidth=1.5;ctx.stroke();
  if(active){ctx.font='bold 13px Arial';ctx.fillStyle='#063d2b';ctx.fillText(String(i+1).padStart(2,'0'),p.x+10,p.y-8);}
 }
 // Discrete camera centers, not an asserted camera trajectory.
 ctx.fillStyle='#51685a';ctx.font='11px sans-serif';ctx.fillText('COLMAP · camera positions + viewing directions',12,20);st.root.dataset.cameraReady='true';
}
document.querySelectorAll('[data-gallery-scene]').forEach(b=>b.onclick=()=>trainModal(b.dataset.galleryScene,+b.dataset.galleryIndex));
document.querySelectorAll('[data-dataset-mode]').forEach(b=>b.onclick=()=>trainMode(b.closest('[data-dataset]'),b.dataset.datasetMode));
document.getElementById('gallery-prev').onclick=()=>trainModal(galleryState.scene,galleryState.index-1);
document.getElementById('gallery-next').onclick=()=>trainModal(galleryState.scene,galleryState.index+1);
document.getElementById('gallery-camera').onclick=()=>{imageDialog.close();const root=document.querySelector('[data-dataset="'+galleryState.scene+'"]');trainMode(root,'cameras');chooseCamera(galleryState.scene,galleryState.index);};
document.addEventListener('keydown',e=>{if(!imageDialog.open||imageDialog.dataset.gallery!=='true')return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();trainModal(galleryState.scene,galleryState.index+(e.key==='ArrowLeft'?-1:1));}});
window.addEventListener('resize',()=>{const active=document.querySelector('.slide.active [data-dataset]');if(active&&active.dataset.mode==='cameras')scheduleCamera(active.dataset.dataset);});
window.DECK.trainMode=trainMode;window.DECK.chooseCamera=chooseCamera;window.DECK.drawCamera=drawCamera;window.DECK.trainModal=trainModal;

/* Select, pan and zoom one source-pixel rectangle across all four methods. */
function qualContext(el){
 const config=DATA.qual[el.dataset.qual],c=config.cases[+(el.dataset.currentCase||0)],scene=c.scene||config.scene;
 return {c,v:DATA.lookup[scene][c.name]};
}
function fitROI(box,v){
 const w=Math.max(8,Math.min(v.width,Math.round(box[2]-box[0]))),h=Math.max(8,Math.min(v.height,Math.round(box[3]-box[1])));
 const x=Math.max(0,Math.min(v.width-w,Math.round(box[0]))),y=Math.max(0,Math.min(v.height-h,Math.round(box[1])));
 return [x,y,x+w,y+h];
}
function setQualROI(el,box){
 el.dataset.customBox=JSON.stringify(fitROI(box,qualContext(el).v));
 el.dataset.viewMode='crop';
 return renderQual(el,+(el.dataset.currentCase||0));
}
// Canvas CSS boxes can contain letterboxing; pointer coordinates must use the actual fitted image.
function fittedCanvas(canvas){
 const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/canvas.width,r.height/canvas.height);
 return {left:r.left+(r.width-canvas.width*scale)/2,top:r.top+(r.height-canvas.height*scale)/2,width:canvas.width*scale,height:canvas.height*scale,scale};
}
function sourcePoint(e,fit,box){
 return [box[0]+Math.max(0,Math.min(fit.width,e.clientX-fit.left))/fit.scale,box[1]+Math.max(0,Math.min(fit.height,e.clientY-fit.top))/fit.scale];
}
function previewROI(el,box){
 el.querySelectorAll('.compare-image').forEach(panel=>{
  const overlay=panel.querySelector('.roi-drag-box');
  if(!box){overlay.hidden=true;return;}
  const canvas=panel.querySelector('canvas'),fit=fittedCanvas(canvas),r=panel.getBoundingClientRect();
  // Overlay styles use untransformed CSS pixels, unlike getBoundingClientRect().
  const sx=r.width/panel.clientWidth,sy=r.height/panel.clientHeight;
  Object.assign(overlay.style,{left:(fit.left-r.left+box[0]*fit.scale)/sx+'px',top:(fit.top-r.top+box[1]*fit.scale)/sy+'px',width:(box[2]-box[0])*fit.scale/sx+'px',height:(box[3]-box[1])*fit.scale/sy+'px'});
  overlay.hidden=false;
 });
}
document.querySelectorAll('[data-qual]').forEach(el=>{
 let wheelState=null;
 const wheelKey=()=>[el.dataset.currentCase,el.dataset.viewMode||'full',el.dataset.customBox||''].join('|');
 el.querySelectorAll('.compare-image').forEach(panel=>{
  let gesture=null;
  panel.addEventListener('pointerdown',e=>{
   if(e.button!==0||!el.dataset.ready)return;
   const {c,v}=qualContext(el),mode=el.dataset.viewMode||'full',fit=fittedCanvas(panel.querySelector('canvas'));
   if(e.clientX<fit.left||e.clientX>fit.left+fit.width||e.clientY<fit.top||e.clientY>fit.top+fit.height)return;
   wheelState=null;
   const box=mode==='full'?[0,0,v.width,v.height]:currentQualBox(el,c);
   gesture={id:e.pointerId,mode,fit,box,x:e.clientX,y:e.clientY,start:sourcePoint(e,fit,box),moved:false};
   panel.setPointerCapture(e.pointerId);
  });
  panel.addEventListener('pointermove',e=>{
   if(!gesture||gesture.id!==e.pointerId)return;
   const g=gesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
   if(!g.moved&&Math.hypot(dx,dy)<5)return;
   g.moved=true;el.dataset.suppressClickUntil=String(performance.now()+500);panel.classList.add('roi-moving');
   if(g.mode==='full'){
    const p=sourcePoint(e,g.fit,g.box);
    g.selection=[Math.min(g.start[0],p[0]),Math.min(g.start[1],p[1]),Math.max(g.start[0],p[0]),Math.max(g.start[1],p[1])];
    previewROI(el,g.selection);
   }else{
    setQualROI(el,[g.box[0]-dx/g.fit.scale,g.box[1]-dy/g.fit.scale,g.box[2]-dx/g.fit.scale,g.box[3]-dy/g.fit.scale]);
   }
  });
  function finish(e,cancel=false){
   if(!gesture||gesture.id!==e.pointerId)return;
   const g=gesture;gesture=null;previewROI(el,null);panel.classList.remove('roi-moving');
   if(panel.hasPointerCapture(e.pointerId))panel.releasePointerCapture(e.pointerId);
   if(g.moved){
    el.dataset.suppressClickUntil=String(performance.now()+500);
    if(!cancel&&g.mode==='full'&&g.selection&&g.selection[2]-g.selection[0]>=2&&g.selection[3]-g.selection[1]>=2)setQualROI(el,g.selection);
   }
  }
  panel.addEventListener('pointerup',e=>finish(e));
  panel.addEventListener('pointercancel',e=>finish(e,true));
  panel.addEventListener('lostpointercapture',e=>finish(e,true));
  panel.addEventListener('dragstart',e=>e.preventDefault());
  panel.addEventListener('wheel',e=>{
   e.preventDefault();if(gesture||!el.dataset.ready)return;
   const {c,v}=qualContext(el),mode=el.dataset.viewMode||'full',fit=fittedCanvas(panel.querySelector('canvas'));
   const box=wheelState?.key===wheelKey()?wheelState.box:mode==='full'?[0,0,v.width,v.height]:currentQualBox(el,c);
   const w=box[2]-box[0],h=box[3]-box[1],fx=Math.max(0,Math.min(1,(e.clientX-fit.left)/fit.width)),fy=Math.max(0,Math.min(1,(e.clientY-fit.top)/fit.height));
   const p=[box[0]+fx*w,box[1]+fy*h];
   const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?panel.clientHeight:1);
   const factor=Math.max(Math.max(8/w,8/h),Math.min(Math.min(v.width/w,v.height/h),Math.exp(Math.max(-1,Math.min(1,delta*.0015)))));
   const nw=w*factor,nh=h*factor,x=Math.max(0,Math.min(v.width-nw,p[0]-fx*nw)),y=Math.max(0,Math.min(v.height-nh,p[1]-fy*nh));
   const next=[x,y,x+nw,y+nh];setQualROI(el,next);
   // Retain fractional zoom between trackpad events; only the displayed crop is rounded.
   wheelState={key:wheelKey(),box:next};
  },{passive:false});
 });
 el.dataset.roiReady='true';
});

/* Full-window inspection with explicit upscaling and matched-method switching. */
const compareDialog=document.getElementById('compare-dialog');
const zoomViewport=document.getElementById('zoom-viewport');
const zoomStage=document.getElementById('zoom-stage');
let zoomImage=document.getElementById('zoom-image');
let inspectState=null;
function inspectDimensions(){
 const s=inspectState,fit=Math.min((zoomViewport.clientWidth-24)/s.width,(zoomViewport.clientHeight-24)/s.height);
 return {fit,scale:s.original?1:fit*s.zoom};
}
function applyInspectZoom(center=true){
 if(!inspectState)return;
 const vp=zoomViewport,s=inspectState,oldW=parseFloat(zoomImage.style.width)||s.width,oldH=parseFloat(zoomImage.style.height)||s.height;
 const oldLeft=(Math.max(vp.clientWidth,oldW)-oldW)/2,oldTop=(Math.max(vp.clientHeight,oldH)-oldH)/2;
 const fx=center?.5:(vp.scrollLeft+vp.clientWidth/2-oldLeft)/oldW,fy=center?.5:(vp.scrollTop+vp.clientHeight/2-oldTop)/oldH;
 const {scale}=inspectDimensions(),w=s.width*scale,h=s.height*scale;
 zoomImage.style.width=w+'px';zoomImage.style.height=h+'px';
 zoomStage.style.width=Math.max(vp.clientWidth,w)+'px';zoomStage.style.height=Math.max(vp.clientHeight,h)+'px';
 vp.scrollLeft=(Math.max(vp.clientWidth,w)-w)/2+fx*w-vp.clientWidth/2;
 vp.scrollTop=(Math.max(vp.clientHeight,h)-h)/2+fy*h-vp.clientHeight/2;
 document.getElementById('zoom-value').textContent=Math.round(scale*100)+'% · 원본 기준';
 compareDialog.querySelectorAll('[data-zoom]').forEach(b=>b.classList.toggle('selected',s.original?b.dataset.zoom==='original':b.dataset.zoom===String(s.zoom)));
}
async function renderInspect(reset=false){
 const s=inspectState,requested=s.method,im=await loadImage(s.view.images[requested]);
 if(s!==inspectState||requested!==inspectState.method)return;
 const box=s.mode==='full'?[0,0,s.view.width,s.view.height]:s.box;
 const[x0,y0,x1,y1]=box,tag=s.mode==='full'?'IMG':'CANVAS';
 if(zoomImage.tagName!==tag){
  const next=document.createElement(tag);next.id='zoom-image';next.style.cssText=zoomImage.style.cssText;
  next.draggable=false;next.ondragstart=e=>e.preventDefault();zoomImage.replaceWith(next);zoomImage=next;
 }
 s.width=x1-x0;s.height=y1-y0;
 if(tag==='IMG'){
  // Keep the original image rasterization for full-view inspection.
  zoomImage.src=im.src;zoomImage.alt=s.scene+' '+s.case.name+' '+requested;
  await zoomImage.decode();if(s!==inspectState||requested!==s.method)return;
 }else{
  // Drawing directly avoids file:// canvas readback restrictions.
  zoomImage.width=s.width;zoomImage.height=s.height;
  const ctx=zoomImage.getContext('2d');ctx.drawImage(im,x0,y0,s.width,s.height,0,0,s.width,s.height);
 }
 zoomImage.setAttribute('aria-label',s.scene+' '+s.case.name+' '+requested);
 compareDialog.querySelector('.inspect-caption').textContent=s.scene+' · '+s.case.name+' · '+(s.mode==='full'?'전체 뷰':'같은 좌표 확대');
 compareDialog.querySelectorAll('[data-inspect-method]').forEach(b=>b.classList.toggle('selected',b.dataset.inspectMethod===requested));
 if(!compareDialog.open)compareDialog.showModal();
 applyInspectZoom(reset);
}
function openComparison(el,method){
 const cfg=DATA.qual[el.dataset.qual],c=cfg.cases[+(el.dataset.currentCase||0)],scene=c.scene||cfg.scene;
 inspectState={case:c,box:currentQualBox(el,c),scene,view:DATA.lookup[scene][c.name],method,mode:el.dataset.viewMode||'full',zoom:1,original:false};
 renderInspect(true);
}
compareDialog.querySelectorAll('[data-inspect-method]').forEach(b=>b.onclick=()=>{inspectState.method=b.dataset.inspectMethod;renderInspect(false);});
compareDialog.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{inspectState.original=b.dataset.zoom==='original';inspectState.zoom=inspectState.original?1:+b.dataset.zoom;applyInspectZoom(true);});
function changeZoom(factor){
 const s=inspectState;if(!s)return;
 const d=inspectDimensions();if(s.original){s.zoom=1/d.fit;s.original=false;}
 s.zoom=Math.max(.25,Math.min(8,s.zoom*factor));applyInspectZoom(false);
}
document.getElementById('zoom-in').onclick=()=>changeZoom(Math.SQRT2);
document.getElementById('zoom-out').onclick=()=>changeZoom(1/Math.SQRT2);
zoomViewport.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(-e.deltaY*.0015));},{passive:false});
let pan=null;
zoomViewport.addEventListener('pointerdown',e=>{if(e.button!==0)return;pan={x:e.clientX,y:e.clientY,left:zoomViewport.scrollLeft,top:zoomViewport.scrollTop};zoomViewport.setPointerCapture(e.pointerId);zoomViewport.classList.add('dragging');});
zoomViewport.addEventListener('pointermove',e=>{if(!pan)return;zoomViewport.scrollLeft=pan.left-(e.clientX-pan.x);zoomViewport.scrollTop=pan.top-(e.clientY-pan.y);});
function stopPan(){pan=null;zoomViewport.classList.remove('dragging');}
zoomViewport.addEventListener('pointerup',stopPan);zoomViewport.addEventListener('pointercancel',stopPan);
zoomImage.addEventListener('dragstart',e=>e.preventDefault());
document.getElementById('compare-close').onclick=()=>compareDialog.close();
compareDialog.addEventListener('close',stopPan);
document.addEventListener('keydown',e=>{if(!compareDialog.open)return;if(e.key==='+'||e.key==='='){e.preventDefault();changeZoom(Math.SQRT2);}else if(e.key==='-'){e.preventDefault();changeZoom(1/Math.SQRT2);}else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const methods=['gt','gs','q','uf'];inspectState.method=methods[(methods.indexOf(inspectState.method)+(e.key==='ArrowLeft'?3:1))%4];renderInspect(false);}});
window.addEventListener('resize',()=>{if(compareDialog.open)applyInspectZoom(true);});
window.DECK.openComparison=openComparison;

