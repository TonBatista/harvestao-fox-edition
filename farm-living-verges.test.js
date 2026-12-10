import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {lawnPointAllowed,vergePoints,makeLivingVerges} from './farm-living-verges.js';
import {MAIN_FIELD as field,TILE as tile} from './cultivation-layout.js';
const house={x:-3,z:-20,angle:0};
const lane={x:3,z:-16,w:43,d:2,c:1,s:0};
const footprint={...house,w:5,d:4.1,c:1,s:0};
const makeMask=()=>({field,tile,occupied:new Set(),lanes:[lane],footprints:[footprint]});
const key=(x,z)=>Math.round((x-field.x)/tile)+Math.round((z-field.z)/tile)*field.cols;
test('grass masks preserve the main lane, entry, building interiors and worked land',()=>{
 const m=makeMask();m.occupied.add(key(-7,-12));
 for(const xz of [[-5,-16],[-3,-20],[24.9,-15],[-7,-12],[25.9,-16]])assert.equal(lawnPointAllowed(...xz,m),false);
 assert.equal(lawnPointAllowed(-7,-18,m),true);
});
test('house pockets transform with the house; entrance pockets stay in world space',()=>{
 const m={...makeMask(),lanes:[],footprints:[]};
 const original=vergePoints(house,m),moved=vergePoints({x:4,z:-18,angle:0},m);
 assert.deepEqual(original.slice(6),moved.slice(6));
 const p=original[0].find(p=>moved[0].some(q=>Math.abs(q.x-p.x-7)<1e-9&&Math.abs(q.z-p.z-2)<1e-9));
 assert.ok(p);
 for(const group of original)for(const {x,z} of group)assert.ok(lawnPointAllowed(x,z,m));
});
test('season, plants and mobile density update without changing the game state',()=>{
 const full=makeLivingVerges(),mobile=makeLivingVerges({smallDevice:true});
 const m=makeMask(),p=vergePoints(house,m).flat()[0];
 const cell=key(p.x,p.z),plots=[{x:cell%field.cols,z:Math.floor(cell/field.cols),tilled:true}];
 const initial=JSON.stringify(plots);
 for(const set of [full,mobile])set.refresh(house,field,tile,plots,[lane],[footprint],0);
 const total=x=>x.root.children.reduce((n,p)=>n+p.count,0);
 assert.ok(total(full)>750&&total(mobile)<total(full));
 const flower=full.root.getObjectByName('native-courtyard-wildflowers');
 const spray=mobile.root.getObjectByName('native-courtyard-wildflowers');
 assert.ok(flower.count>10&&spray.count<flower.count);
 const occupiedMask={...m,occupied:new Set([cell])};
 assert.equal(total(full)-flower.count,vergePoints(house,occupiedMask).flat().length);
 const m4=new T.Matrix4(),point=new T.Vector3();
 for(let i=0;i<flower.count;i++){flower.getMatrixAt(i,m4);point.setFromMatrixPosition(m4);assert.ok(lawnPointAllowed(point.x,point.z,occupiedMask));}
 assert.equal(JSON.stringify(plots),initial);
 const before=full.root.children[0];
 full.refresh(house,field,tile,plots,[lane],[footprint],1);
 assert.equal(full.root.children[0],before);
 full.refresh(house,field,tile,plots,[lane],[footprint],3);
 assert.equal(full.root.visible,false);
});
