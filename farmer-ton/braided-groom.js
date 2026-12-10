import * as T from '../three.module.js';
const TAU=Math.PI*2,V=a=>new T.Vector3(...a),mix=T.MathUtils.lerp;
const sm=T.MathUtils.smoothstep;
const hairColor=new T.Color('#795b45');
function makeHairMaterial(color,style){
 const m=new T.MeshStandardMaterial({color,roughness:.74,metalness:0,vertexColors:true});m.name='cabelo-esculpido-'+style;
 m.customProgramCacheKey=()=> 'fox-braided-groom-2';
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 foxFibre;').replace('#include <begin_vertex>','#include <begin_vertex>\nfoxFibre=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 foxFibre;').replace('#include <color_fragment>',`#include <color_fragment>
   float bend=sin(6.2831*foxFibre.y+2.4*foxFibre.x);
   float ridge=sin(6.2831*(13.0*foxFibre.x+bend*.38));
   float ribbons=sin(6.2831*(4.0*foxFibre.x+bend*.07));
   diffuseColor.rgb*=.96+ribbons*.093+ridge*.033*(1.0-smoothstep(.013,.046,fwidth(foxFibre.x)));
  `);
 };return m;
}
const rendererColors=new T.Color();
const tieMaterial=makeHairMaterial('#bd9075','laço');
function geometry(vertices,uv,color,indices){
 const p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(vertices,3));p.setAttribute('uv',new T.Float32BufferAttribute(uv,2));p.setAttribute('color',new T.Float32BufferAttribute(color,3));p.setIndex(indices);p.computeVertexNormals();return p;
}
function mesh(parent,name,geo,mat){
 const o=new T.Mesh(geo,mat);o.name=name;o.castShadow=true;parent.add(o);return o;
}
function plaitCap(g,matUnder){
 const p=[],uv=[],c=[],id=[],nr=22,na=66;
 const gamma=(j,k)=>Math.sin(13.1*j+3.19*k)*Math.cos(1.2*j-15.17*k);
 for(let j=0;j<=nr;j++)for(let k=0;k<=na;k++){
  const u=j/nr,a=(k/na-.5)*TAU,front=sm(Math.cos(a),-.05,.86),back=1-sm(Math.cos(a),-.84,.13);
  // Near-vertical side volumes, longer nape and an uneven central part.
  const asym=.019*Math.sin(a-.13)*Math.sin(a*1.5),rim=1.277+front*.215-back*.015+asym;
  const y=mix(1.804,rim,u**1.58)+.006*gamma(j,k)*u;
  const bx=.073,relief=1+.031*Math.cos(a*12+2.5*u)+.0064*gamma(j,k),width=Math.sin(u*Math.PI*.61)*relief;
  p.push(Math.sin(a)*.289*width-.009*(1-u),y,bx+Math.cos(a)*width*(.288+.024*front));
  uv.push(k/na,u);
  const pigment=.83+.10*Math.sin(a*4+u*.8)**2+.14*(1-u)+.025*gamma(j,k);
  c.push(pigment*1.025,pigment,pigment*.965);
  if(j&&k){const b=j*(na+1)+k;id.push(b-na-2,b,b-na-1,b-na-2,b-1,b);}
 }
 const m=mesh(g,'escalpo-com-risca',geometry(p,uv,c,id),matUnder);m.userData.underHat=true;
}
function sculptedLock(points,{radius=.029,flat=.73,length=36,sides=10,paint=1,twist=0}={}){
 const c=new T.CatmullRomCurve3(points.map(V)),p=[],uv=[],co=[],index=[],x=new T.Vector3(),z=new T.Vector3(),u=new T.Vector3();
 for(let j=0;j<=length;j++){
  const t=j/length,d=c.getTangentAt(t).normalize(),center=c.getPointAt(t);
  x.crossVectors(d,new T.Vector3(0,0,1)).normalize();
  if(x.lengthSq()<.01)x.set(1,0,0).addScaledVector(d,-d.x).normalize();
  z.crossVectors(d,x).normalize();
  const taper=(.31+.69*Math.pow(Math.max(0,Math.sin(Math.PI*(.09+.82*t))),.7))*(1-.92*sm(t,.72,1)), r=radius*taper;
  for(let i=0;i<=sides;i++){
   const a=i/sides*TAU+twist*t,sculpt=r*(1+.060*Math.sin(a*5+t*4));
   u.copy(center).addScaledVector(x,Math.sin(a)*sculpt).addScaledVector(z,Math.cos(a)*sculpt*flat);
   p.push(...u.toArray());uv.push(i/sides,t);
   const pigment=paint*(.81+.19*Math.sin(a*.5+t*.25)**2+.12*Math.sin(Math.PI*t));
   co.push(pigment*1.025,pigment,pigment*.98);
   if(j&&i){const b=j*(sides+1)+i;index.push(b-sides-2,b-sides-1,b,b-sides-2,b,b-1);}
  }
 }
 return geometry(p,uv,co,index);
}
function helicalStrand(path,mode){
 const p=[],uv=[],c=[],ids=[],N=94,R=11,side=new T.Vector3(),back=new T.Vector3(),P=new T.Vector3();
 const base=new T.Vector3(0,0,1);
 for(let j=0;j<=N;j++){
  const u=j/N,basePos=path.getPointAt(u),D=path.getTangentAt(u).normalize();side.crossVectors(D,base).normalize();back.crossVectors(D,side).normalize();
  const beat=TAU*(.165+u*4.62)+mode*TAU/3;
  const weaveEase=sm(u,.0,.160)*(1-sm(u,.91,1)*.57);
  // Three continuous ribbons interleave along the same curved centerline.
  // Each lobe is compressed at the crossings; this reads as a woven mass
  // without the detached bead appearance of separate stacked spheres.
  const swell=.94+.18*Math.sin(Math.PI*u),r=(.027-.010*u)*swell;
  basePos.addScaledVector(side,Math.sin(beat)*r*.77*weaveEase).addScaledVector(back,Math.cos(beat)*r*.67*weaveEase);
  const own=(.023-.010*u)*swell*(.89+.14*Math.cos(beat*2.0));
  for(let k=0;k<=R;k++){
   const a=k/R*TAU,smooth=1+.08*Math.sin(a*5+beat*.5);
   P.copy(basePos).addScaledVector(side,Math.sin(a)*own*smooth).addScaledVector(back,Math.cos(a)*own*.84*smooth);
   p.push(...P.toArray());uv.push(k/R,u*2.4+mode*.09);
   const shader=.80+.18*Math.sin(a*.51+beat*.17)**2+.13*(.5+.5*Math.cos(beat))+.028*Math.sin(k*1.7+u*47.0);
   c.push(shader*1.03,shader,shader*.967);
   if(j&&k){const b=j*(R+1)+k;ids.push(b-R-2,b-R-1,b,b-R-2,b,b-1);}
  }
 }
 return geometry(p,uv,c,ids);
}
export function braidGroom(anchor){
 const root=new T.Group();root.name='cabelo-fox-braids';anchor.add(root);const sideRigs=[];
 const matHair=makeHairMaterial('#6c492d','fitas'),matUnder=makeHairMaterial('#4f3425','profundidade');
 plaitCap(root,matUnder);
 // Short, directional loose ends over the part break the uniform edge
 // of the cap volume while leaving the baked eyes and brows unobstructed.
 for(let k=0;k<4;k++){
  const x=-.150+k*.047,q=k/3;
  const fringe=sculptedLock([[x+.133,1.729-q*.027,.29],[x+.099,1.631-q*.017,.331],[x+.035,1.551-q*.018,.343],[x,1.496+q*.018,.328]],{radius:.032-q*.003,flat:.67,length:28,paint:.96+q*.09,twist:.12});
  mesh(root,'franja-varrida-'+k,fringe,matHair).userData.underHat=true;
 }
 for(const sign of [-1,1]){
  // Parallel scalp ribbons grow from the shared crown, then taper into the
  // braid roots. They follow the head curvature and remain below all hats.
  const start=[sign*.236,1.492,.148];
  for(let i=0;i<7;i++){
   const f=i/6,startX=sign*(.015+f*.063),sideX=sign*(.215+f*.063);
   const arch=sculptedLock([[startX,1.798-f*.021,.17+f*.074],[sign*(.115+f*.122),1.737-f*.046,.273+f*.036],[sideX,1.627-f*.030,.263-f*.020],[sign*(.264+f*.009),1.533+f*.034,.195-f*.048],start],{radius:.026+.009*Math.sin(Math.PI*f),flat:.65,paint:.93+f*.08,twist:.26*sign});
   const ribbon=mesh(root,'mecha-direcionada-'+sign+'-'+i,arch,matHair);ribbon.userData.underHat=true;
  }
  const faceEdge=sculptedLock([[sign*.087,1.768,.249],[sign*.161,1.711,.308],[sign*.231,1.641,.302],[sign*.268,1.546,.246],[sign*.254,1.468,.199]],{radius:.038,flat:.60});
  mesh(root,'mecha-contorno-'+sign,faceEdge,matHair).userData.underHat=true;
  const g=new T.Group();g.name='trança-'+sign;g.position.set(...start);root.add(g);g.userData.restSign=sign;sideRigs.push(g);
  const local=pts=>pts.map(p=>p.map((n,i)=>n-start[i]));
  const path=new T.CatmullRomCurve3(local([start,[sign*.276,1.412,.196],[sign*.294,1.321,.246],[sign*.288,1.235,.274],[sign*.255,1.150,.278],[sign*.223,1.078,.272]]).map(V));
  for(let k=0;k<3;k++)mesh(g,'fita-entrelacada-'+k,helicalStrand(path,k),matHair);
  const last=path.getPointAt(.986),d=path.getTangentAt(.985),axis=d.clone().normalize();
  const band=new T.TorusGeometry(.023,.0047,7,24);band.rotateX(-Math.PI/2);
  band.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis));
  band.translate(last.x,last.y,last.z);
  const uv=band.attributes.uv;band.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(uv.count*3).fill(1),3));
  mesh(g,'atacador-de-trança',band,tieMaterial);
  const end=[
   last.clone().addScaledVector(d,-.011).toArray(),
   last.clone().addScaledVector(d,.014).toArray(),
   last.clone().addScaledVector(d,.041).add(new T.Vector3(sign*.008,0,.013)).toArray(),
   last.clone().addScaledVector(d,.066).add(new T.Vector3(sign*.008,0,.017)).toArray()
  ];
  mesh(g,'ponta-esculpida',sculptedLock(end,{radius:.020,flat:.78,length:24,paint:.91}),matHair);
 }
 root.userData.setBraidsColor=color=>{matHair.color.set(color);rendererColors.copy(matHair.color).multiplyScalar(.71).lerp(hairColor,.04);matUnder.color.copy(rendererColors);};
 root.userData.poseBraids=({time=0,motion=0,gait=0,seated=false}={})=>{
  for(const g of sideRigs){const s=g.userData.restSign;g.rotation.x=.028*Math.sin(time*2.3+s*.32)+(.065*motion+.022*(seated?1:0))*Math.sin(gait+.4+s*.52);
   g.rotation.z=s*(.028*Math.sin(time*1.81)+motion*.043*Math.cos(gait+s*.8));}
 };
 return root;
}
