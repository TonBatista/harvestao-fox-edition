import * as T from '../three.module.js';
import {BONES,REST,rawTonWeights,packWeights} from './weights.js?v=3';

const lerp=T.MathUtils.lerp,sm=T.MathUtils.smoothstep,TAU=Math.PI*2;
const rgba=c=>new T.Color(c),vec=p=>new T.Vector3(...p);
const left=[BONES.leftArm,BONES.leftElbow,BONES.leftHand,BONES.leftFingers,BONES.leftThumb], right=[BONES.rightArm,BONES.rightElbow,BONES.rightHand,BONES.rightFingers,BONES.rightThumb];
const color={
 skin:['#eac2a1','#d17860','#a06952'],ear:'#d8937d',lip:'#a95550',lowerLip:'#db9a83',
 eye:'#fff2d9',eyeDark:'#342d25',iris:'#69593e',irisLight:'#ad835a',pupil:'#261b16',glint:'#fffbea',
 denim:['#74697a','#534657','#39323f'],ivory:['#ead9b5','#cec0a1','#a08a70'],
 seam:'#ae8d65',olive:'#706e4e',leather:['#8c5f43','#996d4c','#583d33'],sole:'#43392c',gold:'#af8250',scarf:'#cf8a65',
 hair:['#866d5e','#ad8c72','#61493b'],thread:'#77733c',
};
function newBuild(){
 const vs=[],ns=[],cs=[],bs=[],ws=[],channels=[],index=[];
 const single=(b)=>({bones:[b,0,0,0],weights:[1,0,0,0]});
 function put(geometry,paint,weight=BONES.torso,channel=0){
  const p=geometry.getAttribute('position'),n=geometry.getAttribute('normal');
  const base=vs.length/3,p0=typeof paint==='string'?rgba(paint):null;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),c=p0?.clone()??paint(x,y,z,i);
   const wiggle=1+.017*Math.sin(x*109+y*89)*Math.sin(z*119-y*49);
   c.multiplyScalar(wiggle);
   const {bones,weights}=typeof weight==='function'?weight(x,y,z):single(weight);
   vs.push(x,y,z);ns.push(n.getX(i),n.getY(i),n.getZ(i));cs.push(c.r,c.g,c.b);
   bs.push(...bones);ws.push(...weights);channels.push(channel);
  }
  if(geometry.index)for(const i of geometry.index.array)index.push(base+i);
  else for(let i=0;i<p.count;i++)index.push(base+i);
  geometry.dispose();
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [key,arr,n] of [['position',vs,3],['normal',ns,3],['color',cs,3],['foxTone',channels,1],['skinWeight',ws,4]])g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bs,4));g.setIndex(index);g.computeBoundingBox();g.computeBoundingSphere();return g;
 }
 return {put,finish};
}
function gradient(a,b,c,t){return rgba(a).lerp(rgba(b),sm(t,.20,.76)*.72).lerp(rgba(c),1-sm(t,.07,.55));}
function section(point, n, m, invert=false){
 const p=[],ii=[];
 for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
  p.push(...point(j/n,TAU*k/m,j,k));
  if(j&&k){const a=j*(m+1)+k,b=a-1,c=a-m-1,d=c-1;ii.push(...(invert?[d,c,b,c,a,b]:[d,b,c,c,b,a]));}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ii);g.computeVertexNormals();
 const N=g.attributes.normal;
 for(let j=0;j<=n;j++){
  const a=j*(m+1),b=a+m;
  const normal=new T.Vector3().fromBufferAttribute(N,a).add(new T.Vector3().fromBufferAttribute(N,b)).normalize();
  N.setXYZ(a,normal.x,normal.y,normal.z);N.setXYZ(b,normal.x,normal.y,normal.z);
 }
 return g;
}
function ell(p,scale,zr=0,segments=20){
 const g=new T.SphereGeometry(1,segments,Math.max(10,segments>>1));g.scale(...scale);if(zr)g.rotateZ(zr);g.translate(...p);return g;
}
function profile(rings,m=32,modifier=null){
 return section((u,t,j)=>{
  const [y,rx,rz,zc,xc=0]=rings[j],c=Math.cos(t),s=Math.sin(t);
  return modifier?.(y,rx*s+xc,rz*c+zc,t,j,u)??[rx*s+xc,y,rz*c+zc];
 },rings.length-1,m,true);
}
function pipe(anchors,r1,r2,segments=24,sides=8,phase=null){
 const path=new T.CatmullRomCurve3(anchors.map(vec));const p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),tangent=new T.Vector3();
 // Rails maintain their own orientation through the shoulder or plait;
 // radius can vary by ring without seams from intersection primitives.
 return section((u,v)=>{
  path.getPointAt(u,p);path.getTangentAt(u,tangent);
  a.set(0,0,1).addScaledVector(tangent,-tangent.z);if(a.lengthSq()<.025)a.set(1,0,0).addScaledVector(tangent,-tangent.x);
  a.normalize();b.crossVectors(tangent,a).normalize();
  const f=typeof r1==='function'?r1(u):r1,k=typeof r2==='function'?r2(u):r2;
  const q=p.clone().addScaledVector(a,f*Math.cos(v)).addScaledVector(b,k*Math.sin(v));
  if(phase){const h=phase(u);q.addScaledVector(a,h[0]);q.addScaledVector(b,h[1]);}
  return q.toArray();
 },segments,sides,true);
}
const all=(x,y,z)=>packWeights(rawTonWeights(x,y,z));
const bodyPaint=(x,y,z)=>gradient(...color.ivory,.55+.33*(y-.80)-.11*Math.abs(x)+.40*z);
const trouser=(x,y,z)=>gradient(...color.denim,.60+.57*y+.78*z);
const leather=(x,y,z)=>gradient(...color.leather,.36+.82*z+.65*y);
const facePaint=(x,y,z)=>rgba(color.skin[0]).lerp(rgba(color.skin[1]),.36*Math.exp(-((Math.abs(x)-.145)**2/.0055+(y-1.352)**2/.0035))*sm(z,.13,.26)
  +.14*sm(1.38-y,0,.19)+.16*sm(-z,.07,.24)).lerp(rgba('#ffdab2'),.22*sm(y,1.45,1.75)*sm(z,.04,.21));
const headGeo=()=>profile([
 [1.147,.001,.001,.107],[1.150,.062,.034,.113],[1.166,.112,.071,.112],[1.191,.149,.110,.095],
 [1.224,.180,.144,.076],[1.254,.196,.167,.069],[1.284,.215,.181,.064],[1.323,.232,.200,.059],
 [1.357,.245,.206,.052],[1.387,.249,.210,.049],[1.416,.243,.218,.035],[1.448,.240,.225,.023],
 [1.478,.236,.227,.024],[1.506,.237,.229,.026],[1.532,.233,.227,.030],[1.564,.226,.220,.033],
 [1.591,.214,.206,.035],[1.619,.198,.192,.04],[1.648,.178,.169,.05],[1.678,.146,.147,.056],
 [1.707,.101,.112,.062],[1.725,.053,.062,.063],[1.733,.001,.001,.067],
],56,(y,x,z,t)=>{
 const front=sm(Math.cos(t),.22,.85),abs=Math.abs(x);
 const nose=front*(.052*Math.exp(-(x*x/.00178+(y-1.343)**2/.00103))+.027*Math.exp(-(x*x/.00079+(y-1.402)**2/.0034)));
 const socket=.024*Math.exp(-((abs-.081)**2/.0049+(y-1.423)**2/.00169))*front;
 const cheeks=.023*Math.exp(-((abs-.150)**2/.0051+(y-1.348)**2/.0031))*front;
 const chin=.020*Math.exp(-(x*x/.0058+(y-1.223)**2/.0021))*front;
 return [x,y,z+nose+cheeks+chin-socket];
});
function eyesAndFace(out){
 for(const side of [-1,1]){
  const i=side,head=BONES.head;
  out.put(ell([i*.237,1.359,.005],[.043,.064,.031],i*.23),facePaint,head);
  out.put(ell([i*.261,1.360,.018],[.019,.042,.014],i*.23),color.ear,head);
  out.put(ell([i*.253,1.332,.042],[.016,.016,.015]),'#caa360',head);
  // The eye surrounds bend around the face; unlike spheres, the almond
  // amplitude and tilt are sculpted into the surface.
  const eyePoint=(u,t)=>{
   const x=Math.cos(t)*.068*u,y=Math.sin(t)*(.045+.007*Math.cos(t))*u+i*x*.098;
   const X=i*.097+x;
   return [X,1.424+y,.254-.33*Math.abs(X)**1.44+.018*(1-u*u)];
  };
  out.put(section(eyePoint,7,30,false),color.eye,head);
  const rail=Array.from({length:7},(_,q)=>eyePoint(1,Math.PI*.035+Math.PI*.93*q/6));
  out.put(pipe(rail,q=>.0033+.0051*Math.sin(Math.PI*q)**.64,q=>.0028+.0051*Math.sin(Math.PI*q)**.64,18,7),color.eyeDark,head);
  const under=Array.from({length:5},(_,q)=>eyePoint(1,Math.PI*1.13+Math.PI*.74*q/4).map((v,k)=>v+(k===2?.001:0)));
  out.put(pipe(under,.0029,.0026,13,6),'#8e614d',head);
  const ix=i*.095,iz=.247;
  out.put(ell([ix,1.425,iz],[.0340,.042,.019]),(x,y,z)=>rgba(color.iris).lerp(rgba(color.irisLight),.72*sm(1.425-y,.002,.032)),head);
  out.put(ell([ix,1.429,iz+.015],[.0195,.031,.009],0,16),color.pupil,head);
  out.put(ell([ix-.010,1.445,iz+.023],[.010,.012,.004],0,12),color.glint,head);
  out.put(ell([ix+.014,1.420,iz+.023],[.0047,.0048,.003],0,12),'#ddcbb4',head);
  const brow=[[i*.040,1.502,.246],[i*.072,1.515,.249],[i*.109,1.516,.246],[i*.153,1.500,.219],[i*.171,1.489,.209]];
  out.put(pipe(brow,u=>.0017+.0091*Math.sin(Math.PI*u)**.73,u=>.0028+.008*Math.sin(Math.PI*u),20,8),'#675041',head,3);
  const freckle=[ [.097,1.346,.268,.0038],[.121,1.344,.254,.0045],[.147,1.338,.238,.0037],[.113,1.328,.260,.0030],[.157,1.352,.228,.0029] ];
  for(const [x,y,z,r] of freckle)out.put(ell([i*x,y,z],[r,r*.72,.003],0,9),'#a97150',head);
  out.put(ell([i*.025,1.324,.309],[.010,.0049,.0035],i*.11,12),'#a06852',head);
 }
 const lip=[[-.052,1.273,.235],[-.028,1.263,.247],[0,1.260,.250],[.030,1.264,.245],[.053,1.277,.234]];
 out.put(pipe(lip,u=>.002+.0052*Math.sin(Math.PI*u),u=>.002+.0062*Math.sin(Math.PI*u)**.65,22,8),color.lip,BONES.head);
 out.put(pipe([[-.030,1.260,.241],[0,1.251,.250],[.027,1.260,.241]],u=>.002+.0068*Math.sin(Math.PI*u),u=>.0016+.0042*Math.sin(Math.PI*u),15,8),color.lowerLip,BONES.head);
}
function bodyGeometry(headOnly=false){
 const out=newBuild();
 out.put(headGeo(),facePaint,BONES.head);eyesAndFace(out);
 out.put(profile([[1.029,.079,.072,.023],[1.070,.079,.078,.026],[1.119,.069,.066,.034],[1.165,.078,.080,.046],[1.204,.093,.090,.059]],28),facePaint,(_x,y,_z)=>packWeights([1-sm(y,1.063,1.154),sm(y,1.063,1.154)]));
 if(headOnly)return out.finish();
 const rack=[
 [.509,.104,.083,.004],[.535,.191,.112,.012],[.567,.211,.121,.021],[.605,.202,.114,.019],
 [.641,.185,.108,.018],[.676,.174,.107,.022],[.706,.177,.109,.020],[.737,.183,.121,.022],
 [.768,.197,.132,.024],[.802,.207,.140,.024],[.842,.211,.141,.022],[.876,.219,.129,.017],
 [.910,.228,.117,.016],[.941,.221,.105,.015],[.964,.189,.095,.016],[.987,.146,.084,.019],
 [1.007,.100,.077,.018],[1.027,.085,.075,.019]
 ];
 out.put(profile(rack,40,(y,x,z,theta,j)=>{
  const seam=.005*Math.cos(theta*12+y*19)*sm(y,.65,.78)*(1-sm(y,.875,.99));
  return [x*(1+seam*6),y,z+Math.cos(theta)*seam];
 }),bodyPaint,all,1);
 out.put(profile([[.553,.202,.123,.016],[.575,.211,.129,.015],[.616,.199,.119,.016],[.652,.185,.115,.018],[.676,.175,.111,.019]],36),trouser,all,2);
 // Soft crossed collar and folded neckerchief are original design details.
 out.put(pipe([[-.093,1.024,.078],[-.076,1.002,.120],[-.052,.981,.131],[.008,.961,.131],[.072,.993,.119],[.097,1.024,.080]],.013,.011,24,9),'#a05d44',all);
 for(const s of [-1,1]){
  const bones=s<0?left:right;
  // Glove cuffs and sleeves meet flush in a single set of weighted bones.
  const fit=[[s*.198,.945,.014],[s*.264,.897,.027],[s*.327,.840,.045],[s*.386,.775,.064],[s*.435,.716,.087],[s*.479,.663,.105]];
  const a=u=>.001+(.076*(1-u)+.042*u)*sm(u,0,.09),b=u=>.001+(.074*(1-u)+.040*u)*sm(u,0,.09);
  out.put(pipe(fit,a,b,33,16),bodyPaint,all,1);
  const cuff=[[s*.463,.682,.100],[s*.473,.670,.108],[s*.487,.657,.114]];
  out.put(pipe(cuff,u=>.040+.005*Math.sin(Math.PI*u),u=>.041+.006*Math.sin(Math.PI*u),10,15),'#c8ae81',all);
  out.put(ell([s*.499,.633,.105],[.041,.060,.060],s*.68),leather,bones[2]);
  for(let finger=0;finger<4;finger++){
   const z=.053+finger*.030,tipx=.550+(finger===1||finger===2?.013:0),tipy=.575+(finger===0?.01:0);
   const row=[[s*.518,.623,z],[s*.535,.603,z],[s*tipx,tipy,z],[s*(tipx-.002),tipy-.006,z]];
   const w=(x,y,_z)=>{const toward=(Math.abs(x)-.515)*.52-(y-.610)*.854,c=sm(toward,-.022,.024),d=Array(24).fill(0);d[bones[2]]=1-c;d[bones[3]]=c;return packWeights(d);};
   out.put(pipe(row,u=>(.014+.002*Math.sin(Math.PI*u))*(1-.95*sm(u,.72,1)),u=>.016*(1-.95*sm(u,.72,1)),14,9),leather,w);
  }
  const thumb=[[s*.487,.638,.147],[s*.462,.625,.160],[s*.446,.602,.175],[s*.437,.602,.174]];
  out.put(pipe(thumb,u=>.018*(1-.95*sm(u,.66,1)),u=>.019*(1-.95*sm(u,.72,1)),15,10),leather,(x,y,z)=>{
   const c=sm(.477-Math.abs(x),.001,.037),d=Array(24).fill(0);d[bones[2]]=1-c;d[bones[4]]=c;return packWeights(d);
  });
  out.put(pipe([[s*.473,.668,.146],[s*.501,.643,.156],[s*.526,.613,.152]],.0034,.0035,11,6),color.seam,all);
  out.put(profile([
   [.125,.067,.062,.024,s*.153],[.158,.078,.081,.024,s*.153],[.187,.081,.083,.030,s*.149],[.222,.082,.080,.052,s*.152],
   [.264,.083,.087,.058,s*.149],[.311,.087,.090,.061,s*.147],[.351,.093,.103,.057,s*.141],[.398,.100,.112,.036,s*.136],
   [.451,.107,.111,.025,s*.129],[.501,.106,.104,.017,s*.122],[.552,.101,.096,.012,s*.114],[.574,.079,.087,.012,s*.113]
  ],27),trouser,all,2);
  const foot=s<0?BONES.leftBoot:BONES.rightBoot;
  out.put(profile([[.011,.078,.119,.071,s*.151],[.015,.087,.128,.071,s*.151],[.042,.087,.129,.071,s*.151],[.054,.081,.118,.068,s*.151]],27),color.sole,foot);
  out.put(profile([[.047,.077,.117,.070,s*.151],[.066,.083,.120,.069,s*.151],[.089,.076,.111,.061,s*.151],[.116,.073,.090,.040,s*.151],[.140,.073,.086,.033,s*.151],[.163,.078,.077,.027,s*.151],[.185,.080,.071,.026,s*.151]],28),leather,all);
  const bootLine=[[s*.217,.091,.103],[s*.199,.084,.151],[s*.157,.078,.183],[s*.105,.079,.152],[s*.085,.084,.109]];
  out.put(pipe(bootLine,.0035,.004,19,6),color.seam,foot);
  out.put(pipe([[s*.188,.122,.120],[s*.178,.141,.107],[s*.153,.153,.106],[s*.135,.146,.107],[s*.129,.128,.111]],.0065,.0055,18,7),color.sole,foot);
  for(let m=0;m<3;m++)out.put(pipe([[s*.183,.129+m*.013,.119-m*.003],[s*.155,.126+m*.014,.127-m*.004],[s*.133,.131+m*.014,.121-m*.004]],.0033,.0033,10,6),color.seam,foot);
  // Crinkled shoulder straps have metal stops and contrast topstitching.
  out.put(pipe([[s*.161,.994,.043],[s*.162,.952,.093],[s*.155,.895,.126],[s*.148,.827,.162],[s*.145,.723,.152]],.024,.017,25,9),trouser,all,2);
  out.put(ell([s*.145,.754,.178],[.015,.016,.008]),color.gold,BONES.torso);
  out.put(pipe([[s*.184,.934,.113],[s*.177,.892,.143],[s*.166,.825,.173],[s*.163,.737,.168]],.0029,.0028,21,6),color.seam,all);
 }
 const bib=profile([[.620,.153,.067,.053],[.653,.163,.084,.061],[.699,.159,.094,.061],[.754,.145,.103,.066],[.817,.137,.106,.069],[.848,.130,.108,.068],[.858,.120,.102,.069]],34);
 out.put(bib,trouser,all,2);
 out.put(pipe([[-.121,.848,.143],[-.075,.852,.168],[0,.855,.182],[.069,.852,.168],[.125,.848,.141]],.0036,.0041,25,8),color.seam,BONES.torso);
 out.put(pipe([[-.066,.755,.164],[-.058,.701,.165],[.005,.684,.167],[.064,.704,.163],[.068,.755,.166],[-.066,.755,.164]],.0048,.0034,24,7),color.seam,BONES.torso);
 return out.finish();
}
function knitMat(name){
 const uniform={foxHairColor:{value:new T.Color('#6c492d')},foxShirtColor:{value:new T.Color('#eee7d3')},foxClothesColor:{value:new T.Color('#777181')}};
 const m=new T.MeshStandardMaterial({name,vertexColors:true,metalness:0,roughness:.78});
 m.customProgramCacheKey=()=> 'fox-female-sculpt-crafts-02';
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniform);
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float foxTone;varying float vFTone;varying vec3 vFTex;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFTone=foxTone;vFTex=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFTone;varying vec3 vFTex;uniform vec3 foxHairColor,foxShirtColor,foxClothesColor;').replace('#include <color_fragment>',`#include <color_fragment>
   float ink=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   float baseShirt=smoothstep(.1,.96,vFTone)*(1.0-smoothstep(1.06,1.95,vFTone));
   float baseClothes=smoothstep(1.05,1.95,vFTone)*(1.0-smoothstep(2.08,2.94,vFTone));
   float baseHair=smoothstep(2.07,2.95,vFTone);
   diffuseColor.rgb=mix(diffuseColor.rgb,foxShirtColor*(.42+ink*.72),baseShirt);
   diffuseColor.rgb=mix(diffuseColor.rgb,foxClothesColor*(.51+ink*2.0),baseClothes);
   diffuseColor.rgb=mix(diffuseColor.rgb,foxHairColor*(.45+ink*1.45),baseHair);
   diffuseColor.rgb*=1.0 + (baseShirt+baseClothes)*sin(498.0*vFTex.y+35.0*vFTex.z)*sin(421.0*vFTex.x-363.0*vFTex.z)*.035;
  `);
 };
 return {m,uniform};
}
const brunette=(x,y,z)=>gradient(...color.hair,.62+(y-1.24)*.72+z*.09+.067*Math.sin(69*x+33*y+43*z));
function groomGeometry(style,braidSide=0,looseTail=false){
 const b=newBuild();
 const base=(u,t)=>{
  const front=sm(Math.cos(t),.06,.87),outer=(.292+.003*Math.sin(7*t))*Math.sin(Math.PI*u/2)**.66,sh=.99+.05*front,skirtY=style==='bob'?.088:style==='short'?.005:.038;
  // Off-centre side part, a smooth continuous scalp, and a wrapped lower
  // hairline: the braids never start on a bare floating anchor.
  const nape=1.298+front*.24-skirtY*(1-front),sideBias=.010*Math.sin(t)*Math.cos(u*Math.PI*.7)+Math.sin(t*7+.5)*.014*u**5*(1-front);
  return [.002+Math.sin(t)*outer*sh,nape+(1.791-nape)*Math.cos(u*Math.PI/2)**.81+sideBias,.057+Math.cos(t)*outer*(1.06-front*.10)];
 };
 if(!braidSide&&!looseTail){
  b.put(section(base,27,64,false),(x,y,z)=>rgba(brunette(x,y,z)).lerp(rgba('#986c51'),(.5+.5*Math.sin(Math.atan2(x,z-.056)*43+y*17))*.092),BONES.head,3);
  // Lay small sweeping locks over the main surface from the crown down into
  // the gathered nape; never touch the silhouette of the approved male.
  const tails=style==='short'?.87:style==='bob'?.96:.90;
  for(const side of [-1,1])for(let k=0;k<7;k++){
   const points=Array.from({length:11},(_,i)=>{
    const v=i/10,u=.12+(tails-.12)*v,t=side*(2.90-.125*k+(.47-.055*k)*v);
    const [x,y,z]=base(u,t);
    return [x+(x-.002)*.034,y+.005*(1-v),z+(z-.057)*.046];
   });
   b.put(pipe(points,v=>(.0025+.014*Math.sin(Math.PI*v)**.75)*(1-.88*sm(v,.87,1)),v=>(.0020+.0057*Math.sin(Math.PI*v)**.71)*(1-.80*sm(v,.91,1)),25,9),color.hair[k%3],BONES.head,3);
  }
 }
 const sweep=[[[-.040,1.774,.109],[-.096,1.734,.196],[-.170,1.664,.251],[-.219,1.598,.226],[-.232,1.537,.173],[-.234,1.493,.121]],[[.012,1.778,.123],[.065,1.754,.191],[.124,1.692,.242],[.164,1.641,.239],[.205,1.547,.179],[.230,1.496,.114]]];
 for(let i=0;!braidSide&&!looseTail&&i<sweep.length;i++){
  const rails=sweep[i];
  const tuck=(u)=>.012+Math.sin(Math.PI*u)**.69*(i===0?.056:.044);
  b.put(pipe(rails,tuck,u=>tuck(u)*1.18,26,14),brunette,BONES.head,3);
  for(let k=0;k<3;k++){
   const detail=rails.map(([x,y,z],j)=>[x+(k-1)*.015*(.6+j*.08),y+.004*(k-1),z+.017*(1-Math.abs(k-1)*.15)]);
   b.put(pipe(detail,u=>.0025*(1-sm(u,.84,1)),u=>.0021*(1-sm(u,.87,1)),18,6),'#a77e62',BONES.head,3);
  }
 }
 for(const side of [-1,1]){
  if(style==='bob'||style==='short'){
   const length=style==='bob'?.15:.003;
   for(let k=0;k<4;k++){
    const x=(.226+.022*Math.sin(k*.8))*side,z=.072-.074*k;
    const rails=[[x*.77,1.613,z],[x*1.035,1.525,z],[x,1.425-length*.55,z-.044],[x*.78,1.360-length,z-.072]];
    b.put(pipe(rails,u=>.007+.035*Math.sin(u*Math.PI)**.76,u=>.009+.035*Math.sin(u*Math.PI)**.75,20,10),brunette,BONES.head,3);
   }
  }
  if(style==='braids'&&side===braidSide){
   const x=side;
   // Both shelves follow the back, outside the shoulder seam. Points
   // deliberately stay at z<0 (front of the character is positive z).
   const rails=[[x*.176,1.420,-.206],[x*.193,1.375,-.224],[x*.201,1.299,-.213],[x*.193,1.209,-.197],[x*.177,1.124,-.174],[x*.163,1.050,-.155],[x*.168,.986,-.143]];
   const uRadius=u=>(.031-.009*u)*sm(u,0,.065);
   for(let k=0;k<3;k++){
    const phase=u=>{const a=k*TAU/3+u*TAU*3.5+side*.18,r=(.024-.010*u)*(1-.24*sm(u,.82,1));return [Math.cos(a)*r,Math.sin(a)*r];};
    b.put(pipe(rails,u=>uRadius(u)*(1-.30*sm(u,.88,1)),u=>uRadius(u)*.83*(1-.30*sm(u,.88,1)),61,11,phase),color.hair[k],BONES.head,3);
   }
   b.put(ell([x*.167,.996,-.145],[.027,.013,.024],x*.14),'#bc845e',BONES.head);
   const end=[[x*.167,.991,-.145],[x*.176,.963,-.141],[x*.174,.936,-.130]];
   b.put(pipe(end,u=>.027*(1-.93*sm(u,.38,1)),u=>.025*(1-.93*sm(u,.44,1)),14,12),brunette,BONES.head,3);
  }
 }
 if(style==='ponytail'&&looseTail){
  const p=[[.014,1.485,-.219],[.014,1.444,-.263],[.043,1.367,-.279],[.079,1.258,-.239],[.069,1.119,-.184],[.053,1.034,-.157]];
  b.put(ell([.020,1.450,-.255],[.043,.030,.026],-.2),'#bf9668',BONES.head);
  b.put(pipe(p,u=>.031+.031*Math.sin(Math.PI*u)-.028*sm(u,.75,1),u=>.037+.031*Math.sin(Math.PI*u)-.033*sm(u,.75,1),40,14),brunette,BONES.head,3);
  for(let j=0;j<5;j++){
   const x=(j-2)*.015;
   b.put(pipe(p.map(([px,y,z],i)=>[px+x*(1-.16*Math.abs(i-3)),y,z-.041+.004*Math.abs(j-2)]),u=>.0029*(1-sm(u,.72,1)),.0025,26,6),'#a27c65',BONES.head,3);
  }
 }
 return b.finish();
}
let asset,stylesCache,looseTailGeometry;
export function buildOriginalFemaleGeometry(){return asset||(asset=bodyGeometry());}
export function femaleScalpGeometry(style){const cache=stylesCache||(stylesCache=new Map());if(!cache.has(style))cache.set(style,groomGeometry(style));return cache.get(style);}
let fallbackHead;
export function installOriginalFemale(group,headBone,skeleton,bindMatrix){
 const {m,uniform}=knitMat('Fazendeira · cabeça e cabelo de reserva');
 const mesh=new T.SkinnedMesh(fallbackHead??=bodyGeometry(true),m);mesh.castShadow=true;mesh.frustumCulled=false;mesh.name='fazendeira-fox-malha-original';group.add(mesh);mesh.bind(skeleton,bindMatrix);
 const headAnchor=new T.Group();headAnchor.name='fazendeira-groom-preso-ao-cranio';headAnchor.position.set(-REST.head[0],-REST.head[1],-REST.head[2]);headBone.add(headAnchor);
 const styles={},braids=[];let pony=null;
 function ensureStyle(s){
  if(styles[s])return;
  const item=new T.Mesh(femaleScalpGeometry(s),m);item.name='fazendeira-cabelo-'+s;item.visible=false;item.castShadow=true;headAnchor.add(item);styles[s]=item;
  if(s==='ponytail'){
   pony=new T.Group();pony.name='fazendeira-rabo-de-cavalo-dinamico';pony.position.set(.016,1.451,-.238);
   const tail=new T.Mesh(looseTailGeometry||(looseTailGeometry=groomGeometry(s,0,true)),m);tail.position.copy(pony.position).negate();tail.castShadow=true;pony.add(tail);item.add(pony);
  }
  if(s==='braids')for(const side of [-1,1]){
   const anchor=new T.Group();anchor.name='fazendeira-tranca-'+(side<0?'esquerda':'direita');anchor.position.set(side*.176,1.420,-.206);
   const lock=new T.Mesh(groomGeometry(s,side),m);lock.position.copy(anchor.position).negate();lock.castShadow=true;anchor.add(lock);item.add(anchor);braids.push(anchor);
  }
 }
 function apply(profile={},enabled){
  mesh.visible=headAnchor.visible=enabled;
  if(!enabled)return;
  const selected=profile.hairstyle==='default'||!profile.hairstyle?'braids':profile.hairstyle;
  ensureStyle(selected);
  for(const [key,item] of Object.entries(styles))item.visible=key===selected;
  uniform.foxHairColor.value.set(profile.hairColor||'#6c492d');uniform.foxShirtColor.value.set(profile.outfit==='winter'?(profile.clothesColor||'#777181'):(profile.shirtColor||'#eee7d3'));uniform.foxClothesColor.value.set(profile.clothesColor||'#777181');
  mesh.userData.activeStyle=selected;
 }
 function pose({secondary}={}){
  if(!headAnchor.visible||!secondary)return;
  const selected=mesh.userData.activeStyle;
  if(selected==='braids')for(let i=0;i<braids.length;i++){
   const upper=secondary.hair[i*2],tip=secondary.hair[i*2+1];
   braids[i].rotation.set(upper.x+.36*tip.x,upper.y+.31*tip.y,upper.z+.36*tip.z);
  }
  if(selected==='ponytail'&&pony){
   const a=secondary.pony;pony.rotation.set(a.x,a.y,a.z);
  }
 }
 return {mesh,apply,pose,headAnchor};
}
