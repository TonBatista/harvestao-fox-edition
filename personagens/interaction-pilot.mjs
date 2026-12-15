import {decodeLook,normalizeLook} from './character-look.mjs';
import {presets as original} from '../revisao/presets.js';
import {presets as newPresets} from '../revisao/vila-presets.js';
// Keep authored capoeira and fishing animations on their existing models.
const protectedIds=new Set(['emerson','bianca','monica','nico','dandara','davi','batista']);
const presets=Object.fromEntries(Object.entries(newPresets).filter(([id])=>!protectedIds.has(id)));presets.dandara=original.dandara;
const nameKey=name=>String(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export function pilotIdByName(name){const exact=nameKey(name);return Object.keys(presets).find(id=>nameKey(presets[id].name)===exact);}
export const TEST_PLAYER='harvestao-personagens-draft-player-v1';
export const TEST_NPCS='harvestao-personagens-draft-residents-v1';
export const PILOT_IDS=Object.freeze(Object.keys(presets));
export const PILOT_COLOR_SLOTS=Object.freeze({skin:'Skin',hair:'Groom',top:'Jacket',pants:'Pants'});
export function restoreTestPlayer(storage){try{return decodeLook(JSON.parse(storage.getItem(TEST_PLAYER)));}catch{return normalizeLook();}}
export function restoreTestNPCs(storage){try{const s=JSON.parse(storage.getItem(TEST_NPCS));if(s?.version===1)return Object.fromEntries(PILOT_IDS.filter(i=>s.looks?.[i]).map(i=>[i,normalizeLook(s.looks[i])]));}catch{}return {};}
export function pilotDefault(id){
 const d=presets[id];if(!d)return null;
 return normalizeLook({face:id==='tome'?'M':'F',colors:Object.fromEntries(Object.entries(PILOT_COLOR_SLOTS).map(([src,dst])=>[src,d.colors[dst]]))});
}
export function pilotColors(id,look){
 if(!presets[id])return null;
 return {...presets[id].colors,...(look?Object.fromEntries(Object.entries(PILOT_COLOR_SLOTS).map(([src,dst])=>[dst,normalizeLook(look).colors[src]])):null)};
}
