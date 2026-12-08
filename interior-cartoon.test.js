import test from 'node:test';
import assert from 'node:assert/strict';
const noop=()=>{};
const context={};
for(const k of ['fillRect','clearRect','strokeRect','beginPath','closePath','moveTo','lineTo','arc','ellipse','roundRect','fill','stroke','save','restore','translate','rotate','scale','drawImage','fillText','strokeText','bezierCurveTo','quadraticCurveTo','putImageData'])context[k]=noop;
context.createLinearGradient=context.createRadialGradient=()=>({addColorStop:noop});
context.measureText=t=>({width:String(t).length*8});
context.createImageData=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
globalThis.document={createElement(){return{width:256,height:256,getContext:()=>context}}};
const {decorateOtherInterior,interiorArtLighting}=await import('./interior-cartoon.js');
const {createInteriorRoom}=await import('./rural-room.js');
const homes=await import('./interiors-homes.js');
const work=await import('./interiors-workshops.js');
const civic=await import('./interiors-civic.js');
const freeze=r=>JSON.stringify([r.bounds,r.spawn,r.portals,r.interactions,r.colliders]);
function wooden(r){const a=[];r.fixed.traverse(o=>{if(o.isMesh&&o.material?.userData?.seasonSurface==='wood')a.push(o)});return a}
test('advances each room decoration without touching reachable mechanics or original materials',()=>{
 for(const build of [homes.buildInn,homes.buildRosaHouse,homes.buildFisherHouse,work.buildSmithy,work.buildCarpenter,work.buildMine,civic.buildClinic,civic.buildLibrary,civic.buildChapel]){
  const r=build(),snapshot=freeze(r),pieces=wooden(r),prior=pieces.map(o=>({map:o.material.map,source:o.material}));const before=r.fixed.children.length;
  assert.equal(decorateOtherInterior(r),r);assert.equal(freeze(r),snapshot);assert.equal(decorateOtherInterior(r),r);assert.equal(freeze(r),snapshot);
  const info=r.fixed.userData.interiorPaintPass;
  assert.ok(info.paintedTimber>10,JSON.stringify([r.id,info]));
  assert.ok(r.fixed.children.length-before<=3);
  for(const {map,source} of prior){assert.equal(source.map,map);assert.notEqual(source.userData.interiorPaintedTimber,true);}
  assert.ok(pieces.some(p=>p.material.userData.interiorPaintedTimber),r.id);
  assert.ok((interiorArtLighting(r.id)?.exposure??0)>0,r.id);
  const passMeshes=r.fixed.children.filter(o=>o.name.startsWith('interior-'));
  for(const m of passMeshes)assert.ok(m.isInstancedMesh&&m.count<=35);
  r.dispose();
 }
});
test('adds floor chips only to suitable spaces and never repaints the approved coop',()=>{
 const w=createInteriorRoom({id:'workshop',label:'Oficina'}).finishRoom(),h=createInteriorRoom({id:'house',label:'Casa'}).finishRoom(),c=createInteriorRoom({id:'coop',label:'Galinheiro'}).finishRoom(),m=work.buildCarpenter();
 const previous=freeze(c);decorateOtherInterior(c);assert.equal(freeze(c),previous);assert.equal(c.fixed.userData.interiorPaintPass,undefined);assert.equal(interiorArtLighting('coop'),null);
 decorateOtherInterior(h);decorateOtherInterior(w);decorateOtherInterior(m);
 assert.equal(h.fixed.userData.interiorPaintPass.floorAccents,0);assert.ok(m.fixed.userData.interiorPaintPass.floorAccents>5);
 assert.notDeepEqual(interiorArtLighting('house'),interiorArtLighting('carpenter'));
 assert.equal(interiorArtLighting('farm'),null);
});
