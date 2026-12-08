import * as T from './three.module.js';
import {resourceCleared} from './player-skills.js?v=5';
import {colliderContains} from './scene-collisions.js?v=0.47';

const bark=new T.MeshStandardMaterial({color:'#765036',roughness:.94});
const edge=new T.MeshStandardMaterial({color:'#9c6c46',roughness:.94});
const cap=new T.MeshStandardMaterial({color:'#c6935d',roughness:.92});
const grain=new T.MeshStandardMaterial({color:'#a8784a',roughness:.97});
const grainLight=new T.MeshStandardMaterial({color:'#ddb077',roughness:.98});
const spots=Object.freeze([
 [[-16.9,11.7],[-17.5,13.5],[-17.5,15]],
 [[-17.8,18.3],[-19.5,19.4],[-18.1,21.7]],
 [[-5.5,13.6],[-7.8,14.4],[-8.5,16.5]],
 [[11.4,16.4],[10.1,15.3],[9.5,18.5]],
]);
const safe=(x,z,k,prior)=>![...prior,...k.colliders].some(c=>colliderContains(c,x,z,.92))&&![...k.portals,...k.interactions].some(a=>Math.hypot(a.x-x,a.z-z)<1.4);
function mesh(g,geometry,m,x,y,z){const o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function ring(g,r,m,y,z=.018,x=0,tube=.011){
 const o=mesh(g,new T.TorusGeometry(r,tube,5,32),m,x,y,z);o.castShadow=false;o.rotation.x=-Math.PI/2;return o;
}
export function buildLargeStump(k,x,z,i=0){
 const g=new T.Group();g.name='fox-large-stump-'+i;g.position.set(x,0,z);g.rotation.y=.71+i*1.84;
 const sz=[1.04,.91,1.11,.94][i%4];g.scale.setScalar(sz);k.fixed.add(g);
 const oldTrunk=new T.CylinderGeometry(.61,.75,.62,14,2);
 const a=oldTrunk.attributes.position;
 for(let j=0;j<a.count;j++){
  const px=a.getX(j),pz=a.getZ(j),th=Math.atan2(pz,px),f=1+.043*Math.cos(th*5)+.025*Math.sin(th*7);
  a.setX(j,px*f);a.setZ(j,pz*f);
 }
 oldTrunk.computeVertexNormals();
 mesh(g,oldTrunk,bark,0,.31,0);
 mesh(g,new T.CylinderGeometry(.596,.625,.05,14),edge,0,.609,0);
 mesh(g,new T.CylinderGeometry(.575,.578,.025,14),cap,0,.645,0);
 for(const [r,m] of [[.105,grainLight],[.182,grain],[.263,grainLight],[.334,grain],[.428,grainLight],[.491,grain]]){
  const o=ring(g,r,m,.66);o.scale.set(1,.93,1);
 }
 for(let j=0;j<7;j++){
  const a=j*2.399,dx=Math.cos(a),dz=Math.sin(a),outer=.79+.12*(j%3);
  const root=mesh(g,new T.CylinderGeometry(.027,.14,.35,7),j%3===0?edge:bark,dx*(outer-.16),.101,dz*(outer-.16));
  root.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,.22,dz).normalize());
 }
 for(let j=0;j<9;j++){
  const a=j*2.399,dx=Math.cos(a),dz=Math.sin(a),h=.14+(j%4)*.085,cut=mesh(g,new T.CylinderGeometry(.009,.022,.25,5),j%3?edge:grain,dx*.652,h+.11,dz*.652);
  cut.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-dx*.13,1,-dz*.13).normalize());
 }
 const crack=mesh(g,new T.BoxGeometry(.224,.008,.018),bark,.391,.662,.094);crack.rotation.y=-.22;crack.castShadow=false;
 k.roundSolid(x,z,.71*sz,{height:.72*sz});
 return g;
}
export function addLargeFarmStumps(k,state,prior){
 for(const [i,candidates] of spots.entries()){
  const id='fox-stump-'+i;if(resourceCleared(state,id))continue;
  const at=candidates.find(([x,z])=>safe(x,z,k,prior));if(!at)continue;
  const [x,z]=at;buildLargeStump(k,x,z,i);
  k.interact({x,z,type:'skillResource',radius:1.72,label:'Retirar tronco grande · machado melhorado',data:{id,kind:'largeStump'}});
 }
}
