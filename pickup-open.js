import * as T from './three.module.js';
import {createVehicleLights} from './vehicle-lights.js?v=0.61.20';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

// O novo GLB já usa metros, chão Y=0, centro do colisor na origem e frente +Z.
export async function openCab(){
 const url=new URL('./Caminhonete_Reliquia_Vila.glb?v=0.61.20',import.meta.url);
 const {scene,animations}=await new GLTFLoader().loadAsync(url.href);
 const node=name=>{
  const obj=scene.getObjectByName('PICKUP_'+name);
  if(!obj)throw Error('Pivô ausente: '+name);
  return obj;
 };
 const scale=1;
 scene.scale.setScalar(scale);scene.rotation.y=0;scene.position.z=0;
 scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!o.material.transparent}});
 scene.updateMatrixWorld(true);
 const wheels=['FE','FD','TE','TD'].map(id=>node('GIRO_RODA_'+id));
 const steering=['FE','FD'].map(id=>node('ESTERCO_'+id));
 const seat=node('ASSENTO_JOGADOR').getWorldPosition(new T.Vector3());
 // O pivô já contém a posição exata do quadril no assento.
 const grips=['D','E'].map(id=>node('PEGADA_'+id));
 const targets=grips.map(()=>new T.Vector3());
 function hinge(name){
  const pivot=node(name),track=animations.flatMap(a=>a.tracks).find(t=>t.name==='PICKUP_'+name+'.quaternion');
  if(!track)throw Error('Animação ausente: '+name);
  const rest=pivot.quaternion.clone(),end=rest.clone(),q=rest.clone();
  for(let i=0;i<track.values.length;i+=4){
   q.fromArray(track.values,i);
   if(rest.angleTo(q)>rest.angleTo(end))end.copy(q);
  }
  return t=>pivot.quaternion.slerpQuaternions(rest,end,t);
 }
 const door=hinge('PIVO_PORTA_E'),gate=hinge('PIVO_TAMPA_TRASEIRA');
 const lights=createVehicleLights(scene,'PICKUP_LENTES',{height:.962,front:1.853,spacing:.576,rearName:'PICKUP_LANTERNAS',reach:9,power:24});
 return {scene,seat,door,gate,lights,
  hands(){return grips.map((o,i)=>o.getWorldPosition(targets[i]))},
  roll(distance,angle){
   for(const wheel of wheels)wheel.rotation.x+=distance/(.363*scale);
   for(const axle of steering)axle.rotation.y=angle;
  }
 };
}
