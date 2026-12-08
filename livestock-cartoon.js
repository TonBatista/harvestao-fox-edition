import * as T from './three.module.js';
import {livestockMeshData} from './livestock-mesh-data.js?v=0.58.6m1';

const cache=new Map();
const wash=new T.MeshStandardMaterial({vertexColors:true,roughness:.87});
wash.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 inkView = isOrthographic ? vec3(0.0,0.0,1.0) : normalize(vViewPosition);
  float edgeInk = 1.0-smoothstep(0.048,0.222,abs(dot(normal,inkView)));
  outgoingLight = mix(outgoingLight, vec3(0.085,0.034,0.017), edgeInk*0.92);
  #include <opaque_fragment>
 `);
};
wash.customProgramCacheKey=()=> 'livestock-ink-one-surface-v1';
const decode=(s,A)=>new A(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const ramp=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};

function prepare(species) {
 const d=livestockMeshData[species];
 if(!d)throw new RangeError('Espécie desconhecida: '+species);
 const p=Float32Array.from(decode(d.p,Int16Array),x=>x/8192);
 const color=Float32Array.from(decode(d.c,Uint8Array),x=>linear(x/255));
 const indices=decode(d.i,Uint16Array),g=new T.BufferGeometry();
 const feet=[-1,1].flatMap(sign=>d.feet.map(([x,y,z])=>[sign*x,y,z]));
 const weights=new Float32Array(4*p.length/3), bones=new Uint16Array(weights.length);
 const [hx,hy,hz]=d.head;
 for(let i=0,n=p.length/3;i<n;i++){
  const x=p[i*3],y=p[i*3+1],z=p[i*3+2];
  const head=ramp(hz-.23,hz+.31,z)*ramp(hy-.44,hy-.05,y);
  const distances=feet.map(([fx,fy,fz])=>(x-fx)**2+(z-fz)**2*.7);
  let nearest=0;for(let j=1;j<4;j++)if(distances[j]<distances[nearest])nearest=j;
  const joint=feet[nearest][1];
  const legWeight=(1-ramp(joint*.69,joint+.18,y))*(1-ramp(.025,.16,distances[nearest]))*(1-head);
  weights.set([1-head-legWeight,head,legWeight,0],i*4);
  bones.set([0,1,2+nearest,0],i*4);
 }
 g.setAttribute('position',new T.BufferAttribute(p,3));
 g.setAttribute('color',new T.BufferAttribute(color,3));
 g.setAttribute('skinIndex',new T.BufferAttribute(bones,4));
 g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();g.computeBoundingSphere();
 g.boundingSphere.radius+=.25;
 g.userData.shared=true;return {g,feet,head:d.head};
}
export function makeCartoonLivestock(species){
 if(!cache.has(species))cache.set(species,prepare(species));
 const data=cache.get(species);
 const root=new T.Group(),body=new T.Bone(),head=new T.Bone(),legs=[];
 root.name='pasture-cartoon-'+species;body.name='Tronco';head.name='Cabeça';
 const mesh=new T.SkinnedMesh(data.g,wash);mesh.name='Escultura articulada contínua';
 root.add(mesh);mesh.add(body);body.add(head);head.position.fromArray(data.head);
 for(const p of data.feet){const k=new T.Bone();k.name='Perna '+(legs.length+1);k.position.fromArray(p);mesh.add(k);legs.push(k);}
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
 root.updateMatrixWorld(true);mesh.bind(new T.Skeleton([body,head,...legs]));return {root,body,head,legs};
}
