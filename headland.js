import {strand} from './garden-art7.js';
import {capeZ} from './survey7.js';
// Beach-local metres. A single profile drives the visible shore and water exclusions.
export const gate=[9.35,capeZ],returnPoint=[8,capeZ];
export const spine=x=>capeZ+.48*Math.sin(x*.42);
export const width=x=>2.15+.32*Math.cos(x*1.23)+1.15*Math.exp(-((x-11)**2)/5);
export const shorePassages=Array.from({length:27},(_,i)=>{
 const x=i*.5;
 return {x,z:spine(x),w:capeZ===-9?2.6:1.28,d:2*width(x)-(capeZ===-9?.5:1.14),angle:0}
});
export function headlandHeight(x,z){
 if(x< -2||x>14.5||Math.abs(z-spine(x))>width(x)+.3)return 0;
 if(capeZ===-9)return Math.min(1,(x+2)/5)*.22;
 // 10.6 metres of graded ascent, eased into the plateau before the door.
 const t=Math.max(0,Math.min(1,(x+2)/10.6));
 return 2.82*(t-Math.sin(2*Math.PI*t)*.045);
}
export function buildHeadland(k,T){
 const positions=[],colors=[],indices=[];
 const palette=[0x8b8270,0xcdb681,0x899d55,0xa6ae61,0xd3b37c,0xdfc28e,0xa3ac64,0x859858,0xcdb681,0x867c67];
 for(let i=0;i<=(capeZ===-9?66:71);i++){
  const x=i/4-2,h=headlandHeight(Math.min(x,14.5),spine(x)),w=width(x),z=spine(x);
  const cap=Math.min(1,Math.sqrt(Math.max(0,((capeZ===-9?14.5:15.75)-x)/1.55)));
  const sides=[-w-.5,-w-.23,-w,-w+.28,-.72,.72,w-.28,w,w+.23,w+.5];
  sides.forEach((a,j)=>{
   const n=positions.length/3,border=Math.min(j,9-j);
   const high=capeZ!==-9;
   const ledge=high?[0,.39,.79,1,1][border]:1;
   const edge=high&&border<3?Math.sign(a)*(.31*(3-border)+.16*Math.sin(i*.65+j)):0;
   const end=high&&x>14.5?Math.max(0,(15.75-x)/1.25):1;
   positions.push(x,(h*ledge+(border===0?-.47:border===1?-.06:.008))*end-.13*(1-end),z+cap*(a+edge)+.065*Math.sin(i*.91+j));
   const pigment=new T.Color(high&&border<3?[0x67564b,0x917862,0xc09f75][border]:palette[j]);
   if(high)pigment.lerp(new T.Color(0xdac596),Math.max(0,1-(x+2)*(.22+.04*Math.sin(j))));
   colors.push(...pigment.multiplyScalar(.94+.06*Math.sin(i*.73+j)).toArray());
   if(i&&j)indices.push(n-11,n-10,n,n-11,n,n-1);
  });
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
 const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;k.fixed.add(mesh);
 k.onDispose(()=>{g.dispose();m.dispose()});
 if(capeZ!==-9){
  const sites=[];
  for(let i=0;i<25;i++){
   const x=.65+.52*i,s=i%2?1:-1;
   sites.push([x,headlandHeight(x,spine(x))-.085,spine(x)-capeZ+s*(width(x)-.27),.52+.38*Math.sin(i*3.2)**2]);
  }
  strand(k,0,capeZ,sites);
 }
 if(capeZ!==-9){
  // Same chainage on the sand, transition and grade. Broken margins and
  // joints vary, while the two edges of neighbouring stones share a profile.
  const g=new T.BufferGeometry(),p=[],c=[],tex=[],ix=[];
  const rand=i=>.5+.5*Math.sin(i*312.4+Math.cos(i*61));
  const centre=x=>x>=-2?spine(x):spine(-2)+.36*Math.sin((x+2)*.48);
  for(let i=0;i<=108;i++){
   const x=-16+i*.24;
   for(let j=0;j<7;j++){
    const v=j/3-1,z=centre(x)+v*(1.09+.12*Math.sin(x*1.21)+.09*rand(i+j));
    const tint=new T.Color(0xb48e59).lerp(new T.Color(0xdfc995),Math.abs(v)**2).multiplyScalar(.92+.15*rand(i*17+j));
    const n=p.length/3;
    p.push(x,headlandHeight(x,z)+.021-.018*Math.abs(v),z);
    c.push(...tint.toArray());tex.push((x+16)/2,v*.56);
    if(i&&j)ix.push(n-8,n-7,n,n-8,n,n-1);
   }
  }
  for(const [key,array,d] of [['position',p,3],['color',c,3],['uv',tex,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,d));
  g.setIndex(ix);g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
  mat.userData.seasonSurface='path';
  const ribbon=new T.Mesh(g,mat);ribbon.receiveShadow=true;k.fixed.add(ribbon);k.onDispose(()=>{g.dispose();mat.dispose()});
  // Link the south sidewalk of the coastal block to the beach path.
  // The first row sits just beyond the kerb (world Z 10.24).
  for(let i=0;i<9;i++){
   const t=i/8,z=capeZ-4.55+.39*i,x=-6.1+.64*t*t;
   for(let j=-1;j<=1;j++){
    const stone=k.box(k.fixed,rand(i+j)>.55?'#dfbe8e':'#c6a77b',
     x+j*.43,.002,z-.16*j*t,.39+.03*rand(i*9+j),.04,.34+.035*rand(i+j),'stone');
    stone.rotation.y=.36*t+.045*Math.sin(i*3+j);
   }
  }
  for(let i=0;i<66;i++){
   const x=-15.65+i*.385;
   for(let j=-1;j<=1;j++){
    const u=x+(j===0?.17:0),slope=(headlandHeight(u+.19,centre(u))-headlandHeight(u-.19,centre(u)))/.38;
    const f=.58+.42*Math.min(1,Math.abs(x+3.4)/5);
    const z=centre(u)+j*(.52+.045*Math.sin(u*2))+.045*rand(i+j);
    const q=k.box(k.fixed,rand(i+j)>.55?'#e2c290':'#caad81',u,headlandHeight(u,z)+.027,z,(.355+.024*rand(i+1))*f,.044,(.47+.07*rand(i+j))*f,'stone');
    q.rotation.z=Math.atan(slope);q.rotation.y=.09*Math.cos(u*.58)+.07*(rand(i+j)-.5);
   }
   if(i%2===0)for(const side of [-1,1]){
    const z=centre(x)+side*(.84+.24*rand(i+side));
    const pebble=k.box(k.fixed,'#d1b385',x,headlandHeight(x,z)+.021,z,.14+.1*rand(i),.052,.11,'stone');
    pebble.rotation.y=i;
   }
  }
 }
 for(let i=0;i<36;i++){
  const x=.8+i*.38,s=i%2?1:-1,z=spine(x)+s*(width(x)+.16);
  const outcrop=k.rock(x,z,.4+.46*Math.sin(i*8)**2);
  if(capeZ!==-9){
   outcrop.scale.x*=2.35;outcrop.scale.y*=.5+.6*Math.sin(i)**2;
   outcrop.position.y=.76*headlandHeight(x,spine(x));outcrop.scale.y+=.125*headlandHeight(x,spine(x));outcrop.rotation.z=Math.sin(i*2)*.34;
  }
  if(i%3===0&&capeZ===-9)k.plant(x,z-s*.56,.54,0x758541);
 }
 if(capeZ!==-9)for(let i=0;i<19;i++){
  const x=1.1+i*.65,side=i%2?1:-1;
  const outcrop=k.rock(x,spine(x)+side*(width(x)+.47+.36*Math.sin(i*6.6)**2),.54+.57*Math.cos(i*4.3)**2);
  outcrop.scale.z*=1.6;outcrop.scale.y*=.66;const lift=headlandHeight(x,spine(x));
  outcrop.position.y=.17*lift;outcrop.scale.y+=.28*lift;outcrop.scale.z*=1.52;
  outcrop.scale.x*=2.6;
  outcrop.rotation.y=.42*Math.sin(i*31);
  outcrop.rotation.x=.25*Math.sin(i);
 }
 for(let i=-3;i<=3;i++){
  const rock=capeZ===-9?k.rock(14.3,capeZ+i*.62,.84):
    k.rock(15.16-.09*Math.abs(i),capeZ+i*.47-.16,.84);
  if(capeZ!==-9){
   rock.position.y=1.15;
   rock.scale.set(.82,1.44+.23*Math.cos(i*4),.68);
  }
 }
 k.sign(-2,capeZ-1.6,'Farol');
}
