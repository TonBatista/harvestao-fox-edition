import {mouth} from './survey7.js';
export function outletDist(x,z){return Math.hypot(x-mouth[0],z-mouth[1])}
export function downstream(z){return -1.33-.0024*(z+45)}
// Heights are in world metres. The estuary lies below the upper beach.
// Use a long, smooth coastal shelf, away from the lighthouse and pier.
export const delta=x=>{
 const t=Math.min(1,Math.max(0,(84-x)/109));
 return -1.80*t*t*(3-2*t);
};
export function riverStage(z){return z>=-45?downstream(z):-1.16-.085*(z+47)}
