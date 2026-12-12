import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from './three.module.js';
import {createCartReins} from './cart-reins.js';
const middle=(mesh,ring)=>{const result=new T.Vector3(),v=new T.Vector3(),p=mesh.geometry.attributes.position;
 for(let k=0;k<6;k++)result.add(v.fromBufferAttribute(p,ring*6+k));return result.multiplyScalar(1/6);};
test('mounted reins stay attached to moving hands and bend with head and turn',()=>{
 const scene=new T.Scene(),head=new T.Object3D(),hands=[new T.Vector3(-.24,1.30,-2.4),new T.Vector3(.24,1.30,-2.4)];
 scene.add(head);head.position.set(0,1.1,.35);
 const rein=createCartReins(scene),grip=(i,v)=>v.copy(hands[i]);
 assert.equal(rein.root.visible,false);
 rein.update(head,grip,0,0,0,.033,false);
 const oldBit=middle(rein.root.children[0],0),oldMid=middle(rein.root.children[0],8);
 head.rotation.y=.29;head.position.x=.16;hands[0].x-=.2;
 rein.update(head,grip,.29,-.48,.4,.033,true);
 for(const [i,mesh] of rein.root.children.entries()){
  assert.ok(middle(mesh,16).distanceTo(hands[i])<1e-6);
  const attach=middle(mesh,0),mid=middle(mesh,8);
  assert.ok(attach.distanceTo(head.getWorldPosition(new T.Vector3()))<.9);
  assert.ok(mid.y<(attach.y+hands[i].y)/2-.03);
  assert.ok(mid.distanceTo(attach.clone().lerp(hands[i],.5))>.12);
  assert.ok([...mesh.geometry.attributes.position.array].every(Number.isFinite));
 }
 assert.ok(middle(rein.root.children[0],0).distanceTo(oldBit)>.16);
 assert.ok(middle(rein.root.children[0],8).distanceTo(oldMid)>.04);
 rein.update(null,grip,0,0,1,.033,false);
 assert.equal(rein.root.visible,false);
});
