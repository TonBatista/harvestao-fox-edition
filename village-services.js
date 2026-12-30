import {planned,site,grade} from './plan7.js';
import {addResident as staff} from './new-residents.js?v=0.60.25';
import {HARAS_PRESETS} from './horse-appearance.js?v=0.61.24';
import {farmGround,shoreTrack} from './farm-landscape.js?v=0.61.0';
import {ridingYard} from './lot-fronts.js';
import {pastureModel} from './pasture-models.js?v=0.61.24';
import {SERVICES,SERVICE_BOUNDS} from './service-layout.js?v=0.50';
import {serviceFrontage} from './service-signs.js?v=0.51.1';
export {SERVICES} from './service-layout.js?v=0.50';
import * as T from './three.module.js';
import {artisanMaterial} from './art-direction.js?v=0.61.0';
import {createKit} from './region-kit.js?v=0.61.0';
import {createInteriorRoom,table,chair,shelf,rug,vase,npc,group} from './rural-room.js?v=0.60.25';
import {addResident} from './new-residents.js?v=0.60.25';
import {horseModel} from './horse-cart.js?v=0.61.24';
import {economyState} from './rural-economy.js?v=0.61.24';
function salePen(k,shop){
 const x=shop.x-8.1,z=shop.z+.4,ground=-1.2,w=6.9,d=5.1;
 k.floor('#a3ad75',w,d,x,z,ground+.025,'moss');
 const barnwood='#b59264',trim='#d7b886';
 function rail(x1,z1,x2,z2){
  const length=Math.hypot(x2-x1,z2-z1),steps=Math.ceil(length/2.1);
  for(let i=0;i<=steps;i++){const t=i/steps;k.box(k.fixed,barnwood,x1+(x2-x1)*t,ground+.49,z1+(z2-z1)*t,.14,.98,.14,'wood')}
  for(const y of [.36,.74])k.beam(k.fixed,trim,[x1,ground+y,z1],[x2,ground+y,z2],.053,'wood');
  k.solid((x1+x2)/2,(z1+z2)/2,Math.abs(x2-x1)+.14,Math.abs(z2-z1)+.14);
 }
 const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
 rail(l,b,r,b);rail(l,b,l,f);rail(r,b,r,f);rail(l,f,r,f);
 const selling={type:'livestockSale',x,z:f+.48,radius:1.85,label:'Agro Santa Cruz · comprar animais',sign:{x,y:ground+.98,z:f+.04,width:1.8,height:1.1,rotation:0}};
 k.interact(selling);k.signs.push(selling);
 k.box(k.fixed,barnwood,x,ground+.80,f+.04,1.05,.45,.09,'wood');
 for(const [species,dx,dz,yaw] of [['cow',-1.8,-.2,.45],['sheep',.75,-.4,-.38],['chicken',1.75,.96,-.66]]){
  const art=pastureModel(species);if(art.cow)k.onDispose?.(()=>art.cow.dispose());art.root.position.set(x+dx,ground+.04,z+dz);art.root.rotation.y=yaw;k.dynamic.add(art.root);
  k.animate((dt,t)=>{art.cow?.update(dt,false,dx);art.head.rotation.x=Math.sin(t*.9+dx)*.07;art.head.rotation.y=Math.sin(t*.51+dx)*.16});
 }
}
export function addVillageServices(region){if(region.id!=='village')return;const k=createKit();for(const original of SERVICES){
 const [x,z]=planned?site(original.id):[original.x,original.z];
 const a={...original,x,z},start=k.fixed.children.length;
 if(a.id==='agroShop')salePen(k,a);const h=k.house(a.x,a.z,5.8,4.1,a.color,a.id==='mechanic'?'#707f7e':a.id==='clothesShop'?'#9d7e92':a.id==='birdClub'?'#6d9080':'#8a8079');h.position.y=-1.2;k.portal({x:a.x-.5,z:a.z+2.65,to:a.id,label:a.name,spawn:[0,3.4],autoRadius:.78});serviceFrontage(k,a);for(const side of[-1,1]){const p=k.plant(a.x+side*3.35,a.z-.4,.85,side>0?'#b9a5b0':'#d7bd82');p.position.y=-1.18}
 if(planned)for(const o of k.fixed.children.slice(start)){o.position.y+=grade(z)+1.2;o.updateMatrix()}
 }if(!planned)for(const side of[-1,1])for(const z of[59,76]){if(side===1&&z===59)continue;const p=k.tree(side*11,z,.76);p.position.y=-1.2;const bed=k.floor('#9cae7b',6,5,side*11,z,-1.18,'moss');for(let i=0;i<7;i++){const plant=k.plant(side*11+Math.sin(i*2.4)*2,z+Math.cos(i*2.4)*1.7,.60,i%2?'#b99aa8':'#d4bd83');plant.position.y=-1.15}}const e=k.finish({id:'village-services',indoors:true,bounds:SERVICE_BOUNDS});const update=region.update;region.update=(dt,t)=>{update(dt,t);e.update(dt,t)};region.fixed.add(e.fixed);region.dynamic.add(e.dynamic);region.colliders.push(...e.colliders);region.portals.push(...e.portals);region.interactions.push(...e.interactions);region.signs.push(...e.signs);}
export function buildService(state,id){const a=SERVICES.find(a=>a.id===id);const k=createInteriorRoom({id,label:a.name,w:12,d:10,wall:id==='vetClinic'?'#f0f2e9':a.color,wallKind:id==='vetClinic'?'plain':'stone',returnTo:'village',returnSpawn:[a.x-.5,a.z+3.3]}),F=k.fixed;
 const desk=table(k,0,-2.7,3,1.2,.88);chair(k,0,-3.7);vase(k,desk,1,.98,0,'#a6b49a');if(id==='mechanic') staff(k,'garageWorker',state,{id:'garageWorker',name:a.owner,x:2.3,z:-2.5,indoors:true,bald:true,whiteBeard:true,skin:'#69402f',hair:'#eee9de',shirt:a.shirt,pants:'#374860',text:'Quando o motor falhar, me chame pelo guincho. Aqui na oficina também cuido dos pneus.'});else npc(k,{name:a.owner,text:'Seja bem-vindo a '+a.name+'. Aproxime-se do balcão para conhecer nossos serviços.',x:2.3,z:-2.5,shirt:a.shirt,hair:id==='agroShop'?'#8a7965':'#795f48'});k.interact({type:id,x:0,z:-1.25,radius:1.5,label:a.name+' · serviços'});
 if(id==='agroShop'){for(const x of[-4.7,4.7]){shelf(k,x,-3.8,2.0,'supplies');for(let row=0;row<3;row++)for(let col=0;col<3;col++){const xx=x-.56+col*.55,y=.36+row*.62;k.box(F,['#b4be9c','#c4ad79','#a7b8bb'][col],xx,y,-3.68,.38,.42,.32,'fabric');k.box(F,'#e4d7b5',xx,y,-3.50,.25,.18,.02)}}for(const x of[-4.5,4.3]){const t=table(k,x,1.35,2,1.8,.8);k.cyl(t,'#b1bcb6',0,1.17,0,.35,.6);k.cyl(t,'#697e79',0,1.52,0,.37,.1);k.box(t,'#82998c',0,1.26,.35,.34,.12,.12);k.interact({type:'agroShop',x,z:2.8,label:'Equipamentos agropecuários'})}}
 if(id==='vetClinic'){for(const x of[-3.5,3.5]){const t=table(k,x,.7,2,2.5,.72);k.box(t,'#8dc7c9',0,.85,0,1.95,.19,2.4,'fabric');k.box(t,'#f3f0df',0,1,-.80,1.4,.18,.5,'fabric')}shelf(k,-4.5,-4.4,2.3,'books');k.box(F,'#fafaf0',3.7,1.4,-4.6,2.4,2.8,.45);for(let i=0;i<5;i++)k.cyl(F,'#a6c3b8',2.9+i*.35,1.5,-4.30,.10,.3);k.box(F,'#9ab7ad',3.7,2.6,-4.33,.65,.15,.04);k.box(F,'#9ab7ad',3.7,2.6,-4.32,.15,.65,.04)}
 if(id==='clothesShop'){for(const x of[-4.4,4.4]){k.beam(F,'#9e8868',[x-.8,.1,0],[x-.8,2.3,0],.05);k.beam(F,'#9e8868',[x+.8,.1,0],[x+.8,2.3,0],.05);k.beam(F,'#9e8868',[x-.8,2.3,0],[x+.8,2.3,0],.05);for(let i=0;i<4;i++){const xx=x-.55+i*.36;k.box(F,['#8c9e80','#a28ba7','#d1ae7a','#8eaeb5'][i],xx,1.65,0,.32,.88,.17,'fabric');k.interact({type:id,x,z:1.5,label:'Experimentar roupa'})}k.solid(x,0,2.1,.6)}rug(k,0,1.6,3,3,'#ae8f9e')}
 if(id==='artSchool'){for(const x of[-4,4])for(const z of[-.4,2.2]){const g=group(F,x,0,z);for(const side of[-1,1])k.beam(g,'#ad8f64',[side*.45,0,.1],[side*.32,1.8,-.1],.045);k.box(g,'#eadfc4',0,1.45,0,1.1,1.15,.05);k.ball(g,'#8fa78a',-.1,1.4,.04,.37,.22,.012);k.ball(g,'#bf9eaa',.15,1.62,.05,.22,.15,.012);k.solid(x,z,1.3,.8)}}
 if(id==='birdClub'){shelf(k,-4.3,-3.8,2.1);shelf(k,4.3,-3.8,2.1);const t=table(k,0,1,3.5,2.2,.8);for(const x of[-1,1]){k.cyl(t,'#798887',x,1.05,0,.18,.30).rotation.x=Math.PI/2;k.cyl(t,'#6f7f80',x+.3,1.05,0,.18,.30).rotation.x=Math.PI/2}k.box(F,'#b5be94',-5.8,1.75,1.8,.08,1.8,2.5);for(let i=0;i<5;i++)k.ball(F,'#e0c696',-5.72,1.4+i*.22,1.4+(i%2)*.65,.025,.08,.15);rug(k,0,1,5,4,'#8a9e85')}
 if(id==='mechanic'){for(const x of[-4,4]){const t=table(k,x,.7,2.3,2.5,.8);for(let i=0;i<3;i++){const tire=k.cyl(t,'#565e58',-.5+i*.5,1.2,0,.30,.17);tire.rotation.z=Math.PI/2}k.box(F,'#899b96',x,1.45,-4.7,2.3,1.3,.12);for(let i=0;i<6;i++)k.box(F,'#b4b7a5',x-.85+i*.34,1.4,-4.60,.065,.7,.08)}rug(k,0,1,3,2.6,'#7a8c86')}
 return k.finishRoom();}
export const buildAgro=s=>buildService(s,'agroShop'),buildVet=s=>buildService(s,'vetClinic'),buildClothes=s=>buildService(s,'clothesShop'),buildArt=s=>buildService(s,'artSchool'),buildBirdClub=s=>buildService(s,'birdClub'),buildMechanic=s=>buildService(s,'mechanic');
export function buildHaras(state){const k=createKit();farmGround(k,50,48);shoreTrack(k,0,14,6.6,20);shoreTrack(k,6,-4,10,5);for(const x of[-9,9])for(const z of[-10,-2,6])k.tree(x*2,z,.9);const house=k.house(13,-12,9,7,'#ddd0ad','#82776a');k.portal({x:12.5,z:-7.9,to:'harasOffice',label:'Sede do Haras Boa Esperança'});for(const x of[-22,22])for(let z=-21;z<=18;z+=3){k.cyl(k.fixed,'#927958',x,.65,z,.10,1.3);if(z<18)for(const y of[.5,1])k.box(k.fixed,'#b69b73',x,y,z+1.5,.09,.10,3)}for(const side of[-1,1]){k.box(k.fixed,'#9e8360',side*4,1.4,21,.45,2.8,.45);k.box(k.fixed,'#bfa376',side*6.3,.8,21,3.9,.15,.10);k.tree(side*8,20,1.2)}k.box(k.fixed,'#c4ad7c',0,2.9,21,8.8,.55,.18);k.sign(5,18,'Haras Boa Esperança');
 k.floor('#bca27a',17,22,-8,-3,.025,'earth');ridingYard(k);
 const day=Math.max(0,(state.day||1)-1),pools=[HARAS_PRESETS.filter(p=>p.body==='cavalo'&&p.feet==='lisas'),HARAS_PRESETS.filter(p=>p.body==='cavalo'&&p.feet==='peludas'),HARAS_PRESETS.filter(p=>p.body==='ponei')];for(let i=0;i<3;i++){const appearance=pools[i][day%pools[i].length],h=horseModel(.92,()=>appearance,false);h.cart.visible=false;h.root.name='haras-cavalo-'+appearance.id;k.dynamic.add(h.root);k.onDispose?.(()=>h.canela.dispose());k.animate((dt,t)=>{const a=t*.145+i*Math.PI*2/3;h.root.position.set(-8+Math.sin(a)*6.1,0,-3+Math.cos(a)*8.4);h.root.rotation.y=Math.atan2(Math.cos(a)*6.1,-Math.sin(a)*8.4);h.animate(dt*1.2,t+i,{moving:true,walking:true},{moving:true},dt)})}addResident(k,'antonio',state,{x:8,z:-5});addResident(k,'caio',state,{x:-3,z:11});k.interact({type:'harasShop',x:8,z:-4,label:'Cavalos e acessórios'});k.portal({x:0,z:22.6,to:'valleyTrail',spawn:[7.5,18],label:'Voltar ao caminho do vale',autoRadius:1.6});return k.finish({id:'haras',label:'Haras Boa Esperança',bounds:[-25,25,-24,24],spawn:[0,19],viewHeight:21,indoors:false})}
export function buildHarasOffice(){const k=createInteriorRoom({id:'harasOffice',label:'Sede do Haras Boa Esperança',w:12,d:10,returnTo:'haras',returnSpawn:[12.5,-7]});const t=table(k,0,-2,3,1.4);shelf(k,-4.4,-4.2,2.1,'supplies');for(let i=0;i<3;i++){const x=-4+i*4;k.box(k.fixed,'#9c7c56',x,1.6,-4.7,.65,.1,.85);k.box(k.fixed,'#87684c',x,1.7,-4.7,.8,.12,.5);k.box(k.fixed,'#b09a72',x,1.4,-4.2,.08,.7,.08)}npc(k,{name:'Seu Antônio',text:'Um bom cavaleiro cuida primeiro do seu companheiro. Temos selas, escovas e cavalos para sua fazenda.',x:2,z:-2.5,shirt:'#a5a783',hair:'#c4c1ae'});k.interact({type:'harasShop',x:0,z:-.6,label:'Cavalos, selas e acessórios'});return k.finishRoom()}
export function addHorseFacilities(region,state){if(!['toolroom','carpenter'].includes(region.id))return;const k=createKit(),e=economyState(state);if(region.id==='carpenter')k.interact({type:'horseCarpenter',x:2.6,z:2,label:'Encomendar abrigo e carroça'});if(region.id==='toolroom'){
 for(const [id,x,z]of [['cheese',-3.65,3.30],['mayo',3.65,2.75]]){
  if(!e.machines[id])continue;
  const t=table(k,x,z,1.5,1.20,.75),cheese=id==='cheese',body=k.colliders.at(-1);
  t.name='product-machine-'+id;t.userData.interiorId=t.name;body.furnitureNode=t;region.fixed.add(t);
  k.box(t,cheese?'#b1b6a6':'#a0beb7',0,1.08,0,1.04,.58,.85);
  k.cyl(t,'#d6dacb',0,1.45,0,.42,.18);
  k.cyl(t,'#65776b',0,1.55,0,.24,.035);
  k.box(t,'#566a60',0,.97,.46,.59,.29,.04);
  k.box(t,'#d1c7a2',0,.79,.62,.73,.05,.36,'wood');
  if(cheese){k.cyl(t,'#e2ba61',0,1.17,.50,.16,.12).rotation.x=Math.PI/2;for(const xx of[-.07,.06])k.ball(t,'#bd914b',xx,1.17,.57,.035,.03,.012)}
  else{k.cyl(t,'#efe5c1',0,1.18,.51,.12,.23);k.cyl(t,'#bcc9a6',0,1.31,.51,.13,.04)}
  const point={type:'productMachine',x,z,furnitureNode:t,reachCollider:body,radius:.83,label:cheese?'Queijeira · colocar leite':'Maionese · colocar ovo',data:{kind:id},sign:{x,y:1.2,z:z+.5,width:1.1,height:.8,rotation:0}};
  k.interact(point);k.signs.push(point);
 }
}const a=k.finish({id:'horse-facilities',indoors:true,bounds:region.bounds});(region.fixed||region.root).add(a.fixed);(region.dynamic||region.root).add(a.dynamic);region.colliders.push(...a.colliders);region.interactions.push(...a.interactions);region.signs.push(...a.signs);}
