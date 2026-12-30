import * as T from './three.module.js';

// Bind space contains every part of the same rig (including the tail and wool).
// Give the whole animal room to bend and jump. Never sample posed vertices
// during rendering or suspend its animation, AI, collisions or interactions.
export function boundAnimal(model){
 const bounds=new T.Sphere(),part=new T.Sphere(),skins=[];
 model.traverse(o=>{
  if(!o.isSkinnedMesh||o.bindMode!==T.AttachedBindMode)return;
  const g=o.geometry;
  if(!g.boundingSphere)g.computeBoundingSphere();
  bounds.union(part.copy(g.boundingSphere).applyMatrix4(o.bindMatrix));
  skins.push(o);
 });
 if(!(bounds.radius>0&&Number.isFinite(bounds.radius)))return;
 bounds.radius=bounds.radius*2.5+.5;
 for(const mesh of skins){
  mesh.boundingSphere=bounds.clone().applyMatrix4(new T.Matrix4().copy(mesh.bindMatrix).invert());
  mesh.frustumCulled=true;
 }
}

// Only immutable ground cover. Keep the exact instance matrices, paint,
// geometry and material. Three culls each patch separately for each camera.
export function groundPatches(src){
 if(!['farm-meadow','moss-clearing-fringe'].includes(src.name)||src.count<400||src.morphTexture)return [src];
 const cells=new Map(),m=new T.Matrix4(),color=new T.Color();
 for(let i=0;i<src.count;i++){
  src.getMatrixAt(i,m);
  const key=Math.floor(m.elements[12]/10)+':'+Math.floor(m.elements[14]/10);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(i);
 }
 if(cells.size<2)return [src];
 return Array.from(cells.values(),ids=>{
  const batch=new T.InstancedMesh(src.geometry,src.material,ids.length);
  batch.name=src.name;batch.receiveShadow=src.receiveShadow;batch.castShadow=src.castShadow;
  ids.forEach((id,i)=>{
   src.getMatrixAt(id,m);batch.setMatrixAt(i,m);
   if(src.instanceColor){src.getColorAt(id,color);batch.setColorAt(i,color)}
  });
  batch.computeBoundingSphere();
  return batch;
 });
}
