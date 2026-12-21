import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {cartSamples,CART_AXLE_OFFSET,CART_DRAWBAR,CART_SEAT,CART_SHAFT,HORSE_HITCH,readCartPose,solveHorseCart,WAGON_SCALE} from './horse-cart-physics.js';
import {createHorseCart,horseModel,HORSE_REIN_BITS} from './horse-cart.js';
import {economyState} from './rural-economy.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('shrunken geometry still reaches the horse around its hindquarters, with shorter visible shafts',()=>{
 const h={x:0,z:0,angle:0},p=solveHorseCart(h);
 const {cart,head}=horseModel(.7), shafts=cart.children.filter(x=>x.name==='wagon-hitch-shaft');
 assert.equal(cart.scale.x,.8);assert.equal(shafts.length,2);
 assert.ok(shafts.every(s=>s.scale.z*WAGON_SCALE<.65));
 assert.ok(p.rootZ+CART_SHAFT.end*WAGON_SCALE>-.37);
 const spots=cartSamples(p),tip=spots.find(t=>Math.abs(t.z-(p.rootZ+1.76*WAGON_SCALE))<1e-6);
 assert.ok(tip&&tip.r<.09);
 assert.ok(head.isBone&&HORSE_REIN_BITS.length===2);
});
test('legacy parking centers and area survive migration; coupled axle distance and seat match the compact design',()=>{
 const state={player:{x:0,z:0}},h=economyState(state).horse;
 Object.assign(h,{x:0,z:0,angle:.6,cartArea:'farm',cartAttached:false,cartPose:{x:0,z:-2.21,angle:.7}});
 const before={...h.cartPose},scene=new T.Group(),wagon=createHorseCart(scene,state);
 wagon.update(0,'farm',false,false,0);
 const collider=wagon.colliders('farm').find(c=>c.kind==='horse-cart');
 close(collider.x,before.x+Math.sin(before.angle)*.16);close(collider.z,before.z+Math.cos(before.angle)*.16);
 close(collider.w,2.2*.8);close(collider.d,2.25*.8);
 assert.equal(h.cartArea,'farm');assert.equal(h.cartPose.compact,true);
 assert.ok(wagon.toggle('farm',false,()=>true).changed);
 const p=readCartPose(h,true);

 close(Math.hypot(p.x-h.x+Math.sin(h.angle)*HORSE_HITCH,p.z-h.z+Math.cos(h.angle)*HORSE_HITCH),CART_DRAWBAR);
 close(wagon.driverPose.y,CART_SEAT.y);close(Math.hypot(wagon.driverPose.x-p.rootX,wagon.driverPose.z-p.rootZ),.52*.8);
 const heading=h.angle,next={x:h.x+Math.sin(heading)*.50,z:h.z+Math.cos(heading)*.50,angle:heading};
 assert.ok(wagon.samples(h,next).length>10);
 wagon.commit(h,next);wagon.update(0,'farm',true,true,1);
 close(wagon.wheels[0].rotation.x,.50/(.5*.8));
 assert.ok(wagon.toggle('farm',true,()=>true).changed);
 const parked={...h.cartPose},beforeRecall=[h.x,h.z];
 wagon.parkForRecall(h);
 assert.deepEqual([h.x,h.z],beforeRecall);
 assert.deepEqual(h.cartPose,parked);
});
test('migration of a coupled legacy save re-seats the drawbar without changing track angle or generating false wheel travel',()=>{
 const h={x:12,z:5,angle:.4,cartPose:{x:10,z:4,angle:.75}};
 const fixed=readCartPose(h,true),next=solveHorseCart(h,fixed);
 close(next.angle,.75);close(next.wheelTravel,0);close(Math.hypot(next.rootX-next.x,next.rootZ-next.z),CART_AXLE_OFFSET);
});
