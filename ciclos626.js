// Amostras locais do rig em eixos do mundo, precisão 1/10000.
// "out" e "tmp" pertencem ao ator, sem alocações por quadro.
export function frame(q,tmp,keys,start,count,phase,once=false){
 const u= Math.max(0,Math.min(.999999,phase))*(once?count-1:count);
 const a=Math.floor(u),b=(a+1)%count;
 q.fromArray(keys,4*(start+a)).normalize();
 return q.slerp(tmp.fromArray(keys,4*(start+b)).normalize(),u-a);
}
export function legs(q,tmp,fast,keys,phase,run){
 frame(q,tmp,keys,0,24,phase);
 if(run>0)q.slerp(frame(fast,tmp,keys,24,18,phase),run);
 return q;
}
