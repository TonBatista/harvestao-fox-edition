// One shared skinned mesh; independent morphs for mane, feathers and pony.
export const HORSE_MANES=Object.freeze([
 {id:'natural',name:'Natural',morph:null,description:'Crina solta da Canela'},
 {id:'longa',name:'Longa',morph:'Crina_longa',description:'Cascata até o peito'},
 {id:'curta',name:'Curta',morph:'Crina_curta',description:'Aparada junto à nuca'},
 {id:'lateral',name:'Lateral',morph:'Crina_lateral',description:'Penteada para um lado'},
 {id:'ericada',name:'Eriçada',morph:'Crina_eriçada',description:'Crista alta'},
 {id:'ondulada',name:'Ondulada',morph:'Crina_ondulada',description:'Mechas volumosas e onduladas'},
 {id:'topete',name:'Topete',morph:'Crina_topete',description:'Franja levantada e penteada para trás'}
].map(Object.freeze));
export const HORSE_COATS=Object.freeze([
 {id:'canela',name:'Canela',body:null,hair:null},
 {id:'palomino',name:'Palomino',body:'#d0a35e',hair:'#f2e3c5',sock:'#e9d5ad'},
 {id:'castanho',name:'Castanho',body:'#a36a45',hair:'#3b2422',sock:'#593225'},
 {id:'tordilho',name:'Tordilho',body:'#c9c5bd',hair:'#696d77',sock:'#e1e0dc'},
 {id:'preto',name:'Preto',body:'#4b4445',hair:'#342b2b',sock:'#373a42'},
 {id:'pampa',name:'Pampa caramelo',body:'#ac6238',hair:'#5b3423',sock:'#f3e5ce',pattern:1},
 {id:'pampa_preto',name:'Pampa preto',body:'#524d53',hair:'#242730',sock:'#f5e6d4',pattern:1},
 {id:'appaloosa',name:'Appaloosa',body:'#b58466',hair:'#493b39',sock:'#e9d9cf',pattern:2},
 {id:'baio',name:'Baio',body:'#c5a16e',hair:'#2c2830',sock:'#5e4b39'},
 {id:'ruao',name:'Ruão',body:'#aa8276',hair:'#e0d1c7',sock:'#8b6d70',pattern:3}
].map(Object.freeze));
export const HORSE_HAIR_COLORS=Object.freeze([
 {id:'natural',name:'Da pelagem',color:null},{id:'preta',name:'Preta',color:'#231e27'},
 {id:'creme',name:'Creme',color:'#e8d0a3'},{id:'ruiva',name:'Ruiva',color:'#a54c2c'},
 {id:'prata',name:'Prateada',color:'#d6d8db'},{id:'chocolate',name:'Chocolate',color:'#593325'}
].map(Object.freeze));
export const HORSE_TYPES=Object.freeze([{id:'cavalo',name:'Cavalo'},{id:'ponei',name:'Pônei'}].map(Object.freeze));
export const HORSE_FEET=Object.freeze([{id:'lisas',name:'Patas lisas'},{id:'peludas',name:'Patas peludas'}].map(Object.freeze));
export const PONY_HEIGHT=.80;
const val=(arr,v,def)=>arr.some(x=>x.id===v)?v:def;
export function horseAppearance(value){return {...(['longa','curta'].includes(value?.tail)?{tail:value.tail}:{}),mane:val(HORSE_MANES,value?.mane,'natural'),coat:val(HORSE_COATS,value?.coat,'canela'),hair:val(HORSE_HAIR_COLORS,value?.hair,'natural'),body:val(HORSE_TYPES,value?.body,'cavalo'),feet:val(HORSE_FEET,value?.feet,'lisas')}}
export function horseAppearanceLabel(value){const a=horseAppearance(value);return HORSE_TYPES.find(x=>x.id===a.body).name+' '+HORSE_COATS.find(x=>x.id===a.coat).name.toLowerCase()+' · crina '+HORSE_MANES.find(x=>x.id===a.mane).name.toLowerCase()+(a.feet==='peludas'?' · patas peludas':'')}
export function selectHorseAppearance(horse,values){if(!horse)return false;const prev=horseAppearance(horse.appearance),next=horseAppearance({...prev,...values});horse.appearance=next;return prev.tail!==next.tail||Object.keys(next).some(k=>prev[k]!==next[k])}
export const HARAS_PRESETS=Object.freeze([
 {id:'canela',name:'Canela',mane:'natural',coat:'canela'},
 {id:'aurora',name:'Aurora',mane:'longa',coat:'palomino',hair:'creme',feet:'peludas'},
 {id:'trovao',name:'Trovão',mane:'ericada',coat:'preto',hair:'prata',feet:'peludas'},
 {id:'pintado',name:'Pintado',mane:'lateral',coat:'pampa',hair:'chocolate'},
 {id:'pipoca',name:'Pipoca',mane:'ondulada',coat:'pampa_preto',hair:'prata',body:'ponei',feet:'peludas'},
 {id:'fuba',name:'Fubá',mane:'curta',coat:'baio',body:'ponei'},
 {id:'nuvem',name:'Nuvem',mane:'topete',coat:'tordilho',hair:'preta'},
 {id:'feijao',name:'Feijão',mane:'ondulada',coat:'castanho',hair:'ruiva',body:'ponei',feet:'peludas'},
 {id:'estrela',name:'Estrela',mane:'longa',coat:'appaloosa',hair:'creme'},
 {id:'rosado',name:'Rosado',mane:'lateral',coat:'ruao',hair:'prata',body:'ponei'}
].map(p=>Object.freeze({...horseAppearance(p),id:p.id,name:p.name})));
