import {decodeLook,encodeLook,lookFromLegacyProfile} from '../personagens/character-look.mjs';
import {TEST_PLAYER,TEST_NPCS,restoreTestNPCs} from '../personagens/interaction-pilot.mjs?v=0.60.25';
import {refreshPilotDyes} from './resident-pilot.js';
const hatMap={none:'none',cap:'Bone',straw:'Safari',beanie:'Gorro',bucket:'Bucket',ushanka:'Ushanka',reversecap:'Invertido',fieldcap:'Safari'};
export function currentEditorLook(profile={}){
 try{if(profile.modularAvatar)return decodeLook(profile.modularAvatar);}catch{}
 const legacy=lookFromLegacyProfile({...profile,hairstyle:profile.sex==='female'&&profile.braids?'braids':'short'});
 return legacy??encodeLook({face:profile.sex==='female'?'F':'M',hair:profile.sex==='female'&&profile.braids?'braids':'short',hat:hatMap[profile.hat]??'none',outfit:'field',sleeve:profile.outfit==='overalls'?0:1,colors:{hair:profile.hairColor,top:profile.shirtColor,pants:profile.clothesColor,hat:profile.hatColor}}).look;
}
export function snapshotDraft(storage,profile){
 const player=JSON.stringify(encodeLook(currentEditorLook(profile)));
 const residents=JSON.stringify({version:1,looks:profile?.residentLooks??{}});
 storage.setItem(TEST_PLAYER,player);storage.setItem(TEST_NPCS,residents);
 return {player,residents};
}
export function applyDraft(storage,profile,seed){
 let changed=false;
 const player=storage.getItem(TEST_PLAYER),residents=storage.getItem(TEST_NPCS);
 if(player&&player!==seed.player)try{
  profile.modularAvatar=encodeLook(decodeLook(JSON.parse(player)));changed=true;
 }catch{}
 if(residents&&residents!==seed.residents)try{
  const data=JSON.parse(residents);
  if(data?.version===1&&data.looks&&typeof data.looks==='object'&&!Array.isArray(data.looks)){
   profile.residentLooks=restoreTestNPCs(storage);changed=true;
  }
 }catch{}
 return changed;
}
export function mountCharacters({state,world,save,beforeOpen,onReturn,openDetails}){
 const box=document.getElementById('pilot-editor'),iframe=document.getElementById('pilot-frame');
 let from='',details=false,seed;
 function open(destination=''){
  beforeOpen();from=destination;details=false;
  try{seed=snapshotDraft(localStorage,state.profile);}catch{seed=null;}
  iframe.src='./personagens/?jogo=1&v=0.60.25';
  if(!box.open)box.showModal();
 }
 document.getElementById('charactersButton').onclick=()=>{document.getElementById('menu').close();open();};
 document.getElementById('character-details').onclick=()=>{details=true;box.close();};
 document.getElementById('pilot-done').onclick=()=>box.close();
 box.addEventListener('close',()=>{
  iframe.src='about:blank';
  try{if(seed&&applyDraft(localStorage,state.profile,seed)){world.setAvatar(state.profile);refreshPilotDyes(state.profile);world.invalidate();save();}}catch{}
  if(details)openDetails(from);else onReturn(from);
 });
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.source===iframe.contentWindow&&e.data?.type==='harvestao-pilot-close'&&box.open)box.close();});
 return {open};
}
