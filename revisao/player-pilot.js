import * as T from '../three.module.js';
import {GLTFLoader} from '../farmer-ton/vendor/GLTFLoader.js';
import {createCharacterRig} from '../personagens/character-rig.mjs';
import {decodeLook,normalizeLook} from '../personagens/character-look.mjs';
const {makeAvatar}=createCharacterRig(T,GLTFLoader);
const norm=n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w-]/g,'').toLowerCase();
let asset;
function load(){return asset??=new GLTFLoader().loadAsync(new URL('../personagens/avatar-modular.glb',import.meta.url).href).then(g=>g.scene).catch(e=>{asset=null;throw e});}
export function createPlayerPilot({body,legacyRig,skeleton,onVisualChange}){
 let render=null,links=[],generation=0;
 const r=new T.Quaternion(),q=new T.Quaternion(),v=new T.Vector3();
 return {
  async set(look){
   const pick=++generation;
   if(!look){if(render)render.root.visible=false;legacyRig.visible=true;return false;}
   try{
    const opts=decodeLook(look);
    const gltf=await load();
    if(generation!==pick)return;
    if(render)render.apply(opts);
    else{
     render=makeAvatar(gltf,opts);
     links=skeleton.bones.map(src=>{
      const live=render.bones.get(norm(src.name));if(!live)return null;
      const basis=live.o.getWorldQuaternion(new T.Quaternion());
      const parentInv=live.o.parent.getWorldQuaternion(new T.Quaternion()).invert();
      return {src,live,basis,inverse:basis.clone().invert(),parentInv,position:live.o.position.clone(),rest:src.position.clone()};
     }).filter(Boolean);
     render.root.name='avatar-modular-jogador';body.add(render.root);
    }
    render.root.visible=true;legacyRig.visible=false;onVisualChange();return true;
   }catch(e){if(generation===pick)console.warn('Usando avatar anterior; visual modular indisponível.',e);return false;}
  },
  sync(secondary,seated,carry){
   if(!render)return;
   render.root.position.copy(legacyRig.position);
   render.root.scale.copy(legacyRig.scale).multiplyScalar(render.stature);
   for(const {src,live,basis,inverse,parentInv,position,rest} of links){
    q.copy(inverse).multiply(src.quaternion).multiply(basis);
    live.o.quaternion.copy(live.base).multiply(q);
    v.subVectors(src.position,rest).applyQuaternion(parentInv);
    live.o.position.copy(position).add(v);
   }
   for(const {o:m,id} of render.parts){
    const k=m.morphTargetDictionary?.AjusteMontaria;
    if(k!==undefined)m.morphTargetInfluences[k]=seated?1:(id==='RoupaChuva'?Math.min(.7,Math.abs(secondary.armFollow??0)*.21):0);
   }
  }
 };
}
