import * as T from './three.module.js';

// Matched paper pigments. Fine ink lives inside the paint, not a black outline pass.
const colors={
 wood:['#e9d4b9','#c49d78','#a07759','#fff0d6'],
 roof:['#e1cdbf','#ba9282','#946c61','#f8e8da'],
 stone:['#e8e2d0','#c6bdae','#8e8175','#f8edda'],
 leaf:['#e1e7cf','#b5c49f','#83916f','#fbf2d4'],
};
const styles={wood:5,roof:6,stone:4,leaf:4};
const maps=new Map(),atlases=new Map(),materialCache=new WeakMap(),geometryCache=new WeakMap();
function random(i,s){const v=Math.sin(i*173.137+s*71.279)*43758.5453;return v-Math.floor(v);}
export function farmPaintVariantAt(x,y,z,count){
 const cell=(Math.round(x*73)*73856093^Math.round(y*43)*19349663^Math.round(z*67)*83492791)>>>0;
 return ((cell^(cell>>>11))>>>0)%count;
}
export function farmPaintStrokes(kind,index){
 if(!colors[kind])return [];
 const S=index+kind.length*73, r=(i,k)=>random(i+k*582.859,S);
 return Array.from({length:kind==='wood'?78:kind==='roof'?38:kind==='stone'?31:34},(_,i)=>{
  const x=r(i,1)*256,y=r(i,2)*256,l=(.25+r(i,3)*.75)*(kind==='wood'?125:kind==='roof'?56:28);
  return {x,y,l,width:.6+r(i,4)*(i%4===0?7:2.7),curl:(r(i,5)-.50)*(kind==='leaf'?19:9),tilt:(r(i,6)-.50)*(kind==='wood'?4:20),ink:i%8===0?2:i%3===0?3:1,alpha:i%8===0?.46:.13+r(i,7)*.19};
 });
}
function paintMap(kind,index){
 const key=kind+index;
 if(maps.has(key))return maps.get(key);
 const c=document.createElement('canvas');c.width=c.height=256;
 const ctx=c.getContext('2d',{willReadFrequently:true}),p=colors[kind];ctx.fillStyle=p[0];ctx.fillRect(0,0,256,256);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const v of farmPaintStrokes(kind,index))for(const sx of [-256,0,256])for(const sy of [-256,0,256]){
  if(v.x+sx+v.l<-12||v.x+sx-v.l>268||v.y+sy+35<0||v.y+sy-35>256)continue;
  const x=v.x+sx,y=v.y+sy;
  ctx.globalAlpha=v.alpha;ctx.strokeStyle=p[v.ink];ctx.lineWidth=v.width;
  ctx.beginPath();ctx.moveTo(x-v.l*.5,y-v.tilt*.5);ctx.bezierCurveTo(x-v.l*.22,y+v.curl,x+v.l*.27,y-v.curl,x+v.l*.5,y+v.tilt*.5);ctx.stroke();
 }
 if(kind==='wood')for(let i=0;i<3;i++){
  const x=42+random(i,index+22)*171,y=38+random(i+1,index+52)*178;
  for(let j=0;j<4;j++){ctx.globalAlpha=.40-j*.075;ctx.strokeStyle=p[j%2?1:2];ctx.lineWidth=1.25-j*.19;
   ctx.beginPath();ctx.ellipse(x,y,3.5+j*4.9,1.5+j*2.15,.05*(i-1),0,Math.PI*2);ctx.stroke();}
 }
 if(kind==='roof'){
  ctx.globalAlpha=.32;ctx.strokeStyle=p[2];ctx.lineWidth=2.0;
  ctx.beginPath();ctx.moveTo(25,217);ctx.quadraticCurveTo(121,231,235,218);ctx.stroke();
  ctx.globalAlpha=.39;ctx.strokeStyle=p[3];ctx.lineWidth=3.3;
  ctx.beginPath();ctx.moveTo(21,211);ctx.quadraticCurveTo(128,221,218,209);ctx.stroke();
 }
 ctx.globalAlpha=.27;
 for(let i=0;i<216;i++){const x=random(i,index+730)*256,y=random(i+1,index+840)*256;ctx.fillStyle=p[i%4];ctx.fillRect(x,y,.75+random(i,index+3)*2.1,.55+random(i+7,index+142)*1.32);}
 ctx.globalAlpha=1;
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;maps.set(key,map);return map;
}
function paintAtlas(kind){
 if(atlases.has(kind))return atlases.get(kind);
 const size=256, cell=272;
 const c=document.createElement('canvas');c.width=cell*3;c.height=cell*2;
 const ctx=c.getContext('2d');
 for(let i=0;i<6;i++){
  const src=paintMap(kind,i%styles[kind]).image, x=i%3*cell+8,y=Math.floor(i/3)*cell+8;
  ctx.drawImage(src,x,y);
  ctx.drawImage(src,0,0,1,size,x-8,y,8,size);
  ctx.drawImage(src,size-1,0,1,size,x+size,y,8,size);
  ctx.drawImage(src,0,0,size,1,x-8,y-8,cell,8);
  ctx.drawImage(src,0,size-1,size,1,x-8,y+size,cell,8);
 }
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;
 atlases.set(kind,m);return m;
}
function paintGeometry(source,variant){
 if(!source.attributes.uv)return source;
 let entries=geometryCache.get(source);
 if(!entries){entries=new Map();geometryCache.set(source,entries);}
 if(entries.has(variant))return entries.get(variant);
 const g=source.clone(), uv=g.attributes.uv;
 let loU=Infinity,loV=Infinity,hiU=-Infinity,hiV=-Infinity;
 for(let k=0;k<uv.count;k++){
  loU=Math.min(loU,uv.getX(k));hiU=Math.max(hiU,uv.getX(k));
  loV=Math.min(loV,uv.getY(k));hiV=Math.max(hiV,uv.getY(k));
 }
 const x=variant%3*272+8.5,y=(1-Math.floor(variant/3))*272+8.5;
 for(let k=0;k<uv.count;k++)uv.setXY(k,(x+255*(uv.getX(k)-loU)/(hiU-loU||1))/816,
   (y+255*(uv.getY(k)-loV)/(hiV-loV||1))/544);
 entries.set(variant,g);return g;
}
const targets={wood:'#dfc2a3',roof:'#d4b0a3',stone:'#d5cbbc',leaf:'#bcc8a9'};
export function finishFarmStructurePaint(root){
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.material?.isMeshStandardMaterial||o.material.userData.farmPaintwork)return;
  const source=o.material, role=source.userData.seasonSurface, kind=role==='grass'?'leaf':role;
  if(!styles[kind])return;
  const masonry=kind==='stone'&&source.map?.image?.width;
  if(!materialCache.has(source)){
   const finish=source.clone();finish.userData.farmPaintwork=kind;
   // Mix hue gently, keeping the roof, timber, foliage and plaster distinct.
   finish.color.lerp(new T.Color(targets[kind]),kind==='roof'?.08:.13);
   if(masonry) {
    // Keep painted block masonry bonds intact; add only fine relief.
    finish.bumpMap=paintMap(kind,0);finish.bumpScale=.019;
   } else {
    finish.map=paintAtlas(kind);finish.bumpMap=finish.map;
    finish.bumpScale=kind==='wood'?.014:kind==='roof'?.012:.008;
   }
   finish.roughness=.92;materialCache.set(source,finish);
  }
  const p=o.matrixWorld.elements;
  if(!masonry)o.geometry=paintGeometry(o.geometry,farmPaintVariantAt(p[12],p[13],p[14],styles[kind]));
  o.material=materialCache.get(source);
 });
 return root;
}

const trackMasks=new Map();
export function paintedTrackEdge(w,d){
 const longerX=w>d,small=Math.min(w,d),long=Math.max(w,d);
 const key=[longerX,Math.round(small*10),Math.round(long*10)].join(':');
 if(trackMasks.has(key))return trackMasks.get(key);
 const c=document.createElement('canvas');c.width=128;c.height=128;const ctx=c.getContext('2d'), data=ctx.createImageData(128,128);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  const u=(x+.5)/128,v=(y+.5)/128,side=longerX?v:u,along=longerX?u:v;
  const rough=.053*Math.sin(along*long*1.9)+.044*Math.sin(along*long*4.6+3.1)+.022*Math.sin(along*long*11+side*9);
  const softened=Math.min(side,1-side)*small+rough-.048;
  const a=T.MathUtils.smoothstep(softened,-.015,.22),q=(y*128+x)*4;
  data.data[q]=data.data[q+1]=data.data[q+2]=Math.round(255*a);data.data[q+3]=255;
 }
 ctx.putImageData(data,0,0);
 const mask=new T.CanvasTexture(c);mask.colorSpace=T.NoColorSpace;trackMasks.set(key,mask);return mask;
}

// A few hand-placed pockets of wild leaves, flowers and small stones at the foundation.
export function addFarmFoundationPatches(root,w,d){
 const inst=(geo,n)=>{const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:'#fff9ee',roughness:.93}),n);m.receiveShadow=true;m.castShadow=false;root.add(m);return m;};
 const leaf=new T.SphereGeometry(1,7,4),petal=new T.SphereGeometry(1,7,5);
 const grass=inst(leaf,25),flowers=inst(petal,12),stones=inst(new T.IcosahedronGeometry(1,1),9);
 grass.name='painted-foundation-leaves';flowers.name='painted-foundation-wildflowers';stones.name='painted-foundation-stones';
 const dummy=new T.Object3D(), color=new T.Color();
 const plant=(mesh,i,x,y,z,sx,sy,sz,heading,c)=>{
  dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(0,heading,.35*Math.sin(heading));dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,color.set(c));
 };
 for(let i=0;i<25;i++){
  const left=i<10, x=left?-w*.40+random(i,6)*.42:w*.40+random(i,4)*.38,z=d*.5+.14+random(i,1)*.48;
  plant(grass,i,x,.085,z,.033,.09+random(i,8)*.09,.022,random(i,9)*6,['#a7b688','#819b7c','#c1be8b','#98a77c'][i%4]);
 }
 for(let i=0;i<12;i++){
  const j=i%4, left=i<4,x=left?-w*.38:w*.39+(i>=8?.23:0),z=d*.5+(i>=8?.47:.33);
  const a=j*Math.PI/2;plant(flowers,i,x+Math.cos(a)*.027,.22+(i>=8?.025:0),z+Math.sin(a)*.027,.029,.023,.019,a,['#f1c4b1','#efdfaa','#ddd8e6'][Math.floor(i/4)]);
 }
 for(let i=0;i<9;i++){
  const x=(i<4?-1:1)*(w*.40+.10+random(i,11)*.32),z=d*.50+.28+random(i,17)*.51;
  plant(stones,i,x,.032,z,.06+random(i,21)*.036,.033,.05,random(i,22)*6,['#c8ad92','#af9c8f','#d8bea2'][i%3]);
 }
 for(const m of [grass,flowers,stones])m.computeBoundingSphere();
}
