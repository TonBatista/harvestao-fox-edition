import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {boundHay} from './hay-bale-art.js';
test('the hay bale is grounded and stays within the original farm decor footprint',()=>{
 const hay=boundHay(),b=new T.Box3().setFromObject(hay,true);
 assert.equal(hay.children.length,4);
 assert.ok(b.min.y>-.035&&b.max.y<.54);
 assert.ok(b.max.x-b.min.x<1.17&&b.max.z-b.min.z<.77);
 assert.equal(hay.children.filter(o=>o.castShadow).length,1);
 const solid=hay.children[0].geometry;
 const edges=new Map();
 for(let i=0;i<solid.index.count;i+=3){
  const a=solid.index.getX(i),b=solid.index.getX(i+1),c=solid.index.getX(i+2);
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const key=[Math.min(u,v),Math.max(u,v)].join('-');
   edges.set(key,(edges.get(key)||0)+(u<v?1:-1));
  }
 }
 assert.ok([...edges.values()].every(balance=>balance===0));
});
