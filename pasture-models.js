import {cowVisual,farmAnimalVisual} from './animal-visuals.js?v=0.61.24';
import {makeCartoonLivestock} from './livestock-cartoon.js?v=0.58.6m1';
import * as T from './three.module.js';
import {part,mergeParts} from './wildlife-art.js?v=0.47';

// Mold each sculpt once. Barn, pasture, shop and trailer share the colored geometry.
const models=new Map();
const oval=(g,c,x,y,z,a,b,d)=>part(g,'oval',c,x,y,z,a,b,d);
const lockGeometry=new T.SphereGeometry(1,12,10);
const vertices=lockGeometry.attributes.position;
for(let i=0;i<vertices.count;i++){
 const y=vertices.getY(i),u=(1-y)/2,taper=.34+.66*(1-u*u);
 vertices.setXYZ(i,vertices.getX(i)*taper+.32*u*u,y,vertices.getZ(i)*taper+.19*u*u);
}
lockGeometry.computeVertexNormals();lockGeometry.userData.shared=true;
function lock(g,c,x,y,z,a,b,d,tilt=0){
 const o=oval(g,c,x,y,z,a,b,d);o.geometry=lockGeometry;o.rotation.z=tilt;return o;
}
function eyes(g,width,y,z,size){
 for(const side of [-1,1]){
  const eye=oval(g,'#33251f',side*width,y,z,size*.73,size,size*.48);eye.rotation.y=side*.48;
  oval(g,'#fff5d9',side*(width+.009),y+size*.36,z+size*.32,size*.19,size*.22,size*.16);
 }
}
function horse(body,head,leg){
 const coat='#b26b42',chest='#bf7950',mane='#683d2c',light='#935934';
 oval(body,coat,0,1.10,.18,.48,.52,.83);
 oval(body,chest,0,1.34,.76,.39,.59,.40).rotation.x=.25;
 oval(body,chest,0,1.70,.91,.31,.52,.32).rotation.x=.32;
 for(let i=0;i<6;i++)lock(body,i%2?mane:light,0,1.95-i*.10,.69-i*.09,.16,.23,.11,-.15);
 for(let i=0;i<3;i++){const tail=lock(body,i===1?light:mane,(i-1)*.085,.98,-.64-i*.035,.15,.48,.15,(i-1)*.15);tail.rotation.x=.54;}
 oval(body,'#795039',0,1.55,.15,.405,.115,.35);
 for(const s of [-1,1])oval(body,'#765039',s*.42,1.21,.17,.031,.29,.15);
 // Head origin is at the poll. Muzzle narrows into the cheeks and flares at the nose.
 oval(head,coat,0,.02,.10,.40,.43,.43);
 oval(head,chest,0,-.13,.38,.305,.28,.40).rotation.x=.18;
 oval(head,'#d49a81',0,-.22,.62,.31,.21,.23);
 oval(head,'#eed5a5',0,.09,.477,.075,.19,.043).rotation.x=-.50;
 for(const s of [-1,1]){
  const ear=lock(head,coat,s*.225,.43,.015,.116,.235,.097,s*-.22);ear.rotation.x=.1;
  lock(head,'#cb9181',s*.233,.46,.091,.060,.142,.025,s*-.22);
  oval(head,'#844f42',s*.158,-.188,.808,.043,.029,.024);
 }
 eyes(head,.285,.084,.385,.081);
 for(let i=0;i<5;i++){const q=i-2;lock(head,i%2?light:mane,q*.101,.348-Math.abs(q)*.02,.32-Math.abs(q)*.045,.118,.175+(.04*(i%2)),.11,-.36+q*.19);}
 oval(leg,coat,0,-.22,.005,.134,.34,.14);
 oval(leg,'#9b5e41',0,-.49,.03,.098,.23,.105);
 oval(leg,'#59443b',0,-.665,.054,.13,.095,.154);
 return {head:[0,2.02,1.12],legs:[.30,.76,-.28,.67],scale:1};
}
function cow(body,head,leg){
 const cream='#fff4db',ink='#534d4c',blush='#efa79a';
 oval(body,cream,0,.86,-.10,.52,.48,.73);
 for(const [x,y,z,a,b,d]of [[-.408,.93,-.30,.126,.28,.30],[.438,.90,.02,.11,.25,.26],[.05,1.24,-.28,.29,.1,.25]])oval(body,ink,x,y,z,a,b,d);
 oval(body,cream,0,.69,-.83,.05,.23,.058);oval(body,ink,0,.49,-.83,.079,.12,.085);
 oval(head,cream,0,.02,.02,.43,.40,.39);
 for(const s of [-1,1]){
  oval(head,s<0?ink:cream,s*.406,.13,0,.236,.104,.129).rotation.z=s*.23;
  oval(head,'#e8ac9e',s*.437,.13,.094,.139,.05,.048).rotation.z=s*.23;
  lock(head,'#d7b37b',s*.26,.368,-.05,.071,.127,.076,s*-.23);
 }
 oval(head,ink,-.16,.32,-.036,.20,.087,.20);
 eyes(head,.209,.108,.333,.067);
 oval(head,blush,0,-.103,.342,.401,.218,.221);
 for(const s of [-1,1])oval(head,'#ae736a',s*.163,-.045,.535,.042,.028,.018);
 oval(leg,cream,0,-.155,0,.114,.242,.117);oval(leg,'#655551',0,-.378,.025,.124,.088,.136);
 return {head:[0,1.105,.56],legs:[.32,.465,-.49,.31],scale:1};
}
function sheep(body,head,leg){
 const face='#efd2b7',wool=['#fff4df','#f5e8cf','#f8edd7'];
 oval(body,wool[1],0,.69,-.08,.42,.39,.57);
 for(let level=0;level<3;level++)for(let i=0;i<8;i++){
  const a=(i+level*.44)*Math.PI/4,r=level===2?.67:1;
  oval(body,wool[(i+level)%3],Math.sin(a)*.32*r,.58+level*.155,-.09+Math.cos(a)*.43*r,.195,.18,.205);
 }
 oval(head,face,0,0,.08,.30,.29,.265);
 for(const s of [-1,1])oval(head,'#ddb49e',s*.30,.09,-.02,.14,.073,.095).rotation.z=s*.34;
 eyes(head,.139,.028,.302,.054);
 oval(head,'#b98678',0,-.069,.34,.043,.027,.023);
 for(let i=0;i<7;i++){const a=i*.898;oval(head,wool[i%3],Math.sin(a)*.215,.211+.039*Math.cos(a),.064+Math.cos(a)*.145,.145,.146,.143);}
 oval(head,wool[0],0,.297,.035,.185,.15,.17);
 oval(leg,'#ddc5a7',0,-.11,0,.076,.18,.08);oval(leg,'#786457',0,-.253,.018,.09,.063,.095);
 return {head:[0,.86,.46],legs:[.25,.315,-.36,.22],scale:1};
}
function hen(body,head,leg,variant){
 const white=variant!=='russet',base=white?'#fff5dd':'#be754d',wing=white?'#efdfc1':'#a25d3b';
 oval(body,base,0,.365,-.035,.263,.275,.315);
 for(const s of [-1,1]){
  oval(body,wing,s*.227,.363,-.044,.079,.146,.208).rotation.x=.36;
  for(let j=0;j<2;j++)oval(body,base,s*(.235+j*.006),.352+j*.039,-.103,.065,.06,.121);
 }
 for(let i=0;i<3;i++)oval(body,white?'#f9ecd4':'#875438',(i-1)*.074,.477-Math.abs(i-1)*.019,-.283,.069,.173,.078).rotation.x=-.5;
 oval(head,base,0,0,0,.183,.192,.179);eyes(head,.112,.04,.137,.033);
 oval(head,'#e8af48',0,-.025,.186,.061,.041,.078);
 oval(head,'#c94d38',0,-.088,.153,.042,.058,.035);
 for(let i=0;i<3;i++)oval(head,'#d64c3c',0,.169+i*.014,.069-i*.064,.035,.069,.047);
 oval(leg,'#c99448',0,-.049,0,.026,.077,.025);oval(leg,'#daa44d',0,-.115,.035,.051,.024,.077);
 return {head:[0,.605,.138],legs:[.101,.14,.015],scale:1};
}
export function pastureModel(species,variant='',compact=false){
 if(species==='cow'){
  const rig=makeCartoonLivestock(species);
  rig.root.scale.setScalar(.8);
  rig.cow=variant==='bull'?farmAnimalVisual(rig.root,'bull',undefined,compact):cowVisual(rig.root,undefined,compact);
  return rig;
 }
 if(species==='horse')return makeCartoonLivestock(species);
 if(species==='sheep'){const rig=makeCartoonLivestock(species);rig.root.scale.setScalar(.8);rig.cow=farmAnimalVisual(rig.root,'sheep',undefined,compact);return rig;}
 const key=species+variant;
 if(!models.has(key)){
  const body=new T.Group(),head=new T.Group(),leg=new T.Group();
  const layout=({horse,cow,sheep,chicken:hen})[species](body,head,leg,variant);
  const meshes=[body,head,leg].map(g=>{const mesh=mergeParts(g);mesh.geometry.userData.shared=true;return mesh});
  models.set(key,{layout,meshes});
 }
 const {layout,meshes}=models.get(key),root=new T.Group(),body=new T.Group(),head=new T.Group(),legs=[];
 body.add(meshes[0].clone(),head);head.add(meshes[1].clone());head.position.set(...layout.head);root.add(body);
 const [width,y,...rows]=layout.legs;
 for(const side of [-1,1])for(const z of rows){const pivot=new T.Group();pivot.position.set(side*width,y,z);pivot.add(meshes[2].clone());root.add(pivot);legs.push(pivot)}
 return {root,body,head,legs};
}
