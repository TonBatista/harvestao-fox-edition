import {canelaMotion} from './canela04.js';
import {boundAnimal} from './visibility-budget.js';
import * as T from './three.module.js';
import {horseLook} from './horse-look.js?v=0.61.24';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

export const HORSE_REIN_BITS=Object.freeze(['ANCORA_REDEAS_D','ANCORA_REDEAS_E']);
const files={horse:'Canela08.glb?v=626b',cow:'Vaca_Magnific_Cauda_Centro.glb',carcara:'Vila_Santa_Cruz_Ave_Leve.glb',bull:'Boi_Magnific_Rig.glb',sheep:'Ovelha_Magnific_Tosa.glb',hedgehog:'Ourico_Magnific_Rig.glb'};
const shared=new Map();
function source(kind){
 if(!shared.has(kind))shared.set(kind,new GLTFLoader().loadAsync(new URL(files[kind],import.meta.url).href));
 return shared.get(kind);
}
// Share materials and geometry, but never share a pose across animals.
function instance({scene,animations},kind){
 const model=scene.clone(true),nodes=new Map();
 function pair(a,b){nodes.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]))}
 pair(scene,model);
 let skins=0;
 for(const [a,b] of nodes)if(a.isSkinnedMesh){
  skins++;
  b.skeleton=new T.Skeleton(a.skeleton.bones.map(o=>nodes.get(o)),a.skeleton.boneInverses);
  b.bind(b.skeleton,a.bindMatrix);b.geometry.userData.shared=true;
  b.frustumCulled=false;b.castShadow=b.receiveShadow=true;
 }
 boundAnimal(model);
 const mixer=new T.AnimationMixer(model),actions=new Map();
 for(const clip of animations){
  const key=clip.name.split(' | ').pop().split('_')[0];
  const a=mixer.clipAction(clip);a.paused=true;actions.set(key,a);
 }
 const keys={horse:['Passo','Repouso','Beber'],cow:['Idle','Caminhada','Deitar e levantar'],carcara:['01','02','03'],bull:['Idle','Walk','Comer','Descansar'],sheep:['Idle','Walk','Comer','Descansar'],hedgehog:['Idle','Walk','Comer','Descansar','Enrolar']};
 if(!skins||!keys[kind].every(k=>actions.has(k)))throw Error('Modelo incompleto');
 let current;
 function sample(name,phase){
  const action=actions.get(name);
  if(action!==current){current?.stop();current=action.play()}
  action.time=Math.min(.99999,Math.max(0,phase))*action.getClip().duration;
  mixer.update(0);
 }
 model.name='visual-'+kind;
 return {model,sample};
}
function visual(root,kind,old,install,load=source){
 let art,started=false,disposed=false;
 async function request(){
  if(started||disposed)return;
  started=true;
  try{
   const data=await load(kind);
   if(disposed)return;
   const next=instance(data,kind);
   const animate=install(next);
   root.add(next.model);
   for(const child of old)child.visible=false;
   art={...next,animate};
  }catch(error){console.warn('Mantendo o visual original de '+kind,error)}
 }
 return {request,get model(){return art?.model},
  update(...args){if(art)art.animate(...args);else if(!started&&typeof window!=='undefined')request()},
  dispose(){disposed=true;art?.model.traverse(o=>o.skeleton?.dispose());art?.model.removeFromParent();art=null}
 }
}
export function horseVisual(root,head,load,appearance=()=>null,gear=true){
 return visual(root,'horse',root.children.filter(c=>c.isSkinnedMesh),({model,sample})=>{
  const get=n=>{const b=model.getObjectByName(n);if(!b)throw Error(n);return b};
  const neck=get('pescoco'),legs=['FR_D','TR_D','FR_E','TR_E'].map(n=>get('coxa_'+n));
  const anchors=HORSE_REIN_BITS.map(get);
  const bones=[neck,...legs],base=bones.map(b=>b.quaternion.clone());
  if(model.getObjectByName('Canela')?.geometry.attributes._part){
   const animate=canelaMotion(model,sample,appearance,gear);
   head.reinAnchors=anchors;
   const old=root.getObjectByName('sela-do-cavalo');if(old)old.visible=false;
   model.userData.canela04=true;
   return animate;
  }
  model.scale.setScalar(1.05);model.position.z=-.075;
  const look=horseLook(model);look(appearance());
  let phase=0;
  sample('Repouso',0);
  head.reinAnchors=anchors;
  return (dt,time,gait,motion,style)=>{
   look(appearance());
   bones.forEach((b,i)=>b.quaternion.copy(base[i]));
   const lower=gait?.lower||0;
   if(lower>0){
    const at=gait.stage==='raise'?1-.27*lower:gait.stage==='sip'?.27+.45*Math.min(1,gait.time/4.5):.27*lower;
    sample('Beber',at);
   }else if(motion.moving||gait?.moving){
    phase=(phase+1+dt*(motion.reverse?-1.15:motion.mounted?1.95:gait?.walking?.88:1.4))%1;
    sample('Passo',phase);
   }else sample('Repouso',time%3/3);
   bones.forEach((b,i)=>base[i].copy(b.quaternion));
   neck.rotateX(lower*(.36+.012*(gait?.sip||0))+style.head*.5);
   legs.forEach((b,i)=>b.rotateX(style.legs[i]*.76));
  };
 },load);
}
// Grade only the light, golden coat in linear RGB. The darker spots and
// redder muzzle stay outside the mask. Materials are shared across clones.
const graded=new WeakSet();
export function whiteCoat(material){
 if(graded.has(material))return;
 graded.add(material);
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec3 coat = diffuseColor.rgb;
   float cream = smoothstep(.23,.49,coat.g)*smoothstep(.065,.23,coat.b)
               * (1.0-smoothstep(.38,.53,coat.r-coat.g));
   diffuseColor.rgb = mix(coat, min(vec3(1.),coat.r*vec3(.99,1.,1.05)), cream);
  `);
 };
 material.customProgramCacheKey=()=> 'vaca-pelagem-1';
 material.needsUpdate=true;
}
export function cowVisual(root,load,compact=false){
 return visual(root,'cow',root.children.filter(c=>c.isSkinnedMesh),({model,sample})=>{
  model.scale.setScalar(.93*.85*(compact?1:1.5));
  model.position.y=compact?0:-.003;
  model.traverse(o=>{if(o.isSkinnedMesh)whiteCoat(o.material)});
  sample('Idle',0);
  let rest=0,still=0,clock=0;
  return (dt,walking=false,seed=0)=>{
   dt=Math.min(.1,dt);clock+=dt;
   still=walking?0:still+dt;
   if(still>12+seed%6&&!rest)rest=.001;
   if(rest){
    if(walking)rest=Math.max(0,rest-dt*2);
    else rest+=dt/3.38;
    if(rest>=1){rest=still=0}
    sample('Deitar e levantar',rest);
   }else if(walking)sample('Caminhada',clock%1.12/1.12);
   else sample('Idle',(clock+seed)%2.71/2.71);
  };
 },load);
}
export function birdVisual(root,load){
 return visual(root,'carcara',[...root.children],({model,sample})=>{
  model.scale.setScalar(.29);
  let open=0,beat=0,last;
  sample('01',0);
  return (time,flying)=>{
   const dt=last===undefined?0:Math.min(.15,Math.max(0,time-last));last=time;
   if(flying&&open<1){open=Math.min(1,open+dt*3);sample('01',open)}
   else if(flying||beat){
    beat+=dt*1.85;
    if(beat>=1)beat=flying?beat%1:0;
    sample('02',beat);
   }else{open=Math.max(0,open-dt*2.5);sample('03',1-open)}
   model.position.y=.025*(1-open);
  };
 },load);
}

// One in-place gait per independent animal. World/path logic owns all translation.
export function farmAnimalVisual(root,kind,load,compact=false){
 let sheared=false,applyWool=()=>{};
 const art=visual(root,kind,root.children.filter(c=>c.isSkinnedMesh),({model,sample})=>{
  if(kind==='sheep'){
   const wool=model.getObjectByName('Ovelha_La');
   if(!wool)throw Error('Lã removível ausente');
   applyWool=()=>{wool.visible=!sheared};applyWool();
  }
  const scale=kind==='bull'?(compact?.82:1.10):(compact?.90:1.12);
  const stride=(kind==='bull'?1.60033:1.0504)*scale*.2;
  model.scale.setScalar(scale);model.position.y=0;
  let clock=0,phase=0,still=0,rest=0;
  sample('Idle',0);
  return (dt=0,walking=false,seed=0,distance)=>{
   dt=Math.min(.1,Math.max(0,dt));clock+=dt;
   if(walking){still=rest=0;phase=(phase+(Number.isFinite(distance)?Math.max(0,distance)/stride:dt*.75))%1;sample('Walk',phase);return}
   still+=dt;
   if(still>11+seed%5){rest+=dt/4.17;if(rest>=1){rest=still=0}sample('Descansar',rest)}
   else sample('Idle',(clock+seed*.18)%3/3);
  };
 },load);
 art.setSheared=value=>{sheared=!!value;applyWool()};return art;
}
export function hedgehogVisual(root,load){
 return visual(root,'hedgehog',[...root.children],({model,sample})=>{
  const scale=1.5;model.scale.setScalar(scale);
  let phase=0,clock=0;sample('Idle',0);
  return (dt=0,distance=0)=>{
   clock+=Math.min(.1,Math.max(0,dt));
   if(distance>1e-6){phase=(phase+distance/(.128*scale))%1;sample('Walk',phase)}
   else sample('Idle',clock%3/3);
  };
 },load);
}
