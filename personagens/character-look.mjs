import {FABRIC_IDS} from './field-fabric.mjs';
import {originalLook} from './original.mjs';
export const LOOK_VERSION=1;
const options=Object.freeze({
 face:['M','F'],hair:['short','braids','crop','swept','curls','waves','bob','bun','spiky','sidebraid'],shape:['Classic','Esbelto','Robusto','Forte'],
 fabric:FABRIC_IDS,
 outfit:['field','original','overalls','safari','explorer','rain'],
 hat:['none','Bone','Invertido','Safari','Bucket','Gorro','Ushanka','Newsboy','Turban','Bandana','Mineiro'],
 beard:['none','moustache','full','goatee','stubble'],trim:['none','scarf','shawl','apron','vest','cord'],glasses:['none','glasses','roundGlasses'],
 accessory:['none','Mochila','Binoculo','Cantil']
});
const colors=Object.freeze({hair:'#633824',beard:'#633824',skin:'#e1a584',top:'#819664',pants:'#9b7754',boot:'#795844',detail:'#caac72',hat:'#b98c61',accessory:'#936d42'});
export function normalizeLook(value={}){
 const s=value&&typeof value==='object'?value:{};
 const result={};
 for(const [k,ids] of Object.entries(options))result[k]=ids.includes(s[k])?s[k]:ids[0];
 for(const [k,d] of Object.entries({sleeve:1,pants:0,silhouette:1,collar:.5}))result[k]=Number.isFinite(s[k])?Math.max(0,Math.min(1,s[k])):d;
 result.scale=Number.isFinite(s.scale)?Math.max(.72,Math.min(1.08,s.scale)):1;
 result.colors=Object.fromEntries(Object.entries(colors).map(([key,fallback])=>[key,typeof s.colors?.[key]==='string'&&/^#[0-9a-f]{6}$/i.test(s.colors[key])?s.colors[key].toLowerCase():fallback]));
 if(['safari','field','rain','explorer'][s.season-1]===result.outfit&&Number.isInteger(s.season))result.season=s.season;
 return result;
}
export function encodeLook(look){return {version:LOOK_VERSION,look:normalizeLook(look)}}
export function decodeLook(record){
 if(record?.version!==LOOK_VERSION||!record.look||typeof record.look!=='object'||Array.isArray(record.look))throw new Error('Formato de look não compatível');
 return normalizeLook(record.look);
}
const oldHat={none:'none',cap:'Bone',straw:'Safari',beanie:'Gorro',bucket:'Bucket',ushanka:'Ushanka'};
const oldOutfit={summer:'safari',camping:'explorer',rain:'rain',winter:'field','winter-concept':'field'};
// Return null for unported gear: leave the existing avatar and profile unchanged.
export function lookFromLegacyProfile(profile={}){
 const {outfit,hat='none',hairstyle='default',avatarAccessory='none'}=profile??{};
 if(outfit==='overalls'&&hat==='cap'&&avatarAccessory==='none'&&['default','short','braids'].includes(hairstyle)){
  const p=originalLook(profile.sex==='female'?'F':'M');
  if(hairstyle==='braids'||(hairstyle==='default'&&profile.braids&&p.face==='F'))p.hair='braids';
  for(const [k,key,neutral] of [['hair','hairColor','#6c492d'],['top','shirtColor','#eee7d3'],['pants','clothesColor','#777181'],['hat','hatColor','#958e61']]){
   if(profile[key]&&(profile[key+'Custom']||profile[key]!==neutral))p.colors[k]=profile[key];
  }
  return normalizeLook(p);
 }
 if(!Object.hasOwn(oldOutfit,outfit)||!Object.hasOwn(oldHat,hat)||
    !['default','short','braids'].includes(hairstyle)||avatarAccessory!=='none')return null;
 const female=profile.sex==='female';
 return normalizeLook({face:female?'F':'M',hair:hairstyle==='braids'||(female&&hairstyle==='default')?'braids':'short',
  hat:oldHat[hat],outfit:oldOutfit[outfit],sleeve:oldOutfit[outfit]==='field'?0:1,pants:outfit==='summer'?1:0,
  colors:{hair:profile.hairColor,top:profile.shirtColor,pants:profile.clothesColor,hat:profile.hatColor}
 });
}
export function resolveGameLook(profile){
 if(profile?.modularAvatar){try{return decodeLook(profile.modularAvatar)}catch{return null}}
 return lookFromLegacyProfile(profile);
}
