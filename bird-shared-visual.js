import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

export const BIRD_MORPHS=Object.freeze({
 canario:'Canario',tucano:'Tucano',pardal:'Pardal',corruira:'Corruira',corujinha:'Coruja',
 urutau:'Urutau',bemtevi:'Bemtevi',sabia:'Sabia',rolinha:'Rolinha',joaobarro:'JoaoBarro',sanhaco:'Sanhaco',
 coruja:'Buraqueira',garca:'Garca',martim:'Martim',ticotico:'TicoTico',carcara:'Carcara',beijaflor:'BeijaFlor',
 picapau:'PicaPau',queroquero:'QueroQuero',gull:'Gaivota'
});
const FILE='Vila_Santa_Cruz_Aves_Unificadas.glb';
let sharedSource;
const materialCache=new Map();
function loadShared(){
 if(!sharedSource)sharedSource=new GLTFLoader().loadAsync(new URL(FILE+'?v=0.61.12',import.meta.url).href).catch(e=>{sharedSource=null;throw e});
 return sharedSource;
}
async function palette(base,key){
 if(key==='Canario')return base;
 if(!materialCache.has(key))materialCache.set(key,(async()=>{
  const tex=await new T.TextureLoader().loadAsync(new URL('./bird-palettes/Paleta_'+key+'.webp?v=0.61.12',import.meta.url).href);
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
  const m=base.clone();m.map=tex;m.needsUpdate=true;m.name='Ave-Paleta-'+key;return m;
 })().catch(e=>{materialCache.delete(key);throw e}));
 return materialCache.get(key);
}
// Offsets use Blender rest-space coordinates (x, forward -y, z up). The
// skeleton is identical for every morph; compensation moves the virtual pivot
// during rotation without changing the common inverse-bind matrices.
const overrides={
 urutau:{Cabeca:[0,.08,.22],Asa_E:[.06,.17,.18],Asa_D:[-.06,.17,.18],Pata_E:[0,0,-.035],Pata_D:[0,0,-.035]},
 coruja:{Cabeca:[0,0,.11],Asa_E:[0,.175,.07],Asa_D:[0,.175,.07],Pata_E:[0,0,.125],Pata_D:[0,0,.125]},
 garca:{Cabeca:[0,-.02,.71],Asa_E:[.07,.05,.29],Asa_D:[-.07,.05,.29],Pata_E:[0,0,.505],Pata_D:[0,0,.505]},
 martim:{Asa_E:[0,.13,-.05],Asa_D:[0,.13,-.05]},
 carcara:{Cabeca:[0,0,.13],Asa_E:[-.02,.06,.17],Asa_D:[.02,.06,.17],Pata_E:[0,0,.125],Pata_D:[0,0,.125]},
 beijaflor:{Asa_E:[.08,.06,-.07],Asa_D:[-.08,.06,-.07]},
 picapau:{Asa_E:[.065,.18,.10],Asa_D:[-.065,.18,.10],Cabeca:[0,0,.07]},
 queroquero:{Cabeca:[0,0,.19],Asa_E:[.01,.04,.14],Asa_D:[-.01,.04,.14],Pata_E:[0,0,.195],Pata_D:[0,0,.195]},
 gull:{Asa_E:[-.01,.03,.09],Asa_D:[.01,.03,.09],Pata_E:[0,0,.045],Pata_D:[0,0,.045]}
};
function cloneSkinned(data,id,mat,dayMat){
 const map=new Map(),model=data.scene.clone(true);
 const pair=(a,b)=>{map.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]))};
 pair(data.scene,model);let mesh;
 for(const [a,b] of map)if(a.isSkinnedMesh){
  if(mesh)throw Error('Esperada apenas uma malha compartilhada');
  mesh=b;
  mesh.skeleton=new T.Skeleton(a.skeleton.bones.map(x=>map.get(x)),a.skeleton.boneInverses);
  mesh.bind(mesh.skeleton,a.bindMatrix);mesh.geometry.userData.shared=true;mesh.frustumCulled=false;
  mesh.castShadow=mesh.receiveShadow=true;mesh.material=mat;
  mesh.morphTargetInfluences=[...a.morphTargetInfluences];
 }
 if(!mesh)throw Error('Aves: rig ausente');
 const morph=mesh.morphTargetDictionary,weights=mesh.morphTargetInfluences,shape=BIRD_MORPHS[id];
 if(!shape||shape!=='Canario'&&morph[shape]===undefined)throw Error('Aves: espécie sem morph '+id);
 for(const name of ['Asas_Abertas','Cantar','Urutau_Fechado'])if(morph[name]===undefined)throw Error('Aves: corretivo ausente '+name);
 const mixer=new T.AnimationMixer(model),actions=new Map();
 for(const clip of data.animations){const a=mixer.clipAction(clip);a.play();a.paused=true;actions.set(clip.name,a)}
 for(const key of ['Idle','Walk','Peck','Fly'])if(!actions.has(key))throw Error('Aves: ação ausente '+key);
 model.name='visual-ave-'+id;model.userData.birdSpecies=id;model.userData.singleSharedMesh=true;
 const scale=id==='garca'?.43:id==='urutau'?.44:id==='beijaflor'?.44:.47;
 model.scale.setScalar(scale);
 model.updateMatrixWorld(true);
 const adjustments=[];
 for(const [name,offset] of Object.entries(overrides[id]||{})){
  const b=model.getObjectByName(name);if(!b?.isBone)continue;
  const parentQ=b.parent.getWorldQuaternion(new T.Quaternion()).invert();
  const localOffset=new T.Vector3(offset[0],offset[2],-offset[1]).applyQuaternion(parentQ);
  adjustments.push({b,offset:localOffset,restPos:b.position.clone(),restInv:b.quaternion.clone().invert(),scratch:new T.Quaternion(),vec:new T.Vector3()});
 }
 const set=(name,value)=>{const idx=morph[name];if(idx!==undefined)weights[idx]=value};
 let spread=0,last,phase=0;
 function sample(t,flying,night=false,behavior=''){
  const dt=last===undefined?0:Math.min(.15,Math.max(0,t-last));last=t;
  spread=T.MathUtils.clamp(spread+(flying?1:-1)*dt*5,0,1);
  phase=(phase+dt*(id==='beijaflor'?5.8:1.65))%1;
  const ground=['walk','hop','patrol','watchwalk','wade'].includes(behavior)?'Walk':behavior==='peck'||behavior==='tap'?'Peck':'Idle';
  for(const [key,a] of actions){
   const weight=key==='Fly'?spread:key===ground?1-spread:0;
   a.setEffectiveWeight(weight);
   const ph=key==='Fly'?phase:(t*(key==='Walk'?1.5:key==='Peck'?1.0:.50))%1;
   a.time=ph*Math.max(.001,a.getClip().duration-.00001);
  }
  mixer.update(0);
  for(const a of adjustments){
   a.scratch.copy(a.b.quaternion).multiply(a.restInv);
   a.vec.copy(a.offset).applyQuaternion(a.scratch);
   a.b.position.copy(a.restPos).add(a.offset).sub(a.vec);
  }
  weights.fill(0);if(shape!=='Canario')set(shape,1);
  set('Asas_Abertas',spread*(id==='garca'?.62:id==='beijaflor'?.55:1));
  set('Cantar',id==='canario'&&!flying&&t%11>9?.65*Math.max(0,Math.sin(t*7)):0);
  const daytime=id==='urutau'&&!flying&&!night;
  set('Urutau_Fechado',daytime?1:0);mesh.material=daytime&&dayMat?dayMat:mat;
  model.userData.flying=spread>.01;model.userData.camouflaged=daytime;
 }
 return {model,mesh,sample,dispose(){mixer.stopAllAction();mixer.uncacheRoot(model);mesh.skeleton.dispose();model.removeFromParent()}};
}
export function sharedBirdVisual(root,id,{load=loadShared,loadPalette=palette}={}){
 const fallback=[...root.children];let instance,pending,disposed=false;
 async function request(){
  if(disposed)return;
  if(pending)return pending;
  pending=(async()=>{
   try{
    const data=await load();if(disposed)return;
    let base;data.scene.traverse(o=>{if(o.isSkinnedMesh)base=o.material});
    if(!base)throw Error('Aves: material ausente');
    const key=BIRD_MORPHS[id];
    const [mat,dayMat]=await Promise.all([loadPalette(base,key),id==='urutau'?loadPalette(base,'UrutauDia'):null]);
    if(disposed)return;
    instance=cloneSkinned(data,id,mat,dayMat);
    root.add(instance.model);
    // Dispose per-encounter procedural fallback only after the real asset is available.
    for(const child of fallback){child.removeFromParent();child.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()})}
   }catch(error){console.warn('Mantendo ave procedural de '+id,error)}
  })();return pending;
 }
 return {request,get model(){return instance?.model},get mesh(){return instance?.mesh},update(t,flying,night,behavior){
  if(instance)instance.sample(t,flying,night,behavior);else if(!pending&&typeof window!=='undefined')request();
 },dispose(){disposed=true;instance?.dispose();instance=null}};
}
