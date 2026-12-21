import * as T from './three.module.js';
import {GLTFLoader} from './farmer-ton/vendor/GLTFLoader.js';

// GLB em metros, frente +X. No jogo o centro do colisor é a origem e a frente é +Z.
export async function openCab(){
 const url=new URL('./Vila_Santa_Cruz_Caminhonete_Aberta.glb',import.meta.url);
 const {scene,animations}=await new GLTFLoader().loadAsync(url.href);
 const node=name=>{
  const obj=scene.getObjectByName(name);
  if(!obj)throw Error('Pivô ausente: '+name);
  return obj;
 };
 const scale=.975;
 scene.scale.setScalar(scale);scene.rotation.y=-Math.PI/2;scene.position.z=.26*scale;
 scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=!o.material.transparent}});
 scene.updateMatrixWorld(true);
 const wheels=['FE','FD','TE','TD'].map(id=>node('GIRO_RODA_'+id));
 const steering=['FE','FD'].map(id=>node('ESTERCO_'+id));
 const seat=node('ASSENTO_JOGADOR').getWorldPosition(new T.Vector3());
 // O centro do quadril fica um pouco à frente do encosto.
 seat.z+=.042;seat.y+=.041;
 const grips=['D','E'].map(id=>node('PEGADA_'+id));
 const targets=grips.map(()=>new T.Vector3());
 function hinge(name){
  const pivot=node(name),track=animations.flatMap(a=>a.tracks).find(t=>t.name===name+'.quaternion');
  if(!track)throw Error('Animação ausente: '+name);
  const rest=pivot.quaternion.clone(),end=rest.clone(),q=rest.clone();
  for(let i=0;i<track.values.length;i+=4){
   q.fromArray(track.values,i);
   if(rest.angleTo(q)>rest.angleTo(end))end.copy(q);
  }
  return t=>pivot.quaternion.slerpQuaternions(rest,end,t);
 }
 const door=hinge('PIVO_PORTA_E'),gate=hinge('PIVO_TAMPA_TRASEIRA');
 return {scene,seat,door,gate,
  hands(){return grips.map((o,i)=>o.getWorldPosition(targets[i]))},
  roll(distance,angle){
   for(const wheel of wheels)wheel.rotation.z-=distance/(.363*scale);
   for(const axle of steering)axle.rotation.y=angle;
  }
 };
}
