import * as T from './three.module.js';
import {artisanMaterial} from './art-direction.js?v=0.58.8';
const palette=['#bcb6a3','#c8bcaa','#c1b9a8','#aaab99','#d0c3a9','#b5ad9e'];
const sandstones=palette.map(c=>new T.Color(c));
const s=(a,b)=>{const q=Math.sin(a*32.64+b*94.71)*24281.64;return q-Math.floor(q)};
const TAU=Math.PI*2;
export function makeFieldWell(){
 const root=new T.Group();root.name='hand-set-stone-well';
 const V=[],UV=[],C=[],I=[],ci=new T.Color();
 const colorStone=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,color:'#fff8e5'});
 colorStone.userData.seasonSurface='stone';
 // Arc bricks share exact radial geometry but have rolled edges, distinct
 // hand-chiseled heights, and an inside wall circling the water.
 function block(a,b,y,h,outer,inner,k){
  const ni=11,P=[[-1,-.67],[-.63,-1],[.63,-1],[1,-.67],[1,.67],[.63,1],[-.63,1],[-1,.67]],root=V.length/3;
  const seam=.010+.012*s(k,5);
  for(let j=0;j<=ni;j++){
   const u=j/ni,t=a+(b-a)*u,bend=.010*Math.sin(t*9+k*.42),m=(outer+inner)*.5,w=(outer-inner)*.5;
   const bevel=.89+.11*Math.min(1,Math.sin(u*Math.PI)*5);
   for(let i=0;i<8;i++){
    const [rr,py]=P[i],r=m+rr*w*bevel+bend+seam*Math.sin(u*11.8+i*.52);
    V.push(Math.sin(t)*r,y+(py*h*.5+.006*Math.cos(i*.51+t*13+k))*bevel,Math.cos(t)*r);
    UV.push(u,i/7);
    ci.copy(sandstones[k%sandstones.length]).multiplyScalar(.92+.095*rr+.064*Math.sin(t*23.6+py*2.1));
    C.push(ci.r,ci.g,ci.b);
    if(j){const f=root+(j-1)*8+i,z=root+(j-1)*8+(i+1)%8;I.push(f,z,f+8,z,z+8,f+8);}
   }
  }
  for(const end of[0,ni]){
   const vert=V.length/3,t=end?b:a,r=(outer+inner)*.5;
   V.push(Math.sin(t)*r,y,Math.cos(t)*r);UV.push(.5,.5);
   ci.copy(sandstones[k%sandstones.length]).multiplyScalar(.81);C.push(ci.r,ci.g,ci.b);
   for(let i=0;i<8;i++){const a=root+end*8+i,b=root+end*8+(i+1)%8;I.push(vert,end?b:a,end?a:b);}
  }
 }
 for(let layer=0;layer<4;layer++){
  const top=layer===3,n=top?9:11,r=top?.93:layer===0?.91:.84,c=top?.60:.635;
  for(let j=0;j<n;j++){
   const a=(j+layer*.48)*TAU/n,b=a+TAU/n,k=layer*11+j;
   block(a+.013,b-.016,.11+layer*.213,.205+(s(k,2)-.5)*.027,r+(s(k,1)-.5)*.046,c,k);
  }
 }
 // Correct winding against an outward radial sample.
 let winding=0;
 for(let i=0;i<I.length;i+=3){
  const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
  winding+=V[a]*(V[b+1]*V[c+2]-V[b+2]*V[c+1])+V[a+1]*(V[b+2]*V[c]-V[b]*V[c+2])+V[a+2]*(V[b]*V[c+1]-V[b+1]*V[c]);
 }
 if(winding<0)for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]];
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const o=new T.Mesh(g,colorStone);o.castShadow=o.receiveShadow=true;root.add(o);
 const m=(geometry,material,x,y,z)=>{const p=new T.Mesh(geometry,material);p.position.set(x,y,z);p.castShadow=p.receiveShadow=true;root.add(p);return p;};
 const wood=artisanMaterial('#997c60','wood'),lightWood=artisanMaterial('#b39471','wood'),fired=artisanMaterial('#aa6c59','roof');
 const waterMat=new T.MeshStandardMaterial({color:'#4c736f',roughness:.21,metalness:.26,emissive:'#1e3835',emissiveIntensity:.24});
 const water=m(new T.CircleGeometry(.632,36),waterMat,0,.42,0);water.rotateX(-Math.PI/2);water.castShadow=false;
 for(const side of [-1,1]){
  const post=m(new T.CylinderGeometry(.060,.10,2.0,10),wood,side*.84,1.1,0);post.rotation.z=side*.021;
  const collar=m(new T.BoxGeometry(.18,.135,.16),lightWood,side*.812,1.93,0);collar.rotation.y=.09*side;
  for(let j=0;j<7;j++){
   const blade=m(new T.BoxGeometry(1.07,.075,.26),j%3===0?lightWood:wood,side*.485,2.192,-.73+j*.24);
   blade.rotation.z=-side*.39;
   const tile=m(new T.BoxGeometry(1.088,.06,.248),fired,side*.487,2.255,-.732+j*.244);
   tile.rotation.z=-side*.39;tile.rotation.y=(s(j,77)-.5)*.012;
  }
 }
 const spindle=m(new T.CylinderGeometry(.075,.075,1.71,12),lightWood,0,1.36,0);spindle.rotation.z=Math.PI/2;
 const spool=m(new T.CylinderGeometry(.106,.106,.26,12),wood,0,1.36,0);spool.rotation.z=Math.PI/2;
 const ropeMat=artisanMaterial('#d6bc94','wood');
 m(new T.CylinderGeometry(.016,.016,.72,8),ropeMat,.055,1.0,.08);
 for(let i=0;i<5;i++){
  const rope=m(new T.TorusGeometry(.106,.014,6,22),ropeMat,-.095+i*.039,1.36,0);rope.rotation.y=Math.PI/2;
 }
 const bucket=m(new T.CylinderGeometry(.13,.109,.21,12,1,true),lightWood,.055,.615,.083);bucket.material.side=T.DoubleSide;
 for(const by of [.553,.692]){const band=m(new T.TorusGeometry(by>.6?.129:.111,.012,6,24),wood,.055,by,.083);band.rotation.x=Math.PI/2;}
 const handle=m(new T.TorusGeometry(.127,.012,6,18,Math.PI),wood,.055,.706,.083);handle.rotation.y=.22;
 return root;
}
