// Presets based on portrait cells in the published game's resident-portraits.js.
import {normalizeLook} from './character-look.mjs';
const groups=[
 ['family-v043.jpg',2,1,'Família',[
  ['cidinha','Vó Cidinha','F','bob','none','none','scarf','#d0cdca','#343f68','#52475c','#e7bb32','Original',.97,'glasses'],
  ['batista','Vô Batista','M','swept','moustache','none','vest','#cecbc2','#a6a49a','#59677b','#817e72','Robusto',.99],
 ]],
 ['residents-v043.jpg',4,3,'Vila, lago e Grupo Alforria',[
  ['emerson','Mestre Emerson','M','crop','goatee','none','cord','#3e342f','#f0ede4','#405d83','#f2eddf','Forte'],
  ['bianca','Bianca','F','waves','none','none','cord','#d8a25b','#f3ede5','#335080','#dfb646','Esbelto'],
  ['monica','Mônica','F','waves','none','none','cord','#74422f','#f3ede5','#354d7d','#dfbe50','Classic'],
  ['nico','Thomas','M','spiky','none','none','cord','#744529','#f4eee7','#435c8e','#669252','Esbelto',.72],
  ['dandara','Dandara','F','curls','none','none','cord','#2c211f','#f2ece2','#304d7f','#e3b846','Esbelto',.89,'none','#8c553a'],
  ['davi','Davi','M','crop','none','none','cord','#261e1b','#f2eee7','#405d84','#577ab1','Forte',1.03,'none','#956047'],
  ['helena','Helena','F','crop','none','Turban','apron','#35251d','#758653','#78654a','#cab087','Robusto',.97,'none','#946047','#c67a3f'],
  ['caio','Caio','M','curls','none','Safari','apron','#433124','#bd894e','#5c674c','#697b62','Esbelto',.95,'none','#c99060','#c8a05c'],
  ['cecilia','Cecília','F','sidebraid','none','none','shawl','#cac5bb','#a1809d','#77657a','#b691b0','Robusto',.95],
  ['ravi','Ravi','M','curls','none','none','vest','#36241a','#4b7979','#786856','#bdab87','Esbelto',.94,'none','#bd835d',null,'Binoculo'],
  ['aurora','Aurora','F','waves','none','Safari','apron','#a85836','#e2d7b9','#a16c55','#bf704b','Classic',.96,'none',null,'#c8a874'],
  ['antonio','Seu Antônio','M','crop','moustache','Newsboy','none','#d3d0c8','#63829d','#7d735d','#b6bdba','Esbelto',.98,'none','#87583f','#445176'],
 ]],
 ['residents-v037.jpg',4,2,'Comércio e serviços',[
  ['joana','Joana','F','sidebraid','none','Safari','apron','#673f29','#75845c','#8a7554','#637044','Classic',.97,'none',null,'#bfa572'],
  ['rosa','Rosa','F','waves','none','none','vest','#963e27','#ede0c5','#826268','#87546c','Classic'],
  ['lia','Lia','F','waves','none','none','none','#c18c4c','#7f9aa8','#807866','#d3c9ad','Esbelto',.99,'roundGlasses'],
  ['bento','Bento','M','spiky','stubble','none','none','#503226','#49637a','#70634c','#a68b62','Forte',1.04,'none','#c28d64'],
  ['miguel','Miguel','M','spiky','moustache','none','apron','#563723','#a45842','#60514b','#523d37','Robusto',1.04],
  ['clara','Clara','F','bun','none','none','none','#473025','#657c9c','#737168','#e0cdb1','Esbelto',.97,'none','#a26d4f'],
  ['tome','Tomé','M','swept','full','Newsboy','vest','#b7aea0','#9b623f','#5c594d','#ad864d','Robusto',1.03,'none',null,'#66704d'],
 ]],
 ['residents-extra-v037.jpg',2,2,'Outros moradores',[
  ['celia','Dona Célia','F','bun','none','none','shawl','#c9c2b6','#9786b1','#746684','#e5d1ab','Robusto',.91,'roundGlasses'],
  ['olivia','Olívia','F','sidebraid','none','Bandana','apron','#65412b','#7a865e','#8b795e','#e1cda4','Classic',.98,'none',null,'#d9bb98'],
  ['marina','Marina','F','bob','none','Safari','apron','#714630','#597865','#685d4e','#766958','Classic',.98,'none',null,'#c4a66d'],
  ['dario','Dário','M','curls','full','Mineiro','apron','#654630','#b47d3f','#6d684c','#9d773f','Forte',1.04,'none','#be8d63','#9f8054'],
 ]],
];
export const RESIDENT_GROUPS=groups.map(([file,cols,rows,label,entries])=>({label,residents:entries.map((entry,i)=>{
 const [id,name,face,hair,beard,hat,trim,tone,top,pants,detail,shape,scale=1,glasses='none',skin,hatColor,accessory]=entry;
 return {id,name,portrait:{file,cols,rows,col:i%cols,row:Math.floor(i/cols)},look:normalizeLook({
  face,hair,beard,hat,trim,glasses,shape,scale,outfit:'field',sleeve:['cidinha','batista','rosa','clara','lia','tome','celia','cecilia','dario'].includes(id)?0:.91,accessory,
  colors:{hair:tone,beard:tone,top,pants,detail,skin,hat:hatColor,accessory:'#43575a'},
 })};
})}));
export const RESIDENTS=RESIDENT_GROUPS.flatMap(g=>g.residents);
const byId=new Map(RESIDENTS.map(n=>[n.id,n]));
export function residentLook(id, overrides){const npc=byId.get(id);return npc?normalizeLook(overrides?.[id]??npc.look):null;}
