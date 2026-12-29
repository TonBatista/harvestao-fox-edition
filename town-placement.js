import * as T from './three.module.js';
import {survey,yaw} from './town-survey.js';

// Roads are sampled in metres. Buildings, stools and market stalls keep
// rigid roots, including their roof occlusion group.
function place(o){
 const {x,z}=o.position;
 if(o.isInstancedMesh){
  const m=new T.Matrix4();
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m);
   const [a,b]=survey(m.elements[12]+x,m.elements[14]+z);
   m.elements[12]=a-x;m.elements[14]=b-z;
   o.setMatrixAt(i,m);
  }
  o.instanceMatrix.needsUpdate=true;o.boundingSphere=null;return;
 }
 if(o.isMesh){
  const g=o.geometry;
  g.computeBoundingBox();
  const bounds=g.boundingBox;
  if(bounds.max.x-bounds.min.x>9||bounds.max.z-bounds.min.z>9||o.name.startsWith('village-')){
   const geo=g.clone(),attr=geo.attributes.position,v=new T.Vector3();
   geo.userData.shared=false;
   o.updateMatrix();const inv=o.matrix.clone().invert();
   for(let i=0;i<attr.count;i++){
    v.fromBufferAttribute(attr,i).applyMatrix4(o.matrix);
    [v.x,v.z]=survey(v.x,v.z);v.applyMatrix4(inv);
    attr.setXYZ(i,v.x,v.y,v.z);
   }
   geo.computeBoundingSphere();geo.computeBoundingBox();o.geometry=geo;
   if(!g.userData.shared)g.dispose();
   return;
  }
 }
 [o.position.x,o.position.z]=survey(x,z);
 o.rotateOnWorldAxis(up,yaw(x,z));o.updateMatrix();
}
const up=new T.Vector3(0,1,0);
export function layoutTown(region){
 if(region.id!=='village')return;
 if(region.root.userData.surveyed)return;
 region.root.userData.surveyed=true;
 for(const o of region.fixed.children)place(o);
 const entries=[];
 function track(p,rotated=false){
  if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))return;
  const angle=rotated?yaw(p.x,p.z):0;
  if(rotated&&p.w)p.angle=(p.angle||0)+angle;
  entries.push({p,x:p.x,z:p.z});
  if(p.passages)for(const opening of p.passages)track(opening,true);
 }
 const points=new Set([...region.portals,...region.interactions,...region.signs,...region.colliders,...region.treePositions]);
 for(const p of points){track(p,true);if(p.sign&&!points.has(p.sign))track(p.sign)}
 for(const o of region.dynamic.children){
  if(o.isInstancedMesh)place(o);
  else {if(o.isMesh&&o.geometry.type==='ConeGeometry')o.rotation.y+=yaw(o.position.x,o.position.z);track(o.position)}
 }
 const update=region.update.bind(region);
 const position=()=>{for(const a of entries){
  a.x=a.p.x;a.z=a.p.z;[a.p.x,a.p.z]=survey(a.x,a.z);
 }};
 position();
 region.update=(dt,t)=>{
  for(const a of entries){a.p.x=a.x;a.p.z=a.z}
  update(dt,t);
  position();
 };
}
