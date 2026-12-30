// World metres. Continue the reservoir across the edge of the lake tile.
// Both banks, drainage, ground and vehicle clearance use the same sections.
import {channel,level} from './canyon.js';
export const poolLevel=6,crest=7,joinX=48;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// The north edge of the stud lies only five metres from the reservoir.
export const studLevel=5.04;
// Constant tangent between two parabolic vertical curves. The verge starts
// outside the paddock (local X 19.5) and stops at the first town pavement.
export function run(t,p){
 t=Math.max(0,Math.min(1,t));
 const u=Math.min(t,1-t);
 const rise=(u<p?u*u/(2*p):u-p/2)/(1-p);
 return t<.5?rise:1-rise;
}
export const townRise=(z,extra=0)=>6*run((-z-23)/(24+extra),.06);
export const westBlend=z=>ease((z+27)/12)*ease((22-z)/16);
export const westDrop=x=>studLevel*run((x+55.45)/18.45,.076);
export const reachZ=x=>-104+5*ease((x-10)/18)-1.4*ease((x-40)/8);
export const breadth=x=>x<crest?2.42+1.58*ease((crest-x)/13):2.42+.38*Math.sin((x-crest)*.17)**2+
 (9.45+.76*Math.sin(x*.42)+.32*Math.cos(x*.83))*ease((x-7)/8)*ease((37-x)/8);
const confluence=level(channel(joinX,reachZ(joinX)).s);
export const stage=x=>x<=crest?poolLevel+.085:confluence+.04+(joinX-x)*(4.69-confluence-.04)/(joinX-crest);
export const spans=[[2,-104,6.45,6.4]];
export const edge=(x,z)=>Math.abs(z-reachZ(x))-breadth(x);
export function clearReach(x,z,r){
 if(x< -8||x>joinX||z< -119-r||z> -84+r)return true;
 return edge(x,z)>r+.88||spans.some(([a,b])=>Math.abs(x-a)+r<2.71);
}
export function sculpt(y,x,z,ground,dist){
 if(x< -137||x>51||z> -22)return y;
 // Raise the lake tile with a continuous approach on all four sides.
 if(dist<24)y+=(poolLevel-y)*(1-ease(dist/24));
 // One continuous civic terrace between the lake and the east bridge.
 // Flat at both municipal buildings, eased into the town to the south.
 if(x>=-38&&x<47&&z< -27&&z> -136){
  const weight=ease((x+38)/16)*(1-ease((x-37)/10))*(1-ease((x-36.6)/7.4)*ease((z+80)/6)*ease((-z-62)/6))*ease((z+136)/17);
  const town=townRise(z,9*ease((x+8)/15));
  const ridge=5.9*ease((x-13)/21)*ease((-z-82)/11);
  const target=town+ridge;
  y+=(target-y)*weight*ease((-z-27)/6);
 }
 if(x< -8||x>49||z< -133||z> -81)return y;
 const d=edge(x,z),h=stage(x);
 const landing=ease((x-33)/3)*(1-ease((x-40)/2))*(1-ease((Math.abs(z+107)-2.65)/2.35));
 // Keep the whole north bypass on a shallow grade up to the stone span.
 const north=run((x-2)/33,.17)*5.9+6;
 const path=-121.5+Math.min(1,Math.max(0,(x-2)/30))*5.5+9*ease((x-32)/7);
 const apron=(1-ease((Math.abs(z-path)-3)/6))*ease((x-2)/3)*(1-ease((x-38)/3));
 y+=(north-y)*apron;
 // Cut back both shoulders of the old bridge. Keep the canyon lip intact.
 const shore=(1-apron)*ease((x-7)/6)*(1-ease((x-32)/5))*(1-ease((d-1)/4));
 y+=(h+.55-y)*shore;
 // Continuous shoulders, including the reach where the former valley floor
 // was below the water line. Leave the central canyon open at the junction.
 const rise=.32*ease((x+8)/3);
 const minBank=h+rise;
 y+=Math.max(0,minBank-y)*(1-ease((d-2)/9))*ease((x+8)/2)*(1-ease((x-42)/4))*ease((z+133)/5)*ease((-81-z)/5);
 for(const [a,b,height,len] of spans){
  const t=(1-ease(Math.max(Math.abs(x-a)-2.92,Math.abs(z-b)-len)/7))*ease((z+119)/6)*ease((-84-z)/6);
  y+=(height-y)*t;
  if(!ground&&Math.abs(x-a)<2.92&&Math.abs(z-b)<len)return height;
 }
 y+=(11.9-y)*landing;
 if(d>1.7)return y;
 const bed=h-.58;
 return y+(bed-y)*(1-ease((d+.38)/2.08));
}
