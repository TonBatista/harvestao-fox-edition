import * as T from './three.module.js';

// One low-poly, reusable tube per side. The ends follow animated bones;
// only the slack between them is filtered, so the leather never slips out of a hand.
const STEPS=16, SIDES=6, RADIUS=.017;
const Y=new T.Vector3(0,1,0);
// Anchors traced onto the cheek surfaces of the in-game horse mesh.
const HALTER=[.212,-.111,.795];
function strand(material){
 const g=new T.BufferGeometry(),pos=new Float32Array((STEPS+1)*SIDES*3),norm=new Float32Array(pos.length),indices=[];
 for(let i=0;i<STEPS;i++)for(let j=0;j<SIDES;j++){
  const a=i*SIDES+j,b=i*SIDES+(j+1)%SIDES,c=b+SIDES,d=a+SIDES;
  indices.push(a,b,d,b,c,d);
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 g.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));g.setIndex(indices);
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;return mesh;
}

export function createCartReins(scene){
 const root=new T.Group();root.name='horse-cart-reins';root.visible=false;root.userData.seasonalExclude=true;
 const material=new T.MeshStandardMaterial({color:'#835039',roughness:.86});
 const pieces=[strand(material),strand(material)];root.add(...pieces);scene.add(root);
 const start=new T.Vector3(),end=new T.Vector3(),side=new T.Vector3(),guide=new T.Vector3(),
  tangent=new T.Vector3(),radial=new T.Vector3(),binormal=new T.Vector3(),offset=new T.Vector3();
 let sway=0,slack=.09;
 function update(head,handGrip,horseYaw,cartYaw,time,dt,motion){
  root.visible=!!(head&&handGrip);if(!root.visible){sway=0;slack=.09;return;}
  const turn=Math.sin(horseYaw-cartYaw),blend=1-Math.exp(-Math.min(.1,Math.max(0,dt))*9);
  sway+=(turn*.13-sway)*blend;slack+=((motion?.062:.105)-slack)*blend;
  side.set(Math.cos(horseYaw),0,-Math.sin(horseYaw));
  for(let n=0;n<2;n++){
   const s=n===0?-1:1,geo=pieces[n].geometry;
   if(head.reinAnchors)head.reinAnchors[n].getWorldPosition(start);else head.localToWorld(start.set(HALTER[0]*s,HALTER[1],HALTER[2]));handGrip(n,end);
   const distance=start.distanceTo(end);
   // A soft outward lead clears the horse's cheeks and neck before the
   // leather bows down; the inner and outer reins tighten differently in a turn.
   const droop=Math.min(distance*.09,Math.max(.026,slack+s*sway*.27));
   for(let i=0;i<=STEPS;i++){
    const u=i/STEPS,arc=Math.sin(Math.PI*u),slope=Math.PI*Math.cos(Math.PI*u);
    const billow=s*(.129+Math.min(.14,distance*.05))+sway*.55;
    const ripple=Math.sin(time*9-u*5)*(.006+(motion?.016:0));
    guide.lerpVectors(start,end,u).addScaledVector(side,arc*billow);guide.y+=arc*(-droop+ripple);
    tangent.subVectors(end,start).addScaledVector(side,slope*billow);
    tangent.y+=slope*(-droop+ripple)-5*arc*Math.cos(time*9-u*5)*(.006+(motion?.016:0));
    tangent.normalize();radial.crossVectors(Y,tangent).normalize();if(radial.lengthSq()<.001)radial.copy(side);
    binormal.crossVectors(tangent,radial).normalize();
    for(let j=0;j<SIDES;j++){
     const a=j*2*Math.PI/SIDES,k=i*SIDES+j;
     offset.copy(radial).multiplyScalar(Math.cos(a)).addScaledVector(binormal,Math.sin(a));
     geo.attributes.normal.setXYZ(k,offset.x,offset.y,offset.z);
     offset.multiplyScalar(RADIUS).add(guide);
     geo.attributes.position.setXYZ(k,offset.x,offset.y,offset.z);
    }
   }
   geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true;
  }
 }
 return {root,update};
}
