import * as T from './three.module.js';

// Static scenery is already batched. Keep its original materials, vertex
// layout, draw calls and collision data. Only the index ranges of a few
// truly obstructing props change, and only when their visibility changes.
const entries=new WeakMap(),roots=new Set(),active=new Set();
const box=new T.Box3(),center=new T.Vector3(),half=new T.Vector3(),target=new T.Vector3(),localPlayer=new T.Vector3(),worldCenter=new T.Vector3(),viewModel=new T.Matrix4(),inverse=new T.Matrix4(),instance=new T.Matrix4(),projected=new T.Matrix4(),zero=new T.Matrix4();
const excluded=new Set(['ground','soil','path','sand','grass','water','exclude']);
const tree={center:new T.Vector3(0,1.9,0),half:new T.Vector3(1.8,1.95,1.8)};
let elapsed=1,lastZoom=1,checks=0,transitions=0,groveChecks=0;
export function staticOccluderBounds(owner){
 const roof=!!owner.userData.cameraOcclusionRoof;
 if(!roof&&(owner.isInstancedMesh||owner.userData.absoluteSurface||owner.userData.reliefSurface||owner.userData.cameraOcclusionExclude||excluded.has(owner.material?.userData?.seasonSurface)))return null;
 box.setFromObject(owner);
 if(box.isEmpty())return null;
 box.getCenter(center);box.getSize(half).multiplyScalar(.5);
 if((!roof&&half.y<.40)||half.x>9||half.z>9)return null;
 return {center:center.clone(),half:half.clone(),roof};
}
function register(root,data){
 entries.set(root,data);roots.add(typeof WeakRef==='function'?new WeakRef(root):{deref:()=>root});
}
export function registerOcclusionBatch(root,records){
 if(records.length)register(root,{records});
}
export function registerGroveOcclusion(mesh){
 if(!mesh.count)return;
 // Bounds are conservative after the selected instance collapses; no
 // expensive recompute or matrix upload is needed for the other trees.
 if(!mesh.boundingSphere)mesh.computeBoundingSphere();
 register(mesh,{grove:true,hidden:new Map()});
}
export function occlusionAmount(matrix,bounds,point,zoomStrength,wide=false){
 const m=matrix.elements,c=bounds.center,h=bounds.half;
 const x=m[0]*c.x+m[4]*c.y+m[8]*c.z+m[12],y=m[1]*c.x+m[5]*c.y+m[9]*c.z+m[13],z=m[2]*c.x+m[6]*c.y+m[10]*c.z+m[14];
 const rx=Math.abs(m[0])*h.x+Math.abs(m[4])*h.y+Math.abs(m[8])*h.z,ry=Math.abs(m[1])*h.x+Math.abs(m[5])*h.y+Math.abs(m[9])*h.z;
 const gx=Math.abs(x-point.x)-rx,gy=Math.abs(y-point.y)-ry,sw=wide?1.2:.62,sh=wide?1.25:.85;
 return (1-T.MathUtils.smoothstep(gx,sw,sw+.35))*(1-T.MathUtils.smoothstep(gy,sh,sh+.35))*T.MathUtils.smoothstep(z-point.z,.12,.55)*zoomStrength;
}
export function setRecordHidden(record,hide){
 if(!!record.hidden===hide)return false;
 for(const p of record.parts){
  if(p.kind==='visible'){
   if(hide){p.original=p.mesh.visible;p.mesh.visible=false}
   else{p.mesh.visible=p.original;p.original=undefined}
  }else{
   const a=p.mesh.geometry.index;
   if(hide){p.original=a.array.slice(p.start,p.start+p.count);a.array.fill(p.original[0],p.start,p.start+p.count)}
   else if(p.original){a.array.set(p.original,p.start);p.original=null}
   a.addUpdateRange(p.start,p.count);a.needsUpdate=true;
  }
 }
 record.hidden=hide;transitions++;return true;
}
function setGroveHidden(root,data,i,hide){
 const map=data.hidden,a=root.instanceMatrix;
 if(hide){const saved=a.array.slice(i*16,i*16+16);map.set(i,saved);zero.fromArray(saved);zero.elements[0]=zero.elements[1]=zero.elements[2]=zero.elements[4]=zero.elements[5]=zero.elements[6]=zero.elements[8]=zero.elements[9]=zero.elements[10]=0;zero.toArray(a.array,i*16)}
 else{const saved=map.get(i);if(!saved)return false;a.array.set(saved,i*16);map.delete(i)}
 a.addUpdateRange(i*16,16);a.needsUpdate=true;transitions++;return true;
}
function attachedVisible(root,scene){
 for(let p=root;p;p=p.parent){if(!p.visible)return false;if(p===scene)return true}return false;
}
function restore(root,data){
 let changed=false;
 if(data.grove){for(const i of data.hidden.keys())changed=setGroveHidden(root,data,i,false)||changed}
 else for(const r of data.records)changed=setRecordHidden(r,false)||changed;
 active.delete(root);return changed;
}
export function releaseStaticOcclusion(root){
 let changed=false;root.traverse(o=>{const data=entries.get(o);if(data){changed=restore(o,data)||changed;entries.delete(o)}});
 return changed;
}
export function updateStaticOcclusion(scene,camera,position,dt,{enabled=true,wide=false,zoom=camera.zoom}={}){
 elapsed+=Math.max(0,dt);
 const crossing=(lastZoom<1.3)!==(zoom<1.3);
 if(elapsed<.075&&!crossing)return false;
 elapsed=0;lastZoom=zoom;checks++;
 const s=enabled?T.MathUtils.smoothstep(zoom,1.08,1.55):0;
 camera.updateMatrixWorld(true);
 target.copy(position);target.y+=wide?1.25:.85;target.applyMatrix4(camera.matrixWorldInverse);
 let changed=false;
 for(const ref of roots){
  const root=ref.deref(),data=root&&entries.get(root);
  if(!root||!data){roots.delete(ref);continue}
  if(!attachedVisible(root,scene)){if(active.has(root))changed=restore(root,data)||changed;continue}
  if(s===0&&!active.has(root)&&!data.records?.some(r=>r.bounds.roof))continue;
  root.updateWorldMatrix(true,false);viewModel.multiplyMatrices(camera.matrixWorldInverse,root.matrixWorld);
  let any=false;
  if(data.grove){
   if(!s){if(active.has(root))changed=restore(root,data)||changed;continue;}
   const sphere=root.boundingSphere;
   worldCenter.copy(sphere.center).applyMatrix4(root.matrixWorld);
   const reach=sphere.radius*root.matrixWorld.getMaxScaleOnAxis()+23;
   if(Math.hypot(worldCenter.x-position.x,worldCenter.z-position.z)>reach){if(active.has(root))changed=restore(root,data)||changed;continue}
   for(let i=0;i<root.count;i++){
    groveChecks++;const isHidden=data.hidden.has(i);
    if(isHidden)instance.fromArray(data.hidden.get(i));else root.getMatrixAt(i,instance);
    worldCenter.setFromMatrixPosition(instance).applyMatrix4(root.matrixWorld);
    let want=false;
    if(Math.hypot(worldCenter.x-position.x,worldCenter.z-position.z)<23){
     projected.multiplyMatrices(viewModel,instance);want=occlusionAmount(projected,tree,target,s,wide)>(isHidden?.32:.69)
    }
    if(want!==isHidden)changed=setGroveHidden(root,data,i,want)||changed;
    any ||= want;
   }
  }else{
   for(const r of data.records){
    let want=false;
    if(s){
     // Cull distant records before projection, including very large merged
     // neighborhoods. A tree outside the camera's reach cannot occlude.
     worldCenter.copy(r.bounds.center).applyMatrix4(root.matrixWorld);
     if(Math.hypot(worldCenter.x-position.x,worldCenter.z-position.z)<23+r.bounds.half.length())
      want=occlusionAmount(viewModel,r.bounds,target,s,wide)>(r.hidden?.32:.69);
    }
    if(r.bounds.roof&&enabled){
     inverse.copy(root.matrixWorld).invert();localPlayer.copy(position).applyMatrix4(inverse);
     const c=r.bounds.center,h=r.bounds.half,margin=r.hidden?.30:0;
     want ||= Math.abs(localPlayer.x-c.x)<h.x+margin&&Math.abs(localPlayer.z-c.z)<h.z+margin&&localPlayer.y<c.y;
    }
    changed=setRecordHidden(r,want)||changed;any ||= want;
   }
  }
  if(any)active.add(root);else active.delete(root);
 }
 return changed;
}
export function staticOcclusionStats(){return {checks,transitions,groveChecks,batches:roots.size,active:active.size}}
