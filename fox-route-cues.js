import {paths,closest} from './v5-layout.js';
// Keep the authored road centre lines; these envelopes affect scenery only.
const routes=[
 {id:'coast',line:paths[7],color:'#e7c996',width:2.15,open:6.2,start:[37,6.8],span:36},
 {id:'ridge',line:paths[11],color:'#aeaa91',width:1.72,open:5.5,start:[0,-27],span:34},
 {id:'ridge',line:paths[8],color:'#aeaa91',width:1.66,open:5.4,start:[70,-41],span:14}
];
export function routeCue(x,z){
 let best=null;
 for(const r of routes){
  const [distance]=closest(r.line,x,z);
  if(distance>r.open||best&&distance>=best.distance)continue;
  const [u,v]=r.start;
  const opening=Math.hypot(x-u,z-v);
  const openingWeight=Math.min(1,Math.max(0,(r.span+3-opening)/8));
  const roadWeight=Math.min(1,Math.max(0,(r.width+.28-distance)/.7));
  best={id:r.id,color:r.color,distance,clear:openingWeight>0&&distance<r.open*openingWeight,weight:.56*roadWeight};
 }
 return best;
}


const views=[
 {line:[[37,6.8],[48,6.8],[56,10.8]],w:4.1},
 {line:[[89,52],[96,44],[104,47],[112,48]],w:3.65},
 {line:[[54,-41],[63,-41],[76,-41]],w:3.2}
];
export function sightlineClear(x,z){
 return views.some(v=>closest(v.line,x,z)[0]<v.w);
}