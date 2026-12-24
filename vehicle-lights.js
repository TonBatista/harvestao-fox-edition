import * as T from './three.module.js';

const clampLevel=value=>Math.max(0,Math.min(1,Number(value)||0));
// These lamps use their actual front positions, each with its own shadowless
// beam. The rear pair uses a single red emissive material, without extra
// terrain lights or shadow passes on mobile.
export function createVehicleLights(root,lensName,{height,front,spacing,rearName,reach=8,power=20}){
 const lenses=root.getObjectByName(lensName),rear=root.getObjectByName(rearName);
 if(!lenses?.isMesh||!rear?.isMesh)throw Error('Lentes ausentes: '+lensName+' / '+rearName);
 lenses.material=lenses.material.clone();lenses.material.emissive.set('#ffce86');lenses.material.emissiveIntensity=0;
 rear.material=rear.material.clone();rear.material.emissive.set('#ff0804');rear.material.emissiveIntensity=0;rear.material.toneMapped=false;
 const beams=[-1,1].map(side=>{
  const id=side<0?'E':'D',beam=new T.SpotLight('#ffe2ad',0,reach,.32,.68,2);
  beam.name=lensName+'_LUZ_'+id;beam.position.set(side*spacing,height,front);
  beam.target.position.set(side*(spacing+.20),.08,front+3.6);
  beam.target.name=lensName+'_ALVO_'+id;beam.castShadow=false;beam.visible=false;
  root.add(beam,beam.target);return beam;
 });
 let previous=0,previousRear=0,wasLit=false;
 return function updateLights(level,near=true,brake=0){
  const intensity=clampLevel(level),rearIntensity=Math.max(.48*intensity,2.25*clampLevel(brake)),lit=near&&intensity>.005;
  if(intensity!==previous){lenses.material.emissiveIntensity=1.85*intensity;previous=intensity;}
  if(rearIntensity!==previousRear){rear.material.emissiveIntensity=rearIntensity;previousRear=rearIntensity;}
  const changed=lit!==wasLit;
  for(const beam of beams){beam.visible=lit;beam.intensity=lit?power*intensity:0;}
  wasLit=lit;return changed;
 };
}
