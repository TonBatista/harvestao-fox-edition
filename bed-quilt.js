import * as T from './three.module.js';

const NX=48,NZ=96,W=1.155,FOOT=1.53,L=2.175,STRIDE=NX+1,N=STRIDE*(NZ+1);
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const soft=t=>{t=clamp(t);return t*t*(3-2*t)};
const sq=x=>x*x;
const PI=Math.PI;

// A cut of cotton, with a woven edge, running stitches and a turned cuff.
// UVs stay with the pattern as the fabric winds around itself.
function linen(){
 const c=document.createElement('canvas');c.width=c.height=512;
 const g=c.getContext('2d');
 g.fillStyle='#98759c';g.fillRect(0,0,512,512);
 for(let i=-6;i<7;i++)for(const sign of [-1,1]){
  const line=()=>{g.beginPath();g.moveTo(i*96,0);g.lineTo(i*96+512*sign,512)};
  g.setLineDash([]);line();g.lineWidth=4;g.strokeStyle='#50234827';g.stroke();
  g.setLineDash([4,5]);line();g.lineWidth=1.6;g.strokeStyle='#fce2c49c';g.stroke();
 }
 g.setLineDash([]);
 for(let y=48;y<506;y+=96)for(let x=96;x<512;x+=96){
  g.fillStyle='#f3cba6';
  for(let k=0;k<4;k++){
   const a=PI*(.25+k*.5);g.beginPath();g.ellipse(x+4*Math.cos(a),y+4*Math.sin(a),3.8,1.9,a,0,2*PI);g.fill();
  }
 }
 g.fillStyle='#dbb6ba';g.fillRect(0,0,512,40);
 for(const [w,color] of [[9,'#724969'],[5,'#e3c2a8']]){
  g.lineWidth=w;g.strokeStyle=color;g.strokeRect(w*.5,w*.5,512-w,512-w);
  g.beginPath();g.moveTo(0,41);g.lineTo(512,41);g.stroke();
 }
 g.setLineDash([4,4]);g.lineWidth=1.6;g.strokeStyle='#fff2d6';g.strokeRect(13,12,486,487);
 for(let i=0;i<512;i+=2){g.fillStyle='#fff2dc0a';g.fillRect(0,i,512,1);g.fillRect(i,0,1,512)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}

// Sample the dressed avatar once at pillow contact, including its current
// skinned pose. Bridge the hollows between boots, knees, sleeves and chest
// with a bounded slope, then relax the field. No physics solver per frame.
function silhouette(mesh,farmer,height){
 mesh.updateWorldMatrix(true,false);
 // Attached skins refresh their inverse bind in updateMatrixWorld only.
 // The first frame after a room rebuild has no previous draw to rely on.
 farmer.updateWorldMatrix(true,false);farmer.updateMatrixWorld(true);
 const inverse=mesh.matrixWorld.clone().invert(),local=new T.Matrix4(),p=new T.Vector3();
 height.fill(0);
 let samples=0;
 farmer.traverseVisible(o=>{
  if(!o.isSkinnedMesh)return;
  local.multiplyMatrices(inverse,o.matrixWorld);
  const count=o.geometry.attributes.position.count;
  for(let k=0;k<count;k++){
   o.getVertexPosition(k,p).applyMatrix4(local);
   if(p.z<FOOT-L+.02||p.z>FOOT+.02||Math.abs(p.x)>.90||p.y<.736)continue;
   samples++;
   const x=Math.round((p.x/W+1)*NX*.5),z=clamp(Math.round((FOOT-p.z)*NZ/L),0,NZ);
   const i=z*STRIDE+x;height[i]=Math.max(height[i],p.y-.735+.040);
  }
 });
 if(!samples)return false;
 const dx=W*2/NX*.86,dz=L/NZ*.94;
 for(let j=0;j<=NZ;j++){
  const b=j*STRIDE;
  for(let i=b+1;i<=b+NX;i++)height[i]=Math.max(height[i],height[i-1]-dx);
  for(let i=b+NX-1;i>=b;i--)height[i]=Math.max(height[i],height[i+1]-dx);
 }
 for(let i=STRIDE;i<N;i++)height[i]=Math.max(height[i],height[i-STRIDE]-dz);
 for(let i=N-STRIDE-1;i>=0;i--)height[i]=Math.max(height[i],height[i+STRIDE]-dz);
 const tmp=new Float32Array(N),envelope=height.slice();
 for(let pass=0;pass<3;pass++){
  for(let i=1;i<N-1;i++)tmp[i]=.25*(height[i-1]+height[i+1]+2*height[i]);
  for(let i=STRIDE;i<N;i++)height[i]=.25*(tmp[i-STRIDE]+tmp[Math.min(N-1,i+STRIDE)]+2*tmp[i]);
 }
 // Relax the surrounding cloth, but never smooth below its sampled volume.
 for(let i=0;i<N;i++)height[i]=Math.max(height[i],envelope[i]);
 return true;
}

// A soft piped pillow. Store its relaxed shape once and ease the centre
// down onto the mattress as the head lands.
export function makePillow(){
 const geo=new T.SphereGeometry(1,48,24);
 const p=geo.attributes.position,c=new T.BufferAttribute(new Float32Array(p.count*3),3);
 const compress=new Float32Array(p.count);
 const rounded=v=>Math.sign(v)*Math.pow(Math.abs(v),.51);
 for(let i=0;i<p.count;i++){
  const h=p.getY(i),seam=1-soft(Math.abs(h)*7.6);
  const x=.85*rounded(p.getX(i))*(1+.026*seam),z=.345*rounded(p.getZ(i))*(1+.048*seam);
  const a=Math.exp(-sq(x/.38)-sq((z-.06)/.245));
  p.setXYZ(i,x,.145*rounded(h)*(1-.09*a)+.009*Math.cos(x*9)*h,z);
  const tone=.95+.05*h-.19*seam;
  c.setXYZ(i,tone,tone,tone);compress[i]=a*Math.max(h,0);
 }
 geo.setAttribute('color',c);geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:'#f8e4c8',roughness:.96,vertexColors:true});
 mat.userData.regionOwned=true;
 const pillow=new T.Mesh(geo,mat);pillow.name='fox-sleep-pillow';
 pillow.receiveShadow=pillow.castShadow=true;
 pillow.position.set(0,.865,-1.103);
 const rest=p.array.slice(),tints=c.array.slice();let prev=0;
 pillow.userData.press=weight=>{
  if(weight===prev)return;prev=weight;
  for(let i=0;i<p.count;i++){
   p.setY(i,rest[3*i+1]-.068*compress[i]*weight);
   const occlusion=tints[3*i]-.23*compress[i]*weight;
   c.setXYZ(i,occlusion,occlusion,occlusion);
  }
  c.needsUpdate=p.needsUpdate=true;geo.computeVertexNormals();
 };
 return pillow;
}

// A small soft contact shadow under the seat. It is clipped by the
// mattress outline and costs no shadow-map refresh when the camera rests.
export function makeContact(){
 const geo=new T.PlaneGeometry(2,2.27,24,30);geo.rotateX(-PI/2);
 const pos=geo.attributes.position,rgba=new T.BufferAttribute(new Float32Array(pos.count*4),4);
 geo.setAttribute('color',rgba);
 const mat=new T.MeshBasicMaterial({color:'#513043',transparent:true,vertexColors:true,depthWrite:false});
 mat.userData.regionOwned=true;
 const shade=new T.Mesh(geo,mat);shade.position.set(0,.739,.34);
 shade.name='fox-bed-contact';shade.visible=false;
 shade.userData.shade=({contact,px,pz,lie,cover,settle})=>{
  shade.visible=contact>.001&&settle<1;
  if(!shade.visible)return;
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i)+.34;
   const edge=soft((1-Math.abs(x))*15)*soft((z+.79)*12);
   const seat=Math.exp(-sq((x-px)/.325)-sq((z-pz)/(.21+.41*lie)));
   const feet=lie*Math.exp(-sq(x/.29)-sq((z-.13)/.18));
   rgba.setXYZW(i,1,1,1,edge*contact*(1-cover)*(.48*seat+.225*feet));
  }
  rgba.needsUpdate=true;
 };
 return shade;
}

export function makeQuilt(){
 const geo=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage);
 const uv=new T.BufferAttribute(new Float32Array(N*2),2),idx=[],puff=new Float32Array(N),rest=new Float32Array(N);
 const heights=new Float32Array(N);
 for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){
  const k=j*STRIDE+i,u=i/NX,v=j/NZ,x=(2*u-1)*W;
  uv.setXY(k,u,v);
  if(i<NX&&j<NZ)idx.push(k,k+1,k+STRIDE,k+1,k+STRIDE+1,k+STRIDE);
  const diamond=Math.cos((u+v)*PI*512/96)*Math.cos((u-v)*PI*512/96);
  const cuff=Math.exp(-sq((v-.962)*24));
  puff[k]=.016*(1-Math.abs(diamond))+.028*cuff+.009*Math.cos(x*17+v*5)*Math.sin(v*11+x*4);
  rest[k]=.014*Math.sin(x*13+v*4)+.008*Math.sin(x*24-v*7);
 }
 geo.setAttribute('position',xyz);geo.setAttribute('uv',uv);geo.setIndex(idx);
 const map=linen(),mat=new T.MeshStandardMaterial({map,roughness:.97,side:T.DoubleSide});
 const mesh=new T.Mesh(geo,mat);mesh.name='fox-sleep-quilt';mesh.castShadow=mesh.receiveShadow=true;
 mat.userData.regionOwned=true;
 let measured=false,prev='';
 mesh.userData.drape=(amount,body,settle,time,farmer)=>{
  if(body===0){measured=false;heights.fill(0);}
  // Both avatar systems (atelier and modular player) supply visible skinned
  // clothing. The name of the old atelier is not a requirement for draping.
  // Retry when the visible asset has not finished loading or the bed was rebuilt.
  if(body>=.999&&!measured&&farmer){
   measured=silhouette(mesh,farmer,heights);
   if(measured)prev='';
  }
  const key=amount+'|'+body+'|'+settle+'|'+(body?time:0);
  if(key===prev)return;prev=key;
  // The leading edge follows an inward spiral, unrolling from the feet.
  // A small lag across the width keeps the fold from moving like a bar.
  const wave=Math.sin(PI*amount),breath=Math.sin(time*2.05)*.009*settle;
  for(let i=0;i<=NX;i++){
   const x=(2*i/NX-1)*W,ax=Math.abs(x),side=soft((ax-.96)/.195);
   const front=amount+.014*wave*Math.sin(5*x+.8)+.012*(1-amount);
   const roll=.136-.045*amount;
   for(let j=0;j<=NZ;j++){
    const k=j*STRIDE+i,v=j/NZ,extra=L*Math.max(0,v-front);
    const theta=extra/(roll-.012*extra),r=roll-.020*extra;
    const z=FOOT-L*Math.min(v,front)-r*Math.sin(theta);
    const rise=roll-r*Math.cos(theta);
    const row=clamp((FOOT-z)*NZ/L,0,NZ-.0001),lo=Math.floor(row)*STRIDE+i;
    const form=heights[lo]+(heights[lo+STRIDE]-heights[lo])*(row%1);
    const edge=soft((v-.91)/.09);
    const chest=soft((.18-z)/.55)*soft((.54-ax)/.24);
    const flutter=wave*Math.exp(-sq((v-front+.075)*8))*(.036+.015*Math.cos(8*x+time*6));
    const radius=1-.044*side-.018*form*body;
    // The side folds splay from each knee and from the shoulders.
    const ripple=.024*Math.sin(ax*27-z*13+Math.sin(6*z))*
     Math.exp(-sq((ax-.42)/.32)-sq((z+.08)/.8));
    const tuck=.052*Math.exp(-sq((ax-.135)/.11)-sq((z-.065)/.16));
    const flat=1-soft(extra/.1);
    const y=.776+rise+flat*puff[k]-.205*side+body*(form+flat*(rest[k]+breath*chest+ripple+tuck))+flutter*flat;
    xyz.setXYZ(k,x*radius+.007*Math.sin(z*11+x)*side,y,z+edge*flat*(.015*Math.cos(x*9)+body*.045*chest));
   }
  }
  xyz.needsUpdate=true;geo.computeVertexNormals();
 };
 mesh.userData.drape(1,0,0,0);
 geo.boundingSphere=new T.Sphere(new T.Vector3(0,1,.38),1.96);
 return mesh;
}
