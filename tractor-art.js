import {pastureModel} from './pasture-models.js?v=0.61.11';
import * as T from './three.module.js';
import {part,mergeParts} from './wildlife-art.js?v=0.47';
const boxGeometry=new T.BoxGeometry(1,1,1),dummyMaterial=new T.MeshBasicMaterial();
function box(g,c,x,y,z,w,h,d){const m=new T.Mesh(boxGeometry,dummyMaterial);m.position.set(x,y,z);m.scale.set(w,h,d);m.userData.featherColor=c;g.add(m);return m}
function wheel(parent,x,z,r,width){const w=new T.Group();w.position.set(x,r,z);parent.add(w);let tire=part(w,'cylinder','#383d35',0,0,0,r,width,r);tire.rotation.z=Math.PI/2;const side=Math.sign(x);let hub=part(w,'cylinder','#b68b56',side*(width/2+.006),0,0,r*.49,.025,r*.49);hub.rotation.z=Math.PI/2;for(let i=0;i<12;i++){const a=i*Math.PI/6,b=box(w,'#45483e',0,Math.cos(a)*r*.96,Math.sin(a)*r*.96,width*1.05,.065,r*.23);b.rotation.x=a}if(r>.4){
  hub.userData.featherColor='#9ba999';
  for(let i=0;i<16;i++)for(const sign of [-1,1]){
   const a=i*Math.PI/8;
   const lug=box(w,'#48473c',sign*.065,Math.cos(a)*r,Math.sin(a)*r,.18,.063,.057);
   lug.rotateX(a);lug.rotateY(sign*.53);
  }
  part(w,'cylinder','#78664f',side*.16,0,0,.097,.062,.097).rotation.z=Math.PI/2;
 }mergeParts(w);return w}
export function createTractor(){
 const root=new T.Group();root.name='little-vintage-tractor';const body=new T.Group();root.add(body);
 const paint='#789d99',edge='#adbbb0',iron='#49514c',rust='#8b5034';
 const plate=(...a)=>box(body,...a);
 plate(iron,0,.43,.03,.43,.16,1.84);
 plate('#566962',0,.62,.51,.44,.32,.67);
 plate(paint,0,.93,.51,.48,.27,1.02);
 part(body,'oval',edge,0,1.061,.51,.248,.057,.521);
 plate(paint,0,.78,.953,.49,.56,.18);
 plate('#313b37',0,.785,1.05,.411,.49,.028);
 for(let j=-5;j<=5;j++)plate(edge,0,.795+j*.042,1.072,.388,.017,.022);
 plate(paint,0,.79,1.084,.028,.503,.023);
 plate('#726d57',0,.32,1.033,.69,.101,.144);
 plate(iron,0,.31,.78,1.03,.096,.12);
 for(const side of [-1,1]){
  for(let i=0;i<11;i++){
   const a=(i-5)*.207;
   plate(i%3?paint:'#84a49e',side*.55,.48+.573*Math.cos(a),-.59+.573*Math.sin(a),.34,.044,.126).rotation.x=a;
  }
  plate(iron,side*.33,.44,-.19,.26,.07,.58);
  part(body,'oval','#ffe1a3',side*.285,.93,.91,.078,.078,.092);
  for(let i=0;i<4;i++)part(body,'cylinder','#656353',side*.222,.69,.29+i*.112,.048,.195,.046);
  part(body,'cylinder',rust,side*.266,.64,.47,.036,.51,.036).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++)plate('#475652',side*.241,.89+i*.05,.19,.016,.015,.28);
 }
 part(body,'cylinder',rust,.246,1.18,.64,.029,1.1,.029);
 part(body,'cylinder','#73432c',.246,1.44,.64,.047,.43,.047);
 part(body,'cylinder',iron,-.18,1.20,.51,.033,.36,.033);
 part(body,'cylinder',iron,-.18,1.39,.51,.079,.054,.079);
 plate('#b79563',0,.48,-1.05,.15,.12,.40);
 plate(iron,0,.64,-.52,.13,.43,.13);
 box(body,'#655b48',0,.87,-.52,.45,.12,.37);const back=box(body,'#6e6250',0,1.055,-.73,.45,.36,.08);back.rotation.x=-.12;
 const steering=part(body,'cylinder','#5f6355',0,.98,-.10,.025,.43,.025);steering.rotation.x=-.4;
 const ring=new T.Mesh(new T.TorusGeometry(.16,.024,5,14),dummyMaterial);ring.userData.featherColor='#4d5849';ring.position.set(0,1.16,-.16);ring.rotation.x=.9;body.add(ring);
 mergeParts(body);
 const wheels=[wheel(root,-.57,-.59,.48,.27),wheel(root,.57,-.59,.48,.27),wheel(root,-.46,.78,.30,.20),wheel(root,.46,.78,.30,.20)];
 const cutter=new T.Group();root.add(cutter);box(cutter,'#8d9d72',0,.17,-1.23,1.58,.16,.62);box(cutter,'#6f7f58',0,.14,-1.48,1.63,.10,.06);mergeParts(cutter);
 const trailer=new T.Group();root.add(trailer);trailer.position.z=-2.75;const frame=new T.Group();trailer.add(frame);
 box(frame,'#a39168',0,.47,0,1.36,.12,1.75);for(const side of [-1,1]){box(frame,'#a79770',side*.67,.73,0,.07,.44,1.84);box(frame,'#c0ac7c',side*.67,.98,0,.09,.08,1.84)}for(const z of[-.86,.86])box(frame,'#9c8b63',0,.73,z,1.40,.44,.08);box(frame,'#767d62',0,.31,1.24,.10,.12,.75);mergeParts(frame);
 const trailerWheels=[wheel(trailer,-.74,-.05,.29,.19),wheel(trailer,.74,-.05,.29,.19)];const cargo=new T.Group();trailer.add(cargo);cargo.position.set(0,.52,0);let cargoKey;
 let cargoCow;
 function setCargo(value){
  const species=value?.species||value?.speciesId,key=(value?.id||species||'')+(value?.sheared?':tosada':'');
  if(key===cargoKey)return;cargoKey=key;cargoCow?.dispose();cargoCow=null;cargo.clear();
  if(!['cow','sheep','chicken'].includes(species))return;
  const art=pastureModel(species,value?.kind==='bull'?'bull':key==='pacoca'?'russet':'',true);cargoCow=art.cow;cargoCow?.setSheared?.(value?.sheared);cargoCow?.update(0);art.root.scale.setScalar(.9);cargo.add(art.root);
 }
 return {root,cutter,trailer,setCargo,animate(distance,cutterOn,trailerDistance=distance){wheels.forEach((w,i)=>w.rotation.x+=distance/(i<2?.48:.30));trailerWheels.forEach(w=>w.rotation.x+=trailerDistance/.29);cutter.visible=cutterOn;}};
}
