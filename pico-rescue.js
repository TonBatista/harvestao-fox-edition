import {picoDrop,trailSupports} from './v5-layout.js';
import {clearReach} from './east-spill.js';
import {chassis} from './pickup.js?v=0.61.24';
import {tractorFootprint} from './vehicle-collisions.js?v=0.61.0';
import {solveTrailer} from './trailer-physics.js';

// Existing tractor rescue handles the hitch. The region manager resolves
// final spawns against the built scene, including parked and custom solids.
export function protectRim(s,store,key){
 const affected=({x,z,r=.23})=>picoDrop(x,z,r)||!clearReach(x,z,r);
 const pending={};
 let changed=s.region==='valleyTrail'&&s.player&&affected(s.player);
 for(const [id,p] of Object.entries({tractor:s.tractor,pickup:s.pickup,horse:s.gathered?.['rural-economy']?.horse})){
  if(p?.area!=='valleyTrail')continue;
  const q={x:p.x,z:p.z,angle:p.angle??0};
  const trailer=id==='tractor'&&p.trailer?solveTrailer(q,{x:p.trailerX,z:p.trailerZ,angle:p.trailerAngle}):null;
  const points=id==='tractor'?tractorFootprint(q,trailer):id==='pickup'?chassis(q):[{...q,r:.59}];
  if(!points.some(affected)||trailSupports(p.area,points))continue;
  changed=true;
  if(id!=='tractor')pending[id]={area:p.area,x:p.x,z:p.z};
 }
 if(!changed)return false;
 const snapshot=key+'-before-pico625',raw=store.getItem(key);
 if(raw!==null&&store.getItem(snapshot)===null){
  store.setItem(snapshot,raw);
  if(store.getItem(snapshot)!==raw)throw Error('Falha ao preservar a posição anterior.');
 }
 if(Object.keys(pending).length)s.santa7Pending={...s.santa7Pending,...pending};
 return true;
}
