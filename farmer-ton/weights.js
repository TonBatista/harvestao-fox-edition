import {MathUtils} from '../three.module.js';
const s=MathUtils.smoothstep;
export const BONES=Object.freeze({torso:0,head:1,leftArm:2,rightArm:3,leftHip:4,leftShin:5,leftBoot:6,rightHip:7,rightShin:8,rightBoot:9,leftElbow:10,rightElbow:11,leftKneeSupport:12,rightKneeSupport:13,leftElbowSupport:14,rightElbowSupport:15,leftShoulderSupport:16,rightShoulderSupport:17,leftHand:18,rightHand:19,leftFingers:20,rightFingers:21,leftThumb:22,rightThumb:23});
export const REST=Object.freeze({height:1.8,shoulder:[.225,.952,.035],elbow:[.388,.773,.066],grip:[.493,.638,.105],fingerPivot:[.515,.610,.094],thumbPivot:[.469,.636,.159],head:[0,1.102,.015],hip:[.153,.539,.037],thigh:.213,shin:.200,kneeShift:.038,ankleShift:-.020});
const N=24,lim=(x,a,b)=>Math.max(a,Math.min(b,x));
export function rawTonWeights(x,y,z){
 const row=new Float64Array(N),r=Math.abs(x),side=x>=0?1:0;
 // Paint a torso boundary that follows the shirt armhole. Only the backpack
 // side of the back is protected; the back face of the sleeves moves with them.
 const shoulderCut=.235+(.945-y)*.24,
  below=1-s(y,.727,.899),
  lateral=MathUtils.lerp(s(r,shoulderCut-.027,shoulderCut+.081),s(r,.278,.346),below),
  bag=(1-s(z,-.135,-.044))*(1-s(r,.210,.305)),
  sleeve=lateral*(1-s(y,.990,1.066))*s(y,.453,.502)*(1-bag),
  neck=s(y,1.078+.043*(1-s(z,-.19,-.075)),1.160)*(1-s(r,.185,.271)*(1-s(y,1.113,1.250))),
  hood=(1-sleeve)*neck,
  leg=(1-sleeve-hood)*(1-s(y,.487,.604)),
  waist=1-sleeve-hood-leg;
 const shoulderSupport=.77*Math.sin(Math.PI*sleeve)**1.25*(1-neck)*(1-below*.93),blendTorso=Math.min(waist,shoulderSupport*.5),blendSleeve=Math.min(sleeve,shoulderSupport*.5);
 row[0]=waist-blendTorso;row[1]=hood;row[16+side]=blendTorso+blendSleeve;
 const armShare=sleeve-blendSleeve;
 // Elbow is measured along the A-pose sleeve axis, with a half-angle helper
 // at the joint rather than mixing the upper arm directly into the whole cuff.
 const tangent=(r-.388)*.675+(y-.773)*(-.738)+(z-.066)*.084,
  elbow=s(tangent,-.103,.112),elbowSupport=.74*(1-s(Math.abs(tangent),.009,.098));
 row[2+side]=armShare*(1-elbow)*(1-elbowSupport);
 const wristDistance=(r-.493)*.63+(y-.638)*(-.75)+(z-.105)*.18;
 const wrist=s(wristDistance,-.052,.046);
 row[10+side]=armShare*elbow*(1-elbowSupport)*(1-wrist);
 row[18+side]=armShare*elbow*(1-elbowSupport)*wrist;
 row[14+side]=armShare*elbowSupport;
 // The stitched glove is already sculpted with four tips and a distinct thumb.
 // Fit the bind envelopes to those actual mesh landmarks, not to the forearm.
 // The fingers share a single knuckle joint across the palm width; the thumb
 // swings from its own web. Move their complete distal weights out of the cuff.
 const fingerDist=(r-.515)*.52-(y-.610)*.854,
  fingerZone=s(fingerDist,-.020,.043)*s(r,.461,.511),
  thumbZone=s(z,.126,.173)*(1-s(r,.456,.503))*(1-s(y,.628,.657))*s(r,.395,.419),
  fingers=fingerZone*(1-thumbZone),handArt=fingers+thumbZone;
 row[20+side]=armShare*fingers;row[22+side]=armShare*thumbZone;
 for(const i of [2+side,10+side,14+side,18+side])row[i]*=1-handArt;
 // Above the crotch both hips share influence. Below it each leg owns its
 // inner seam, even where UV islands duplicate the same vertex.
 const blend=.022+.045*s(y,.390,.522),towardsRight=s(x,-blend,blend);
 for(let i=0;i<2;i++){
  const local=leg*(i?towardsRight:1-towardsRight),offset=4+i*3,
   knee=1-s(y,.229,.434),ankle=1-s(y,.106,.196),
   kneeSupport=.72*(1-s(Math.abs(y-.326),.016,.113));
  row[offset]=local*(1-knee)*(1-kneeSupport);
  row[offset+1]=local*knee*(1-ankle)*(1-kneeSupport);
  row[offset+2]=local*knee*ankle*(1-kneeSupport);
  row[12+i]=local*kneeSupport;
 }
 return row;
}
export function packWeights(row){
 const top=Array.from(row,(w,b)=>[b,w]).filter(x=>x[1]>.00005).sort((a,b)=>b[1]-a[1]||a[0]-b[0]).slice(0,4);
 if(!top.length)top.push([0,1]);
 const sum=top.reduce((a,p)=>a+p[1],0);
 while(top.length<4)top.push([0,0]);
 return {bones:top.map(p=>p[0]),weights:top.map(p=>p[1]/sum)};
}
export const makeTonWeights=(x,y,z)=>packWeights(rawTonWeights(x,y,z));
export function surfaceTonWeights(xyz,triangles){
 const count=xyz.length/3,sites=[],weld=new Map(),lookup=new Uint16Array(count);
 for(let i=0;i<count;i++){
  const j=i*3,x=xyz[j],y=xyz[j+1],z=xyz[j+2],key=[x,y,z].map(t=>Math.round(t*1e5)).join('/');
  if(!weld.has(key)){
   weld.set(key,sites.length);
   sites.push({x,y,z,neighbors:new Set(),prior:rawTonWeights(x,y,z),links:[],locked:false});
  }
  lookup[i]=weld.get(key);
 }
 for(let i=0;i<triangles.length;i+=3){
  const a=lookup[triangles[i]],b=lookup[triangles[i+1]],c=lookup[triangles[i+2]];
  if(a!==b){sites[a].neighbors.add(b);sites[b].neighbors.add(a)}
  if(b!==c){sites[b].neighbors.add(c);sites[c].neighbors.add(b)}
  if(c!==a){sites[c].neighbors.add(a);sites[a].neighbors.add(c)}
 }
 for(const v of sites){
  v.locked=(v.y>1.165||v.y<.098||v.z<-.166&&Math.abs(v.x)<.202&&v.y>.627&&v.y<1.105||
    Math.abs(v.x)>.437&&v.y<.725&&v.y>.484)&&Math.max(...v.prior)>.985;
  let sum=0;
  for(const i of v.neighbors){
   const p=sites[i],d=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z);
   if(d>.145)continue;
   let w=1/Math.max(.017,d);
   if((v.x*p.x<0)&&(v.y<.450||p.y<.450))w*=.13;
   v.links.push([i,w]);sum+=w;
  }
  v.links.forEach(x=>x[1]/=sum||1);
 }
 let pass=sites.map(v=>v.prior);
 // Seam duplicates see the same welded neighborhood. Anchoring to the initial
 // painted prior after every pass prevents accidental bleeding into accessories.
 for(let k=0;k<5;k++)pass=sites.map((v,i)=>{
  if(v.locked||!v.links.length)return v.prior;
  const digits=v.prior[20]+v.prior[21]+v.prior[22]+v.prior[23];
  const next=new Float64Array(N),rate=digits>.05?.24:.49;
  for(let b=0;b<N;b++){
   let val=0;for(const [j,w] of v.links)val+=pass[j][b]*w;
   next[b]=lim(val*rate+v.prior[b]*(1-rate),0,1);
  }
  return next;
 });
 const packed=pass.map(packWeights),indices=new Uint16Array(count*4),weights=new Float32Array(count*4);
 for(let i=0;i<count;i++){const v=packed[lookup[i]];indices.set(v.bones,i*4);weights.set(v.weights,i*4);}
 return {indices,weights};
}
