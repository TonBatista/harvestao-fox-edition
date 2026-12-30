import {collisionField,tractorFootprint} from './vehicle-collisions.js';
import {chassis} from './pickup.js?v=0.61.24';
import {trailSupports,locate} from './v5-layout.js';
import {solveTrailer} from './trailer-physics.js';
// Only consider stationary pre-upgrade poses, once their local scene exists.
export function checkOldParking(s,region){
 const pending=s.santa7Pending;
 if(!pending)return;
 const actors={tractor:s.tractor,pickup:s.pickup,horse:s.gathered?.['rural-economy']?.horse};
 for(const [key,old] of Object.entries(pending)){
  if(old.area!==region.id)continue;
  const p=actors[key];
  if(!p||p.area!==old.area||p.x!==old.x||p.z!==old.z){delete pending[key];continue}
  const nearby=region.id==='lake'?region.colliders:region.colliders.filter(c=>Math.abs(c.x-p.x)<20+(c.w||c.rx||c.r||0)+(c.d||c.rz||0)&&Math.abs(c.z-p.z)<20+(c.d||c.rz||c.r||0)+(c.w||c.rx||0));
  const field=collisionField(nearby,region.bounds);
  const cart=key==='tractor'&&p.trailer;
  const offset=cart&&Number.isFinite(p.trailerX)&&Number.isFinite(p.trailerZ)?{x:p.trailerX,z:p.trailerZ,angle:p.trailerAngle??p.angle??0}:null;
  const fits=(dx,dz)=>{
   const q={x:p.x+dx,z:p.z+dz,angle:p.angle||0};
   const trailer=cart?(offset?{...offset,x:offset.x+dx,z:offset.z+dz}:solveTrailer(q,{},true)):null;
   const points=key==='pickup'?chassis(q):key==='horse'?[{...q,r:.59}]:tractorFootprint(q,trailer);
   if(region.id==='valleyTrail'&&locate(q.x,q.z)!=='valleyTrail')return false;
   return field.allows(points)&&trailSupports(region.id,points)&&Object.values(actors).every(o=>o===p||o?.area!==p.area||points.every(v=>Math.hypot(v.x-o.x,v.z-o.z)>1.8));
  };
  if(!fits(0,0)){
   let found=false;
   for(let ring=1;ring<=(region.id==="lake"?48:region.id==="valleyTrail"?40:24)&&!found;ring++)for(let j=0;j<32;j++){
    const dx=.5*ring*Math.cos(j*Math.PI/16),dz=.5*ring*Math.sin(j*Math.PI/16);
    if(!fits(dx,dz))continue;
    p.x+=dx;p.z+=dz;
    if(offset){p.trailerX+=dx;p.trailerZ+=dz}
    found=true;break;
   }
   if(!found)continue;
  }
  delete pending[key];
 }
 if(!Object.keys(pending).length)delete s.santa7Pending;
}
