// One skinned asset with morphs. Appearance is cosmetic and remains in the existing horse save.
export const HORSE_MANES=Object.freeze([
 {id:'natural',name:'Natural',morph:null,description:'Crina solta, como a da Canela'},
 {id:'longa',name:'Longa',morph:'Crina_longa',description:'Comprida e volumosa'},
 {id:'curta',name:'Curta',morph:'Crina_curta',description:'Aparada, leve e alinhada'},
 {id:'lateral',name:'Lateral',morph:'Crina_lateral',description:'Franja e crina penteadas para um lado'},
 {id:'ericada',name:'Eriçada',morph:'Crina_eriçada',description:'Topete alto e crina levantada'}
].map(Object.freeze));
export const HORSE_COATS=Object.freeze([
 {id:'canela',name:'Canela',body:null,hair:null},
 {id:'palomino',name:'Palomino',body:'#dcaf68',hair:'#f0dab7'},
 {id:'castanho',name:'Castanho',body:'#9f5031',hair:'#47302a'},
 {id:'tordilho',name:'Tordilho',body:'#d6d4cd',hair:'#b9b8b4'},
 {id:'preto',name:'Preto',body:'#343139',hair:'#26232b'}
].map(Object.freeze));
export function horseAppearance(value){return {mane:HORSE_MANES.some(x=>x.id===value?.mane)?value.mane:'natural',coat:HORSE_COATS.some(x=>x.id===value?.coat)?value.coat:'canela'}}
export function horseAppearanceLabel(value){const {mane,coat}=horseAppearance(value);return HORSE_COATS.find(x=>x.id===coat).name+' · crina '+HORSE_MANES.find(x=>x.id===mane).name.toLowerCase()}
export function selectHorseAppearance(horse,values){const prev=horseAppearance(horse?.appearance),next=horseAppearance({...prev,...values});if(!horse)return false;horse.appearance=next;return prev.mane!==next.mane||prev.coat!==next.coat}
export const HARAS_PRESETS=Object.freeze([
 {mane:'natural',coat:'canela'},{mane:'longa',coat:'palomino'},{mane:'curta',coat:'castanho'},{mane:'lateral',coat:'tordilho'},{mane:'ericada',coat:'preto'}
].map(Object.freeze));
