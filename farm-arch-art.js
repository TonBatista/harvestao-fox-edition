import * as T from './three.module.js';
import {artisanMaterial} from './art-direction.js?v=0.58.8';
const pi=Math.PI;
const paint=['#c9bca4','#b8b2a1','#c6b9a7','#d8cbb5','#c7bca9'];
const moss=['#86975c','#9fa86c','#677d4f'];
const leaf=new T.SphereGeometry(1,7,5);
const step=(i,j)=>{let q=Math.sin(i*33.29+j*467.1)*8725.67;return q-Math.floor(q);};
// Eight rings wrap a beveled masonry cross section. Flattened grout spaces
// give the silhouettes rhythm without using deep cuts that look like blocks.
function stoneStrip(shape,seed,n=6,round=.16){
 const p=[],uv=[],idx=[],rings=8;
 const profile=[[-1+round,-1], [1-round,-1],[1,-1+round],[1,1-round],[1-round,1],[-1+round,1],[-1,1-round],[-1,-1+round]];
 for(let i=0;i<=n;i++)for(let j=0;j<rings;j++){
  const t=i/n,bevel=Math.min(1,Math.sin(pi*t)*7), [r,x]=profile[j],edge=.92+.08*bevel;
  const pos=shape(t,r*edge,x*edge,seed);
  p.push(...pos);uv.push(t,j/rings);
  if(i){const a=(i-1)*rings+j,b=(i-1)*rings+(j+1)%rings,c=i*rings+j,d=i*rings+(j+1)%rings;idx.push(a,c,b,b,c,d);}
 }
 for(const end of [0,n]){
  const k=p.length/3,c=profile.reduce((sum,_,i)=>{const j=(end*rings+i)*3;return [sum[0]+p[j]/rings,sum[1]+p[j+1]/rings,sum[2]+p[j+2]/rings]},[0,0,0]);
  p.push(...c);uv.push(.5,.5);
  for(let i=0;i<rings;i++){const a=end*rings+i,b=end*rings+(i+1)%rings;idx.push(k,end?b:a,end?a:b);}
 }
 let volume=0;
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
  volume+=p[a]*(p[b+1]*p[c+2]-p[b+2]*p[c+1])+p[a+1]*(p[b+2]*p[c]-p[b]*p[c+2])+p[a+2]*(p[b]*p[c+1]-p[b+1]*p[c]);
 }
 if(volume<0)for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function makeFarmArch(){
 const stone=paint.map(c=>artisanMaterial(c,'stone')),ivies=moss.map(c=>artisanMaterial(c,'leaf'));
 const root=new T.Group();root.name='Portal de pedra esculpida';
 function add(g,m){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;root.add(o);return o;}
 for(const side of [-1,1]){
  add(stoneStrip((t,r,x)=>[x*.404,-.08+t*.29,side*2.39+r*.41],0,8,.29),stone[2]);
  add(stoneStrip((t,r,x)=>[x*.325,.2+t*.28,side*2.39+r*.343],0,8,.23),stone[1]);
  add(stoneStrip((t,r,x)=>[x*(.306+.016*Math.sin(t*pi)),.468+t*2.016,side*2.39+r*(.261+.026*(1-t))],0,24,.30),stone[0]);
  // Low ivy winds up the outer face; the entrance and wooden leaves stay clear.
  for(let i=0;i<23;i++){
   const t=i/22,j=side>0?i:i+23;
   const y=.04+Math.pow(t,1.17)*1.44,z=side*(2.58+step(j,5)*.23-.135*t);
   const o=new T.Mesh(leaf,ivies[Math.floor(step(j,9)*3)]);
   o.position.set(-.42-step(j,3)*.24,y,z);
   o.rotation.set(step(j,1)*2,step(j,7)*pi,side*(.45+step(j,2)));
   o.scale.set(.06+step(j,6)*.061,.021,.054+step(j,3)*.068);
   root.add(o);
  }
 }
 // Long inset rail follows the entire arc. No loose blocks or deep segment cuts.
 const ring=(radius,band,depth,slide,stoneIndex)=>add(stoneStrip((t,r,x)=>{
  const a=t*pi,rad=radius+r*band;
  return [slide+x*depth,2.448+Math.sin(a)*rad*.99,Math.cos(a)*rad];
 },0,94,.26),stone[stoneIndex]);
 ring(2.392,.279,.361,0,0);
 ring(2.579,.079,.065,-.343,3);ring(2.579,.079,.065,.343,3);
 ring(2.212,.067,.052,-.326,1);ring(2.212,.067,.052,.326,1);
 for(const side of [-1,1]){const o=new T.Mesh(new T.SphereGeometry(1,12,8),stone[4]);o.position.set(side*.388,4.782,0);o.scale.set(.030,.149,.114);o.castShadow=true;o.receiveShadow=true;root.add(o);}
 return root;
}
