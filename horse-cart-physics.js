import {MAX_ARTICULATION,wrapAngle} from './trailer-physics.js?v=0.47';
export const WAGON_SCALE=.8;
export const HORSE_HITCH=.66,CART_AXLE_OFFSET=.16*WAGON_SCALE,CART_DRAWBAR=1.24;
export const CART_BODY_WIDTH=2.2,CART_BODY_DEPTH=2.25,CART_WHEEL_RADIUS=.50;
export const CART_SHAFT=Object.freeze({x:.60,y:.68,start:1.01,end:1.81});
export const CART_SEAT=Object.freeze({z:.52,y:1.05-(1-WAGON_SCALE)*1.245});
export function solveHorseCart(h,previous={},reset=false){
 const heading=Number.isFinite(h.angle)?h.angle:0;
 const hitchX=h.x-Math.sin(heading)*HORSE_HITCH,hitchZ=h.z-Math.cos(heading)*HORSE_HITCH;
 const valid=[previous.x,previous.z,previous.angle].every(Number.isFinite);
 let angle=heading,wheelTravel=0;
 if(valid&&!reset&&Math.hypot(hitchX-previous.x,hitchZ-previous.z)<8){
  const dx=hitchX-previous.x,dz=hitchZ-previous.z;
  const lateral=dx*Math.cos(previous.angle)-dz*Math.sin(previous.angle);
  const next=previous.angle+Math.atan2(lateral,CART_DRAWBAR);
  angle=wrapAngle(heading+Math.max(-MAX_ARTICULATION,Math.min(MAX_ARTICULATION,wrapAngle(next-heading))));
  wheelTravel=dx*Math.sin(angle)+dz*Math.cos(angle)-CART_DRAWBAR;
 }
 const x=hitchX-Math.sin(angle)*CART_DRAWBAR,z=hitchZ-Math.cos(angle)*CART_DRAWBAR;
 return cartWorldPose({x,z,angle,wheelTravel});
}
export function cartWorldPose(p){
 return {...p,rootX:p.x+Math.sin(p.angle)*CART_AXLE_OFFSET,rootZ:p.z+Math.cos(p.angle)*CART_AXLE_OFFSET};
}
export function readCartPose(h,connected){
 const p=h.cartPose;
 if(![p?.x,p?.z,p?.angle].every(Number.isFinite))return solveHorseCart(h,{},true);
 if(p.compact===true)return cartWorldPose(p);
 // Parked legacy carts keep their exact world center. Only coupled carts need a shorter axle-to-hitch distance.
 if(connected){
  const heading=h.angle,angle=wrapAngle(heading+Math.max(-MAX_ARTICULATION,Math.min(MAX_ARTICULATION,wrapAngle(p.angle-heading))));
  return cartWorldPose({x:h.x-Math.sin(heading)*HORSE_HITCH-Math.sin(angle)*CART_DRAWBAR,z:h.z-Math.cos(heading)*HORSE_HITCH-Math.cos(angle)*CART_DRAWBAR,angle});
 }
 const change=.16-CART_AXLE_OFFSET;
 return cartWorldPose({x:p.x+Math.sin(p.angle)*change,z:p.z+Math.cos(p.angle)*change,angle:p.angle});
}
export function cartSamples(p){
 const c=Math.cos(p.angle),s=Math.sin(p.angle);
 const spots=[[0,0,.16],[-.78,-.84,.16],[0,-.88,.16],[.78,-.84,.16],[-1.01,-.16,.16],[1.01,-.16,.16],[-.78,.84,.16],[0,.88,.16],[.78,.84,.16]];
 for(const side of [-1,1])for(const z of [1.19,1.48,1.76])spots.push([CART_SHAFT.x*side,z,.10]);
 return spots.map(([x,z,r])=>({x:p.rootX+(x*c+z*s)*WAGON_SCALE,z:p.rootZ+(-x*s+z*c)*WAGON_SCALE,r:r*WAGON_SCALE}));
}

