import {frontage,platforms,shores} from './waterfront.js';
import {banks,inBasin} from './morelli.js';
import {blossom} from './garden-art7.js';

// The low cedar porch belongs to the cottage, independent of rotations
// of the dry building within the cultivated part of the property.
export function buildPorch(k,id,p){
 const pieces=platforms(id,p);
 if(!pieces.length)return;
 const {point,rect}=frontage(id),f=k.fixed;
 function timber(color,u,y,v,w,h,d){
  const b=rect(u,v,w,d);
  return k.box(f,color,b.x,y,b.z,b.w,h,b.d,'wood');
 }
 function post(u,v,tall=false){
  const [x,z]=point(u,v);
  k.cyl(f,'#745136',x,tall?1:.1,z,.089,tall?2.86:1.23,'wood');
  if(!tall)k.cyl(f,'#dfbd82',x,.72,z,.1,.09,'wood');
  k.roundSolid(x,z,.096);
 }
 for(let i=0;i<12;i++)timber(i%3?'#ba8750':'#d29f66',0,.182,-1.225+.25*i,5.2,.156,.24);
 for(const s of [-1,1]){
  post(s*2.46,-1.16,true);post(s*2.46,1.44,true);
  for(const y of [.5,.88])timber('#e0b786',s*2.46,y,.13,.1,.1,2.67);
  timber('#98603f',s*2.46,2.32,.1,.16,.18,3.36);
  timber('#faf0c2',0,2.32,.1+s*1.41,5.33,.19,.14);
  for(let i=0;i<6;i++){
   const tile=timber(i%3?'#ab4e32':'#c16b45',0,2.99-i*.095,.10+s*(i+.5)*.305,5.68,.155,.355);
   if(shores[id].west)tile.rotation.z=-s*.3;
   else tile.rotation.x=-s*.3;
  }
  for(let j=-8;j<=8;j++){
   const a=point(j*.32,.1),b=point(j*.32,.1+s*1.85);
   k.beam(f,j%3?'#ce7b50':'#b45e3e',[a[0],3.11,a[1]],[b[0],2.54,b[1]],.046,'wood');
  }
  for(let j=0;j<6;j++)timber('#e8c38b',s*2.46,.68,-.96+.42*j,.056,.43,.056);
  timber('#784328',s*2.46,.18,.08,.14,.17,3.32);
 }
 timber('#814b34',0,3.08,.1,5.83,.17,.19);
 if(pieces.length===2){
  for(let i=0;i<11;i++)timber(i%3?'#ad784b':'#cb965a',p.pier,.18,1.77+i*.25,1.94,.16,.241);
  for(const u of [-.91,.91])for(const v of [2.1,4.22])post(p.pier+u,v);
 }
}

// Pick deterministic groups on both banks. Never plant across access
// strips, former deeds, the waterworks, house approaches or either outlet.
export function shoreGroves(k,lots,legacy){
 const planted=[];
 function plant(x,z,i){
  if((z< -24&&Math.abs(x-19.5)<2.5)||inBasin(x,z,legacy,.51)||(x>41&&Math.abs(z+5)<8)||x>47||x< -20||Math.abs(z-20.5)<1.65||
   (x>11.6&&x<21.44&&z>3)||Math.abs(z+23.5)<1.95||
   (z<0&&x<20&&z> -20.9)||Math.abs(x)<2.2||
   lots.some(l=>Math.abs(x-l.x)<12.65&&Math.abs(z-l.z)<13.45)||
   Object.values(shores).some(a=>Math.hypot(x-a.edge[0],z-a.edge[1])<3.65)||
   k.colliders.some(b=>!b.passages&&Math.abs(x-b.x)<(b.w/2||b.r||.2)+1.18&&Math.abs(z-b.z)<(b.d/2||b.r||.2)+1.18)||
   planted.some(([a,b])=>Math.hypot(x-a,z-b)<1.7))return;
  const s=.84+.68*Math.sin(i*13.64)**2;
  blossom(k,x,z,s,i%5);k.roundSolid(x,z,.23*s);
  planted.push([x,z]);
 }
 for(let i=0;i<190;i++){
  const x=-17+62*((i*.61803399)%1),edge=banks(x,legacy);
  const d=1.18+3.56*Math.sin(i*3.41)**2;
  plant(x,edge[1]+d,i);plant(x,edge[0]-d,i+3);
 }
 for(let i=0;i<90;i++)plant(-19+38*((i*.61803399)%1),-22-5*Math.sin(i*2.27)**2,i);
 for(let i=0;i<58;i++)plant(-16+29*((i*.61803399)%1),-28-5*Math.sin(i*3.51)**2,i+4);
 for(let i=0;i<210;i++){
  const x=21.8+25.2*((i*.61803399)%1);
  plant(x,-26-7*Math.sin(i*4.15)**2,i);
 }
 // Low canopy along the narrow south bank, outside the right-of-way.
 for(let i=0;i<92;i++){
  const x=-17+62*((i*.61803399)%1);
  plant(x,banks(x,legacy)[1]+.96,i);
 }
 return planted;
}
