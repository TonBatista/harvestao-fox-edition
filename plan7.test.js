import test from 'node:test';
import assert from 'node:assert/strict';

// Only canvas painting is stubbed: geometry, materials, transforms, colliders,
// animation callbacks and path finding all run against the real Three module.
const noop=()=>{};
const context={};
for(const method of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','ellipse','roundRect','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillText','strokeText','bezierCurveTo','quadraticCurveTo'])context[method]=noop;
context.createLinearGradient=context.createRadialGradient=()=>({addColorStop:noop});
context.measureText=text=>({width:String(text).length*8});
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
context.putImageData=noop;
globalThis.document={createElement(name){assert.equal(name,'canvas');return {width:256,height:256,getContext(){return context}}}};
document.createElementNS=()=>({addEventListener:noop,removeEventListener:noop});
context.rect=context.clip=context.setLineDash=noop;
context.getImageData=(x,y,w,h)=>context.createImageData(w,h);
context.createPattern=()=>null;
document.documentElement={dataset:{survey:'7'}};
globalThis.location={search:''};
const {plan}=await import('./plan7-source.js');
const {plots,infill}=await import('./districts7.js');
const {insideTown,remaining,planned,table,project,site,nearest,spine,homeSites,parcels}=await import('./plan7.js');
const {freshState}=await import('./simulation.js');
const {buildVillage}=await import('./region-village.js');
const {addVillageExpansion}=await import('./village-expansion.js');
const {addVillageServices}=await import('./village-services.js');
const {addVillageStreets}=await import('./village-streets.js');
const {applyRelief}=await import('./valley-terrain.js');
const {colliderContains}=await import('./scene-collisions.js');
test('V7: coverage, relative positions and circulation',()=>{
 assert.ok(planned);assert.equal(table().length,65);assert.equal(new Set(table().map(r=>r.chave)).size,65);
 assert.ok(table().every(r=>r.antes_porta_ou_ancora.length));assert.equal(plan.blocks.length,14);
 assert.ok(site('market')[1]<site('clinic')[1]&&site('clinic')[1]<site('library')[1]&&site('library')[1]<site('rosaHouse')[1]);
 assert.ok(site('rosaHouse')[0]<-20&&site('clothesShop')[0]>20);
 const state=freshState(false),v=buildVillage(state);applyRelief(v);addVillageExpansion(v,state);addVillageServices(v);addVillageStreets(v);
 for(let i=0;i<100;i++)v.update(.05,i*.05);
 const goals=v.portals.filter(p=>!['farm','mountain','beach'].includes(p.to));
 const hits=new Map();
 for(const l of spine)assert.ok(l.a===0||l.b===0,"diagonal urbana em "+l.name);
 for(const l of spine)if(!l.foot)for(let i=0;i<=16;i++){
  const x=l.x+l.a*i/16,z=l.z+l.b*i/16;
  if(!insideTown(x,z))continue;
  for(const c of v.colliders)if(colliderContains(c,x,z,1.69))hits.set(c,[l.name,x.toFixed(1),z.toFixed(1),c.x,c.z,c.w,c.d,c.r]);
 }
 assert.deepEqual([...hits.values()],[]);
 for(const [id,lot] of Object.entries(plots)){
  if(!lot.town)continue;
  const [x,z]=lot.door;
  const goal=spine.filter(l=>l.x!==l.u&&x>=Math.min(l.x,l.u)&&x<=Math.max(l.x,l.u))
   .map(l=>l.z+(l.v-l.z)*(x-l.x)/(l.u-l.x)).filter(t=>t>z).sort((a,b)=>a-b)[0];
  assert.ok(goal-z<5,id);
  for(let t=z;t<=goal;t+=.08)assert.ok(!v.colliders.some(c=>colliderContains(c,x,t,.31)),id+' '+t);
 }
 const conflicts=[];
 for(const {id,site:[x,z],front} of infill){
  for(let d=2.46;d<front+.78;d+=.1) assert.ok(!v.colliders.some(c=>colliderContains(c,x-.5,z+d,.28)),id);
 }
 const free=(x,z)=>!v.colliders.some(c=>colliderContains(c,x,z,.23));
 for(const [id,[x,z]] of Object.entries({...parcels,...homeSites})){
  const gap=nearest(x,z,true).d;
  if(gap<2.2)conflicts.push([id,'building',gap]);
 }
 // An uninterrupted public promenade surrounds the bandstand.
 for(let i=0;i<180;i++){
  const a=i*Math.PI/90;
  for(const d of [4.15,4.65])assert.ok(free(d*Math.cos(a),15.78+d*Math.sin(a)), 'coreto '+i);
 }
 assert.equal(infill.length,14);
 for(const {site:[x,z],id,width} of infill.slice(4)){
  for(const dx of [-width/2,0,width/2])for(const dz of [-1.9,0,1.9])
   assert.ok(nearest(x+dx,z+dz,true).d>1.12,id+' invade passeio');
 }
 const q=[[0,0]],seen=new Set();
 for(let n=0;n<q.length;n++){
  const [i,j]=q[n];
  for(const [u,w]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
   const k=u+w*400;if(!insideTown(.4*u,.4*w)||seen.has(k))continue;
   seen.add(k);if(free(.4*u,.4*w))q.push([u,w]);
  }
 }
 for(const {site:[x,z],id} of infill){
  assert.ok(q.some(([i,j])=>Math.hypot(i*.4-x+.5,j*.4-z-2.5)<.4),id+" sem acesso à praça");
 }
 for(const p of goals){
  const id=p.data?.homeId||p.to;
  console.log('door',id,p.x,p.z,nearest(p.x,p.z,true).d);
  if(nearest(p.x,p.z,true).d<.23)conflicts.push([id,'lane']);
  if(!q.some(([x,z])=>Math.hypot(x*.4-p.x,z*.4-p.z)<(p.radius||1)))conflicts.push([id,'unreachable']);
 }
 console.log('conflicts',JSON.stringify(conflicts));
 // Outlying homes keep the same IDs and portals.
 const outlying=Object.values(remaining).flat().filter(Boolean);
 assert.equal(goals.length+outlying.length,31);
 assert.equal(goals.filter(p=>p.to!=='residentHome').length,13);assert.deepEqual(conflicts,[]);
 // Sample all lane centre lines and prove that car-sized clear space on those
 // streets reaches all the district mouths without crossing the gardens.
 const cells=new Set(),key=(i,j)=>i+300*j;
 for(const l of spine)if(!l.foot){
  const n=Math.ceil(Math.hypot(l.a,l.b)*5);
  for(let m=0;m<=n;m++){
   const x=l.x+l.a*m/n,z=l.z+l.b*m/n;
   for(let i=Math.round(2*x)-2;i<=Math.round(2*x)+2;i++)for(let j=Math.round(2*z)-2;j<=Math.round(2*z)+2;j++){
    if(!insideTown(.5*i,.5*j)||Math.hypot(i*.5-x,j*.5-z)>1.01)continue;
    if(!cells.has(key(i,j))&&!v.colliders.some(c=>colliderContains(c,i*.5,j*.5,1.12)))cells.add(key(i,j));
   }
  }
 }
 const queue=[key(-74,-26)],visited=new Set(queue);
 for(let i=0;i<queue.length;i++)for(const d of [-1,1,-300,300]){
  const n=queue[i]+d;
  if(cells.has(n)&&!visited.has(n)){queue.push(n);visited.add(n)}
 }
 const gaps=[];
 for(const [x,z] of [[82,5],[82,28.5],[82,58.5],[55,70],[55,-13],[-37,16.18],[-37,36],[-37,78],[0,94],[37,83],[37,59],[37,6.8],[15.45,-27],[-17,-27]]){
  if(!visited.has(key(Math.round(x*2),Math.round(z*2))))gaps.push([x,z]);
 }
 console.log('network',cells.size,visited.size,gaps);
 assert.deepEqual(gaps,[]);

});
test('65 IDs resolve; carried inventory, northern lot and inside-home return survive migration',async()=>{
 const {upgradeTown}=await import('./plan7-save.js');
 assert.ok(table().every(r=>r.anchor?.length===2&&r.anchor.every(Number.isFinite)));
 for(const residentHome of ['joana','ravi','davi','caio']){
  const store=new Map();store.setItem=store.set;store.getItem=k=>store.get(k)??null;
  const s={residentHome,region:'residentHome',residentHomeArea:'valleyTrail',player:{x:1,z:2},
   pickup:{area:'village',x:-12,z:68,bed:['cow','corn']},coins:327,
   tractor:{area:'village',x:9,z:85,trailer:true,trailerX:9,trailerZ:81,fuel:53},
   homesteads:{owned:['pine'],lots:{pine:{plots:[{age:4,seed:'corn'}]}}},inventory:['strawberry']};
  const before=JSON.stringify(s);upgradeTown(s,store,'fixture');
  const copy=JSON.parse(JSON.stringify(s));upgradeTown(copy,store,'fixture');
  assert.deepEqual(copy,s);assert.equal(store.get('fixture-before-planta7'),before);
  const old=JSON.parse(before);
  for(const k of ['coins','inventory','homesteads','player'])assert.deepEqual(s[k],old[k]);
  assert.equal(s.residentHomeArea,residentHome==='caio'?'lake':['davi','ravi'].includes(residentHome)?'valleyTrail':'village');
  assert.deepEqual(s.pickup.bed,old.pickup.bed);assert.equal(s.tractor.z-s.tractor.trailerZ,4);
  assert.ok(nearest(s.pickup.x,s.pickup.z,true).d<0);assert.equal(s.tractor.fuel,53);
 }
});

test('V7: matched atlas frame, actual exterior origins and all road mouths',async()=>{
 const {districts,paths,locate,closest}=await import('./v5-layout.js');
 const {capeZ}=await import('./survey7.js');
 for(const p of paths)for(const [x,z] of [p[0],p.at(-1)]){
  if(locate(x,z)!=='valleyTrail')continue;
  assert.ok(paths.some(q=>p!==q&&closest(q,x,z)[0]<.1),[x,z].join(','));
 }
 for(const r of table()){
  const [x,z]=r.anchor;
  if(['farm','haras','lake','beach','mountain'].includes(r.chave))
   assert.deepEqual(districts[r.chave].slice(0,2),r.anchor);
  if(r.chave==='dam'){assert.deepEqual(r.anchor,[7,-104]);continue}
  if(!['farm','haras','lake','townHall','police','chapel','village:coreto','lighthouse','beach'].includes(r.chave))continue;
  const dx=(x+132)/283-(860+10*r.xz[0]-32)/1536;
  const dz=(z+142)/277-(1020+10*r.xz[1]-174)/1650;
  assert.ok(Math.max(Math.abs(dx),Math.abs(dz))<=.08,r.chave+' '+[dx,dz]);
 }
 assert.equal(locate(118,districts.beach[1]+capeZ),'beach');
 assert.equal(locate(103,56),'valleyTrail');
 const {upgradeTown}=await import('./plan7-save.js');
 const s={streetPlan:7,santa7:3,region:'beach',player:{x:8,z:-9},pickup:{area:'beach',x:-10,z:5,bed:['corn']}};
 const store=new Map();store.setItem=store.set;store.getItem=k=>store.get(k)??null;
 upgradeTown(s,store,'coast');const once=JSON.stringify(s);
 upgradeTown(s,store,'coast');assert.equal(JSON.stringify(s),once);
 assert.equal(s.player.z,capeZ);assert.equal(s.pickup.z,5);assert.deepEqual(s.pickup.bed,['corn']);
});

test('V7: outlying terraces, civic approaches and south lanes have unblocked exits',async()=>{
 const {paths,outsideWalkable,locate}=await import('./v5-layout.js');
 const {buildCrossroads}=await import('./santa-cruz.js');
 const T=await import('./three.module.js');
 const v=buildCrossroads(freshState(),()=>new T.Group());
 v.root.traverse(o=>{
  const colors=o.geometry?.attributes?.color;
  if(colors)assert.ok(colors.array.every(Number.isFinite),'cor inválida em '+o.name);
 });
 const {police,policeLevel}=await import('./survey7.js');
 const {valleyHeight}=await import('./v5-layout.js');
 for(const x of [-4,0,4])for(const z of [-2,0,4.5])
  assert.ok(Math.abs(valleyHeight(police[0]+x,police[1]+z)-policeLevel)<.01);
 assert.equal(locate(...v.spawn),'valleyTrail');assert.ok(outsideWalkable(...v.spawn));
 const doors=v.portals.filter(p=>p.to==='residentHome');
 const {lots:base}=await import('./block7-data.js');
 const lots={...base,...Object.fromEntries(Object.entries(plots).filter(([,p])=>!p.town))};
 for(const [id,lot] of Object.entries(lots)){
  const portal=doors.find(o=>o.data.homeId===id);
  assert.deepEqual([portal.x,portal.z],lot.door);
  assert.deepEqual(portal.data.returnSpawn,lot.exit);
  for(let j=0;j<=60;j++){
   const [a,b]=lot.door.map((v,i)=>v+(lot.lane[i]-v)*j/60);
   assert.ok(outsideWalkable(a,b,.31)&&!v.colliders.some(o=>colliderContains(o,a,b,.31)),id+' portão '+j);
  }
 }
 assert.equal(new Set(doors.map(p=>p.data.homeId)).size,14);
 const free=(x,z,r)=>locate(x,z)==='valleyTrail'&&outsideWalkable(x,z,r)&&!v.colliders.some(c=>colliderContains(c,x,z,r));
 for(const p of doors){
  for(let dz=0;dz<1.31;dz+=.2)assert.ok(free(p.x,p.z+dz,.23),p.data.homeId);
 }
 for(const lane of paths.slice(-4))for(let j=1;j<lane.length;j++){
  const [x,z]=lane[j-1],[u,w]=lane[j];
  for(let i=0;i<=70;i++){
   const a=x+(u-x)*i/70,b=z+(w-z)*i/70;
   if(locate(a,b)==='valleyTrail')assert.ok(free(a,b,1.22),'via '+[a,b]);
  }
 }
 const {upgradeTown}=await import('./plan7-save.js');
 const s={streetPlan:7,coastPlan:5,residentHome:'bianca',residentHomeArea:'village'};
 upgradeTown(s);assert.equal(s.residentHomeArea,'valleyTrail');
 assert.deepEqual(s.residentHomeDoor,[72.5,110.7]);
});

test('staging F5: switch district at fixed world position without losing trailer or cargo',async()=>{
 const {upgradeTown}=await import('./plan7-save.js');
 const s={streetPlan:7,coastPlan:5,region:'valleyTrail',player:{x:55,z:59},
  pickup:{area:'valleyTrail',x:55,z:40,bed:['hay']},
  tractor:{area:'valleyTrail',x:55,z:50,trailer:true,trailerArea:'valleyTrail',trailerX:55,trailerZ:46,fuel:12},
  residentHome:'aurora',residentHomeArea:'village'};
 const store=new Map();store.setItem=store.set;store.getItem=k=>store.get(k)??null;
 const before=JSON.stringify(s);upgradeTown(s,store,'fixture');
 assert.equal(store.get('fixture-before-east6'),before);
 assert.equal(s.region,'village');assert.equal(s.tractor.trailerArea,'village');
 assert.equal(s.pickup.area,'village');assert.deepEqual(s.pickup.bed,['hay']);
 assert.equal(s.residentHomeArea,'valleyTrail');assert.equal(s.tractor.fuel,12);
 const once=JSON.stringify(s);upgradeTown(s,store,'fixture');assert.equal(JSON.stringify(s),once);
});

test('V7: peninsula surface faces the sky along the access trail',async()=>{
 const {buildHeadland}=await import('./headland.js');
 const {createKit}=await import('./region-kit.js');
 const T=await import('./three.module.js');
 const k=createKit();
 buildHeadland(k,T);
 const {normal}=k.fixed.children[0].geometry.attributes;
 for(let i=1;i<66;i++)for(const j of [4,5])
  assert.ok(normal.getY(i*10+j)>.8,'passagem invisível em '+i);
});

test('V7: promontório sobre a água, acesso sem degrau e retorno da galeria em terra',async()=>{
 const {gate,spine,headlandHeight,shorePassages,returnPoint}=await import('./headland.js');
 const {terrainHeight}=await import('./valley-terrain.js');
 const water={x:8,z:gate[1],w:18,d:12,passages:shorePassages};
 let last=0;
 for(let i=-200;i<=935;i++){
  const x=i/100,z=spine(x),y=terrainHeight('beach',x,z);
  assert.equal(y,headlandHeight(x,z));
  assert.ok(y>=last&&y-last<.0035);
  if(x>=0){
   assert.ok(!colliderContains(water,x,z,.32));
   assert.ok(colliderContains(water,x,z+4,.32));
  }
  last=y;
 }
 assert.ok(terrainHeight('beach',...returnPoint)>2.6);
 assert.equal(terrainHeight('beach',...gate),2.82);
 assert.equal(terrainHeight('beach',11,gate[1]),2.82);
});

test('Morelli: largura, nível, braços, dois tabuleiros e confluência',async()=>{
 const {shoreline,banks,inBasin}=await import('./morelli.js');
 const {reachZ,edge,breadth,stage,spans,clearReach,joinX,crest,poolLevel}=await import('./east-spill.js');
 const {channel,level}=await import('./canyon.js');
 const {outsideWalkable,valleyHeight}=await import('./v5-layout.js');
 const outline=shoreline(),width=crest+58-outline[0][0];
 const depth=Math.max(...outline.map(p=>p[2]))-Math.min(...outline.map(p=>p[1]));
 assert.ok(Math.abs(width/65-1.30)<.04&&Math.abs(depth/31.1-1.30)<.06);
 for(const old of [false,true]){
  assert.deepEqual(banks(50,old),[-10,-2]);
  assert.ok(inBasin(29,-6,old)!==old);
  assert.ok(shoreline(old).slice(1).every(([x,n,s])=>n<s));
 }
 assert.equal(stage(-8),poolLevel+.085);
 assert.ok(stage(crest)-stage(crest+.1)>1);
 for(let x=-8;x<joinX;x+=.125){
  assert.ok(stage(x)>=stage(x+.125));
  assert.ok(valleyHeight(x,reachZ(x),true)<stage(x),'leito '+x);
  if(x<42&&x> -7)for(const s of [-1,1]){
   const z=reachZ(x)+s*(breadth(x)+2);
   assert.ok(valleyHeight(x,z,true)>=stage(x)-.08,'margem '+x+','+z);
  }
 }
 assert.ok(stage(joinX)>level(channel(joinX,reachZ(joinX)).s));
 for(const [x,z,h,len] of spans){
  for(let s=-8;s<8;s+=.1){
   assert.ok(outsideWalkable(x,z+s,1.1,true));
   assert.ok(Math.abs(valleyHeight(x,z+s)-valleyHeight(x,z+s+.1))<.055);
   if(Math.abs(s)<len)assert.equal(valleyHeight(x,z+s),h);
  }
  assert.ok(!clearReach(x+3,z,.3)&&edge(x+3,z)<0);
 }
});

test('Morelli: escritura antiga não alaga e o resgate preserva carga',async()=>{
 const {buildLake}=await import('./region-homesteads.js');
 const {lakeLots,purchaseLot,migrateHomesteads}=await import('./homestead-rules.js');
 const {checkOldParking}=await import('./santa7-parked.js');
 const {inBasin}=await import('./morelli.js');
 for(const legacy of [true,false]){
  const s=freshState(false);s.money=1e5;migrateHomesteads(s);purchaseLot(s,'sunrise');
  const deed=s.homesteads.lots.sunrise;if(legacy)delete deed.southGate;
  deed.plots[0]={seed:'corn',age:3};const before=JSON.stringify(deed);
  const r=buildLake(s),lot=lakeLots(s).find(l=>l.id==='sunrise');
  const reach=flood(r,...r.spawn);
  for(const p of lakeLots(s))reach(p.x,p.z+11.5);
  for(const p of r.portals.filter(p=>p.to==='residentHome')){reach(p.x,p.z);reach(...p.data.returnSpawn)}
  reach(-6,-9.6);reach(14,-7.75);reach(-14.5,-7.75);
  assert.ok(r.colliders.some(c=>colliderContains(c,16,-3.4,.23)));
  for(let i=-12;i<=12;i++)for(let j=-13;j<=13;j++)assert.ok(!inBasin(lot.x+i,lot.z+j,legacy));
  assert.equal(before,JSON.stringify(deed));
  s.pickup={area:'lake',x:30,z:legacy?-17:8,angle:0,bed:['hay','strawberry']};
  s.santa7Pending={pickup:{...s.pickup}};checkOldParking(s,r);
  assert.ok(!inBasin(s.pickup.x,s.pickup.z,legacy));
  const once=JSON.stringify(s.pickup);checkOldParking(s,r);assert.equal(once,JSON.stringify(s.pickup));
  assert.deepEqual(s.pickup.bed,['hay','strawberry']);
 }
});
function flood(r,x,z){
 const seen=new Set(),q=[[x,z]],step=.4;
 const clear=(a,b)=>!r.colliders.some(c=>colliderContains(c,a,b,.28));
 for(let i=0;i<q.length;i++){
  const [a,b]=q[i];
  for(const [u,v] of [[a+step,b],[a-step,b],[a,b+step],[a,b-step]]){
   const key=Math.round((u-x)/step)+','+Math.round((v-z)/step);
   const [l,h,t,f]=r.bounds;
   if(u<l+.35||u>h-.35||v<t+.35||v>f-.35||seen.has(key)||!clear(u,v))continue;
   seen.add(key);q.push([u,v]);
  }
 }
 return (x,z)=>{assert.ok(clear(x,z),'obstáculo '+[x,z]);assert.ok(q.some(([a,b])=>Math.hypot(a-x,b-z)<.52),'sem caminho '+[x,z])};
}

test('Orla: compra, palafitas, encaixes, água livre e transferência sem perda',async()=>{
 const {buildLake}=await import('./region-homesteads.js');
 const {purchaseLot,migrateHomesteads,lakeLots,constructBuilding}=await import('./homestead-rules.js');
 const {placePier,frontage,deckAt,offsets}=await import('./waterfront.js');
 const s=freshState(false);s.money=10000;s.lumber=100;
 for(const id of ['willow','pine','sunrise']){
  assert.ok(purchaseLot(s,id).purchased);
  const p=s.homesteads.lots[id];
  assert.equal(placePier(s,0).changed,false);
  p.cleared=[0,1,2,3];p.plots[32].crop='corn';
  assert.ok(constructBuilding(s,'house').built);
  const money=s.money,wood=s.lumber;
  assert.equal(placePier(s,9).changed,false);
  for(const u of offsets)assert.ok(placePier(s,u).changed);
  assert.equal(s.money,money-180);assert.equal(s.lumber,wood-6);
 }
 for(const u of offsets){
  for(const p of Object.values(s.homesteads.lots))p.pier=u;
  const copy=JSON.parse(JSON.stringify(s));
  migrateHomesteads(copy);migrateHomesteads(copy);
  assert.deepEqual(copy.homesteads,s.homesteads);
  const r=buildLake(copy);
  console.log('novas árvores',r.root.userData.groves.length);
  const clear=(x,z)=>!r.colliders.some(c=>colliderContains(c,x,z,.28));
  const fromShore=u===0?flood(r,...r.spawn):null;
  for(const l of lakeLots(copy)){
   const {point}=frontage(l.id);
   if(fromShore){fromShore(...point(0,4));fromShore(l.x,l.z+15.8)}
   for(let d=-2;d<=4;d+=.08){
    const xy=point(u,d);
    assert.ok(clear(...xy),l.id+' '+xy+' '+JSON.stringify(r.colliders.filter(c=>colliderContains(c,...xy,.28))));
    if(d>0)assert.equal(deckAt(copy,...xy),.26);
   }
   assert.ok(!clear(...point(u,5.5)));
   assert.ok(!clear(...point(u<0?2:-2,3.5)));
   assert.equal(copy.homesteads.lots[l.id].plots[32].crop,'corn');
  }
 }
 const old=JSON.parse(JSON.stringify(s));
 for(const p of Object.values(old.homesteads.lots)){
  delete p.waterfront;delete p.pier;p.layout={house:{x:1,z:-10,angle:0}};
 }
 migrateHomesteads(old);const before=JSON.stringify(old.homesteads);
 assert.deepEqual(lakeLots(old).map(l=>[l.x,l.z]),[[-33,1],[34,33],[-34,33]]);
 assert.equal(placePier(old,0).changed,false);
 buildLake(old);assert.equal(JSON.stringify(old.homesteads),before);
});

test('Morelli: approaches extend beyond both deck ends, including hitched trailer',async()=>{
 const {buildLake}=await import('./region-homesteads.js');
 const {chassis}=await import('./pickup.js');
 const {collisionField,tractorFootprint}=await import('./vehicle-collisions.js');
 const {solveTrailer}=await import('./trailer-physics.js');
 const scene=buildLake(freshState()),field=collisionField(scene.colliders,scene.bounds);
 for(const z of [20.5,48.72])for(const sign of [-1,1]){
  for(let i=0;i<=160;i++){
   const pose={x:15+sign*(i/10-8),z,angle:sign*Math.PI/2};
   for(const contacts of [chassis(pose),tractorFootprint(pose,solveTrailer(pose,{},true))]){
    assert.ok(field.allows(contacts),JSON.stringify(pose));
   }
  }
 }
 for(const z of [30,40,50.9])assert.ok(!field.allows(chassis({x:15,z,angle:Math.PI/2})));
 assert.ok(!field.allows(chassis({x:7,z:47,angle:0})));
});

test('0.62.2: folga lateral com engate e traseira nas passagens de madeira',async()=>{
 const T=await import('./three.module.js');
 const {buildCrossroads}=await import('./santa-cruz.js');
 const {bridges,brookX,trailSupports}=await import('./v5-layout.js');
 const {tractorFootprint,collisionField}=await import('./vehicle-collisions.js');
 const {chassis}=await import('./pickup.js');
 const {solveTrailer}=await import('./trailer-physics.js');
 const {buildLake}=await import('./region-homesteads.js');
 const state=freshState(),lake=buildLake(state),vale=buildCrossroads(state,()=>new T.Group());
 for(const [x,z,local] of [[70,-41],[51,-71],[85,-119],...bridges.map(z=>[brookX(z),z]),[15,20.5,true],[15,48.72,true]]){
  const scene=local?lake:vale;
  const field=collisionField(scene.colliders.filter(c=>Math.hypot(x-c.x,z-c.z)<19),scene.bounds);
  for(const side of [-1,1])for(const sign of [-1,1])for(let i=local?-64:-36;i<=(local?64:36);i++){
   const p={x:x+i/8,z:z+side*(local?1.09:1.55),angle:sign*Math.PI/2};
   for(const points of [chassis(p),tractorFootprint(p,solveTrailer(p,{},true))]){
    assert.ok((local||trailSupports('valleyTrail',points))&&field.allows(points),JSON.stringify(p));
   }
  }
 }
});
