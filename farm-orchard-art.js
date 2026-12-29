import {streetTree,foliage} from './botanical.js';
import * as T from './three.module.js';
const twig=new T.CylinderGeometry(.65,1,1,5,1,true);
const up=new T.Vector3(0,1,0),TAU=Math.PI*2;
const hash=(i,j)=>{const n=Math.sin(i*94.78+j*34.713)*54211.199;return n-Math.floor(n)};
const variants=new Map(),barkGeo=new T.CylinderGeometry(1,1,1,12,3),ivory=new T.Color();
const pale=new T.Color('#b9c689'),sage=new T.Color('#7e9a6b'),fern=new T.Color('#548060');
const laneGeos=new Map(),matLeaf=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,color:'#e3eac6'}),matWood=new T.MeshStandardMaterial({vertexColors:true,roughness:1,color:'#fbf3e5'});
matLeaf.userData.seasonSurface='leaf';matWood.userData.seasonSurface='wood';

// Color and contour are painted along the normals of each sculpted canopy.
// The volumes are thick enough to shade each other, rather than transparent cards.
function sculptCanopy(k){
 if(variants.has(k))return variants.get(k);
 const large=new T.SphereGeometry(1,34,22),p=large.attributes.position,colors=[],clumps=[];
 for(let i=0;i<17;i++){
  const y=1-(i+.5)/17*2,a=i*2.4+hash(k,2),r=Math.sqrt(1-y*y);
  clumps.push([Math.cos(a)*r,y,Math.sin(a)*r,.09+.23*hash(i,k),5.1+5.6*hash(i,k+17)]);
 }
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  let profile=0;
  for(const [u,v,w,amp,b] of clumps)profile=Math.max(profile,amp*Math.exp((x*u+y*v+z*w-1)*b));
  const grain=Math.sin(x*31+y*17)*Math.cos(y*14-z*36);
  const volume=.82+profile*1.28+.023*grain;
  p.setXYZ(i,x*volume*(1+.13*y)+.12*y,y*volume+.032*Math.sin(z*13+x*4),z*volume*(1+.082*x));
  const light=T.MathUtils.smoothstep(y+x*.2+z*.13,-.68,.91);
  ivory.copy(fern).lerp(sage,light).lerp(pale,.46*light*light);
  ivory.multiplyScalar(.90+.14*profile/.24+.035*grain);
  colors.push(ivory.r,ivory.g,ivory.b);
 }
 large.setAttribute('color',new T.Float32BufferAttribute(colors,3));large.computeVertexNormals();large.computeBoundingSphere();variants.set(k,large);
 return large;
}
function branchGeo(){
 if(laneGeos.has('bark'))return laneGeos.get('bark');
 const p=barkGeo.attributes.position,col=[],umbra=new T.Color('#897b63'),butter=new T.Color('#b9a082');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),t=y+.5;
  const thick=1.13-.56*t+.057*Math.sin(a*5+t*4)+.047*Math.cos(a*13+t*3);
  p.setXYZ(i,x*thick-.14*Math.sin(t*Math.PI),y,z*thick);
  ivory.copy(umbra).lerp(butter,.46+.28*Math.cos(a*3)+.16*Math.sin(a*7));
  col.push(ivory.r,ivory.g,ivory.b);
 }
 barkGeo.setAttribute('color',new T.Float32BufferAttribute(col,3));barkGeo.computeVertexNormals();laneGeos.set('bark',barkGeo);return barkGeo;
}
const leafGeometry=(()=>{
 const positions=[],indices=[];
 for(let j=0;j<=5;j++){
  const t=j/5,w=.375*(Math.sin(t*Math.PI)**.78);positions.push(-w,t,.16*Math.sin(t*Math.PI),0,t,.24*Math.sin(t*Math.PI),w,t,.11*Math.sin(t*Math.PI));
  const a=(j-1)*3;if(j)indices.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
})();
const petalMat=new T.MeshStandardMaterial({roughness:.95,color:'#97ad69',side:T.DoubleSide});
petalMat.userData.seasonSurface='leaf';
export function makeOrchardTree(seed,avenue=false){
 if(avenue){
  const group=new T.Group();group.name='orchard-sculpt';
  const {limbs,geometry}=streetTree(Math.floor(hash(seed,7)*5),true);
  for(const [a,b,r] of limbs){
   const p=new T.Vector3(...a),d=new T.Vector3(...b).sub(p);
   const o=new T.Mesh(twig,matWood);
   o.position.copy(p).addScaledVector(d,.5);o.scale.set(r,d.length(),r);
   o.quaternion.setFromUnitVectors(up,d.normalize());o.castShadow=o.receiveShadow=true;group.add(o);
  }
  const crown=new T.Mesh(geometry,foliage('ramagem'));
  crown.castShadow=crown.receiveShadow=true;group.add(crown);
  return group;
 }
 const group=new T.Group();group.name='orchard-sculpt';
 const rand=(i,j)=>hash(seed*13.77+i,j);
 const dx=(rand(1,0)-.5)*.31,dz=(rand(3,0)-.5)*.21,height=2.10+rand(2,8)*.42;
 const B=(a,b,r)=>{
  const g=new T.Mesh(branchGeo(),matWood),p0=new T.Vector3(...a),p1=new T.Vector3(...b),d=p1.clone().sub(p0);
  g.position.copy(p0).addScaledVector(d,.5);g.quaternion.setFromUnitVectors(up,d.clone().normalize());g.scale.set(r,d.length(),r);g.castShadow=g.receiveShadow=true;group.add(g);return g;
 };
 B([0,-.035,0],[dx,height,dz],.240);
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.5*rand(1,9);B([.24*Math.cos(a),.015,.24*Math.sin(a)],[.035*Math.cos(a),.22,.035*Math.sin(a)],.088);
 }
 const canopy=[];
 for(let i=0;i<4;i++){
  const a=(i+.34*rand(i,4))*TAU/4+rand(1,6)*TAU,r=.41+rand(i,5)*.24,x=Math.cos(a)*r+dx,z=Math.sin(a)*r+dz,y=height-.13+rand(i,7)*.56;
  B([dx*.69,height*.61,dz*.69],[x*.90,y,z*.90],.09);
  const o=new T.Mesh(sculptCanopy((Math.floor(seed*3.31)+31+i+3000)%7),matLeaf);
  o.position.set(x,y+.27,z);o.scale.set(.59+rand(i,44)*.27,.52+rand(i,11)*.38,.60+rand(i,31)*.26);o.rotation.y=a;group.add(o);o.castShadow=o.receiveShadow=true;canopy.push(o);
 }
 const crown=new T.Mesh(sculptCanopy(1),matLeaf);
 crown.position.set(dx*.6,height+.72,dz*.6);crown.scale.set(.79,.68,.69);crown.castShadow=crown.receiveShadow=true;group.add(crown);
 // A few individual curled, elongated leaves are big enough to read at play
 // distance, especially on the shaded lower skirt. They aren't the silhouette.
 const leaves=new T.InstancedMesh(leafGeometry,petalMat,39),o=new T.Object3D();
 for(let j=0;j<leaves.count;j++){
  const i=j%4,q=canopy[i],a=rand(j,91)*TAU,t=rand(j,96),s=.12+.081*rand(j,97),h=.91+.14*rand(j,98);
  o.position.set(q.position.x+Math.cos(a)*q.scale.x*h,q.position.y+(.35-t)*q.scale.y*.9,q.position.z+Math.sin(a)*q.scale.z*h);
  o.rotation.set(.7+rand(j,94)*1.32,a-Math.PI/2,(rand(j,92)-.5)*1.66);o.scale.set(s,s,s);o.updateMatrix();
  leaves.setMatrixAt(j,o.matrix);ivory.lerpColors(sage,pale,rand(j,99)*.76);leaves.setColorAt(j,ivory);
 }
 leaves.receiveShadow=true;group.add(leaves);
 return group;
}
