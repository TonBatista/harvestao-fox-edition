export const ORIGINAL_SAVE_KEY='harvestao-v2';
export const FOX_SAVE_KEY='harvestao-fox-edition-v2';
export const FOX_FIRST_TRANSFER='harvestao-fox-edition-original-copied-v1';
export const FOX_PREVIOUS_SAVE='harvestao-fox-edition-before-original-v1';

export function initialFoxSave(storage,validSave){
 const parse=value=>{try{const data=JSON.parse(value);return validSave(data)?data:null}catch{return null}};
 let current=null;
 try{
  const existing=storage.getItem(FOX_SAVE_KEY);
  current=parse(existing);
  if(storage.getItem(FOX_FIRST_TRANSFER))return {data:current,copied:false};
  const original=storage.getItem(ORIGINAL_SAVE_KEY);
  const source=parse(original);
  if(!source)return {data:current,copied:false};
  // Preserve any previously written Fox save before replacing it. Never write to the original key.
  if(existing!==null&&existing!==original&&storage.getItem(FOX_PREVIOUS_SAVE)===null){
   storage.setItem(FOX_PREVIOUS_SAVE,existing);
  }
  storage.setItem(FOX_FIRST_TRANSFER,'1');
  try{if(existing!==original)storage.setItem(FOX_SAVE_KEY,original)}
  catch(error){try{storage.removeItem(FOX_FIRST_TRANSFER)}catch{}throw error}
  return {data:source,copied:true};
 }catch{return {data:current,copied:false}}
}

// Preserve the exact pre-upgrade bytes. Never replace an earlier recovery copy.
export const BEFORE_VALLEY=FOX_SAVE_KEY+'-before-valley-061';
export function backupBeforeValley(storage){
 const raw=storage.getItem(FOX_SAVE_KEY);
 if(raw===null||storage.getItem(BEFORE_VALLEY)!==null)return;
 if(JSON.parse(raw)?.valleyRelease===1)return;
 storage.setItem(BEFORE_VALLEY,raw);
 if(storage.getItem(BEFORE_VALLEY)!==raw)throw Error('Cópia de segurança incompleta');
}
export function restoreBeforeValley(storage,validate){
 const raw=storage.getItem(BEFORE_VALLEY);
 if(!raw||!validate(JSON.parse(raw)))return false;
 storage.setItem(FOX_SAVE_KEY,raw);
 return true;
}

// An established Fox game takes priority over the original game's import.
export function openValleySave(storage,validate){
 const current=storage.getItem(FOX_SAVE_KEY);
 if(current!==null){
  const data=JSON.parse(current);
  if(!validate(data))throw Error('Progresso incompatível');
  return {data,copied:false};
 }
 return initialFoxSave(storage,validate);
}
