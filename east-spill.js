// World metres. Continue the reservoir across the edge of the lake tile.
// Both banks, drainage, ground and vehicle clearance use the same sections.
import {channel,level} from './canyon.js';
export const poolLevel=6,crest=7,joinX=48;
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export const reachZ=x=>-104+5*ease((x-10)/18)-1.4*ease((x-40)/8);
export const breadth=x=>x<crest?2.42+1.58*ease((crest-x)/13):2.42+.38*Math.sin((x-crest)*.17)**2;
const confluence=level(channel(joinX,reachZ(joinX)).s);
export const stage=x=>x<=crest?poolLevel+.085:confluence+.04+(joinX-x)*(4.69-confluence-.04)/(joinX-crest);
export const spans=[[2,-104,6.45,6.4],[37,-99,11.9,5.5]];
export const edge=(x,z)=>Math.abs(z-reachZ(x))-breadth(x);
export function clearReach(x,z,r){
 if(x< -8||x>joinX||z< -111||z> -92)return true;
 return edge(x,z)>r+.88||spans.some(([a,b])=>Math.abs(x-a)+r<2.34);
}
export function sculpt(y,x,z,ground,dist){
 if(x< -137||x>51||z> -22)return y;
 // Raise the lake tile with a continuous approach on all four sides.
 if(dist<24)y+=poolLevel*(1-ease(dist/24));
 if(x< -8||x>49||z< -119||z> -84)return y;
 const d=edge(x,z),h=stage(x);
 // Continuous shoulders, including the reach where the former valley floor
 // was below the water line. Leave the central canyon open at the junction.
 const rise=.32*ease((x+8)/3);
 const minBank=h+rise;
 y+=Math.max(0,minBank-y)*(1-ease((d-2)/9))*ease((x+8)/2)*(1-ease((x-42)/4));
 for(const [a,b,height,len] of spans){
  const t=1-ease(Math.max(Math.abs(x-a)-2.55,Math.abs(z-b)-len)/5.3);
  y+=(height-y)*t;
  if(!ground&&Math.abs(x-a)<2.57&&Math.abs(z-b)<len)return height;
 }
 if(d>1.7)return y;
 const bed=h-.58;
 return y+(bed-y)*(1-ease((d+.38)/2.08));
}
