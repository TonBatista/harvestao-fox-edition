import * as T from './three.module.js';

// Two lenses share one emissive material. One shadowless headlight cone per
// nearby vehicle keeps the mobile GPU cost bounded; the original lamps still
// read clearly even if the vehicle is too far away to light the ground.
export function createVehicleLights(root,lensName,{height,front,reach=8,power=28}){
 const lenses=root.getObjectByName(lensName);
 if(!lenses?.isMesh)throw Error('Lentes ausentes: '+lensName);
 lenses.material=lenses.material.clone();
 lenses.material.emissive.set('#ffce86');
 lenses.material.emissiveIntensity=0;
 const beam=new T.SpotLight('#ffe2ad',0,reach,.43,.72,2);
 beam.name=lensName+'_LUZ';beam.position.set(0,height,front);
 beam.target.position.set(0,.08,front+4.2);
 beam.target.name=lensName+'_ALVO';beam.castShadow=false;beam.visible=false;
 root.add(beam,beam.target);
 let previous=0,wasLit=false;
 return function updateLights(level,near=true){
  const intensity=Math.max(0,Math.min(1,Number(level)||0)),lit=near&&intensity>.005;
  if(intensity!==previous){lenses.material.emissiveIntensity=1.85*intensity;previous=intensity;}
  const changed=lit!==wasLit;
  beam.visible=lit;beam.intensity=lit?power*intensity:0;wasLit=lit;
  return changed;
 };
}
