import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {prepareInteriorFurniture} from './interior-furniture.js';

function room(id){const root=new T.Group(),fixed=new T.Group(),dynamic=new T.Group();root.add(fixed,dynamic);return {id,indoors:true,root,fixed,dynamic,colliders:[],interactions:[],portals:[],bounds:[-8,8,-8,8]}}
function feeder(r,x,z,name,side){
 const node=new T.Group(),food=new T.Group();node.name=name;node.position.set(x,0,z);r.fixed.add(node);food.position.set(.03,.22,.10);node.add(food);
 node.add(new T.Mesh(new T.BoxGeometry(.6,.3,.6),new T.MeshBasicMaterial()));
 const collider={x,z,r:.34};r.colliders.push(collider);
 const feed={type:'feed',furnitureNode:node,x:x+side,z};r.interactions.push(feed);
 return {node,food,feed,collider};
}
for(const roomId of ['coop','barn'])test(roomId+': moving and restoring a feeder moves only its food, solid, and linked interaction',()=>{
 const state={};
 const setup=()=>{const r=room(roomId);const a=feeder(r,0,0,'real feeder',.90),b=feeder(r,1.2,0,'closer to old feed prompt',0);prepareInteriorFurniture(r,state);return {r,a,b}};
 let {r,a,b}=setup();const item=r.furniture.items.find(i=>i.node===a.node);
 assert.equal(item.points[0].point,a.feed);
 assert.ok(r.furniture.fits(item,-2,-1,null,Math.PI/2));
 r.furniture.move(item,-2,-1,Math.PI/2);
 assert.ok(a.food.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-1.90,.22,-1.03))<1e-7);
 assert.ok(Math.hypot(a.feed.x+2,a.feed.z+1.90)<1e-7);
 assert.deepEqual([a.collider.x,a.collider.z,b.feed.x,b.feed.z],[-2,-1,1.2,0]);
 r.furniture.commit(item);
 ({r,a,b}=setup());
 assert.ok(a.food.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-1.90,.22,-1.03))<1e-7);
 assert.ok(Math.hypot(a.feed.x+2,a.feed.z+1.90)<1e-7);
});

