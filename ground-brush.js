import * as T from './three.module.js';
const rand=i=>{const n=43758.31*Math.sin(13.14*i+67.3);return n-Math.floor(n)};
const TAU=Math.PI*2;
let wash;

function ellipse(c,x,y,rx,ry,d,a){
 c.fillStyle=a;c.beginPath();c.ellipse(x,y,rx,ry,d,0,TAU);c.fill();
}

// Pigment, shadows and small curled blades in one tile. The neutral grey
// multiplies by one in the terrain shader. Draw across seams for a clean wrap.
export function grassPaint(){
 if(wash)return wash;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const c=canvas.getContext('2d');
 c.fillStyle='#808080';c.fillRect(0,0,512,512);
 const shades=['#576042aa','#7c9852ab','#d3c58895','#61754b95','#50634294','#adc376ae'];
 for(let i=0;i<84;i++){
  const x=rand(i*37)*512,y=rand(i*43+11)*512,r=18+rand(i)*67;
  const paint=['#19452a55','#bdda5855','#385c3a55','#ede99c55'][i%4];
  for(let dx=-512;dx<=512;dx+=512)for(let dy=-512;dy<=512;dy+=512){
   const cx=x+dx,cy=y+dy;
   if(cx+r<0||cy+r<0||cx-r>512||cy-r>512)continue;
   const g=c.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,paint);g.addColorStop(1,paint.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(cx-r,cy-r,r*2,r*2);
  }
 }
 for(let j=0;j<390;j++){
  const x=12+rand(j*67)*488,y=14+rand(19+j*47)*485;
  const w=rand(j+531);
  if(w<.47)ellipse(c,x,y+2,9,4,-.3,'#29472940');
  for(let i=-1;i<=1;i++){
   const n=j*27+i,reach=3+rand(n+7)*8,angle=i*.65+.32+rand(n)*.26;
   const dx=reach*Math.sin(angle),dy=-reach*Math.cos(angle);
   c.fillStyle=shades[(j+i+1)%shades.length];
   c.beginPath();c.moveTo(x-1+i*2,y);c.quadraticCurveTo(x+dx*.1+i*2,y+dy*.65,x+dx+i*2,y+dy);
   c.quadraticCurveTo(x+dx*.45+2+i*2,y+dy*.5,x+1+i*2,y+.8);c.fill();
  }
 }
 wash=new T.CanvasTexture(canvas);wash.wrapS=wash.wrapT=T.RepeatWrapping;
 return wash;
}

export function beachPaint(c){
 // Broad wind ripples with irregular lengths and pockets of rounded shingle.
 for(let i=0;i<145;i++){
  const n=211*i,x=rand(n)*512,y=rand(n+71)*512,l=14+rand(n+43)*60;
  for(const start of [x,x-512])for(const edge of [0,2.2]){
   c.strokeStyle=edge?'#fff5ce94':'#99704338';
   c.lineWidth=1+rand(n+8)*2;
   c.beginPath();c.moveTo(start,y+edge);c.bezierCurveTo(start+l*.25,y+edge+6,start+l*.65,y+edge-4,start+l,y+edge);c.stroke();
  }
 }
 for(let j=0;j<29;j++){
  const x=23+rand(j+139)*466,y=23+rand(j+99)*466;
  for(let i=0;i<3;i++){
   const px=x+rand(j*61+i)*20,py=y+rand(j*17+i)*13,r=1.4+rand(i+29*j)*3.9;
   ellipse(c,px-1,py+1,r*1.14,r*.83,.41,'#8b644153');
   ellipse(c,px,py,r,r*.72,.41,j%2?'#d9b085':'#c5a889');
   ellipse(c,px+1,py-1,r*.56,r*.35,.41,'#fff0c59f');
  }
 }
}
