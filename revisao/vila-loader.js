import curves626 from '../humano.js';
import {legs as sample626} from '../ciclos626.js';
import * as T from '../three.module.js';
import {GLTFLoader} from '../farmer-ton/vendor/GLTFLoader.js';
import {presets} from './vila-presets.js?v=0.60.25';
import {residentPortrait} from '../resident-portraits.js';
export {presets};
export const retrato=id=>residentPortrait(presets[id].name);
const available=new Set(Object.keys(presets));
const norm=n=>n.normalize('NFD').replace(/[\u0300-\u036f_ .]/g,'').toLowerCase();
let source,refs=0,library='./Vila.glb';
// A session uses ONE library. No second skeleton, texture bundle or LOD is fetched.
export function useDistanceMesh(value=true){
 if(refs||source)throw Error('Escolha a malha antes da primeira instância.');
 library=value?'./Vila-Distancia.glb':'./Vila.glb';
}
function load(){
 if(!source)source=new GLTFLoader().loadAsync(new URL(library+"?v=0.60.25",import.meta.url).href)
  .then(({scene})=>scene).catch(err=>{source=null;throw err});
 return source;
}
function select(o,cfg){
 const {slot,variant}=o.userData;
 if(!slot||slot==='base')return true;
 return slot==='accessory'?cfg.accessory.includes(variant):cfg[slot]===variant;
}
export async function instantiate(id,options={}){
 if(!available.has(id))throw Error('ID fora do piloto');
 const base=presets[id],cfg={...base,...options,morph:{...base.morph},colors:{...base.colors,...options.colors},accessory:[...base.accessory]};
 if(options.withoutFishingGear)cfg.accessory=cfg.accessory.filter(k=>k!=='vara');
 if(Object.hasOwn(options,'hat'))cfg.accessory=cfg.accessory.filter(k=>k!=='beret'&&k!=='fita');
 if(cfg.hat)cfg.accessory=cfg.accessory.filter(k=>k!=='laco');
 if(options.hat==='beret')cfg.accessory.push('beret');
 if(cfg.hair!==base.hair)cfg.accessory=cfg.accessory.filter(k=>k!=='laco');
 cfg.morph.Chapeu=(cfg.hat||cfg.accessory.includes('beret'))?1:0;
 const template=await load(),map=new Map();
 function branch(src){
  const o=src.clone(false);map.set(src,o);
  for(const child of src.children)if(select(child,cfg))o.add(branch(child));
  return o;
 }
 const root=branch(template);
 const materials=new Map();
 const color=m=>{
  if(!Object.hasOwn(cfg.colors,m.name))return m;
  if(!materials.has(m)){
   const local=m.clone();local.color.set(cfg.colors[m.name]);
   if(m.name==='Groom'||m.name==='Skin'){local.emissive.copy(local.color);local.emissiveIntensity=.105}
   materials.set(m,local);
  }
  return materials.get(m);
 };
 let skeleton;
 for(const [src,o] of map){

  if(!o.isSkinnedMesh)continue;
  const sk=src.skeleton;
  skeleton??=new T.Skeleton(sk.bones.map(b=>map.get(b)),sk.boneInverses.map(b=>b.clone()));
  if(sk.bones.some((b,i)=>skeleton.bones[i]!==map.get(b)))throw Error('Paleta de ossos incompatível');
  o.skeleton=skeleton;
  o.material=Array.isArray(src.material)?src.material.map(color):color(src.material);
  o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true;
  if(o.morphTargetInfluences){
   o.morphTargetInfluences=src.morphTargetInfluences.slice();
   for(const [name,idx] of Object.entries(o.morphTargetDictionary))o.morphTargetInfluences[idx]=cfg.morph[name]??0;
  }
 }
 if(!skeleton||skeleton.bones.length!==24)throw Error('O piloto requer os 24 ossos do Ateliê');
 map.clear();root.updateMatrixWorld(true);
 const binds=new Map();
 for(const b of skeleton.bones){
  const axis=b.getWorldQuaternion(new T.Quaternion());
  binds.set(norm(b.name),{b,rest:b.quaternion.clone(),axis,inv:axis.clone().invert()});
 }
 const q=new T.Quaternion(),e=new T.Euler();
 // The same conversion as the atelier, from game axes to GLB bind axes.
 function joint(key,x,y=0,z=0){
  const {b,rest,axis,inv}=binds.get(key);
  q.setFromEuler(e.set(x,y,z));b.quaternion.copy(rest).multiply(inv).multiply(q).multiply(axis);
 }
 const targets=Object.entries(curves626).flatMap(([name,keys])=>{
  const j=binds.get(norm(name));
  if(!j||((id==='batista'||id==='emerson')&&/braço|Mão|ombro|cotovelo/i.test(name)))return [];
  return [{...j,keys}];
 });
 const qb=q.clone(),qc=q.clone();
 const state={id,time:0,phase:0,yaw:0};
 const pivot=new T.Group();pivot.name='npc-'+id;pivot.add(root);pivot.scale.setScalar(.82*cfg.scale);
 // Calibrate the floor against the two skinned soles in the bind pose.
 const soles=[],inv=new T.Matrix4(),point=new T.Vector3();
 root.traverse(o=>{
  if(!o.isSkinnedMesh||(o.material?.name!=='Sola'&&o.name!=='Pes_Roda'))return;
  const p=o.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++){
   if(p.getY(i)<.009)soles.push([o,i]);
  }
 });
 function plant(){
  // SkinnedMesh updates bindMatrixInverse only on updateMatrixWorld.
  pivot.updateWorldMatrix(true,false);
  root.updateMatrixWorld(true);
  inv.copy(pivot.matrixWorld).invert();
  let y=Infinity;
  for(const [o,i] of soles){
   o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
   if(point.y<y)y=point.y;
  }
  if(Number.isFinite(y))root.position.y=-y;
 }
// Inputs use the anchor's local clock. Translation, direction and events remain with the scene.
 const roles=['emerson','bianca','monica','nico','dandara','davi'],index=roles.indexOf(id);
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const R=()=>new T.Quaternion();
 const upper=R(),lower=R(),hand=R(),delta=R(),half=R(),sourceDir=v(),destDir=v(),el=v(),reach=v(),pole=v();
 function apply(key,rot){
   const {b,rest,axis,inv}=binds.get(key);
   b.quaternion.copy(rest).multiply(inv).multiply(rot).multiply(axis);
 }
 function solveArm(d,x,y,z,kind,accent){
   const len1=.2441,len2=.17535;
   reach.set(x-.225*d,y-.952,z-.035);
   const len=T.MathUtils.clamp(reach.length(),.152,len1+len2-.001);
   reach.normalize();
   pole.set(d*.76,-1,-.27);
   pole.addScaledVector(reach,-pole.dot(reach)).normalize();
   const along=(len1*len1+len*len-len2*len2)/(2*len);
   el.copy(reach).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,len1*len1-along*along)));
   upper.setFromUnitVectors(sourceDir.set(d*.163,-.179,.031).normalize(),destDir.copy(el).normalize());
   // Minimal twist relative to the upper arm, with the two support joints blending the bend.
   destDir.copy(reach).multiplyScalar(len).sub(el).normalize();
   sourceDir.set(d*.105,-.135,.039).normalize().applyQuaternion(upper);
   lower.setFromUnitVectors(sourceDir,destDir).multiply(upper);
   apply('braco'+d,upper);apply('apoiodoombro'+d,half.identity().slerp(upper,.51));
   delta.copy(upper).invert().multiply(lower);
   apply('antebraco'+d,delta);apply('apoiodocotovelo'+d,half.identity().slerp(delta,.5));
   if(kind==='instrument'||kind==='vara'){
     hand.setFromUnitVectors(sourceDir.set(-.333,.864,.39).normalize(),destDir.set(kind==='vara'?.18:.104,.974,kind==='vara'?.18+accent*.07:.045).normalize());
   }else if(kind==='baqueta'){
     hand.setFromUnitVectors(sourceDir.set(.35,.37,.06).normalize(),destDir.set(.91,.32+accent*.19,-.05).normalize());
   }else{
     sourceDir.set(.671*d,-.742,.12).normalize();
     hand.setFromUnitVectors(sourceDir,destDir.set(-d*.043,.24,.96).normalize());
     // Palm plane faces the partner palm, with fingers together.
     if(kind==='palmas'){
       sourceDir.set(.742*d,.671,0).applyQuaternion(hand);
       sourceDir.addScaledVector(destDir,-sourceDir.dot(destDir)).normalize();
       pole.set(d,0,0);pole.addScaledVector(destDir,-pole.dot(destDir)).normalize();
       hand.premultiply(delta.setFromUnitVectors(sourceDir,pole));
     }
   }
   apply('mao'+d,delta.copy(lower).invert().multiply(hand));
   const grip=kind==='instrument'||kind==='vara'||kind==='baqueta';
   joint('quatrodedos'+d,0,0,grip?-d*.61:-d*.065);
   joint('polegar'+d,grip?-.32:0,0,grip?d*.34:0);
 }
 function special(time,role,m,stride){
  const cap=index>=0&&(role!=='andar'||index===0),fishing=id==='batista'&&!options.withoutFishingGear;
  if(!cap&&!fishing)return;
  const beat=time*2.8+index*1.31,t=Math.sin(beat);
  if(fishing){
    solveArm(1,.323,.729+.017*Math.sin(time*1.75),.317+.018*stride,'vara',Math.sin(time*1.31));
    state.action=m?'com vara':'pesca';return;
  }
  const active=k=>(k+(id==='nico'?1:0))%3===index%3?1:0;
  const k=Math.floor(time/8),u=T.MathUtils.smoothstep(time-8*k,0,.32);
  const ginga=role==='ginga'?1:role==='palmas'?0:T.MathUtils.lerp(active(k-1),active(k),u);
  const master=index===0;
  state.action=master?'berimbau':ginga>.5?'ginga':'palmas';
  const lean=(master ? .016 : .073*ginga)*t;
  joint('pelveetronco',.012+.017*ginga,master?0:.125*t*ginga,lean);
  joint('cabeca',.043+.026*Math.cos(beat*2),-.086*t,-.46*lean);
  if(master){
    solveArm(1,.279,.768+.009*t,.35+.008*stride,'instrument',t);
    solveArm(-1,-.112+.019*t,.741+.027*t,.339+.025*t,'baqueta',t);
    return;
  }
  const spread=.057+.15*(1-Math.cos(beat*2))*.5;
  for(const d of [-1,1]){
    const b=t*d,lift=.41*ginga*Math.max(0,b);
    joint('quadril'+d,-.365*b*ginga-.073-lift*.33,0,d*(.105+.156*ginga)-lean);
    joint('joelho'+d,.139+lift);joint('apoiodojoelho'+d,.0695+lift*.5);
    joint('pe'+d,-.069-lift*.44,0,-d*(.105+.156*ginga));
    solveArm(d,d*T.MathUtils.lerp(spread,.245+.10*b,ginga),T.MathUtils.lerp(.805+.022*t,.79-.113*b,ginga),T.MathUtils.lerp(.36,.307-.067*b,ginga),'palmas',t);
  }
 }
 function update(dt,speed=0,yaw=state.yaw,action=null){
  const role=action?.role??'andar';
  joint('pelveetronco',0);
  for(const d of [-1,1]){joint('mao'+d,0);joint('quatrodedos'+d,0);joint('polegar'+d,0)}
  state.action='andar';
  state.time+=dt;state.yaw=pivot.rotation.y=yaw;
  const m=Math.min(1,Math.abs(speed)/1.65);
  state.phase+=speed*dt*5.6;
  const stride=Math.sin(state.phase)*m;
  root.position.y=0;
  joint('cabeca',.024*Math.sin(state.time*2),-.065*stride,.02*Math.sin(state.time));
  for(const dir of [-1,1]){
   const a=stride*dir,knee=.08+.47*Math.max(0,a);
   joint('quadril'+dir,-.385*a-knee*.29);
   joint('joelho'+dir,knee);joint('apoiodojoelho'+dir,knee*.5);
   joint('pe'+dir,-.3*knee);
   const grip=(id==='batista'&&!options.withoutFishingGear&&dir===1)||id==='emerson';
   const swing=grip?-.11+.1*a:.30*a-.08,elbow=grip?-.25:-.16-.23*Math.max(0,-a);
   joint('braco'+dir,swing,0,-dir*.42);
   joint('apoiodoombro'+dir,swing*.51,0,-dir*.214);
   joint('antebraco'+dir,elbow,0,-dir*.046);
   joint('apoiodocotovelo'+dir,elbow*.5,0,-dir*.023);
  }
  if(m>0){
   const phase=((state.phase/(2*Math.PI))%1+1)%1;
   for(const {b,rest,inv,axis,keys} of targets){
    sample626(q,qb,qc,keys,phase,T.MathUtils.smoothstep(Math.abs(speed),1.8,3.7));
    qc.copy(rest).multiply(inv).multiply(q).multiply(axis);
    b.quaternion.slerp(qc,m);
   }
  }
  special(action?.time??state.time,role,m,stride);
  plant();
 }
 update(0);refs++;
 let disposed=false;
 function dispose(){
  if(disposed)return;
  pivot.removeFromParent();skeleton.dispose();
  for(const mat of materials.values())mat.dispose();
  disposed=true;refs--;
 }
 function applyColors(colors){for(const mat of materials.values())if(Object.hasOwn(colors,mat.name)){mat.color.set(colors[mat.name]);if(mat.name==='Groom'||mat.name==='Skin')mat.emissive.copy(mat.color);}}
 return {root:pivot,state,skeleton,update,dispose,applyColors,solePoints:soles.length};
}

// Explicit teardown for leaving the test environment. Individual NPCs
// never release the meshes or texture sources shared by the others.
export async function unload(){
 if(refs||!source)return false;
 const pending=source,t=await pending;
 if(refs||source!==pending)return false;
 const gpu=new Set();
 t.traverse(o=>{
  if(!o.isMesh)return;
  gpu.add(o.geometry);if(o.skeleton)gpu.add(o.skeleton);
  for(const m of [o.material].flat()){
   gpu.add(m);for(const v of Object.values(m))if(v?.isTexture)gpu.add(v);
  }
 });
 for(const v of gpu){v.dispose();if(v.isTexture)v.source?.data?.close?.()}
 source=null;return true;
}
