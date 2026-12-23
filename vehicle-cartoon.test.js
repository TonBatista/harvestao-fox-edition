import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const glb=(name)=>{const b=fs.readFileSync(new URL(name,import.meta.url)),len=b.readUInt32LE(12);return {bytes:b.length,json:JSON.parse(b.subarray(20,20+len).toString())}};
const count=j=>j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);
test('cartoon vehicles are compact vertex-colored assets with independent wheels and an embedded hand-painted atlas',()=>{
 const t=glb('Trator_Reliquia_Vila.glb'),p=glb('Caminhonete_Reliquia_Vila.glb');
 const originalT=glb('Trator_Magnific_V2.glb'),originalP=glb('Vila_Santa_Cruz_Caminhonete_Aberta.glb');
 for(const [a,old,prefix] of [[t,originalT,''],[p,originalP,'PICKUP_']]){
  const j=a.json;assert.ok(a.bytes<old.bytes*.42);assert.ok(count(j)<count(old.json)*.50);
  assert.ok(j.materials.length<=2);assert.equal(j.images?.length,1);assert.ok(j.images[0].bufferView!==undefined);assert.ok(j.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture));
  assert.ok(j.meshes.every(m=>m.primitives.every(p=>p.attributes.COLOR_0!==undefined||j.materials[p.material]?.alphaMode==='BLEND')));
  for(const n of ['GIRO_RODA_FE','GIRO_RODA_FD','GIRO_RODA_TE','GIRO_RODA_TD','ESTERCO_FE','ESTERCO_FD','ASSENTO_JOGADOR','PEGADA_E','PEGADA_D'])assert.ok(j.nodes.some(x=>x.name===prefix+n),n);
 }
});
test('driver anchors remain in the same game coordinates and doors/tailgate have animation channels',()=>{
 const t=glb('Trator_Reliquia_Vila.glb').json,p=glb('Caminhonete_Reliquia_Vila.glb').json;
 assert.ok(!p.nodes.some(n=>n.name==='PICKUP_TELHADO'));assert.ok(p.nodes.some(n=>n.name==='PICKUP_PARABRISA'));assert.ok(p.nodes.some(n=>n.name==='PICKUP_VIDRO'));assert.ok(p.materials.some(m=>m.alphaMode==='BLEND'));
 const approx=(vec,expect)=>vec.forEach((n,i)=>assert.ok(Math.abs(n-expect[i])<.003,vec+' != '+expect));
 approx(t.nodes.find(n=>n.name==='ASSENTO_JOGADOR').translation,[0,.642,-.62]);
 approx(p.nodes.find(n=>n.name==='PICKUP_ASSENTO_JOGADOR').translation,[.263,.441,-.172]);
 for(const name of ['PICKUP_PIVO_PORTA_E','PICKUP_PIVO_PORTA_D','PICKUP_PIVO_TAMPA_TRASEIRA']){
  const i=p.nodes.findIndex(n=>n.name===name);assert.ok(i>=0);assert.ok(p.animations.some(a=>a.channels.some(c=>c.target.node===i&&c.target.path==='rotation')),name);
 }
});

test('both vehicles contain separately addressable painted lenses for night lighting',()=>{
 for(const [file,lens] of [['Trator_Reliquia_Vila.glb','TRATOR_LENTES'],['Caminhonete_Reliquia_Vila.glb','PICKUP_LENTES']]){
  const {json}=glb(file),node=json.nodes.find(n=>n.name===lens);
  assert.ok(node&&Number.isInteger(node.mesh));assert.equal(json.meshes[node.mesh].primitives.length,1);
 }
});
test('headlights follow the rural dusk/dawn and do not cast extra shadows',async()=>{
 const T=await import('./three.module.js'),{createVehicleLights}=await import('./vehicle-lights.js'),{ruralDayPhase}=await import('./rural-day-cycle.js');
 const root=new T.Group(),lens=new T.Mesh(new T.SphereGeometry(.1),new T.MeshStandardMaterial());lens.name='LENTES';root.add(lens);
 const original=lens.material,lights=createVehicleLights(root,'LENTES',{height:1,front:1.3,reach:8,power:28}),beam=root.getObjectByName('LENTES_LUZ');
 assert.notEqual(lens.material,original);assert.equal(beam.castShadow,false);assert.equal(beam.visible,false);
 lights(ruralDayPhase(780).lamps);assert.equal(lens.material.emissiveIntensity,0);
 lights(ruralDayPhase(1110).lamps);assert.ok(beam.visible&&beam.intensity>0&&beam.intensity<28);
 lights(ruralDayPhase(1260).lamps);assert.equal(beam.intensity,28);assert.equal(lens.material.emissiveIntensity,1.85);
 lights(1,false);assert.equal(beam.visible,false);assert.equal(lens.material.emissiveIntensity,1.85);
 lights(ruralDayPhase(420).lamps);assert.equal(lens.material.emissiveIntensity,0);assert.equal(beam.intensity,0);
});
