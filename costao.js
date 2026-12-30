// World metres. The landing and the cut in the rock share this centreline.
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
export const cave={x:138,z:-55,y:.72};
export function cut(x,z){
 if(x<106||x>144||z< -62||z> -29)return null;
 const t=clamp(((x-110)*28-(z+34)*21)/1225);
 const d=Math.hypot(x-110-28*t,z+34+21*t);
 const end=Math.hypot(x-cave.x,z-cave.z);
 const y=cave.y+5.44*(1-smooth(t/.94));
 return {t,d,end,y};
}
export function pathHeight(h,x,z){
 const p=cut(x,z);
 if(!p)return h;
 const weight=smooth((p.t+.01)/.21)*Math.max(1-smooth((p.d-1.43)/2.75),1-smooth((p.end-2.22)/1.66));
 return h+(p.y-h)*weight;
}
export function footway(p,r){
 return p.d+r<=1.29||p.end+r<=2.04;
}
export function closed(p,r,mounted){
 if(p.t<.22)return false;
 if(!mounted&&footway(p,r))return false;
 return p.d<2.12+r||p.end<2.8+r;
}
