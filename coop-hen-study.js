import * as T from './three.module.js';
import {LIVESTOCK} from './animal-care.js?v=0.56.0';

// Shared, rounded low-poly solids. Vertex colours keep all feathers on one material per rig part.
const round=new T.SphereGeometry(1,16,12),small=new T.SphereGeometry(1,10,8);
const featherMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
const eyeMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.24});
const mat=new T.Matrix4(),normal=new T.Matrix3(),q=new T.Quaternion(),v=new T.Vector3();
const group=(parent,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
function buildMesh(parent,name,parts,material=featherMaterial,shadow=true){
 const P=[],N=[],C=[],I=[];
 for(const [color,x,y,z,rx,ry,rz,rotX=0,rotY=0,rotZ=0,fine=false] of parts){
  const shape=fine?round:small,ps=shape.attributes.position,ns=shape.attributes.normal,base=P.length/3,col=new T.Color(color);
  q.setFromEuler(new T.Euler(rotX,rotY,rotZ));mat.compose(new T.Vector3(x,y,z),q,new T.Vector3(rx,ry,rz));normal.getNormalMatrix(mat);
  for(let i=0;i<ps.count;i++){
   const lift=.94+ps.getY(i)*.035;
   v.fromBufferAttribute(ps,i).applyMatrix4(mat);P.push(v.x,v.y,v.z);
   v.fromBufferAttribute(ns,i).applyNormalMatrix(normal);N.push(v.x,v.y,v.z);
   C.push(col.r*lift,col.g*lift,col.b*lift);
  }
  for(let i=0;i<shape.index.count;i++)I.push(base+shape.index.getX(i));
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,material);mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=shadow;parent.add(mesh);
 return mesh;
}
function feathers(parent,seed){
 const white=seed%3===0?'#faf0da':'#fff6e6',cream=seed%3===0?'#e8d7bf':'#efdec6';
 buildMesh(parent,'soft-body',[
  [white,0,.49,-.080,.355,.324,.45,-.11,0,0,true],
  [white,0,.565,.151,.267,.287,.273,-.29,0,0,true],
  ['#fff9ef',0,.54,.253,.203,.235,.177,.23,0,0,true],
  // Three distinct fan feathers model the tail rather than outlining a sphere.
  [white,-.103,.627,-.445,.108,.23,.115,-.64,.20,-.32],
  ['#fbf3e5',0,.667,-.456,.118,.244,.136,-.65,0,0],
  [cream,.107,.615,-.466,.115,.198,.115,-.65,-.18,.31],
 ]);
 const wings=[];
 for(const s of[-1,1]){
  const wing=group(parent,s<0?'wing-left':'wing-right',s*.273,.499,-.065);
  buildMesh(wing,'woven-feather-wing',[
   [cream,s*.035,-.029,-.003,.077,.145,.267,-.31,s*-.16],
   [white,s*.052,.010,.028,.089,.135,.220,-.32,s*-.12],
   [white,s*.074,-.056,-.034,.062,.079,.180,-.36,s*-.10],
   ['#f8ead6',s*.064,-.088,-.072,.060,.061,.159,-.42,s*-.10],
  ]);
  wings.push(wing);
 }
 return wings;
}
export function buildCoopHen(k,x,z,seed=0,animalId='pipoca',{stationary=false}={}){
 const base=group(k.dynamic,'coop-hen-'+animalId,x,0,z),body=group(base,'torso-pivot'),wings=feathers(body,seed);
 base.scale.setScalar(.94+(Math.abs(seed)%5)*.012);
 const neck=group(body,'neck-pivot',0,.565,.192);
 buildMesh(neck,'head-and-face',[
  ['#f9edd8',0,.142,.034,.179,.211,.165,-.20,0,0,true],
  ['#fff7e9',0,.251,.093,.179,.178,.173,0,0,0,true],
  // The soft-edged comb arcs from forward brow to crown, with charcoal red in its valleys.
  ['#ad352a',0,.413,.075,.054,.098,.147],
  ['#cc4733',0,.459,.145,.057,.102,.061,-.17],
  ['#d65440',0,.512,.075,.059,.102,.063,-.07],
  ['#be3d2e',0,.484,-.007,.051,.080,.058,.18],
  ['#b73c30',-.036,.133,.230,.040,.062,.047,.18],
  ['#ca4b36',.036,.137,.225,.043,.070,.045,.22],
  ['#e8993f',0,.223,.271,.094,.050,.075],
  ['#ffb754',0,.231,.308,.075,.041,.063,.37],
  ['#f5a948',0,.196,.288,.069,.029,.067],
 ]);
 const eyes=group(neck,'blink-pivot',0,.274,.09),eyeParts=[];
 for(const s of[-1,1]){
  eyeParts.push(['#d9c4ac',s*.123,-.009,.102,.044,.049,.026,0,s*.67]);
  eyeParts.push(['#1f1916',s*.142,0,.109,.035,.043,.021,0,s*.69]);
  eyeParts.push(['#fffcf0',s*.143+.008,.015,.128,.010,.010,.007]);
 }
 buildMesh(eyes,'glossy-eyes',eyeParts,eyeMaterial,false);
 const legs=[];
 for(const s of[-1,1]){
  const foot=group(base,s<0?'leg-left':'leg-right',s*.115,.205,.04);
  const parts=[['#df9d53',0,-.087,0,.039,.108,.039],['#edaa57',0,-.182,.045,.062,.033,.090]];
  for(const toe of [-1,0,1])parts.push(['#f5ad57',toe*.038,-.187,.108,.019,.020,.065,0,toe*.31]);
  buildMesh(foot,'feet',parts,featherMaterial,false);legs.push(foot);
 }
 const idleYaw=stationary?0:.55+Math.sin(seed*1.4)*.82;
 base.rotation.y=idleYaw;
 k.animate((_dt,time)=>{
  const p=time+seed*.59,peckPhase=((p*1.04)%7.3+7.3)%7.3;
  const peck=!stationary&&peckPhase<.8?Math.pow(Math.sin(peckPhase/.8*Math.PI),2):0;
  const walkPhase=base.userData.walkPhase,moving=Number.isFinite(walkPhase);
  const gait=stationary&&moving?walkPhase:p*5.4,walking=.5+.5*Math.sin(p*.9),step=stationary?(moving?.8:0):walking*walking*(1-peck);
  const dr=.145*Math.sin(p*.65);
  if(!stationary){
   base.position.x=x+Math.sin(idleYaw)*dr;base.position.z=z+Math.cos(idleYaw)*dr;
   base.rotation.y=idleYaw+Math.sin(p*.56)*.22;
  }
  body.position.y=Math.abs(Math.sin(gait))*step*.017-peck*.029;
  body.scale.y=1+Math.sin(p*2.2)*.019;
  body.rotation.x=peck*.23+Math.sin(gait)*step*.045;
  neck.rotation.x=peck*1.19+Math.sin(p*2.6)*.042;
  neck.rotation.y=(1-peck)*Math.sin(p*.98)*.16;
  neck.position.y=.565-peck*.125;
  const blinkPhase=((p+.11)%3.55+3.55)%3.55;
  eyes.scale.y=blinkPhase<.13? Math.max(.08,Math.abs(1-blinkPhase/.065)):1;
  wings.forEach((wing,i)=>{wing.rotation.z=(i===0?-1:1)*(.055+.038*Math.sin(gait+i)*step);});
  legs.forEach((leg,i)=>{const swing=Math.sin(gait+i*Math.PI);leg.rotation.x=step?swing*step*.32:0;leg.position.y=.205+Math.max(0,swing)*step*.042;});
 });
 const name=LIVESTOCK.find(a=>a.id===animalId)?.name||'Galinha';
 k.interact?.({x,z,label:'Acariciar '+name,type:'pet',data:{name,animal:'chicken',animalId},radius:1.3});
 return base;
}
