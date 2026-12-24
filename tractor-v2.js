import * as T from './three.module.js';
import {createVehicleLights} from './vehicle-lights.js?v=0.61.20';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

export async function attachTractor(tractor, invalidate){
 const {scene}=await new GLTFLoader().loadAsync(new URL('./Trator_Reliquia_Vila.glb?v=0.61.20',import.meta.url).href);
 const node=name=>{
  const part=scene.getObjectByName(name);
  if(!part)throw Error('Pivô ausente '+name);
  return part;
 };
 const wheels=['FE','FD','TE','TD'].map(id=>node('GIRO_RODA_'+id));
 const steering=['FE','FD'].map(id=>node('ESTERCO_'+id));
 const hands=[new T.Vector3(),new T.Vector3()];
 // The new model is authored directly in game coordinates: front +Z.
 scene.rotation.y=0;
 scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 for(const child of tractor.root.children)if(child!==tractor.cutter&&child!==tractor.trailer)child.visible=false;
 // The model already includes its hitch at the unchanged physics position.
 tractor.root.add(scene);
 const steel=new T.MeshStandardMaterial({color:0x625748,roughness:.84});
 // Keep the deck clear of the larger tyres.
 tractor.cutter.position.z=-.25;
 const shaft=new T.Mesh(new T.BoxGeometry(.12,.12,.56),steel);
 shaft.position.set(0,.28,-1.03);shaft.rotation.x=-.32;
 tractor.cutter.add(shaft);
 const grips=['PEGADA_E','PEGADA_D'].map(node);
 const lights=createVehicleLights(scene,'TRATOR_LENTES',{height:1.048,front:1.217,spacing:.362,rearName:'TRATOR_LANTERNAS',reach:8,power:20});
 tractor.v2={lights,
  hands(){return grips.map((v,i)=>v.getWorldPosition(hands[i]))},
  drive(distance,turn){
   wheels.forEach((wheel,i)=>wheel.rotation.x+=distance/(i<2?.316:.598));
   steering.forEach(o=>o.rotation.y=T.MathUtils.clamp(turn,-.37,.37));
  }
 };
 invalidate();
}
