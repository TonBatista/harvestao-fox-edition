// Replace the photo-derived lower hair bridge with real braided strand geometry.
// Run from the root with female HFX source files from preview 0.60.0.
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import * as T from '../three.module.js';
const P='farmer-ton/wardrobe-assets/',TAU=2*Math.PI;
const source=process.argv[2];
const clamp=(p,a=0,b=1)=>Math.max(a,Math.min(b,p));
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const V=(x,y,z)=>new T.Vector3(x,y,z);
function fromFile(path){
 const data=fs.readFileSync(path),raw=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),dv=new DataView(raw);
 if(dv.getUint32(0,false)!==0x48465831)throw Error('not HFX1');
 const len=dv.getUint32(4,true),m=JSON.parse(Buffer.from(raw,8,len)),n=m.vertexCount,k=8+4*Math.ceil(len/4);
 return {m,p:new Float32Array(raw,k,3*n),normal:new Int8Array(raw,k+12*n,4*n),c:new Uint8Array(raw,k+16*n,4*n),i:new Uint16Array(raw,k+28*n,m.indexCount)};
}
function geom(){return {vertices:[],triangles:[],map:new Map()}}
function vFor(m,i){
 const k=3*i,l=4*i;
 return {p:[...m.p.subarray(k,k+3)],n:[...m.normal.subarray(l,l+3)].map(v=>v/127),c:[...m.c.subarray(l,l+3)].map(v=>v/255),b:[1,0,0,0],w:[255,0,0,0],key:String(i)};
}
function clipVal(v){
 // Keep the jaw and slender replacement neck; just cut away the old
 // fused hair bridge where the independent braids take over.
 const ax=Math.abs(v.p[0]), cut=1.032+.153*smooth(ax,.10,.212);
 return v.p[1]-cut;
}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function between(a,b,t){return {p:lerp(a.p,b.p,t),n:lerp(a.n,b.n,t),c:lerp(a.c,b.c,t),b:a.b,w:a.w,key:[a.key,b.key].sort().join('/')}}
function append(g,v){
 if(!g.map.has(v.key)){g.map.set(v.key,g.vertices.length);g.vertices.push(v)}return g.map.get(v.key);
}
function clipFace(g,verts){
 const loop=[];
 for(let i=0;i<3;i++){
  const a=verts[i],b=verts[(i+1)%3], A=clipVal(a),B=clipVal(b);
  if(A>=0)loop.push(a);
  if((A>=0)!==(B>=0))loop.push(between(a,b,A/(A-B)));
 }
 for(let j=1;j+1<loop.length;j++)g.triangles.push(append(g,loop[0]),append(g,loop[j]),append(g,loop[j+1]));
}
function generateBraids(hair,ties,lod=1){
 let serial=0;
 for(const side of [-1,1]){
  const base=side<0?24:26;
  const path=new T.CatmullRomCurve3([
   V(side*.231,1.305,-.081),V(side*.251,1.267,-.071),V(side*.269,1.208,-.053),
   V(side*.275,1.154,-.030),V(side*.291,1.081,-.047),V(side*.303,1.019,-.070),
   V(side*.306,.972,-.090)]);
  const d=path.getTangentAt(1).normalize();
  const tailAt=path.getPointAt(1);
  const norm=(coord,u)=>{
   const w2=smooth(coord.y,1.158,1.046), rooted=smooth(u,.008,.165);
   const low=Math.round(w2*rooted*255),up=Math.round((1-w2)*rooted*255);
   return [[1,base,base+1,0],[255-up-low,up,low,0]];
  };
  const color=(light,sideIndex)=>[.593*light,.365*light,.101*light].map((v,i)=>v*(1+.049*Math.sin(sideIndex+i*.6)));
  const F=(u,curve)=>{const t=curve.getTangentAt(u).normalize(),a=V(0,0,1).cross(t).normalize(),b=t.clone().cross(a).normalize();return [a,b,t]};
  const renderTube=(g,curve,rows,rs,rFun,cFun,phaseIndex)=>{
   rows=Math.max(4,Math.round(rows*lod));rs=Math.max(7,Math.round(rs*lod));
   const initial=g.vertices.length;
   for(let j=0;j<=rows;j++){
    const u=j/rows,mid=curve.getPointAt(u),[a,b]=F(u,curve),params=rFun(u,a,b,mid);
    for(let k=0;k<rs;k++){
     const ang=TAU*k/rs,N=a.clone().multiplyScalar(Math.sin(ang)).addScaledVector(b,Math.cos(ang)).normalize();
     const sc=1+.033*Math.cos(ang*5+u*20+phaseIndex);
     const p=mid.clone().addScaledVector(a,Math.sin(ang)*params[0]*sc).addScaledVector(b,Math.cos(ang)*params[1]*sc);
     const [bones,w]=norm(p,curve===path?u:1);
     g.vertices.push({p:p.toArray(),n:N.toArray(),c:cFun(u,ang),b:bones,w,key:'h'+serial++});
    }
   }
   for(let j=0;j<rows;j++)for(let k=0;k<rs;k++){
    const a=initial+j*rs+k,b=initial+j*rs+(k+1)%rs,c=a+rs,e=b+rs;
    g.triangles.push(a,c,b,b,c,e);
   }
  };
  // Long ribbons weave around the same core; not a sequence of disconnected balls.
  for(let strand=0;strand<3;strand++){
   renderTube(hair,path,42,10,(u,a,b,mid)=>{
    const phi=(3.18*u+.15+strand/3)*TAU;
    const thick=(.021-.0068*u)*(.69+.41*sinEdge(u));
    const local=(.029-.010*u)*(.89+.15*Math.sin(u*Math.PI));
    mid.addScaledVector(a,Math.sin(phi)*thick).addScaledVector(b,Math.cos(phi)*thick*.85);
    return [local,local*.87];
   },(u,ang)=>color(.87+.18*Math.sin(ang*.51+u*3.8)**2+.095*Math.cos(u*29-strand*.93),strand*.49),strand);
  }
  const knot=new T.CatmullRomCurve3([tailAt.clone().addScaledVector(d,-.014),tailAt.clone().addScaledVector(d,-.004),tailAt.clone().addScaledVector(d,.006),tailAt.clone().addScaledVector(d,.018)]);
  renderTube(ties,knot,5,16,(u)=>[.031*Math.pow(Math.sin(Math.PI*u),.22)+.008,.028*Math.pow(Math.sin(Math.PI*u),.22)+.006],(u,a)=>[.213+.035*Math.sin(a),.108,.044],1);
  for(let k=0;k<3;k++){
   const offset=(k-1)*.014;
   const tail=new T.CatmullRomCurve3([tailAt.clone().add(V(offset*.5,0,0)),tailAt.clone().addScaledVector(d,.039).add(V(offset*.92,0,.019)),tailAt.clone().addScaledVector(d,.073+Math.abs(k-1)*.010).add(V(offset*1.50,0,.036)),tailAt.clone().addScaledVector(d,.112-Math.abs(k-1)*.020).add(V(offset*2.32,0,.052))]);
   renderTube(hair,tail,14,9,u=>{const r=(.015+.016*Math.sin(Math.PI*u))*(1-.99*smooth(u,.44,1));return [r,r*.80]},(u,a)=>color(.92+.17*Math.cos(a*.70+u*2.1),k*.85),k);
  }
 }
}
const sinEdge=u=>Math.sin(Math.PI*clamp(u+.115))**.53;
function encode(g){
 let count=0,last=0;const groups=[],all=[],inds=[];
 for(const role of ['fixed','hair']){
  const x=g[role];groups.push({role,start:last,count:x.triangles.length});
  all.push(...x.vertices);inds.push(...x.triangles.map(v=>v+count));count+=x.vertices.length;last+=x.triangles.length;
 }
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const vecN=new T.Vector3();
 for(const s of all)for(let j=0;j<3;j++){min[j]=Math.min(min[j],s.p[j]);max[j]=Math.max(max[j],s.p[j])}
 const json=Buffer.from(JSON.stringify({vertexCount:count,indexCount:inds.length,groups,bounds:{min,max}}));
 const h=Buffer.alloc(8+4*Math.ceil(json.length/4));h.write('HFX1');h.writeUInt32LE(json.length,4);json.copy(h,8);
 const p=new Float32Array(count*3),n=new Int8Array(count*4),c=new Uint8Array(count*4),j=new Uint8Array(count*4),w=new Uint8Array(count*4);
 for(let i=0;i<count;i++){
  const s=all[i];p.set(s.p,i*3);vecN.fromArray(s.n).normalize();
  n.set([Math.round(vecN.x*127),Math.round(vecN.y*127),Math.round(vecN.z*127),0],i*4);
  c.set([...s.c.map(v=>Math.round(clamp(v)*255)),255],i*4);j.set(s.b,i*4);w.set(s.w,i*4);
 }
 console.log(count,inds.length/3,groups);
 return Buffer.concat([h,...[p,n,c,j,w,Uint16Array.from(inds)].map(a=>Buffer.from(a.buffer))]);
}
export {generateBraids,encode,geom};
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
if(!source)throw Error('Informe a pasta dos assets da prévia 0.60.0.');
for(const name of ['head-female-bare.bin','head-female-cap.bin']){
 const a=fromFile(source.replace(/\/?$/,'/')+name),g={fixed:geom(),hair:geom()};
 for(const group of a.m.groups){
  const s=g[group.role];if(!s)throw Error('unsupported role');
  for(let i=group.start;i<group.start+group.count;i+=3)clipFace(s,[vFor(a,a.i[i]),vFor(a,a.i[i+1]),vFor(a,a.i[i+2])]);
 }
 generateBraids(g.hair,g.fixed);fs.writeFileSync(P+name,encode(g));
}

}
