import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from './three.module.js';
import {horseModel} from './horse-cart.js';
import {createTractor} from './tractor-art.js';
import {CART_SHAFT,WAGON_SCALE,CART_WHEEL_RADIUS} from './horse-cart-physics.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
function meshes(root){const out=[];root.traverse(o=>{if(o.isMesh)out.push(o)});return out;}
function verifyMesh(m){
 const g=m.geometry,p=g.getAttribute('position'),uv=g.getAttribute('uv'),color=g.getAttribute('color');
 assert.ok(g.userData.shared&&m.material.vertexColors&&m.castShadow&&m.receiveShadow);
 assert.equal(uv.count,p.count);assert.equal(color.count,p.count);
 assert.ok(uv.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
 assert.ok(p.array.every(Number.isFinite));
 return g.index.count/3;
}
test('wooden carts are separately batched, share atlas material and preserve exact wheel and hitch anchors',()=>{
 const h=horseModel(.7),h2=horseModel(.7),t=createTractor();
 const horse=meshes(h.cart),tractor=meshes(t.trailer);
 assert.equal(horse.length,5);assert.equal(tractor.length,3);
 assert.ok(horse.every(m=>m.material===horse[0].material));assert.ok(tractor.every(m=>m.material===horse[0].material));
 assert.equal(horse[0].geometry,meshes(h2.cart)[0].geometry);
 assert.ok(horse.reduce((n,m)=>n+verifyMesh(m),0)<11000);
 assert.ok(tractor.reduce((n,m)=>n+verifyMesh(m),0)<9000);
 const wheelH=h.wheels;assert.equal(wheelH.length,2);
 for(let i=0;i<2;i++){close(wheelH[i].position.x,(i?1:-1)*1.02);close(wheelH[i].position.y,.52);close(wheelH[i].position.z,-.16)}
 const shafts=h.cart.children.filter(o=>o.name==='wagon-hitch-shaft');
 assert.equal(shafts.length,2);assert.equal(h.cart.scale.x,WAGON_SCALE);
 for(const m of shafts){close(Math.abs(m.position.x),CART_SHAFT.x);close(m.position.y,CART_SHAFT.y);close(m.scale.z,CART_SHAFT.end-CART_SHAFT.start)}
 const wheelT=t.trailer.children.filter(o=>o.name==='trailer-wheel-pivot');
 for(let i=0;i<2;i++){close(wheelT[i].position.x,(i?1:-1)*.74);close(wheelT[i].position.y,.29);close(wheelT[i].position.z,-.05)}
 const r0=wheelT[0].rotation.x;t.animate(0,false,.58);close(wheelT[0].rotation.x-r0,2);close(wheelT[1].rotation.x-r0,2);
 const w0=wheelH[0].rotation.x;h.animate(CART_WHEEL_RADIUS*WAGON_SCALE,0);close(wheelH[0].rotation.x-w0,1);
 // The trailer interior floor still meets existing cargo pivot.
 const cargo=t.trailer.children.find(o=>!o.name&&o.isGroup);close(cargo.position.y,.52);
});
