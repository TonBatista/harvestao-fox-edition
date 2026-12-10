import * as T from './three.module.js';
const temp=new T.Vector3(),eye=new T.Vector3(),crown=new T.Vector3(),foot=new T.Vector3();
export function orchardOccluderAlpha(eyeDir,tree,subject){
 // Compute distance perpendicular to the view ray, not distance on the map:
 // a tree to the side or behind the player should never wash out.
 const shift=temp.set(tree.x-subject.x,tree.y-subject.y,tree.z-subject.z);
 const from=shift.dot(eyeDir),dist=shift.addScaledVector(eyeDir,-from).length();
 if(from<.35||from>13.5)return 1;
 return .26+.74*T.MathUtils.smoothstep(dist,tree.radius*.44,tree.radius*1.085);
}
export function makeOrchardOcclusion(){
 const trees=[];
 function attach(rendered,x,z,size){
  const solids=[];
  rendered.traverse(o=>{
   if(!o.isMesh)return;
   // Copy shader hooks, since Three clones standard materials without them.
   const source=o.material,mat=source.clone();
   mat.onBeforeCompile=source.onBeforeCompile;mat.customProgramCacheKey=source.customProgramCacheKey;
   o.material=mat;o.userData.initialPaintShadow=o.castShadow;solids.push(o);
  });
  trees.push({solids,position:{x,y:2.73*size,z,radius:1.67*size},alpha:1});
 }
 function update(camera,subject,dt,active){
  let changed=false;
  camera.getWorldDirection(eye).negate();
  foot.set(subject.x,.16,subject.z);crown.set(subject.x,1.24,subject.z);
  for(const e of trees){
   const wanted=active?Math.min(orchardOccluderAlpha(eye,e.position,foot),orchardOccluderAlpha(eye,e.position,crown)):1;
   const a= Math.abs(wanted-e.alpha)<.020||!active?wanted:e.alpha+(wanted-e.alpha)*(1-Math.exp(-Math.max(0,dt)*13));
   if(a===e.alpha)continue;
   e.alpha=a;changed=true;
   for(const m of e.solids){
    const transparent=a<.988;
    m.material.opacity=transparent?a:1;
    if(transparent!==m.material.transparent){m.material.transparent=transparent;m.material.depthWrite=!transparent;m.material.needsUpdate=true;}
    m.castShadow=a>.68&&m.userData.initialPaintShadow;
   }
  }
  return changed;
 }
 return {attach,update};
}
