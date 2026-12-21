import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

export async function attachTractor(tractor, invalidate){
 const {scene}=await new GLTFLoader().loadAsync(new URL('./Trator_Magnific_V2.glb',import.meta.url).href);
 const node=name=>{
  const part=scene.getObjectByName(name);
  if(!part)throw Error('Pivô ausente '+name);
  return part;
 };
 const wheels=['FE','FD','TE','TD'].map(id=>node('GIRO_RODA_'+id));
 const steering=['FE','FD'].map(id=>node('ESTERCO_'+id));
 const hands=[new T.Vector3(),new T.Vector3()];
 scene.rotation.y=-Math.PI/2;
 scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 for(const child of tractor.root.children)if(child!==tractor.cutter&&child!==tractor.trailer)child.visible=false;
 // Join the model's draw pin to the existing 1.23 m physics hitch.
 const steel=new T.MeshStandardMaterial({color:0x625748,roughness:.84});
 const link=new T.Mesh(new T.BoxGeometry(.11,.10,.30),steel);
 link.position.set(0,.385,-1.125);
 const pin=new T.Mesh(new T.CylinderGeometry(.035,.035,.20,10),steel);
 pin.position.set(0,.36,-1.23);
 tractor.root.add(scene,link,pin);
 // Keep the deck clear of the larger tyres.
 tractor.cutter.position.z=-.25;
 const shaft=new T.Mesh(new T.BoxGeometry(.12,.12,.56),steel);
 shaft.position.set(0,.28,-1.03);shaft.rotation.x=-.32;
 tractor.cutter.add(shaft);
 tractor.v2={
  hands(){return hands.map((v,i)=>tractor.root.localToWorld(v.set(i?.144:-.144,1.30,-.358)))},
  drive(distance,turn){
   wheels.forEach((wheel,i)=>wheel.rotation.z-=distance/(i<2?.316:.598));
   steering.forEach(o=>o.rotation.y=T.MathUtils.clamp(turn,-.37,.37));
  }
 };
 invalidate();
}
