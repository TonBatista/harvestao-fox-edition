import equino from './equino.js';
import {frame} from './ciclos626.js';
import * as T from './three.module.js';
import {HORSE_MANES,HORSE_COATS,HORSE_HAIR_COLORS,horseAppearance} from './horse-appearance.js';
const TAU=2*Math.PI, clamp=T.MathUtils.clamp, smooth=T.MathUtils.smoothstep;
const palettes=new WeakMap(),wardrobe=new WeakMap();
// One shared vertex buffer. Three index ranges omit tack on pasture
// animals and the loose reins when the driver's reins take over.
function garments(mesh,gear){
 const g=mesh.geometry;
 if(!wardrobe.has(g)){
  const lanes=[[],[],[]],idx=g.index.array,tag=g.attributes._part;
  for(let i=0;i<idx.length;i+=3){
   const k=tag.getX(idx[i]);
   lanes[k===4?2:k===3?1:0].push(idx[i],idx[i+1],idx[i+2]);
  }
  g.setIndex(lanes.flat());
  wardrobe.set(g,[lanes[0].length,lanes[0].length+lanes[1].length,idx.length].map(count=>{
   const local=new T.BufferGeometry();
   Object.assign(local,{attributes:g.attributes,index:g.index,morphAttributes:g.morphAttributes,morphTargetsRelative:true,userData:g.userData});
   local.setDrawRange(0,count);
   return local;
  }));
 }
 const views=wardrobe.get(g);
 return mounted=>{mesh.geometry=views[gear?mounted?1:2:0]};
}
function prepare(mesh){
 const g=mesh.geometry;
 if(!g.attributes.tuft){
  const {position:p,color:c,skinIndex:j}=g.attributes,a=new Float32Array(p.count);
  for(let i=0;i<a.length;i++){
   const tag=g.attributes._part.getX(i);
   a[i]=tag<3?tag:0;
  }
  g.setAttribute('tuft',new T.BufferAttribute(a,1));
 }
 const original=mesh.material;
 if(!palettes.has(original))palettes.set(original,new Map());
 const cache=palettes.get(original);
 let last='';
 return value=>{
  const a=horseAppearance(value),key=Object.values(a).join('/');
  if(last===key)return;last=key;
  const coat=HORSE_COATS.find(x=>x.id===a.coat),hair=HORSE_HAIR_COLORS.find(x=>x.id===a.hair);
  const part=mesh;
   part.morphTargetInfluences.fill(0);
   const select=n=>{const i=part.morphTargetDictionary[n];if(i!=null)part.morphTargetInfluences[i]=1};
   select(HORSE_MANES.find(x=>x.id===a.mane).morph);
   if(a.feet==='peludas')select('Patas_felpudas');
   if(a.tail)select('Cauda_'+a.tail);
   if(a.body==='ponei')select('Ponei');
  if(!coat.body&&!hair.color){mesh.material=original;return}
  const k=coat.id+hair.id;
  if(!cache.has(k)){
   const mat=original.clone();
   mat.customProgramCacheKey=()=> 'canela04';
   mat.onBeforeCompile=s=>{
    s.uniforms.coat04={value:new T.Color(coat.body||'#cd8350')};
    s.uniforms.hair04={value:new T.Color(hair.color||coat.hair||'#76412a')};
    s.uniforms.mark04={value:coat.pattern||0};
    s.vertexShader='attribute float tuft;varying vec4 paint04;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaint04=vec4(position,tuft);');
    s.fragmentShader='varying vec4 paint04;uniform vec3 coat04,hair04;uniform float mark04;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec3 p=paint04.xyz;float coatNoise=sin(9.*p.x+5.*p.z)+sin(10.*p.y+cos(16.*p.z))+cos(p.z*11.);
     float l=dot(diffuseColor.rgb,vec3(.27,.66,.07));
     vec3 dye=coat04;
     if(mark04>0.5&&mark04<1.5)dye=mix(dye,vec3(.84,.79,.7),smoothstep(.62,.86,coatNoise));
     if(mark04>1.5&&mark04<2.5)dye=mix(dye,vec3(.72,.69,.63),smoothstep(.32,.82,-p.z)*smoothstep(-.9,-.4,sin(p.y*44.)*sin(p.z*32.)));
     if(mark04>2.5)dye*=1.+.13*sin(121.*p.y+52.*p.x)*sin(90.*p.z);
     diffuseColor.rgb=mix(diffuseColor.rgb,dye*clamp(l/.25,.19,1.7),smoothstep(.18,.9,paint04.w));
     diffuseColor.rgb=mix(diffuseColor.rgb,hair04*clamp(l/.08,.28,1.8),smoothstep(1.22,1.94,paint04.w));
    `);
   };
   cache.set(k,mat);
  }
  mesh.material=cache.get(k);
 };
}
const timing=[[0,.5,.25,.75],[0,.5,.5,0],[.47,.57,0,.12]];
const reach=(t,g)=>.39+.135*t+.135*g;
export function hoofCycle(index,phase,trot,gallop){
 const u=(phase+2-timing[0][index]-(timing[1][index]-timing[0][index])*trot-(timing[2][index]-timing[1][index])*gallop)%1;
 const hold=.59-.09*trot-.12*gallop,back=u<hold;
 const t=back?u/hold:(u-hold)/(1-hold),sweep=back?2*t-1:Math.cos(t*Math.PI);
 const lift=back?0:Math.sin(Math.PI*t)**2;
 return [Math.asin(sweep*reach(trot,gallop)),lift];
}
export function canelaMotion(model,sample,appearance,gear){
 const body=model.getObjectByName('Canela'),look=prepare(body);
 const dress=garments(body,gear);dress(false);
 const bone=n=>model.getObjectByName(n);
 const rig=body.skeleton,rest=new Map(),axis=new T.Vector3(),tmp=new T.Quaternion(),inv=new T.Quaternion();
 rig.bones.forEach((b,i)=>rest.set(b.name,{b,q:b.quaternion.clone(),axis:new T.Quaternion().setFromRotationMatrix(rig.boneInverses[i]).normalize()}));
 function pose(n,x,y=0,z=0){
  let k=rest.get(n);axis.set(x,y,z);let len=axis.length();
  tmp.setFromAxisAngle(axis.normalize(),len);
  k.b.quaternion.copy(k.q).multiply(k.axis).multiply(tmp).multiply(inv.copy(k.axis).invert());
 }
 const tracks=bone('Joelho_TR_E')?Object.entries(equino).map(([name,keys])=>({...rest.get(name),name,keys})):[];
 const qa=new T.Quaternion(),qb=qa.clone(),qc=qa.clone();
 const feet=['FR_E','FR_D','TR_E','TR_D'],root=bone('raiz'),base=root.position.clone();
 const soles=feet.map((suffix,i)=>{
  const p=body.geometry.attributes.position,list=[];
  for(let k=0;k<p.count;k++)if(p.getY(k)<.018&&(p.getX(k)>0)===(i%2===0)&&(p.getZ(k)>0)===(i<2))list.push(k);
  return list.filter((_,j)=>j%Math.max(1,Math.floor(list.length/8))===0);
 });
 const v=new T.Vector3(),local=new T.Matrix4();
 let phase=0,speed=0,turn=0,lookYaw=0,drinking=false;
 // Swing the solid tail sideways by bending all three bones, not just
 // twisting around the vertical axis. The delayed wave follows the root.
 function tailMotion(time,u,drive,air=0){
  const f=Math.sin(time*2.55);
  for(const [i,n] of ['raiz','meio','ponta'].entries()){
   const lag=i*.42,wave=Math.sin(time*2.55-lag);
   const flick=Math.sin(time*5.1-lag)*Math.pow(Math.abs(f),5);
   pose('cauda_'+n,-drive*(.075+.035*Math.sin(2*u-i*.53))+.04*Math.sin(time*1.5-lag)+.055*air,
    .065*wave+.045*turn,.14*wave+.045*flick+.045*drive*Math.sin(u-lag));
  }
 }
 function yaw(n,amount){
  const k=rest.get(n);
  tmp.setFromAxisAngle(axis.set(0,1,0),amount);
  k.b.quaternion.multiply(k.axis).multiply(tmp).multiply(inv.copy(k.axis).invert());
 }
 model.position.z=-.20;
 look(appearance());
 return (dt,time,gait,motion,style)=>{
  look(appearance());
  dress(motion.mounted);
  dt=clamp(dt||0,0,.08);
  const lower=gait?.lower||0;
  if(lower>0){
   const at=gait.stage==='raise'?1-.27*lower:gait.stage==='sip'?.27+.45*Math.min(1,gait.time/4.5):.27*lower;
   for(const k of tracks)k.b.quaternion.copy(k.q);
   root.position.copy(base);
   sample('Beber',at);drinking=true;speed=0;turn=lookYaw=0;tailMotion(time,0,0);return;
  }
  if(drinking){sample('Passo',0);drinking=false}
  const moving=motion.moving||gait?.moving;
  const goal=moving?(motion.pace??(motion.reverse?1:gait?.walking?1:motion.mounted?3:2)):0;
  speed+=(goal-speed)*(1-Math.exp(-dt*(goal?7:11)));
  turn+=(clamp(motion.turn||0,-1,1)-turn)*(1-Math.exp(-dt*7));
  const trot=smooth(speed,1,2),gallop=smooth(speed,2,3),drive=smooth(speed,0,.94);
  // Quadril ao boleto mede 0,72 no rig. O casco recua a distância
  // percorrida pelo corpo durante a fração de apoio da passada.
  const support=.59-.09*trot-.12*gallop;
  const cycle=tracks.length?(1+.52*trot+.60*gallop)*(motion.scale||1):2*.72*reach(trot,gallop)*(motion.scale||1)/support;
  const advance=Number.isFinite(motion.travel)?motion.travel/cycle:dt*drive*(.93+.54*trot+.49*gallop);
  phase=(phase+1+(motion.reverse?-1:1)*advance%1)%1;
  model.userData.stridePhase=phase;
  const u=phase*TAU,pulse=Math.sin(u*2-.34),air=style.air||0;
  root.position.copy(base);
  pose('pescoco',.023*Math.sin(time*1.8)+drive*(.045*pulse+.048*gallop*Math.sin(u)),0,.022*turn);
  pose('cabeca',.026*Math.sin(time*2.1-.8)-.024*drive*pulse,0);
  pose('tronco',.004*drive*pulse,0,.016*drive*Math.sin(u)-turn*.044);
  for(const side of ['D','E']){
   const d=side==='D'?1:-1;
   pose('orelha_'+side,.095*Math.pow(Math.max(0,Math.sin(time*2.4+d)),7)-.10*gallop,0,d*.046*Math.sin(time*3));
   for(const [k,t] of [['alta',0],['baixa',.7]])pose('crina_'+k+'_'+side,-drive*(.09+.07*Math.sin(u*2-t)),0,d*.05*Math.sin(time*2+t));
  }
  pose('franja',-.045*drive*pulse);pose('crina_ponta',-.10*drive*Math.sin(2*u-.94));
  tailMotion(time,u,drive,air);
  if(!tracks.length||air>0)feet.forEach((s,i)=>{
   const [sweep,lift]=hoofCycle(i,phase,trot,gallop);
   const bend=lift*(i<2?1:-1)*(.82+.35*trot+.08*gallop)*drive;
   const stride=sweep*drive*(1-air)*(1+(i%2?1:-1)*turn*.16);
   pose('coxa_'+s,stride-.5*bend+air*(i<2?.68:.36));
   pose('canela_'+s,bend+air*(i<2?.69:-.85));
   pose('casco_'+s,-stride-.5*bend);
  });
  for(const k of tracks){
   const {b,q,axis,name,keys}=k;
   if(name!=='cabeca'&&name!=='pescoco'&&(!air||/^(Garupa|Joelho|Quartela|Escapula)/.test(name)))b.quaternion.copy(q);
   const mix=drive*(1-air)*(name==='cabeca'||name==='pescoco'?.76:1);
   if(mix<=0)continue;
   frame(qa,qb,keys,0,96,phase);
   if(trot)qa.slerp(frame(qc,qb,keys,96,72,phase),trot);
   if(gallop)qa.slerp(frame(qc,qb,keys,168,72,phase),gallop);
   tmp.copy(q).multiply(axis).multiply(qa).multiply(inv.copy(axis).invert());
   b.quaternion.slerp(tmp,mix);
  }
  // The clips are sagittal only. Layer a centred, bounded look after gait
  // blending so steering cannot pin the head or be overwritten by the clips.
  const wanted=turn*.105+(1-drive)*(.085*Math.sin(time*.85)+.035*Math.sin(time*1.63));
  lookYaw+=(wanted-lookYaw)*(1-Math.exp(-dt*5));
  yaw('pescoco',lookYaw*.58);yaw('cabeca',lookYaw*.42);
  model.updateWorldMatrix(true,true);
  // Refresh attached-skin inverse before CPU sole samples, even on frames without a draw.
  body.updateMatrixWorld(true);
  local.copy(model.matrixWorld).invert().multiply(body.matrixWorld);
  let min=Infinity;
  for(const list of soles)for(const i of list){
   body.getVertexPosition(i,v);v.applyMatrix4(local);min=Math.min(min,v.y);
  }
  if(Number.isFinite(min))root.position.y-=clamp(min,-.22,.22);
  // Last leading forefoot leaves at .762, first hind returns at phase zero.
  const flight=smooth(phase,.762,.88)*(1-smooth(phase,.88,1));
  root.position.y+=.053*flight*gallop*drive*(1-air);
  model.userData.seatLift=root.position.y-base.y;
  model.userData.pace=speed;

 };
}
