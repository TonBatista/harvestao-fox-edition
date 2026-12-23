import * as T from './three.module.js';
export function buildGarage(box){
 const g=new T.Group();
 g.name='Galpão da caminhonete';g.rotation.y=Math.PI/2;g.userData.cameraOcclusionExclude=true;
 const roof=new T.Group();roof.name='Telhado do galpão';roof.userData.cameraOcclusionRoof=true;g.add(roof);
 const wood='#916441';
 // The timber atlas would also tint the corrugated zinc and painted tools.
 const finishes=new Map();
 function metal(parent,color,...dimensions){
  const mesh=box(parent,color,...dimensions);
  if(!finishes.has(color))finishes.set(color,new T.MeshStandardMaterial({color,metalness:.32,roughness:.64}));
  mesh.material=finishes.get(color);
  return mesh;
 }
 for(const a of [-2.44,2.44])for(const b of [-2.14,2.14]){
  box(g,wood,a,1.46,b,.18,2.92,.18);
  box(g,'#988e7e',a,.16,b,.32,.32,.32);
 }
 for(const side of [-1,1]){
  box(g,wood,0,2.83,side*2.14,5.25,.19,.18);
  const sheet=metal(roof,'#879a9d',0,3.22,side*1.27,5.68,.08,2.66);
  sheet.rotation.x=side*.22;
  for(let i=-10;i<=10;i++)metal(roof,'#acbbbd',i*.27,3.27,side*1.27,.045,.055,2.66).rotation.x=side*.22;
 }
 metal(roof,'#596d71',0,3.56,0,5.8,.12,.18);
 const b=-2.06;
 for(const y of [.52,1.03,1.58])box(g,wood,0,y,b,2.4,.09,.4);
 for(const a of [-1.12,1.12])box(g,wood,a,.83,b,.09,1.66,.34);
 for(let i=0;i<5;i++){
  metal(g,i%2?'#a95637':'#577471',i*.41-.83,.73,b,.32,.32,.27);
  box(g,'#c8975c',i*.4-.8,1.28,b,.06,.38,.06);
  metal(g,'#49535b',i*.4-.8,1.46,b,.21,.09,.1);
 }
 return g;
}
