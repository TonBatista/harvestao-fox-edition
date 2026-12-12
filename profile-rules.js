export const DEFAULT_PROFILE=Object.freeze({playerName:'Alex',farmName:'Fazenda Girassol',sex:'male',braids:true,hairColor:'#6c492d',hat:'cap',hatColor:'#958e61',outfit:'overalls',shirtColor:'#eee7d3',clothesColor:'#777181'});
// O modelo não pode mudar silenciosamente quando o save contém outro chapéu ou outra cor.
export function farmerAvatarModel(profile={}){
 if(profile?.avatarModel==='approved'||profile?.avatarModel==='classic')return profile.avatarModel;
 return 'approved';
}
export const HAIR_STYLES=Object.freeze([['default','Do personagem'],['short','Curto de lado'],['bob','Chanel repicado'],['braids','Duas tranças'],['ponytail','Rabo de cavalo']]);
export const AVATAR_ACCESSORIES=Object.freeze([['none','Sem acessório'],['bandana','Lenço terracota'],['pendant','Medalhão'],['satchel','Bolsa de couro'],['barrette','Presilha de cabelo']]);
export const HAIR_COLORS=Object.freeze([{value:'#3b2b23',label:'Preto'},{value:'#6c492d',label:'Castanho'},{value:'#a76a3f',label:'Ruivo'},{value:'#cfad6a',label:'Loiro'},{value:'#b8b3a8',label:'Grisalho'},{value:'#79657e',label:'Ameixa'}]);
export const CONCEPT_OUTFITS=Object.freeze([['summer','Verão · exploração leve','summer'],['winter-concept','Inverno · parka','winter'],['rain','Chuva · impermeável','rain'],['camping','Exploração · colete','camping']]);
export const ATELIER_HATS=Object.freeze([['ushanka','Ushanka / Trapper'],['bucket','Bucket hat'],['reversecap','Boné invertido'],['fieldcap','Boné de campo']]);
const hatOptions=['cap','straw','beanie','none',...ATELIER_HATS.map(([id])=>id)];
export const NEW_OUTFITS=Object.freeze([['overalls','Jardineira'],['summer','Verão'],['winter-concept','Inverno'],['rain','Chuva'],['camping','Exploração']]);
 const paletteFlags=['hairColorCustom','shirtColorCustom','clothesColorCustom','hatColorCustom'];
 export function normalizeWardrobe(value={}){
 const hex=(v,key)=>validColor(v)?v.toLowerCase():DEFAULT_PROFILE[key];
 const outfit=value.outfit==='winter'?'winter-concept':value.outfit;
 return {sex:value.sex==='female'?'female':'male',braids:typeof value.braids==='boolean'?value.braids:value.hairstyle!=='short',hat:hatOptions.includes(value.hat)?value.hat:'cap',outfit:NEW_OUTFITS.some(([id])=>id===outfit)?outfit:'overalls',hatColor:hex(value.hatColor,'hatColor'),hairColor:hex(value.hairColor,'hairColor'),clothesColor:hex(value.clothesColor,'clothesColor')};
 }
function validOutfit(value){return ['overalls','workshirt','winter','dress'].includes(value)||CONCEPT_OUTFITS.some(([id])=>id===value)}
const cleanName=(value,fallback)=>{const text=typeof value==='string'?value.replace(/[<>\u0000-\u001f\u007f]/gu,'').replace(/\s+/gu,' ').trim():'';return text?Array.from(text).slice(0,24).join(''):fallback};
const validColor=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
function normalized(value={},legacy={}){return {playerName:cleanName(value.playerName??legacy.playerName,DEFAULT_PROFILE.playerName),farmName:cleanName(value.farmName??legacy.farmName,DEFAULT_PROFILE.farmName),...normalizeWardrobe(value),shirtColor:validColor(value.shirtColor)?value.shirtColor.toLowerCase():DEFAULT_PROFILE.shirtColor}}
function retire(profile){delete profile.avatarModel;delete profile.hairstyle;delete profile.avatarAccessory;return profile}
export function migrateProfile(state){const value=state.profile&&typeof state.profile==='object'&&!Array.isArray(state.profile)?state.profile:{};state.profile=retire({...value,...normalized(value,state)});migrateCompanion(state);return state.profile}
export function applyProfile(state,draft){
 if(!draft||typeof draft!=='object'||Array.isArray(draft))return {changed:false,message:'Preencha seu perfil para continuar.'};
 for(const [key,label]of[['playerName','Seu nome'],['farmName','Nome da fazenda']]){const v=draft[key];if(typeof v!=='string'||!v.trim())return {changed:false,message:label+' não pode ficar vazio.'};if(/[<>\u0000-\u001f\u007f]/u.test(v)||Array.from(v.trim().replace(/\s+/gu,' ')).length>24)return {changed:false,message:label+' deve ter até 24 caracteres, sem sinais < ou >.'}}
 if(draft.avatarModel!==undefined&&!['approved','classic'].includes(draft.avatarModel))return {changed:false,message:'Escolha um modelo de fazendeiro válido.'};
 if(draft.hairstyle!==undefined&&!HAIR_STYLES.some(([id])=>id===draft.hairstyle))return {changed:false,message:'Escolha um corte de cabelo válido.'};
 if(draft.avatarAccessory!==undefined&&!AVATAR_ACCESSORIES.some(([id])=>id===draft.avatarAccessory))return {changed:false,message:'Escolha um acessório válido.'};
 if(!['male','female'].includes(draft.sex))return {changed:false,message:'Escolha Masculino ou Feminino.'};
 if(draft.braids!==undefined&&typeof draft.braids!=='boolean')return {changed:false,message:'Escolha uma opção válida para as tranças.'};
 if(!validColor(draft.hairColor))return {changed:false,message:'Escolha uma cor de cabelo válida.'};
 if(draft.hat!==undefined&&!hatOptions.includes(draft.hat))return {changed:false,message:'Escolha um chapéu válido.'};if(draft.outfit!==undefined&&!validOutfit(draft.outfit))return {changed:false,message:'Escolha uma roupa válida.'};for(const key of ['shirtColor','clothesColor','hatColor'])if(draft[key]!==undefined&&!validColor(draft[key]))return {changed:false,message:'Escolha uma cor de roupa válida.'};
 for(const flag of paletteFlags)if(draft[flag]!==undefined&&typeof draft[flag]!=='boolean')return {changed:false,message:'Escolha uma paleta válida.'};
 const dog=migrateCompanion(state);if(draft.dogName!==undefined&&(typeof draft.dogName!=='string'||!draft.dogName.trim()||/[<>\u0000-\u001f\u007f]/u.test(draft.dogName)||Array.from(draft.dogName.trim().replace(/\s+/gu,' ')).length>24))return {changed:false,message:'O nome do cachorro deve ter de 1 a 24 caracteres.'};if(draft.dogCoat!==undefined&&!DOG_COATS.some(c=>c.value===draft.dogCoat))return {changed:false,message:'Escolha uma pelagem para o cachorro.'};const dogNext={...dog,name:draft.dogName===undefined?dog.name:cleanName(draft.dogName,'Caramelo'),coat:draft.dogCoat??dog.coat};
 const next=normalized({...state.profile,...draft}),current=normalized(state.profile||{},state),palette=Object.fromEntries(paletteFlags.filter(key=>typeof draft[key]==='boolean').map(key=>[key,draft[key]])),changed=paletteFlags.some(key=>key in palette&&palette[key]!==Boolean(state.profile?.[key]))||Object.keys(next).some(key=>next[key]!==current[key])||dogNext.name!==dog.name||dogNext.coat!==dog.coat||(draft.avatarModel!==undefined&&draft.avatarModel!==farmerAvatarModel(state.profile))||(draft.hairstyle!==undefined&&draft.hairstyle!==(state.profile?.hairstyle||'default'))||(draft.avatarAccessory!==undefined&&draft.avatarAccessory!==(state.profile?.avatarAccessory||'none'));
 state.companion=dogNext;state.profile=retire({...(state.profile&&typeof state.profile==='object'&&!Array.isArray(state.profile)?state.profile:{}),...next,...palette});return {ok:true,changed,message:changed?'Seu perfil está pronto. Boa vida no campo!':'Seu perfil está pronto.'};
}export const DOG_COATS=Object.freeze([{value:'caramel',label:'Caramelo',color:'#bf9964',belly:'#ddc28f',patch:'#bf9964'},{value:'brown',label:'Marrom',color:'#7b5740',belly:'#a38361',patch:'#7b5740'},{value:'black',label:'Preto',color:'#383d36',belly:'#454b42',patch:'#383d36'},{value:'blackWhite',label:'Preto e branco',color:'#383d36',belly:'#e6e0c9',patch:'#383d36'},{value:'whiteBlack',label:'Branco com manchas',color:'#e6e0ce',belly:'#efe9d7',patch:'#41463c'}]);
export function migrateCompanion(state){const old=state.companion&&typeof state.companion==='object'&&!Array.isArray(state.companion)?state.companion:{};state.companion={...old,name:cleanName(old.name,'Caramelo'),coat:DOG_COATS.some(c=>c.value===old.coat)?old.coat:'caramel'};return state.companion}