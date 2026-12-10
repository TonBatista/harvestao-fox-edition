import * as T from './three.module.js';
const f=n=>{let x=Math.sin(n*291.137+19.7)*19541.054;return x-Math.floor(x);};
const flourishes=['#759a5c','#82a360','#a2aa67','#547753','#87a866'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.91,vertexColors:true}));
const rockMat=['#ac9d82','#b5afa2','#8f988e'].map(color=>new T.MeshStandardMaterial({color,roughness:1}));
const flowerMat=['#fff8e0','#eeb6b3','#f4dd94'].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.88}));
function leaves(seed,small){
 const v=[],idx=[],col=[],tint=new T.Color();
 for(let i=0;i<(small?6:11);i++){
  const a=f(i+seed)*Math.PI*2,X=Math.cos(a),Z=Math.sin(a),h=(small?.085:.15)+f(i*8+seed)*.09,w=(.008+f(i*11+seed)*.021)*(small?.8:1),d=.045+f(i*21+seed)*.111,b=v.length/3;
  for(let j=0;j<4;j++){
   const l=j/3,reach=l*l*d,start=(i%4)*.024,half=(1-l**1.12)*w*.64;
   const level=.44+.49*l+.07*f(seed+i*3),cool=.86+.14*f(i+9);
   tint.setRGB(level*cool,level,level*(.90+.1*cool));
   for(let k=0;k<2;k++)col.push(tint.r,tint.g,tint.b);
   v.push((reach+start)*X+half*Z,h*(l*(1.45-.45*l)),(reach+start)*Z-half*X);
   v.push((reach+start)*X-half*Z,h*(l*(1.45-.45*l)),(reach+start)*Z+half*X);
   if(j){const at=b+(j-1)*2;idx.push(at,at+1,at+2,at+1,at+3,at+2)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const variants=Array.from({length:4},(_,i)=>leaves(68+i*301,!!(i%2)));
const pebble=new T.IcosahedronGeometry(1,1);
const bloomCore=new T.SphereGeometry(1,7,4);
const pollen=new T.MeshStandardMaterial({color:'#e3a84d',roughness:.9});
const blossom=(()=>{
 const verts=[],face=[];
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,dx=Math.cos(a),dz=Math.sin(a),start=verts.length/3;
  verts.push(0,.03,0);
  for(const [u,v,y] of [[.34,-.28,.045],[.71,-.30,.15],[.96,-.17,.22],[1,.02,.29],[.86,.24,.20],[.58,.31,.14],[.33,.26,.04]])
   verts.push(u*dx-v*dz,y,u*dz+v*dx);
  for(let i=1;i<7;i++)face.push(start,start+i,start+i+1);
 }
 const shape=new T.BufferGeometry();shape.setAttribute('position',new T.Float32BufferAttribute(verts,3));shape.setIndex(face);shape.computeVertexNormals();return shape;
})();
const flowerLeaves=leaves(605,true);
function add(g,geometry,material,x,y,z,sx,sy,sz,a){
 const p=new T.Mesh(geometry,material);p.position.set(x,y,z);p.rotation.y=a;p.scale.set(sx,sy,sz);
 p.castShadow=false;p.receiveShadow=true;g.add(p);return p;
}
// Garden borders follow the editable house pose. They are art only and never occupy saved crops.
export function courtyardVerge(x,z,house){
 if(!house)return 0;
 const a=house.angle||0,c=Math.cos(a),n=Math.sin(a),dx=x-house.x,dz=z-house.z;
 const u=c*dx-n*dz,v=n*dx+c*dz;
 if(Math.abs(u)<2.7&&v>-2.2&&v<2.1)return 0;
 const mound=(xx,zz,rx,rz)=>Math.exp(-((u-xx)**2/rx**2+(v-zz)**2/rz**2));
 return Math.min(1,mound(-4.3,3.1,2.15,2.55)*.88+mound(5.3,2.35,2.46,2.15)*.96+mound(2.9,7.2,2.6,2)*.87+mound(-4.1,7.5,3.3,1.65)*.61);
}
export function paintPlotMicroScenery(g,p,x,z,cover=0,verge=0){
 if(p.tilled||p.crop||p.obstacle||cover>.42)return 0;
 const seed=p.x*352.18+p.z*649.12;
 // Dense patches on the banks, low grass where the player works, and a clean curved lane.
 const bank=.5+.26*Math.sin(x*.39+z*.49)+.18*Math.cos(z*.63-x*.19);
 const path=1-T.MathUtils.smoothstep(Math.abs(z-1.1-1.34*Math.sin(x*.287)),.48,1.66);
 const lush=Math.max(T.MathUtils.smoothstep(bank,.14,.81),verge)*(1-.89*path)*(1-cover*.80);
 if(f(seed)>.50+lush*.49+verge*.47)return 0;
 let count=0;
 if(lush>.36 && f(seed+79)<.83){
  for(let k=0;k<(lush>.68?2:1);k++){
   const fs=seed+10+k*37,tx=x+(f(fs+9)-.5)*.89,tz=z+(f(fs+1)-.5)*.89;
   add(g,variants[(k+p.z)%4],flourishes[(k+p.x+p.z)%5],tx,.051,tz,.65,.36+.30*f(fs),.67,fs);count++;
  }
 }
 for(let i=0;i<2+Math.floor(lush*4.3+f(seed+48)*1.4+verge*4.5)&&count<17;i++){
  const q=seed+i*17.65,u=x+(f(q+2)-.5)*1.04,v=z+(f(q+6)-.5)*1.04;
  if(lush>.23&&f(q+8)>.12){
   const size=(.62+.83*f(q+9))*(.73+.68*lush+.20*verge);
   add(g,variants[(i+p.x)%4],flourishes[Math.floor(f(q+12)*5)],u,.049,v,size*(.8+.35*verge),size,size*(.8+.35*verge),q);count++;
   if(lush>.47&&(i===1||verge>.45&&i===4)&&f(q+1)>.29){
    const color=flowerMat[(p.x+p.z)%3];
    for(let k=0;k<1+Math.floor(f(q+21)*3)&&count<=14;k++){
     const a=(k+q)*2.399,r=.045+.063*k,vx=u+Math.cos(a)*r,vz=v+Math.sin(a)*r,h=.096+.082*f(q+k+5),w=.042+.022*f(q+k+8);
     add(g,flowerLeaves,flourishes[3],vx,.049,vz,.5,h/.115,.5,a);
     const b=add(g,blossom,color,vx,.049+h,vz,w,w,w,a);b.rotation.x=.16*Math.sin(a);b.rotation.z=.18*Math.cos(a);
     add(g,bloomCore,pollen,vx,.056+h,vz,w*.23,w*.13,w*.23,a);count+=3;
    }
   }
  }else if(f(q+6)>.36){
   const a=.019+.056*f(q+3);add(g,pebble,rockMat[(i+p.z)%3],u,.048+a*.23,v,a,a*.44,a*.70,q);count++;
  }
 }
 return count;
}
