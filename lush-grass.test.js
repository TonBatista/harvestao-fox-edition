import test from 'node:test';
import assert from 'node:assert/strict';
import {lushGrassGeometry,meadowPatches,meadowColor,paintMeadowPatch,paintMeadowFlowers} from './lush-grass.js';
import {meadowOnCityPavement} from './street-surface.js';
import * as T from './three.module.js';
test('low-poly grass silhouette uses bowed tapered nine blades, coherent tint and shared geometry',()=>{
 const g=lushGrassGeometry();assert.equal(g.index.count/3,27);assert.equal(g,lushGrassGeometry());assert.equal(g.userData.shared,true);
 const p=g.attributes.position,c=g.attributes.color;
 for(let i=0;i<9;i++){const j=i*5;assert.equal(p.getY(j),0);assert.ok(p.getY(j+4)>p.getY(j+2));assert.ok(c.getY(j+4)>c.getY(j));}
 assert.ok(meadowColor(0,0,0).g>meadowColor(0,0,0).r);
});
test('dense grass stays inside safe mask, deterministic, and splits into culled bounded local batches',()=>{
 const f={x:0,z:0,w:16,d:16},clear=(x,z)=>Math.abs(x)>1.5&&Math.hypot(x-4,z-4)>2;
 const a=meadowPatches(f,{clear,coarse:true}),b=meadowPatches(f,{clear,coarse:true}),pts=a.flat();assert.deepEqual(a,b);
 assert.ok(pts.length>1600&&pts.length<3000);assert.ok(meadowPatches(f,{clear}).flat().length>pts.length);
 assert.ok(pts.every(p=>clear(p.x,p.z)&&Math.abs(p.x)<8&&Math.abs(p.z)<8));
 assert.ok(a.every(g=>g.length<800));const mesh=paintMeadowPatch(a[0],0,new T.MeshStandardMaterial({vertexColors:true}));assert.ok(mesh.isInstancedMesh&&mesh.frustumCulled&&!mesh.castShadow&&mesh.boundingSphere.radius<7.6);
 assert.ok(paintMeadowFlowers([{x:0,z:0,angle:0,s:1,flower:true}],0).geometry.index.count<300);
});
test('reported east coast seam and plaza street are protected from grass',()=>{
 assert.ok(meadowOnCityPavement(82,6.8));assert.ok(meadowOnCityPavement(85,5));assert.ok(!meadowOnCityPavement(400,400));
});

test('dense farm pasture clips worked plots and respects mowing without changing save plots',async()=>{
 const {makeLivingVerges,lawnPointAllowed}=await import('./farm-living-verges.js');
 const field={x:-8,z:-8,cols:14,rows:14},tile=1.3,house={x:1,z:-7,angle:0},p={x:7,z:7,tilled:true},plots=[p],state={region:'farm',season:0,day:1,year:1};
 const art=makeLivingVerges({smallDevice:true,denseField:true});art.refresh(house,field,tile,plots,[],[],0,state);
 const m=new T.Matrix4(),v=new T.Vector3(),key=p.x+p.z*field.cols;
 let total=0;for(const mesh of art.root.children){for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(lawnPointAllowed(v.x,v.z,{field,tile,occupied:new Set([key]),lanes:[],footprints:[]}));if(mesh.name==='mowable-dense-pasture')assert.ok(Math.abs(v.z-1.1-1.34*Math.sin(v.x*.287))>1.99);total++;}}
 assert.ok(total>800);assert.ok(art.cut(-3,-3,1.2));assert.ok(Object.keys(state.lawnCuts).length);assert.deepEqual(plots,[{x:7,z:7,tilled:true}]);
});
