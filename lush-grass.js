// Painterly meadow: broad tapered ribbons, warm tips and cool, dark roots.
// All cover is decorative; one instanced draw per visible 8 m patch.
import * as T from './three.module.js';
import {grassMotion} from './grass-motion.js';

const {sin,cos,PI}=Math;
export const meadowNoise=(i,j=0)=>{const n=sin(i*127.1+j*311.7+19.43)*43758.5453123;return n-Math.floor(n)};
const palette=['#659339','#79a745','#74a340','#8aaa49','#609144','#95b653','#76a34b'].map(c=>new T.Color(c));
export function meadowColor(x,z,s,target=new T.Color()){
 const patch=.5+.18*sin(x*.89+z*.49)+.16*cos(z*.81-x*.28)+.12*sin(x*2.4-z*1.7);
 let a=Math.min(6,Math.max(0,Math.floor((patch*.68+meadowNoise(s,23)*.32)*7)));
 return target.copy(palette[a]).multiplyScalar(.93+.14*meadowNoise(s,19));
}
let prototype;
export function lushGrassGeometry(){
 if(prototype)return prototype;
 const p=[],c=[],ix=[],uv=[];
 for(let i=0;i<9;i++){
  const a=i*2.399963,i0=p.length/3,h=(i<6?.24:.14)+.21*meadowNoise(i,1),bow=.18+.15*meadowNoise(i,2),w=.021+.025*meadowNoise(i,3),r=.036+.093*meadowNoise(i,4);
  const dx=cos(a),dz=sin(a),sx=-dz,sz=dx;
  const localTint=.86+.16*meadowNoise(i,6);
  for(const [t,side] of [[0,-1],[0,1],[.58,-1],[.58,1],[1,0]]){
   const u=r+bow*t*t,v=side*w*(1-.48*t);
   p.push(dx*u+sx*v+.11*t*t,h*t,dz*u+sz*v+.055*t*t);
   const value=(.53+.75*t)*localTint;
   c.push(value*(.84+.28*t),value*(1.03+.05*t),value*(.80-.08*t));
   uv.push(.5+.5*side,t);
  }
  ix.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2,i0+2,i0+3,i0+4);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();g.userData.shared=true;
 return prototype=g;
}
// A jittered lattice produces full cover, without the big bare holes of
// independent random points. Coherent growth pockets keep it from reading as tiles.
export function meadowPatches(field,{clear=()=>true,coarse=false,cell=8,spacing=coarse?.30:.255}={}){
 const groups=new Map();
 const left=field.x-field.w/2,right=field.x+field.w/2,top=field.z-field.d/2,bottom=field.z+field.d/2;
 for(let a=Math.ceil((left+.22)/spacing);a*spacing<right-.22;a++)
 for(let b=Math.ceil((top+.22)/spacing);b*spacing<bottom-.22;b++){
  const s=a*757+b*2137,rand=meadowNoise(a,b),x=(a+(rand-.5)*.61)*spacing,z=(b+(meadowNoise(b,a)-.5)*.61)*spacing;
  if(x<left+.14||x>right-.14||z<top+.14||z>bottom-.14||!clear(x,z))continue;
  const patch=.5+.25*sin(x*.85+sin(z*.88))+.23*cos(z*.92-x*.18);
  if(meadowNoise(s,7)<.025+.07*(1-patch))continue;
  const scale=.83+.25*meadowNoise(s,2),height=.73+.49*patch+.31*meadowNoise(s,9),angle=1.2+.55*sin(.32*x+.23*z)+PI*2*meadowNoise(s,3);
  const k=Math.floor(x/cell)+':'+Math.floor(z/cell);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push({x,z,s,scale,height,angle,flower:meadowNoise(s,11)>.973&&patch>.30});
 }
 return [...groups.values()];
}

export function paintMeadowPatch(points,y,material){
 const g=lushGrassGeometry(),mesh=new T.InstancedMesh(g,grassMotion(material),points.length),dummy=new T.Object3D(),color=new T.Color();
 mesh.name='lush-meadow-patch';
 points.forEach((p,i)=>{
  dummy.position.set(p.x,typeof y==='function'?y(p.x,p.z):y,p.z);dummy.rotation.set(0,p.angle,0);dummy.scale.set(p.scale,p.height,p.scale);dummy.updateMatrix();
  mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,meadowColor(p.x,p.z,p.s,color));
 });
 mesh.castShadow=false;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.42;
 return mesh;
}
let bloomGeometry,bloomMat;
function daisies(){
 if(bloomGeometry)return bloomGeometry;
 const p=[],c=[],ix=[],white=new T.Color('#fff2c9'),gold=new T.Color('#e2ad3f'),stem=new T.Color('#658e40');
 const vert=(x,y,z,t)=>{p.push(x,y,z);c.push(t.r,t.g,t.b)};
 for(let i=0;i<3;i++){
  const a=i*2.3999,x=.078*cos(a),z=.078*sin(a),h=.12+.05*i,r=.034+.009*i;
  const v=p.length/3;
  vert(x-.008,0,z,stem);vert(x+.008,0,z,stem);vert(x-.003,h,z,stem);vert(x+.003,h,z,stem);ix.push(v,v+1,v+2,v+1,v+3,v+2);
  for(let j=0;j<5;j++){
   const t=j*2*PI/5,b=p.length/3,dx=cos(t),dz=sin(t),tone=i===2?gold:white;
   vert(x,y(h,0),z,tone);vert(x+dx*r-dz*r*.44,y(h,.015),z+dz*r+dx*r*.44,tone);vert(x+dx*r*1.36,y(h,.015),z+dz*r*1.36,tone);vert(x+dx*r+dz*r*.44,y(h,.015),z+dz*r-dx*r*.44,tone);
   ix.push(b,b+1,b+2,b,b+2,b+3);
  }
  const b=p.length/3;vert(x,h+.022,z,gold);
  for(let j=0;j<5;j++){const t=j*2*PI/5;vert(x+cos(t)*.018,h+.020,z+sin(t)*.018,gold);ix.push(b,b+1+j,b+1+(j+1)%5)}
 }
 function y(h,d){return h+d}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();g.userData.shared=true;return bloomGeometry=g;
}
export function paintMeadowFlowers(points,y){
 const flowers=points.filter(p=>p.flower);if(!flowers.length)return null;
 if(!bloomMat){bloomMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89});bloomMat.userData.seasonSurface='grass';grassMotion(bloomMat,{flower:true});}
 const mesh=new T.InstancedMesh(daisies(),bloomMat,flowers.length),d=new T.Object3D();
 mesh.name='meadow-wildflowers';
 for(let i=0;i<flowers.length;i++){const p=flowers[i];d.position.set(p.x,(typeof y==='function'?y(p.x,p.z):y)+.01,p.z);d.rotation.y=p.angle;d.scale.setScalar(.80+.50*meadowNoise(p.s,12));d.updateMatrix();mesh.setMatrixAt(i,d.matrix);}
 mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();return mesh;
}
