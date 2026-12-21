import {addMapFauna} from './fauna-art.js?v=0.61.0';
import {addPier} from './santa-cruz.js?v=0.61.3';
import {SHIPPING_BOX_SCALE} from './farm-customization.js?v=0.61.0';
import {lotPose,lotPoint} from './lot-layout.js?v=0.60.18';
import {addNewResidents} from './new-residents.js?v=0.60.25';
import {addInteriorEntrances} from './interior-catalog.js?v=0.50';
import * as T from './three.module.js';
import {createKit} from './region-kit.js?v=0.61.0';
import {buildLaneHomes} from './rural-village.js?v=0.61.3';
import {lakeLots,BUILDINGS,DEBRIS,migrateHomesteads,lotState} from './homestead-rules.js?v=0.61.3';
import {farmGround,farmMeadow,shoreTrack,homesteadLandscape,lakeLotLandscape,lakeShorePlants} from './farm-landscape.js?v=0.61.3';
const TAU=Math.PI*2;
const owned=options=>{const m=new T.MeshStandardMaterial(options);m.userData.regionOwned=true;return m};
function fence(k,x,z,w,d){const cols=Math.ceil(w/2),rows=Math.ceil(d/2),stepX=w/cols,stepZ=d/rows;for(let i=0;i<=cols;i++){const xx=x-w/2+i*stepX;for(const side of[-1,1]){if(side===1&&Math.abs(xx-x)<2)continue;const zz=z+side*d/2;k.cyl(k.fixed,'#9c8561',xx,.47,zz,.065,.94,'wood');k.roundSolid(xx,zz,.075);if(i&&!(side===1&&Math.abs(xx-x)<3)){k.box(k.fixed,'#b8a27b',xx-stepX/2,.58,zz,stepX,.085,.07,'wood');k.solid(xx-stepX/2,zz,stepX,.09)}}}for(let i=0;i<=rows;i++){const zz=z-d/2+i*stepZ;for(const side of[-1,1]){const xx=x+side*w/2;k.cyl(k.fixed,'#9c8561',xx,.47,zz,.065,.94,'wood');k.roundSolid(xx,zz,.075);if(i){k.box(k.fixed,'#b8a27b',xx,.58,zz-stepZ/2,.07,.085,stepZ,'wood');k.solid(xx,zz-stepZ/2,.09,stepZ)}}}}
function bench(k,x,z,angle=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;k.fixed.add(g);k.box(g,'#b89d74',0,.46,0,1.8,.12,.55,'wood');k.box(g,'#a58c64',0,.87,-.25,1.8,.40,.09,'wood');for(const dx of[-.7,.7])k.box(g,'#7c6c51',dx,.22,0,.12,.44,.46,'wood');k.solid(x,z,1.86,.66,{angle})}
function marker(k,x,z,text){k.sign(x,z,text);k.cyl(k.fixed,'#c5b78d',x,.025,z,.48,.025,'sand')}
function debris(k,item,index){const {x,z,kind}=item;if(kind==='weed'){for(let i=0;i<3;i++)k.plant(x+Math.sin(i*2.4)*.16,z+Math.cos(i*2.4)*.16,.65,i%2?'#83945c':'#71864d')}else if(kind==='stone'){k.rock(x,z,.65);k.ball(k.fixed,'#889563',x-.08,.26,z+.1,.23,.05,.18,'moss')}else{const angle=index*1.7;k.beam(k.fixed,'#9a7d58',[x-Math.sin(angle)*.47,.15,z-Math.cos(angle)*.47],[x+Math.sin(angle)*.47,.15,z+Math.cos(angle)*.47],.13,'bark');k.beam(k.fixed,'#947651',[x,.15,z],[x+.25,.22,z+.4],.055,'bark');k.solid(x,z,.31,1.15,{angle,height:.29})}k.interact({x,z,index,label:kind==='weed'?'Retirar mato':kind==='stone'?'Quebrar pedra':'Cortar galho',type:'lotDebris',data:{index},radius:1.35})}
function carpenter(k,x,z){k.house(x,z,4.8,3.8,'#d2c4a0','#738477','Oficina do lenhador');for(let row=0;row<3;row++)for(let col=0;col<4-row;col++){const xx=x-3.8+col*.39+row*.18,zz=z+.6;k.beam(k.fixed,'#8b7457',[xx,.15+row*.32,zz-.6],[xx,.15+row*.32,zz+.6],.17,'bark');k.cyl(k.fixed,'#d4bc8f',xx,.15+row*.32,zz+.61,.145,.025,'wood').rotation.x=Math.PI/2}k.solid(x-3.215,z+.6,1.62,1.24);const g=new T.Group();g.position.set(x+1.6,0,z+3);k.fixed.add(g);for(const a of[-1,1]){k.cyl(g,'#596b60',a*.1,.24,0,.08,.42,'fabric');k.ball(g,'#6d5947',a*.11,.07,.06,.11,.07,.17)}k.ball(g,'#9b7960',0,.68,0,.26,.32,.19,'fabric');k.box(g,'#8c8066',0,.55,.17,.38,.42,.04,'fabric');k.ball(g,'#dbb991',0,1.12,.02,.235,.25,.22);k.ball(g,'#80634a',0,.98,.14,.19,.15,.10);k.cyl(g,'#7c8068',0,1.37,0,.26,.13,'fabric');for(const a of[-1,1]){k.ball(g,'#3c4235',a*.075,1.14,.222,.024,.032,.013);k.beam(g,'#9b7960',[a*.22,.85,0],[a*.32,.48,.08],.085,'fabric');k.ball(g,'#d2ac83',a*.32,.43,.08,.075,.09,.07)}k.beam(g,'#b09a76',[.38,.12,.13],[.38,1.11,.13],.038,'wood');k.box(g,'#7b8580',.48,1.04,.13,.24,.25,.10);k.interact({x:x+1.5,z:z+3.2,label:'Conversar com o lenhador Tomé',type:'carpenter',data:{name:'Lenhador Tomé'},radius:1.8});k.box(k.fixed,'#a28a62',x-1.3,.52,z+2.5,1.8,.12,.8,'wood');for(const dx of[-.7,.7])k.box(k.fixed,'#7b674e',x-1.3+dx,.26,z+2.5,.12,.52,.65,'wood');k.beam(k.fixed,'#bda47b',[x-1.9,.65,z+2.2],[x-.7,.65,z+2.7],.06,'wood');k.solid(x-1.3,z+2.5,1.8,.8)}
export function buildLake(state){const h=migrateHomesteads(state),LOTS=lakeLots(state),k=createKit();farmGround(k,102,90,0,6);
 // A single inexpensive water shader provides moving ripples over the whole lake.
 const time={value:0},water=owned({color:'#4daeb1',roughness:.30,metalness:.05});water.userData.seasonSurface='water';water.onBeforeCompile=s=>{s.uniforms.lakeTime=time;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLake;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLake=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLake; uniform float lakeTime;').replace('#include <color_fragment>','#include <color_fragment>\nfloat waves=sin(vLake.x*2.8+vLake.z*1.9-lakeTime*.8)+sin(vLake.z*3.6-vLake.x*.7+lakeTime*.55); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.93,.86),smoothstep(1.1,1.95,waves)*.22);')};water.customProgramCacheKey=()=> 'homestead-lake-v19';k.animate((dt,t)=>time.value=t);
 const shore=new T.Mesh(new T.CylinderGeometry(18.1,18.1,.12,64),owned({color:'#b9b894',roughness:.96}));shore.position.y=-.015;shore.scale.z=.81;k.fixed.add(shore);const lake=new T.Mesh(new T.CylinderGeometry(17.3,17.3,.06,64),water);lake.position.y=.055;lake.scale.z=.8;lake.receiveShadow=true;k.fixed.add(lake);k.colliders.push({x:0,z:0,rx:17.3,rz:13.84,passages:[{x:0,z:-15.62,w:2.1,d:4.4,angle:0}],label:'lake-water'});
 shoreTrack(k,0,-19.1,45,2.3);shoreTrack(k,-21,4,2.3,46);shoreTrack(k,19.5,15,2.55,72);shoreTrack(k,0,20.5,44,2.3);shoreTrack(k,0,24.5,2.6,9);shoreTrack(k,-29,-20.5,16,2.5);shoreTrack(k,-33,-14,2.3,12);shoreTrack(k,33,-14,2.3,12);shoreTrack(k,0,-28,2.8,20);shoreTrack(k,-35.5,-20.5,28,2.5);
 for(let i=0;i<42;i++){const a=i*TAU/42,x=Math.cos(a)*18.5,z=Math.sin(a)*15.1;if(z<0&&(Math.abs(x+6)<3.5||Math.abs(x)<1.6))continue;k.rock(x,z,.42+(i%3)*.13);if(i%3===0)k.plant(x*1.04,z*1.04,.48,'#8b9f68')}
 // Short dock, bollards and reed beds make the water readable at a glance.
 for(let i=0;i<17;i++)k.box(k.fixed,i%3?'#b3a27c':'#a08d68',.0,.16,-17.7+i*.26,2.1,.16,.24,'wood');for(const x of[-1.05,1.05])for(const z of[-17.7,-14,-13.4]){k.cyl(k.fixed,'#8a7b5b',x,.20,z,.10,.62,'wood');k.roundSolid(x,z,.11)}k.sign(2,-18.5,'Lago dos Ipês');bench(k,5,-18.5);bench(k,-6,17.2,Math.PI);
 for(const [x,z]of[[-15,-8],[14,8],[-10,12]])for(let j=0;j<9;j++){const xx=x+Math.sin(j*2.3)*.5,zz=z+Math.cos(j*2.3)*.5;k.beam(k.fixed,'#7f9765',[xx,.04,zz],[xx+.07,.62+(j%3)*.1,zz],.018,'leaf');k.ball(k.fixed,'#9d8a62',xx+.07,.64+(j%3)*.1,zz,.035,.13,.035)}
 for(const [index,l]of LOTS.entries()){const purchased=h.owned.includes(l.id),progress=purchased?h.lots[l.id]:null;fence(k,l.x,l.z,24,26);lakeLotLandscape(k,l,progress,index,DEBRIS);shoreTrack(k,l.x,l.z+12,2.4,5);marker(k,l.x-2,l.z+11.5,purchased?'Sua fazenda':l.price+' G · à venda');for(const id of ['house','barn'])if(progress?.[id]){const pose=lotPose(progress,id),home=id==='house',model=k.house(l.x-1+pose.x,l.z+pose.z,home?4.5:3.8,home?3.6:3.2,home?'#e1c79c':'#b4966b',home?'#a76b4e':'#617575');model.rotation.y=pose.angle;k.colliders.at(-1).angle=pose.angle;}k.interact({x:l.x,z:l.z+11.5,label:purchased?'Visitar '+l.name:'Comprar '+l.name,type:'landSale',data:{lotId:l.id},radius:1.7});if(purchased)k.portal({x:l.x,z:l.z+14,to:'homestead',spawn:[10,11],label:'Entrar em '+l.name,data:{lotId:l.id},radius:1.6})}
 lakeShorePlants(k);farmMeadow(k,{x:0,z:6,width:98,depth:86,count:16000,seed:1781,exclude:(x,z)=>((Math.abs(x)>10&&Math.abs(x)<20&&z>-18&&z<-11))||(x*x/(19.2*19.2)+z*z/(15.7*15.7)<1)||LOTS.some(l=>Math.abs(x-l.x)<12.4&&Math.abs(z-l.z)<13.4)||[[0,-19.1,45,2.3],[-21,4,2.3,46],[19.5,15,2.55,72],[0,20.5,44,2.3],[0,24.5,2.6,9],[-29,-20.5,16,2.5],[-33,-14,2.3,12],[33,-14,2.3,12],[0,-28,2.8,20],[-35.5,-20.5,28,2.5]].some(([xx,zz,w,d])=>Math.abs(x-xx)<w/2+.25&&Math.abs(z-zz)<d/2+.25)||(Math.abs(x+31)<4.5&&Math.abs(z+26)<4.6)}); carpenter(k,-31,-26);k.sign(-24,-20,'Tomé · lenhador');k.sign(2.3,-35.3,'Montanha ↑');k.portal({x:0,z:-36.8,to:'mountain',spawn:[4.2,12.6],label:'Trilha da montanha',radius:1.8});k.sign(-48,-18.3,'← Fazenda');k.portal({x:-48.8,z:-20.5,to:'farm',spawn:[-18.3,8],label:'Trilha para a fazenda',radius:1.5});for(const [x,z]of[[-48,-30],[-44,-16],[-47,5],[-45,22],[-38,28],[-28,28],[-17,37],[-17,44],[17,44],[17,36],[28,28],[43,23],[47,6],[45,-17],[42,-29],[15,-25],[10,-29],[-11,-30],[-17,-29]])if(!LOTS.some(l=>Math.abs(x-l.x)<13&&Math.abs(z-l.z)<14))k.tree(x,z,.85+(Math.abs(x+z)%5)*.07);for(let i=0;i<18;i++){const x=-19+(i%7)*6.2,z=i<7?-32:49;if(z<0&&Math.abs(x)<2)continue;k.rock(x,z,.55+(i%3)*.2)}
 for(const side of [-1,1]){
  shoreTrack(k,side*18.6,-16,1.65,6.8);
  shoreTrack(k,side*17.1,-12.9,3.7,1.55);
  for(const [x,z,scale] of [[9.1,-15.8,.81],[17.6,-22.1,1.04]])k.tree(side*x,z,scale);
 }
 buildLaneHomes(k,state,{from:'bank',to:'lake',lots:[[-6,-16.65]]});
 // Deck meets the doorstep on land. Only the boardwalk enters the ellipse.
 k.colliders.find(c=>c.label==='lake-water').passages.push({x:-6,z:-12.05,w:2.64,d:6.3,angle:0});
 k.colliders.find(c=>c.label==='lake-water').passages.push({x:-3,z:-14.03,w:6.45,d:1.46,angle:0});
 for(let i=0;i<12;i++)k.box(k.fixed,i%2?"#bb966b":"#c59f75",-4.45+i*.295,.106,-14.03,.28,.14,1.48,"wood");
 for(let i=0;i<21;i++)k.box(k.fixed,i%3?'#b88d60':'#ceaa7b',-6,.105,-14.92+i*.29,2.82,.14,.28,'wood');
 for(const side of [-1,1])for(let i=0;i<4;i++){
  const x=-6+side*1.36,z=-14.7+i*1.84;
  k.cyl(k.fixed,'#845837',x,.16,z,.094,.75,'wood');
  if(i)k.roundSolid(x,z,.10);
 }
 // Separate southern entrances leave both the original farm and old deeds intact.
 for(const l of LOTS)if(l.z===33){
  const x=Math.sign(l.x)*19;
  shoreTrack(k,x,34,1.8,26);shoreTrack(k,(x+l.x)/2,47,15,1.95);
 }
 const sites=[];
 for(const [x,z] of [[-18.25,-5.9],[-19,-2.4],[-18.45,1.4],[-18.2,5.5],[-16.8,8],[-14,11.2],[-10.4,13.7],[17.75,-7.7],[17.7,6.7],[15.2,10.1]]){
  sites.push({x,z});k.tree(x,z,.73+.19*Math.cos(x));
 }
 for(let i=0;i<320&&sites.length<75;i++){
  const a=i*2.39996,r=1+((i*37)%101)/100;
  const x=Math.cos(a)*(17+11*(r-1)),z=Math.sin(a)*(15.8+11*(r-1));
  if(Math.abs(x)<3||Math.abs(z+19)<2||Math.abs(z-20.5)<2||Math.abs(Math.abs(x)-20)<2.4||
    (z< -9&&z> -18)||(z<0&&x>0&&z> -7&&z< -1)||(x< -22&&z< -15)||
    LOTS.some(l=>Math.abs(x-l.x)<13&&Math.abs(z-l.z)<14)||
    k.colliders.some(c=>Math.hypot(x-c.x,z-c.z)<1.9)||sites.some(p=>Math.hypot(x-p.x,z-p.z)<2.6))continue;
  sites.push({x,z});k.tree(x,z,.66+.38*(i%8)/7);
 }
 addPier(k);addInteriorEntrances(k,'lake');addNewResidents(k,'lake',state);return k.finish({id:'lake',label:'Lago dos Ipês · terrenos',bounds:[-50,50,-38,51],spawn:[0,-34.2],viewHeight:22,photoSubjects:addMapFauna(k,'lake')})}
function lotBuilding(k,lot,id,w,d,wall,roof,to,label){
 const pose=lotPose(lot,id),model=k.house(pose.x,pose.z,w,d,wall,roof);
 model.rotation.y=pose.angle;k.colliders[k.colliders.length-1].angle=pose.angle;
 const marker=lotPoint(lot,id,w/2+.45,d/2+.2);k.sign(marker.x,marker.z,id==='barn'?'Seu celeiro':'Sua casa');
 const door=lotPoint(lot,id,id==='house'?-.5:0,id==='house'?2.8:2.3);
 k.portal({...door,to,spawn:to==='house'?[0,3.3]:[0,4.4],label});
}
export function buildHomestead(state){migrateHomesteads(state);const h=state.homesteads,l=lakeLots(state).find(l=>l.id===h.selected)||lakeLots(state)[0],p=lotState(state),k=createKit();homesteadLandscape(k);fence(k,1,0,24,26);
 if(p?.house){lotBuilding(k,p,'house',4.5,3.6,'#e1c79c','#a76b4e','house','Entrar na casa do lago')}else{k.sign(7.8,9.4,'Encomendar casa');k.interact({x:7.8,z:9.4,label:'Encomendar casa · '+BUILDINGS.house.price+' G',type:'construction',data:{building:'house'},radius:1.6})}
 if(p?.barn){lotBuilding(k,p,'barn',3.8,3.2,'#b4966b','#617575','barn','Entrar no celeiro do lago')}else{k.sign(5.8,9.4,'Encomendar celeiro');k.interact({x:5.8,z:9.4,label:'Encomendar celeiro · '+BUILDINGS.barn.price+' G',type:'construction',data:{building:'barn'},radius:1.6})}
 // Services arrive with the first completed house, on the familiar farm coordinates.
 if(p?.house){const well=new T.Group();well.position.set(11.6,0,-.8);k.fixed.add(well);for(let row=0;row<3;row++)for(let i=0;i<12;i++){const a=(i+row*.5)*TAU/12,o=k.box(well,i%2?'#a9ad9b':'#bbbca8',Math.sin(a)*.65,.13+row*.23,Math.cos(a)*.65,.36,.21,.28,'stone');o.rotation.y=a}for(const dx of[-.84,.84])k.box(well,'#948062',dx,1.12,0,.12,2.24,.14,'wood');for(const side of[-1,1]){const roof=k.box(well,'#83947f',side*.46,2.28,0,1.05,.12,1.67,'wood');roof.rotation.z=-side*.42}k.cyl(well,'#5e9d9c',0,.17,0,.53,.025);k.beam(well,'#b2a482',[-.8,1.6,0],[.8,1.6,0],.045,'wood');k.roundSolid(11.6,-.8,.82);k.interact({x:11.6,z:.4,label:'Encher o regador no poço',type:'well',radius:1.5});
 const crate=new T.Group();crate.name='shipping-box';crate.scale.setScalar(SHIPPING_BOX_SCALE);crate.position.set(5.2,0,-6.3);k.fixed.add(crate);k.box(crate,'#8d7c5b',0,.48,0,1.6,.96,1.1,'wood');for(let row=0;row<4;row++)k.box(crate,'#baa077',0,.14+row*.23,.57,1.68,.20,.075,'wood');k.box(crate,'#c8b18a',0,1.02,0,1.78,.12,1.24,'wood');k.box(crate,'#5a5740',0,1.09,0,1.23,.024,.68);k.box(crate,'#e4d5aa',0,.60,.62,.72,.28,.025,'wood');k.solid(5.2,-6.3,1.78*SHIPPING_BOX_SCALE,1.24*SHIPPING_BOX_SCALE,{kind:'shipping-box'});k.interact({x:5.2,z:-6.3,label:'Entregar colheita na caixa de vendas',type:'shipping',radius:1.5});} for(let i=0;i<DEBRIS.length;i++)if(!p?.cleared.includes(i))debris(k,DEBRIS[i],i);
 k.path(1,11,2.4,4);k.sign(3.1,11.5,'Lago dos Ipês ↓');k.portal({x:1,z:11.9,to:'lake',spawn:[l.x,l.z+15.8],label:'Voltar à margem do lago'});k.sign(3.8,10.3,l.name);k.sign(8,-6.3,'Tomé · construções e madeira');k.interact({x:8,z:-6.3,label:'Chamar o lenhador Tomé',type:'carpenter',data:{name:'Lenhador Tomé'},radius:1.6}); return k.finish({id:'homestead',label:l.name,bounds:[-10,14,-13,13],spawn:[10,11],viewHeight:12,photoSubjects:[],lotId:l.id})}
