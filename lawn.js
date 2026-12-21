// Meio metro por célula. Só persistimos as células ainda em recuperação.
export const lawnKey=(x,z)=>(Math.floor(z*2)+64)*128+Math.floor(x*2)+64;
export function growLawn(s){
 const wet=s.weather==='rain';
 s.sunnyDays=wet?0:Math.min(5,(s.sunnyDays||0)+1);
 const growth=wet?4:s.sunnyDays>=5?1:2;
 for(const [id,left] of Object.entries(s.lawnCuts||{})){
  if(left>growth&&left<=8)s.lawnCuts[id]=left-growth;
  else delete s.lawnCuts[id];
 }
}
export function mow(s,cells,x,z,r,paint){
 if(s.region!=='farm'||s.season===3)return false;
 let changed=false;
 for(let u=Math.floor((x-r)*2);u<=Math.floor((x+r)*2);u++)
 for(let v=Math.floor((z-r)*2);v<=Math.floor((z+r)*2);v++){
  const a=u/2+.25,b=v/2+.25,id=lawnKey(a,b);
  if(Math.hypot(x-a,z-b)>r||!cells.has(id)||s.lawnCuts?.[id]===8)continue;
  (s.lawnCuts??={})[id]=8;
  paint(id);changed=true;
 }
 return changed;
}
