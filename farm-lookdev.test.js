import test from 'node:test';
import assert from 'node:assert/strict';
import {farmExteriorTextures,fieldEdgeAt,farmDaylight,coopDaylight} from './farm-lookdev.js';
test('keeps plantable tile centers visible while irregular earth edge blends into grass',()=>{
 assert.equal(fieldEdgeAt(.5,.5),1);assert.equal(fieldEdgeAt(.075,.075),1);
 assert.ok(fieldEdgeAt(.025,.25)>0&&fieldEdgeAt(.025,.25)<1);
 assert.notEqual(fieldEdgeAt(.025,.25),fieldEdgeAt(.025,.55));
 assert.equal(fieldEdgeAt(0,0),0);
});
test('warmer morning outdoors, brighter coop fill and window glow responds to weather',()=>{
 const m=farmDaylight(370,'clear'),d=farmDaylight(730,'clear'),r=farmDaylight(370,'rain');
 const day=coopDaylight(720,'clear'),rain=coopDaylight(720,'rain'),night=coopDaylight(1280,'clear');
 assert.ok(m.amber>d.amber);assert.ok(m.shadowReach>d.shadowReach);assert.equal(r.amber,0);
 assert.ok(day.exposure>1.03&&night.exposure>1);assert.ok(day.fill>1.10&&night.fill>=1);assert.ok(day.window>rain.window&&rain.window>night.window);
});
test('albedo documented as sRGB, relief and edge mask kept as data, atlas creation succeeds',()=>{
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(i){assert.ok(i.data.some(a=>a>70));}})})};
 const t=farmExteriorTextures(16.8,16.8);
 assert.equal(t.soil.colorSpace,'srgb');assert.equal(t.turf.colorSpace,'srgb');
 for(const n of ['edge','soilRelief','turfRelief'])assert.equal(t[n].colorSpace,'');
 assert.equal(t.edge.repeat.x,1);assert.ok(t.soil.repeat.x>4);
});
