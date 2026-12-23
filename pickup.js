import {locate,trailSupports} from './v5-layout.js';
import {farmObject} from './farm-customization.js?v=0.60.18';
import * as T from './three.module.js';
import {part,mergeParts} from './wildlife-art.js?v=0.47';
import {pastureModel} from './pasture-models.js?v=0.61.11';
import {LIVESTOCK,animalAlive} from './animal-care.js?v=0.61.11';
import {ITEMS,BAG_CAPACITY} from './simulation.js?v=0.60.18';
import {indoorLocation,propertyKey} from './transport-rules.js?v=0.61.11';

export function truck(s){
 if(s.pickup)return s.pickup;
 const bay=farmObject(s,'garage');
 return s.pickup=bay?{...bay,area:'farm',bed:[]}:{x:1.5,z:-3.5,angle:Math.PI,area:'village',bed:[]};
}
// Run only on load/import. A moving vehicle may be crossing a district boundary.
export function restorePickup(s){
 const p=truck(s);
 p.bed??=[];
 if(Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.angle)&&
  (p.area!=='valleyTrail'||(locate(p.x,p.z)==='valleyTrail'&&trailSupports(p.area,chassis(p)))))return false;
 const bay=farmObject(s,'garage');
 Object.assign(p,bay?{...bay,area:'farm'}:{x:1.5,z:-3.5,angle:Math.PI,area:'village'},{lotId:null});
 return true;
}
export function chassis(p){
 const cs=Math.cos(p.angle),sn=Math.sin(p.angle),points=[];
 for(const u of [-.42,.42])for(const v of [-1.43,-.72,0,.72,1.43])
  points.push({x:p.x+cs*u+sn*v,z:p.z+cs*v-sn*u,r:.46});
 return points;
}
export function cargoOptions(s,area,show,changed){
 const d=truck(s),bed=d.bed,buttons=[],property=['farm','homestead'].includes(area)&&(area==='farm'||s.homesteads?.lots?.[s.homesteads.selected]?.barn);
 const add=(name,act,disabled=false)=>buttons.push({name,disabled,run(){
  if(disabled||!act())return;
  changed();cargoOptions(s,area,show,changed);
 }});
 const animal=id=>LIVESTOCK.find(a=>a.id===id);
 const room=bed.length<4&&!d.animal;
 if(d.animal){
  const id=d.animal;
  add('Desembarcar '+animal(id).name+' no celeiro',()=>{
   if(d.animal!==id||!property)return false;
   s.animalLocations[id]=indoorLocation(s,area);delete d.animal;return true;
  },!property);
 }
 bed.forEach((item,i)=>{
  const hay=item==='hay',wood=item==='wood';
  add('Retirar '+(wood?'madeira':hay?'feno':ITEMS[item].name),()=>{
   if(bed[i]!==item)return false;
   if(wood)s.lumber++;
   else if(hay){if(s.carryingHay||s.held)return false;s.carryingHay=true}
   else {if(s.inventory.length>=BAG_CAPACITY)return false;s.inventory.push(item)}
   bed.splice(i,1);return true;
  },hay?!!(s.carryingHay||s.held):!wood&&s.inventory.length>=BAG_CAPACITY);
 });
 if(room){
  if(s.carryingHay)add('Guardar feno',()=>{if(!s.carryingHay)return false;s.carryingHay=false;bed.push('hay');return true});
  if(s.lumber>0)add('Guardar madeira',()=>{if(!(s.lumber>0))return false;s.lumber--;bed.push('wood');return true});
  for(const id of new Set([s.held,...s.inventory])){
   if(!(ITEMS[id]?.price>0)||ITEMS[id].kind==='seed')continue;
   add('Guardar '+ITEMS[id].name,()=>{
    if(s.held===id)s.held=null;
    else {const i=s.inventory.indexOf(id);if(i<0)return false;s.inventory.splice(i,1)}
    bed.push(id);return true;
   });
  }
  if(property&&!bed.length)for(const {id,name} of LIVESTOCK){
   const ready=()=>animalAlive(s,id)&&!s.herdRoutes?.[id]&&[indoorLocation(s,area),propertyKey(s,area)].includes(s.animalLocations?.[id]);
   if(ready())add('Embarcar '+name,()=>{
    if(!ready()||s.tractor?.cargo===id)return false;
    delete s.animalWander[id];s.animalLocations[id]='pickup';d.animal=id;return true;
   });
  }
 }
 show('Caçamba · '+(d.animal?4:bed.length)+'/4','Um animal ocupa a caçamba inteira. Embarque e desembarque na fazenda com celeiro. Para vender, retire os produtos e use a caixa de entregas. O feno volta às mãos.',buttons);
}

const geo=new T.BoxGeometry(),dummy=new T.MeshBasicMaterial();
function box(g,c,x,y,z,w,h,d){
 const m=new T.Mesh(geo,dummy);m.userData.featherColor=c;m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
}
export function pickupArt(){
 const root=new T.Group(),body=new T.Group(),load=new T.Group(),wheels=[],cache=new Map();
 root.name='Caminhonete da Vila';root.add(body,load);
 const olive='#768657',cream='#f1dfb5',steel='#c5c8bb',dark='#343734';
 const b=(...a)=>box(body,...a);
 b(dark,0,.43,0,1.24,.18,3.55);
 b(cream,0,.7,.84,1.54,.48,1.95);
 b(olive,0,1,1.29,1.57,.23,1.03);
 b(olive,0,1.12,1.3,1.24,.055,.97);
 b(cream,0,1.915,.314,1.61,.09,1.16);
 b('#715944',0,1,.21,1.21,.28,.29);
 b(dark,.27,1.156,.66,.043,.278,.06).rotation.x=.5;
 const ring=new T.Mesh(new T.TorusGeometry(.157,.018,5,16),dummy);
 ring.userData.featherColor=dark;ring.position.set(.27,1.29,.626);ring.rotation.x=.9;body.add(ring);
 b(steel,.27,1.29,.626,.312,.026,.021);
 b(olive,0,1.04,-.211,1.52,.27,.089);
 b(steel,0,.865,1.815,1.56,.453,.065);
 b(dark,0,.86,1.856,1.04,.338,.018);
 for(let j=-2;j<=2;j++)b(steel,0,.86+j*.071,1.87,1.05,.02,.023);
 for(let j=-2;j<=2;j++)b(steel,j*.19,.86,1.872,.014,.33,.019);
 b('#876645',0,.657,-1.02,1.52,.13,1.57);
 for(let j=-3;j<=3;j++)b('#a48760',j*.19,.729,-1.02,.18,.026,1.51);
 b(cream,0,.76,-1.78,1.53,.48,.093);b(olive,0,1.02,-1.79,1.55,.21,.099);
 for(const sign of [-1,1]){
  b(steel,0,.508,sign*1.851,1.67,.124,.12);
  b(cream,sign*.721,.708,-1.03,.104,.45,1.57);
  b(olive,sign*.723,1,-1.03,.126,.245,1.61);
  b(olive,sign*.727,1.035,.28,.127,.275,1.07);
  b(steel,sign*.784,.904,0,.024,.033,3.57);
  b(cream,sign*.716,1.5,-.18,.11,.8,.122);
  b(cream,sign*.716,1.5,.796,.09,.793,.083).rotation.x=-.17;
  b(steel,sign*.8,1.072,.002,.039,.038,.184);
  b(dark,sign*.837,1.33,.713,.198,.033,.048);
  b(steel,sign*.924,1.4,.713,.075,.18,.12);
  b('#c04027',sign*.679,.87,-1.846,.099,.306,.052);
  for(const [z,r,c] of [[1.861,.18,dark],[1.899,.145,'#ffefbe']])
   part(body,'cylinder',c,sign*.634,.866,z,r,.043,r).rotation.x=Math.PI/2;
  for(const z of [-1.157,1.236]){
   const pivot=new T.Group(),tire=new T.Group();pivot.position.set(sign*.752,.376,z);pivot.add(tire);root.add(pivot);
   for(const [x,r,w,c] of [[0,.374,.238,dark],[.124,.22,.024,cream],[.149,.096,.041,steel]])
    part(tire,'cylinder',c,sign*x,0,0,r,w,r).rotation.z=Math.PI/2;
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    box(tire,'#44433d',0,.36*Math.cos(a),.36*Math.sin(a),.25,.042,.117).rotation.x=a;
   }
   mergeParts(tire);wheels.push({pivot,tire,z});
  }
 }
 mergeParts(body);
 let stamp='',model,requested=false,doorTime=640,doorLast=0,gateStart=0,gateFrom=0,gateValue=0,gateTarget=0;
 function request(){
  if(requested)return;
  requested=true;
  import('./pickup-open.js?v=0.61.17').then(m=>m.openCab()).then(cab=>{
   model=cab;root.add(cab.scene);body.visible=false;
   for(const w of wheels)w.pivot.visible=false;
   // A mesma carga fica entre a divisória e a tampa, inclusive na troca de modelo.
   load.scale.z=.79;load.position.set(0,.025,-.332);
  }).catch(e=>console.warn('Caminhonete aberta indisponível, mantendo modelo local.',e));
 }
 function gate(open){
  gateFrom=gateValue;gateTarget=open?1:0;gateStart=performance.now();
 }
 function latch(){
  doorTime=640;gateValue=gateTarget=gateFrom=0;
  model?.door(0);model?.gate(0);
 }
 function animate(){
  if(!model)return false;
  const now=performance.now(),t=Math.min(1,(now-gateStart)/360);
  // Um quadro lento do celular não deve pular o movimento inteiro da porta.
  const moving=doorTime<640;
  if(moving){
   doorTime=Math.min(640,doorTime+Math.min(100,now-doorLast));doorLast=now;
   model.door(doorTime===640?0:.57*Math.sin(Math.PI*doorTime/640)**2);
  }
  if(gateValue===gateTarget)return moving;
  gateValue=gateFrom+(gateTarget-gateFrom)*t*t*(3-2*t);
  if(t===1)gateValue=gateTarget;
  model.gate(gateValue);
  return true;
 }
 function update(d,dist,turn,showDriver=false){
  request();
  if(model){model.roll(dist,turn);model.cutaway(showDriver);}
  else for(const {pivot,tire,z} of wheels){tire.rotation.x+=dist/.38;if(z>0)pivot.rotation.y=turn}
  const key=JSON.stringify([d.animal,d.bed,!!d.sheared]);if(key===stamp)return;stamp=key;load.clear();
  if(d.animal){
   const animal=LIVESTOCK.find(a=>a.id===d.animal),species=animal?.species,kind=animal?.kind||species;
   const cacheKey=kind+(d.sheared?':tosada':'');
   if(!cache.has(cacheKey)){const rig=pastureModel(species,kind==='bull'?'bull':'',true);rig.cow?.setSheared?.(d.sheared);rig.cow?.update(0);const a=rig.root;a.scale.setScalar(species==='cow'?.63:.76);a.position.set(0,.74,-1.01);cache.set(cacheKey,a)}
   load.add(cache.get(cacheKey));
  }else d.bed.forEach((item,i)=>{
   const kind=['wood','hay'].includes(item)?item:'crate',id=kind+i;
   if(!cache.has(id)){
    const g=new T.Group();
    if(kind==='wood')for(let j=-1;j<=1;j++)part(g,'cylinder','#845537',j*.177,.121,0,.104,.643,.104).rotation.x=Math.PI/2;
    else box(g,kind==='hay'?'#e4b944':'#ae713e',0,.24,0,.59,.48,.623);
    for(const v of [-.19,.19])box(g,'#72502e',0,kind==='wood'?.122:.24,v,.604,kind==='wood'?.24:.501,.037);
    if(kind==='crate')for(let j=-1;j<=1;j++)part(g,'oval','#d97632',j*.169,.5,0,.095,.096,.1);
    mergeParts(g);g.position.set(i%2?.321:-.321,.742,i<2?-.644:-1.382);cache.set(id,g);
   }
   load.add(cache.get(id));
  });
 }
 return {root,update,gate,latch,animate,door(){doorTime=0;doorLast=performance.now()},get cab(){return model}};
}
