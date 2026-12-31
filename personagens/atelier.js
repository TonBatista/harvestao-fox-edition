import {traje,trajes} from './estacoes.mjs';
import {TEST_PLAYER,TEST_NPCS,PILOT_IDS,pilotDefault,pilotColors} from './interaction-pilot.mjs?v=0.60.25';
import { RESIDENT_GROUPS, RESIDENTS, residentLook } from './resident-catalog.mjs';
import {originalLook} from './original.mjs';
import {createCharacterRig} from './character-rig.mjs?v=626';
import {createHistory} from './editor-history.mjs';
import {optionArt} from './editor-options.mjs';
import {normalizeLook,encodeLook,decodeLook} from './character-look.mjs';
import * as T from './three/three.module.js';
import {softCanvas} from './soft-canvas.js?v=4';
import {GLTFLoader} from './three/vendor/GLTFLoader.js';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
let canvas=$('#scene');const loading=$('#loading');
const gameMode=new URLSearchParams(location.search).get('jogo')==='1';
document.body.classList.toggle('integrado',gameMode);
const PREVIEW_KEY=gameMode?TEST_PLAYER:'harvestao-personagens-preview-v1';
const gameResidents=gameMode?RESIDENTS.filter(r=>PILOT_IDS.includes(r.id)):RESIDENTS;
const officialLook=(id,edits={})=>gameMode?normalizeLook(edits[id]??pilotDefault(id)):residentLook(id,edits);
$('#go-game').hidden=gameMode;$('#back-game').hidden=!gameMode||parent===window;
$('#back-game').onclick=()=>parent.postMessage({type:'harvestao-pilot-close'},location.origin);
if(gameMode){$('.tag').textContent='Seu visual no vale';$('.utilities').hidden=true;}
let restored;
try{restored=decodeLook(JSON.parse(localStorage.getItem(PREVIEW_KEY)));}catch{}
const settings=restored||normalizeLook();
const RESIDENT_KEY=gameMode?TEST_NPCS:'harvestao-npcs-v1';
let editing='',player=normalizeLook(settings),edits={};
try{
 const stored=JSON.parse(localStorage.getItem(RESIDENT_KEY));
 if(stored?.version===1)for(const {id} of gameResidents)if(stored.looks?.[id])edits[id]=normalizeLook(stored.looks[id]);
}catch{}
const history=createHistory();history.select('',settings);
const dialog=$('#resident-picker');
const search=$('#resident-search');
let previousResident='cidinha';
const portraitURL=p=>'url("retratos/'+p.file+'")';
function setPortrait(node,p){
 node.style.backgroundImage=portraitURL(p);node.style.backgroundSize=p.cols*100+'% '+p.rows*100+'%';
 node.style.backgroundPosition=p.col/Math.max(1,p.cols-1)*100+'% '+p.row/Math.max(1,p.rows-1)*100+'%';
}
const searchKey=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
for(const {label,residents} of RESIDENT_GROUPS){
 if(gameMode&&!residents.some(r=>PILOT_IDS.includes(r.id)))continue;
 const group=document.createElement('section');group.className='resident-group';
 const heading=document.createElement('h3');heading.textContent=label;
 const grid=document.createElement('div');grid.className='resident-grid';
 group.append(heading,grid);
 for(const {name,id,portrait} of residents){
  if(gameMode&&!PILOT_IDS.includes(id))continue;
  const button=document.createElement('button');button.type='button';button.className='resident-card';button.dataset.residentId=id;
  button.dataset.search=searchKey(name);
  const image=document.createElement('span');image.className='portrait';image.setAttribute('aria-hidden','true');setPortrait(image,portrait);
  const title=document.createElement('span');title.textContent=name;
  button.append(image,title);grid.append(button);button.onclick=()=>{dialog.close();changeResident(id);$('#show-residents').focus({preventScroll:true});};
 }
 $('#resident-cards').append(group);
}
function filterResidents(){
 const q=searchKey(search.value);let visible=0;
 for(const group of $$('.resident-group')){
  let n=0;for(const b of group.querySelectorAll('.resident-card')){b.hidden=!b.dataset.search.includes(q);n+=!b.hidden;}
  group.hidden=!n;visible+=n;
 }
 $('#empty-residents').hidden=visible>0;
}
search.oninput=filterResidents;
$('#close-picker').onclick=()=>dialog.close();
function openResidents(){
 search.value='';filterResidents();pressed($$('.resident-card'),b=>b.dataset.residentId===(editing||previousResident));
 if(!dialog.open)dialog.showModal();
 // Keep the portraits in view on mobile rather than opening the keyboard.
 $('#close-picker').focus({preventScroll:true});
}
$('#show-residents').onclick=$('#change-resident').onclick=openResidents;
$('#show-player').onclick=()=>{if(editing)changeResident('');};
const tabs=$$('[data-tab]');
function showTab(id,{focus=false}={}){
 for(const tab of tabs){const selected=tab.dataset.tab===id;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
  $('#panel-'+tab.dataset.tab).hidden=!selected;if(selected&&focus)tab.focus();
 }
}
tabs.forEach((tab,i)=>{
 tab.onclick=()=>showTab(tab.dataset.tab);
 tab.onkeydown=e=>{
  const current=tabs.filter(t=>t.getClientRects().length), at=current.indexOf(tab),n=current.length,key=e.key;const j=key==='ArrowRight'?(at+1)%n:key==='ArrowLeft'?(at+n-1)%n:key==='Home'?0:key==='End'?n-1:-1;
  if(j>=0){e.preventDefault();showTab(current[j].dataset.tab,{focus:true});}
 };
});
for(const b of $$('[data-extra]'))b.onclick=()=>{
 const id=b.dataset.extra;pressed($$('[data-extra]'),n=>n===b);for(const p of $$('[data-extra-panel]'))p.hidden=p.dataset.extraPanel!==id;
};
for(const group of $$('[data-options]')){
 const field=$('#'+group.dataset.options);
 for(const option of field.options){
  const b=document.createElement('button');b.type='button';b.dataset.choice=option.value;b.setAttribute('aria-pressed','false');
  const thumb=document.createElement('span');thumb.className='thumb';thumb.setAttribute('aria-hidden','true');thumb.innerHTML=optionArt(field.id,option.value);
  const label=document.createElement('span');label.textContent=option.text;b.append(thumb,label);group.append(b);
  b.onclick=()=>{if(field.value!==option.value){field.value=option.value;field.dispatchEvent(new Event('change'));}};
 }
}
function persist(){
 if(editing)edits[editing]=normalizeLook(settings);else player=normalizeLook(settings);
 try{
  if(editing)localStorage.setItem(RESIDENT_KEY,JSON.stringify({version:1,looks:edits}));
  else localStorage.setItem(PREVIEW_KEY,JSON.stringify(encodeLook(settings)));
 }catch{}
}
let residentGeneration=0,restoreAction=null;
const scene=new T.Scene();scene.background=new T.Color('#a2af88');scene.fog=new T.Fog('#a2af88',8,16);
const camera=new T.PerspectiveCamera(35,1,.08,55);
let renderer,cpu=null;
try{
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.20;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
}catch(error){const c=canvas.cloneNode(false);canvas.replaceWith(c);canvas=c;cpu=softCanvas(canvas);renderer=cpu;}
const light=new T.HemisphereLight('#fff0d2','#5e6c4d',2.15);scene.add(light);
const key=new T.DirectionalLight('#ffddbd',2.65);key.position.set(-2.5,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=key.shadow.camera.bottom=-5;key.shadow.camera.right=key.shadow.camera.top=5;key.shadow.normalBias=.02;scene.add(key);
const rim=new T.DirectionalLight('#e3e8c7',1.1);rim.position.set(3,2,-4);scene.add(rim);
const mat=(color,roughness=.89)=>new T.MeshStandardMaterial({color,roughness});
const flat=new T.Mesh(new T.PlaneGeometry(200,200),mat('#9daa83'));flat.rotation.x=-Math.PI/2;flat.position.y=-.18;flat.receiveShadow=true;scene.add(flat);
const stages=new T.Group();scene.add(stages);
const topMat=mat('#948a66'),edgeMat=mat('#6f6a50'),ringMat=mat('#ccc296');
const seat=new T.Mesh(new T.CylinderGeometry(.23,.26,.94,12),mat('#94725a'));seat.position.y=.47;seat.visible=false;seat.castShadow=true;scene.add(seat);
let count=1,action='idle',since=0,source,avatars=[],targetYaw=.23,yaw=.23,tilt=.16,dist=3.33,drag=null;
const {makeAvatar,animatePreview:animateAvatar}=createCharacterRig(T,GLTFLoader);
function avatar(opts,phase=0){const model=makeAvatar(source,opts,phase);scene.add(model.root);return model;}
const naturalHair={M:'#633824',F:'#b07d41'};
let changedHair=Boolean(restored&&restored.colors.hair!==naturalHair[restored.face]);
function clearLayout(){
 while(stages.children.length){const n=stages.children.at(-1);if(n.isMesh)n.geometry.dispose();stages.remove(n);}
 for(const a of avatars)a.dispose();
 avatars=[];
}
function dais(x,z){
 for(const [r,h,y,m] of [[.61,.16,-.09,edgeMat],[.592,.043,-.017,topMat],[.593,.006,.006,ringMat],[.563,.010,.010,topMat]]){
  const n=new T.Mesh(new T.CylinderGeometry(r,r+.014,h,64),m);n.position.set(x,y,z);n.receiveShadow=true;stages.add(n);
 }
}
function layout(n){
 count=n;clearLayout();const main=avatar(settings);main.root.rotation.y=.13;avatars.push(main);dais(0,0);
 const other=RESIDENTS.filter(r=>r.id!==editing);
 for(let i=0;i<n-1;i++){
  const r=other[[0,1,8,11,15,16,20,24][i]%other.length];
  const a=avatar(residentLook(r.id,edits),i*.95),row=i<4?0:1,x=[-2.43,-1.18,1.18,2.43][i%4],z=row?-2.30:-.93;
  a.root.position.set(x,0,z);a.root.userData.npc=true;a.root.userData.baseYaw=(x<0?.32:-.32);dais(x,z);avatars.push(a);
 }
 seat.visible=action==='ride';resetView();
}
function resetView(){targetYaw=yaw=count===1?.23:.065;tilt=count===1?.16:.31;dist=count===1?3.33*Math.max(1,.67/camera.aspect):(count===5?8.2:9.8)*Math.max(1,.94/camera.aspect);}
function pressed(nodes,match){for(const n of nodes)n.setAttribute('aria-pressed',String(match(n)));}
const wardrobeFields=[['body-shape','shape'],['outfit','outfit'],['hat','hat'],['accessory','accessory'],['hair-style','hair'],['beard','beard'],['glasses','glasses'],['trim','trim'],['fabric','fabric']];
function refresh(save=true,key=null){avatars[0]?.apply(settings);
 if(save&&history.record(settings,key))persist();
 $('#undo').disabled=!history.canUndo;$('#redo').disabled=!history.canRedo;
 const fixed=settings.outfit==='original';
 $('#fixed-cut').hidden=!fixed;
 $('#fit').hidden=fixed;
 $('#accessory').closest('.choice').hidden=fixed;
 $('#season-box').hidden=!!editing;
 pressed($$('#seasons button'),n=>n.textContent===trajes[settings.season-1]);
 $('#field-custom').hidden=settings.outfit!=='field';
 $('#collar-out').value=settings.collar<.12?'Aberta':settings.collar>.88?'Fechada':settings.collar===.5?'Padrão':Math.round(settings.collar*100)+'%';
 $('#scale-out').value=Math.round(settings.scale*100)+'%';
 $('#silhouette-controls').hidden=settings.shape==='Classic';$('#silhouette-out').value=Math.round(settings.silhouette*100)+'%';
 $('#sleeve-out').value=settings.sleeve>.94?'Curta':settings.sleeve<.06?'Comprida':Math.round(settings.sleeve*100)+'%';
 $('#pants-out').value=settings.pants>.94?'Bermuda':settings.pants<.06?'Comprida':Math.round(settings.pants*100)+'%';
 $('#hat-dye').hidden=settings.hat==='none';$('#beard-dye').hidden=settings.beard==='none';$('#accessory-dye').hidden=!fixed&&settings.accessory==='none';
 for(const [id,key] of wardrobeFields)pressed($$('[data-options="'+id+'"] [data-choice]'),n=>n.dataset.choice===settings[key]);
}
function vestir(i){
 const next=traje(i,settings.face);
 Object.assign(settings,{...next,colors:{...settings.colors,...next.colors}});
 loadControls(true);
}
trajes.forEach((name,i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;b.style.minHeight='42px';
 b.onclick=()=>vestir(i);$('#seasons').append(b);
});
for(const btn of $$('[data-face]'))btn.onclick=()=>{
 settings.face=btn.dataset.face;
 if(!changedHair){settings.colors.hair=naturalHair[settings.face];$('[data-color=hair]').value=settings.colors.hair;}
 pressed($$('[data-face]'),x=>x===btn);refresh();
};
for(const [id,key] of wardrobeFields)$('#'+id).onchange=event=>{settings[key]=event.target.value;
 if(key==='outfit')delete settings.season;
 if(key==='outfit'&&settings.outfit==='original'){
  const p=originalLook(settings.face);Object.assign(settings,{...p,colors:{...settings.colors,...p.colors}});changedHair=false;loadControls(true);return;
 }
 refresh();};
function continuous(input,id,callback){
 input.addEventListener('input',()=>{callback();refresh(true,id);});
 for(const type of ['change','blur','pointerup','pointercancel','keyup'])input.addEventListener(type,()=>history.settle());
}
for(const id of ['sleeve','pants','silhouette','scale','collar']){const input=$('#'+id);continuous(input,id,()=>settings[id]=input.value/100);}
for(const input of $$('[data-color]'))continuous(input,'dye:'+input.dataset.color,()=>{
 settings.colors[input.dataset.color]=input.value;if(input.dataset.color==='hair')changedHair=true;
});
for(const btn of $$('[data-count]'))btn.onclick=()=>{if(source){layout(Number(btn.dataset.count));pressed($$('[data-count]'),x=>x===btn);}};
for(const btn of $$('[data-motion]'))btn.onclick=()=>{action=btn.dataset.motion;since=performance.now()/1000;seat.visible=action==='ride';pressed($$('[data-motion]'),x=>x===btn);};
function loadControls(save=false){
 for(const [id,k] of wardrobeFields)$('#'+id).value=settings[k];
 for(const id of ['sleeve','pants','silhouette','scale','collar'])$('#'+id).value=Math.round(settings[id]*100);
 for(const input of $$('[data-color]'))input.value=settings.colors[input.dataset.color];
 pressed($$('[data-face]'),b=>b.dataset.face===settings.face);
 refresh(save);
}
function changeResident(id){
 const selected=gameResidents.find(r=>r.id===id);editing=selected?.id??'';
 if(selected)previousResident=id;
 Object.assign(settings,editing?officialLook(editing,edits):normalizeLook(player));
 changedHair=!!editing||settings.colors.hair!==naturalHair[settings.face];history.select(editing,settings);
 $('#resident-reference').hidden=$('#change-resident').hidden=!selected;
 $('#current-character').textContent=selected?.name||'Meu personagem';
 $('#character-kind').textContent=selected?'MORADOR':'PROVADOR';
 $('#show-player').setAttribute('aria-pressed',String(!selected));$('#show-residents').setAttribute('aria-pressed',String(!!selected));
 if(selected){const node=$('#resident-picture');setPortrait(node,selected.portrait);node.setAttribute('aria-label','Retrato original de '+selected.name);}
 if(source&&count!==1){layout(1);pressed($$('[data-count]'),b=>b.dataset.count==='1');}
 loadControls();
 document.body.classList.toggle('pilot-npc',!!(selected&&gameMode));
 if(selected&&gameMode&&['body','extras'].some(key=>$('#tab-'+key).getAttribute('aria-selected')==='true'))showTab('outfit');
 if(gameMode){
  const ticket=++residentGeneration;
  if(source&&selected){
   if(!restoreAction)restoreAction=action;action='idle';seat.visible=false;pressed($$('[data-motion]'),b=>b.dataset.motion==='idle');
   loading.hidden=false;loading.textContent='Carregando o morador…';
   import('../revisao/resident-models.js?v=0.60.25').then(({instantiate})=>instantiate(selected.id,pilotColors(selected.id,settings))).then(v=>{
    if(ticket!==residentGeneration){v.dispose();return;}
    clearLayout();v.root.scale.setScalar(v.root.scale.x/.82);v.root.visible=true;scene.add(v.root);dais(0,0);
    v.isPilot=true;v.apply=look=>v.applyColors(pilotColors(selected.id,look));v.apply(settings);avatars.push(v);resetView();loading.hidden=true;
   }).catch(e=>{if(ticket===residentGeneration){loading.hidden=true;layout(1);$('#look-status').textContent='Não deu para abrir este modelo refinado. O jogo não foi alterado.';}console.warn(e);});
  }else if(source){if(restoreAction){action=restoreAction;restoreAction=null;pressed($$('[data-motion]'),b=>b.dataset.motion===action);}layout(1);loading.hidden=true;}
 }
 $('#look-status').textContent=selected?'Salvo só para '+selected.name+' nesta prévia.':'Salvo neste navegador. Não altera o jogo.';
}
function restoreSnapshot(next,note){
 if(!next)return;
 Object.assign(settings,next);changedHair=!!editing||settings.colors.hair!==naturalHair[settings.face];
 persist();loadControls();$('#look-status').textContent=note;
}
$('#undo').onclick=()=>restoreSnapshot(history.undo(),'Último ajuste desfeito.');
$('#redo').onclick=()=>restoreSnapshot(history.redo(),'Ajuste reaplicado.');
$('#reset-look').onclick=()=>{
 Object.assign(settings,editing?officialLook(editing):normalizeLook());changedHair=!!editing;
 loadControls(true);$('#look-status').textContent='Visual original restaurado. Você pode desfazer.';
};
function download(data,name){
 const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
$('#download-village').onclick=()=>{
 download({version:1,residents:Object.fromEntries(RESIDENTS.map(n=>[n.id,encodeLook(residentLook(n.id,edits))]))},'santa-cruz-elenco.json');
 $('#look-status').textContent='Visuais de '+RESIDENTS.length+' moradores preparados.';
};
$('#download-look').onclick=()=>{
 download(encodeLook(settings),editing?'santa-cruz-'+editing+'.json':'santa-cruz-personagem.json');
 $('#look-status').textContent='Arquivo do visual preparado.';
};
$('#import-look').onchange=async event=>{
 try{
  const file=event.target.files[0];if(!file)return;
  if(file.size>16_384)throw Error('Excessive size');
  Object.assign(settings,decodeLook(JSON.parse(await file.text())));
  changedHair=true;loadControls(true);$('#look-status').textContent='Visual carregado na prévia.';
 }catch{$('#look-status').textContent='Não consegui carregar esse visual. Use um JSON salvo aqui.';}
 finally{event.target.value='';}
};
loadControls();
$('#reset-view').onclick=resetView;
const zoomBy=f=>{dist=T.MathUtils.clamp(dist*f,2.05,15);};
$('#zoom-in').onclick=()=>zoomBy(.83);
$('#zoom-out').onclick=()=>zoomBy(1.20);
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};};
canvas.onpointermove=e=>{if(!drag)return;targetYaw-=(e.clientX-drag.x)*.009;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag.y)*.004,-.02,.72);drag={x:e.clientX,y:e.clientY};};
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;};
canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.0015));},{passive:false});
const resize=new ResizeObserver(()=>{const {width:w,height:h}=canvas.getBoundingClientRect();if(cpu)cpu.size(w,h);else renderer.setSize(w,h,false);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();if(count>1&&camera.aspect<1)dist=Math.max(dist,(count===5?7.5:8.5)/camera.aspect);});resize.observe(canvas);
let frames=0,sampleStart=performance.now(),lastDraw=0;function loop(ms){
 requestAnimationFrame(loop);if(!source||document.hidden||cpu&&ms-lastDraw<65)return;lastDraw=ms;
 const t=ms/1000;for(const a of avatars){if(a.isPilot){a.update(a.lastTime?Math.min(.075,t-a.lastTime):0,action==='walk'?1.2:action==='run'?1.7:0,.14);a.lastTime=t;}else animateAvatar(a,t,action,t-since);}
 yaw+=(targetYaw-yaw)*.17;const y=count===1?(action==='ride'?1.18:.89):.53,z=count===1?0:-.66;
 camera.position.set(Math.sin(yaw)*dist, y+Math.sin(tilt)*dist,z+Math.cos(yaw)*Math.cos(tilt)*dist);camera.lookAt(0,y,z);
 if(cpu){const simple=avatars.map(a=>a.isPilot?{...a,phase:0}:a);cpu.render(simple,camera,action==='ride');}else renderer.render(scene,camera);frames++;
 if(ms-sampleStart>1050){const fps=Math.round(1000*frames/(ms-sampleStart));$('#metrics').textContent=`${count} ${count===1?'avatar':'avatares'} · ${fps} FPS · ${Math.round(renderer.info.render.triangles/1000)} mil tri.${cpu?' · modo leve':''}`;sampleStart=ms;frames=0;}
}
try{source=(await new GLTFLoader().loadAsync('avatar-modular.glb?v=6')).scene;layout(1);loading.hidden=true;if(gameMode&&editing)changeResident(editing);window.atelierQA={get avatars(){return avatars},get settings(){return settings},get count(){return count},get editing(){return editing},renderer};requestAnimationFrame(loop);}
catch(error){loading.textContent='Não consegui carregar o avatar. Atualize a página para tentar novamente.';console.error(error);}
