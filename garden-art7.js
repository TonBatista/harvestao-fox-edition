import {foliage,streetTree} from './botanical.js';
import * as T from './three.module.js';

// Low-poly painted crowns, shrubs and flowering groundcover. A single shared
// vertex-colour material lets the normal world baker batch by visible tile.
const leaves=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
const unit=new T.IcosahedronGeometry(1,0).attributes.position;
const rnd=i=>{const v=Math.sin(i*12.97+6.8)*43758;return v-Math.floor(v)};
const palette=[
 ['#806590','#b681b3','#e5b1d6'],['#b3732f','#eba63a','#ffdb76'],
 ['#446038','#75a24c','#b8c96a'],['#964a56','#df7472','#ffb399'],
 ['#345d47','#569755','#9bbd62']
];
function paint(k,x,z,h=0){
 const p=[],colors=[],normals=[];
 let seed=x*41+z*73;
 function tuft(u,y,v,w,b,d,c){
  const tint=new T.Color(c),a=seed++*.81,cs=Math.cos(a),sn=Math.sin(a);
  for(let i=0;i<unit.count;i++){
   const X=unit.getX(i),Y=unit.getY(i),Z=unit.getZ(i);
   const q=.89+.22*rnd(seed+X*4+Y*2+Z*7);
   p.push(u+w*q*(X*cs-Z*sn),y+Y*q*b,v+d*q*(Z*cs+X*sn));
   normals.push(X*cs-Z*sn,Y,Z*cs+X*sn);
   const m=.86+.30*Y+.13*rnd(seed+Math.floor(i/3));
   colors.push(tint.r*m,tint.g*m,tint.b*m);
  }
 }
 function finish(){
  if(!p.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  const obj=new T.Mesh(g,leaves);obj.position.set(x,h,z);
  obj.receiveShadow=true;k.fixed.add(obj);
 }
 return {tuft,finish};
}
let shade;
export function shadow(k,x,z,w,d,y=.065){
 if(!shade){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(44,30,17,.53)');gradient.addColorStop(.52,'rgba(52,38,25,.29)');gradient.addColorStop(1,'rgba(62,48,24,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  shade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 }
 const mesh=new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),shade);
 mesh.position.set(x,y,z);mesh.userData.absoluteSurface=true;k.fixed.add(mesh);
}
const models=new Map();
let canopyShade;
function shadeOfTree(k,x,z,s,y){
 if(!canopyShade){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');
  for(let i=0;i<42;i++){
   const a=i*2.399,r=38*Math.sqrt(i/42),u=64+Math.cos(a)*r,v=64+Math.sin(a)*r*.81;
   const g=ctx.createRadialGradient(u,v,1,u,v,13+9*rnd(i+9));
   g.addColorStop(0,'rgba(28,48,29,.20)');g.addColorStop(1,'rgba(24,36,21,0)');
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  canopyShade=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 }
 const o=new T.Mesh(new T.PlaneGeometry(5.4*s,4.2*s).rotateX(-Math.PI/2),canopyShade);
 o.position.set(x-.68*s,y,z+.51*s);o.userData.absoluteSurface=true;k.fixed.add(o);
}
export function blossom(k,x,z,s,kind=2,h=0){
 if(!models.has(kind))models.set(kind,streetTree(kind));
 const {limbs,geometry}=models.get(kind);
 const g=new T.Group();g.position.set(x,h,z);g.rotation.y=x+z*3;g.scale.setScalar(s);k.fixed.add(g);
 for(const [a,b,r] of limbs)k.beam(g,'#644329',a,b,r,'bark');
 const crown=new T.Mesh(geometry,foliage("ramagem"));crown.castShadow=crown.receiveShadow=true;g.add(crown);
 shadeOfTree(k,x,z,s,h+.098);
 shadow(k,x,z,1.3*s,1.23*s,h+.066);
}
export function border(k,x,z,edge,index,h=0){
 const {tuft,finish}=paint(k,x,z,h);
 const colours=['#ffcc65','#f79f97','#eee0c5','#ed634a','#c897e3'];
 for(let i=0;i<edge.length;i++){
  const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length];
  const count=Math.ceil(Math.hypot(a-u,b-v)/.71);
  for(let j=0;j<count;j++){
   const t=(j+.5)/count,dx=(a-x+(u-a)*t)*.81,dz=(b-z+(v-b)*t)*.81;
   const n=i*56+j+index*131,r=.24+rnd(n)*.23;
   tuft(dx,.14,dz,r,.26+r*.4,r,['#4b7837','#729640','#647f37'][n%3]);
   if(n%3!==1)for(let m=0;m<3;m++)
    tuft(dx+.18*Math.cos(m*2),.38+r*.23+.09*rnd(n+m),dz+.16*Math.sin(m*2),.103,.095,.105,colours[(index+Math.floor(i/3))%5]);
  }
 }
 finish();
}
export function seat(k,x,z,side,cross=false){
 const part=(color,u,y,v,w,h,d,mat='wood')=>cross
  ?k.box(k.fixed,color,x+v,y,z+u,d,h,w,mat)
  :k.box(k.fixed,color,x+u,y,z+v,w,h,d,mat);
 for(const v of [-.81,.81]){
  for(const u of [-.19,.19])part('#35453c',u,.25,v,.08,.46,.09,'metal');
  part('#35453c',0,.43,v,.55,.075,.09,'metal');
  part('#35453c',side*.25,.74,v,.06,.68,.07,'metal');
  part('#87502a',0,.71,v,.53,.055,.08);
  part('#35453c',-side*.2,.57,v,.05,.27,.06,'metal');
 }
 for(let j=-1;j<=1;j++){
  part(j?'#ad6032':'#c37a3e',j*.17,.5,0,.155,.07,2.06);
  part(j?'#bf753c':'#ab5a2e',side*.25,.85+j*.14,0,.075,.115,2.06);
 }
 k.solid(x,z,cross?2.06:.63,cross?.63:2.06);
}
export function yard(k,x,z,s=1,h=0){
 const {tuft,finish}=paint(k,x,z,h);
 for(let i=0;i<9;i++){
  const dx=(i-4)*.35*s,dz=Math.sin(i*2)*.12;
  tuft(dx,.28*s,dz,.41*s,(.42+.22*rnd(i+x))*s,.44*s,i%2?'#587b3d':'#739344');
  if(i%3)tuft(dx,.79*s,dz,.12*s,.12*s,.14*s,i%2?'#ffc667':'#ec8461');
 }
 finish();shadow(k,x,z,4.7*s,1.7*s,h+.065);
}

// Small accents are combined by shore section, without per-stone objects.
export function strand(k,x,z,points){
 const {tuft,finish}=paint(k,x,z);
 for(const [u,h,v,r] of points){
  for(let j=0;j<6;j++){
   const f=j+u*31+v*13,a=u+(rnd(f+4)-.5)*r*2,b=v+(rnd(f+9)-.5)*r;
   const w=r*(.17+.57*rnd(f)**2);
   tuft(a,h+.04,b,w,.65*w,w*.8,['#7c6757','#726858','#aa9581'][j%3]);
   if(j===1||j===4)for(let i=0;i<4;i++)
    tuft(a+i*.083,h+.13,b+.09*Math.sin(i),.08,.16+rnd(f+i)*.23,.08,i%2?'#758339':'#97ac57');
  }
 }
 finish();
}
export function shrubbery(k,x,z,h){
 const {tuft,finish}=paint(k,x,z,h);
 for(let i=0;i<19;i++){
  const a=i*2.4,d=Math.sqrt(i)*.31,w=.27+.32*rnd(x+i);
  tuft(Math.sin(a)*d,.2+w*.4,Math.cos(a)*d*.63,w,w*(1.45-d*.62),w,i%3?'#557647':'#94a350');
 }
 finish();shadow(k,x,z,4.5,2.7,h+.069);
}

// Follow actual lane edges. Keep the entrance apron, junctions and turns clear.
export function civicVerges(k,cx,cz,clearance,height){
 const h=height(cx,cz),{tuft,finish}=paint(k,cx,cz,h);
 for(let i=-13;i<=13;i++)for(let j=0;j<15;j++){
  const u=i*.78+.42*rnd(i+j*23),v=2+j*.67+.32*rnd(j+i*11);
  if(Math.abs(u)<4.75&&v<5.48)continue;
  const x=cx+u,z=cz+v,d=clearance(x,z);
  if(d<.43||d>3.6)continue;
  const y=height(x,z)-h;
  if(Math.abs(y)>1.2)continue;
  const seed=i*103+j*17+cx,clump=Math.cos(x*.67+z*.21)+Math.sin(v*.94-u*.37);
  if(d>1&&clump>.45){
   const r=.35+rnd(seed)*.35;
   tuft(u,y+.14,v,r,.32*r+.11,r*.79,'#63834a');
   for(let n=0;n<4;n++)tuft(u+r*(rnd(seed+n)-.5),y+.31,v+.4*(rnd(seed-n)-.5),r*.55,.17+.25*rnd(seed+12+n),r*.52,n%3?'#789943':'#a7ae52');
  }else if(d<1.05||rnd(seed)>.66){
   for(let a=0;a<5;a++)tuft(u+.13*a-.24,y+.04,v+.13*Math.sin(seed+a),.08,.08+rnd(seed+a)*.15,.075,a%2?'#95a04a':'#aabb62');
   if(rnd(seed)>.74)tuft(u,y+.14,v,.074,.084,.072,'#ffbb46');
  }
 }
 finish();
}
