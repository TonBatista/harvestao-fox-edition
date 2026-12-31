// Curvas exclusivamente visuais. Nenhuma escrita no inventário ou no relógio.
export function socialMotion(kind,t){
 if(!(t>0&&t<1))return null;
 const w=Math.sin(Math.PI*t)**2, beat=Math.sin(4*Math.PI*t)*w;
 switch(kind){
 case 'pet':return {right:-1.14*w+.20*beat,left:-.33*w,bow:.35*w,roll:.08*beat,flex:.34*w};
 case 'feed':return {right:-1.08*w,left:-.85*w,bow:.46*w,roll:-.12*w,flex:.25*w};
 case 'whistle':return {right:-.94*w,left:-.17*w,bow:-.08*w,roll:.13*w,flex:1.56*w};
 case 'level':return {right:-2.62*w,left:-2.5*w,bow:-.11*w,roll:.14*beat,flex:.31*w};
 }
 return null;
}
