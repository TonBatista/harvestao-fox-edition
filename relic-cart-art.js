import * as T from './three.module.js';

// Same handpainted four-panel atlas used for the mint pickup and coral
// tractor: wood/leather at bottom-left, old iron top-right, rubber
// bottom-right. Each component receives its own grain orientation and
// warm vertex pigments. Static carpentry is one draw call, each animated
// wheel is one more; no extra lights or per-plank scene objects.
const atlas=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.88});
if(typeof document!=='undefined'){
 const tex=new T.TextureLoader().load(new URL('./relic-cart-atlas.jpg?v=0.61.20',import.meta.url).href);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;atlas.map=tex;
}
const wood=['#a47e53','#af895d','#b59369','#9e7951','#b08a5d','#ae865c','#bd9b70'];
const darkWood='#856442',endWood='#9b764d',edgeWood='#c7a478',iron='#56534b',ironEdge='#867665',brass='#b6a17e',rubber='#454039';
const boxCache=new Map(),meshCache=new Map();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function bevelBox(w,h,d,bevel=.012){
 const key=[w,h,d,bevel].join(',');if(boxCache.has(key))return boxCache.get(key);
 const dim=[w,h,d],L=dim.indexOf(Math.max(...dim)),U=(L+1)%3,V=(L+2)%3,b=Math.min(bevel,w*.23,h*.23,d*.23),verts=[],pos=[];
 const add=(l,u,v)=>{const xyz=[0,0,0];xyz[L]=l;xyz[U]=u;xyz[V]=v;verts.push(xyz)};
 for(let j=0;j<4;j++){
  const l=dim[L]/2*(j<2?-1:1)+(j===1?b:j===2?-b:0);
  const inset=j===0||j===3?b*.68:0,u=dim[U]/2-inset,v=dim[V]/2-inset,c=b*.53;
  for(const [a,k] of [[-u+c,-v],[u-c,-v],[u,-v+c],[u,v-c],[u-c,v],[-u+c,v],[-u,v-c],[-u,-v+c]])add(l,a,k);
 }
 const tri=(a,b,c)=>pos.push(...verts[a],...verts[b],...verts[c]);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8,c=b+8,d=a+8;tri(a,b,c);tri(a,c,d)}
 for(let i=1;i<7;i++){tri(0,i+1,i);tri(24,24+i,25+i)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();geo.computeBoundingBox();
 boxCache.set(key,geo);return geo;
}
class Batch{
 constructor(){this.positions=[];this.normals=[];this.uv=[];this.colors=[];this.indices=[];this.seed=0;}
 add(g,pos,color,tile=2,rot=[0,0,0],scale=[1,1,1],longAxis){
  if(!g.boundingBox)g.computeBoundingBox();
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),bb=g.boundingBox,bounds=bb.getSize(new T.Vector3()),long=longAxis??[bounds.x,bounds.y,bounds.z].indexOf(Math.max(bounds.x,bounds.y,bounds.z));
  const transform=new T.Matrix4().compose(new T.Vector3(...pos),new T.Quaternion().setFromEuler(new T.Euler(...rot)),new T.Vector3(...scale)),norm=new T.Matrix3().getNormalMatrix(transform);
  const v=new T.Vector3(),nv=new T.Vector3(),col=new T.Color(color),base=this.positions.length/3,seed=++this.seed;
  const u0=(tile%2)*.5+.015,v0=(1-Math.floor(tile/2))*.5+.015;
  const wiggle=.018*Math.sin(seed*1.99),vshift=.016*Math.cos(seed*2.13);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i);nv.fromBufferAttribute(n,i);
   const coords=[v.x,v.y,v.z],nr=[Math.abs(nv.x),Math.abs(nv.y),Math.abs(nv.z)],normalAxis=nr.indexOf(Math.max(...nr)),ua=normalAxis!==long?long:(long+1)%3,va=[0,1,2].find(a=>a!==normalAxis&&a!==ua);
   const ratio=a=>clamp((coords[a]-bb.min.getComponent(a))/Math.max(.0001,bounds.getComponent(a)),0,1);
   // Run painted grain along the timber's longest axis, vary its origin
   // per plank and use whole-tile grain on exposed end faces.
   this.uv.push(u0+.43*ratio(ua)+wiggle+.016,v0+.43*ratio(va)+vshift+.016);
   v.applyMatrix4(transform);nv.applyMatrix3(norm).normalize();this.positions.push(v.x,v.y,v.z);this.normals.push(nv.x,nv.y,nv.z);
   const tone=1+.075*(ratio(1)-.5)+.045*Math.sin(seed*2.17)+.035*Math.max(0,nv.y);
   this.colors.push(col.r*tone,col.g*tone,col.b*tone);
  }
  if(g.index)for(let i=0;i<g.index.count;i++)this.indices.push(base+g.index.getX(i));
  else for(let i=0;i<p.count;i++)this.indices.push(base+i);
 }
 plank(c,x,y,z,w,h,d,rot=[0,0,0],b=.012,tile=2){this.add(bevelBox(w,h,d,b),[x,y,z],c,tile,rot);}
 metal(c,x,y,z,w,h,d,rot=[0,0,0]){this.plank(c,x,y,z,w,h,d,rot,.007,1);}
 cylinder(c,x,y,z,r,depth,axis='y',tile=1){const geo=new T.CylinderGeometry(r,r,depth,10);this.add(geo,[x,y,z],c,tile,axis==='x'?[0,0,Math.PI/2]:axis==='z'?[Math.PI/2,0,0]:[0,0,0]);geo.dispose();}
 ring(c,x,y,z,r,t,tile=1,segments=24){const geo=new T.TorusGeometry(r,t,6,segments);this.add(geo,[x,y,z],c,tile,[0,Math.PI/2,0]);geo.dispose();}
 rod(c,start,end,width,height=width,tile=1){
  const a=new T.Vector3(...start),b=new T.Vector3(...end),axis=b.clone().sub(a),len=axis.length(),mid=a.add(b).multiplyScalar(.5);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis.normalize()),rot=new T.Euler().setFromQuaternion(q);
  this.add(bevelBox(width,height,len,.009),mid.toArray(),c,tile,[rot.x,rot.y,rot.z]);
 }
 geometry(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));g.setIndex(this.indices);g.computeBoundingSphere();g.userData.shared=true;return g;
 }
}
function cachedMesh(key,build){
 if(!meshCache.has(key)){const batch=new Batch();build(batch);meshCache.set(key,batch.geometry());}
 const m=new T.Mesh(meshCache.get(key),atlas);m.name='relic-'+key;m.castShadow=m.receiveShadow=true;return m;
}
function floor(b,{w,d,y,count}){
 b.plank(darkWood,0,y-.064,0,w,.10,d);
 const step=w/count;
 for(let i=0;i<count;i++)b.plank(wood[i%wood.length],-w/2+(i+.5)*step,y,0,step-.012,.06,d-.024,[],.008);
 for(let i=0;i<count;i++)for(const z of[-d/2+.13,d/2-.13])b.cylinder(ironEdge,-w/2+(i+.5)*step,y+.034,z,.017,.009,'y');
}
function side(b,{x,d,base,rows,step,thickness=.082}){
 const s=Math.sign(x);
 for(let i=0;i<rows;i++)b.plank(wood[(i+2+(s>0?1:0))%wood.length],x,base+(i+.5)*step,0,thickness,step-.016,d,[],.011);
 const top=base+rows*step;
 b.plank(edgeWood,x,top+.025,0,thickness+.046,.068,d+.026,[],.012);
 b.plank(darkWood,x,base-.014,0,thickness+.028,.064,d+.008,[],.009);
 for(const z of[-d*.43,0,d*.43]){
  b.plank(endWood,x+s*(thickness*.44),base+(top-base)*.49,z,.066,rows*step+.06,.086,[],.009);
  b.metal(iron,x+s*(thickness*.91),base+.014,z,.026,.19,.101);
  for(const y of[base+.11,top-.071])b.cylinder(ironEdge,x+s*(thickness*.86),y,z,.019,.018,'x');
 }
}
function gate(b,{w,z,y,rows,step}){
 const s=Math.sign(z);
 for(let i=0;i<rows;i++)b.plank(wood[(i+3)%wood.length],0,y+(i+.5)*step,z,w,step-.015,.072,[],.011);
 b.plank(edgeWood,0,y+rows*step+.016,z,w+.018,.064,.099,[],.010);
 for(const x of[-w*.40,w*.40]){
  b.plank(endWood,x,y+rows*step*.48,z+s*.046,.078,rows*step+.04,.053,[],.010);
  b.metal(iron,x,y+.07,z+s*.069,.125,.105,.024);
  b.cylinder(ironEdge,x,y+.07,z+s*.084,.027,.012,'z');
 }
 if(s<0){
  // Hand forged central latch, tiny catch and leather-coloured pull.
  b.metal(iron,0,y+rows*step-.065,z-.062,.24,.05,.035);
  b.metal(brass,.088,y+rows*step-.065,z-.09,.045,.062,.025);
 }
}
function woodenWheel(parent,x,z,r,cy){
 const s=Math.sign(x),pivot=new T.Group();pivot.position.set(x,cy,z);pivot.name='wagon-wheel-pivot';parent.add(pivot);
 const key='horse-wheel-'+s;
 pivot.add(cachedMesh(key,b=>{
  // Open spokes and carved wooden felloes, wearing a slender forged-iron hoop.
  b.ring(darkWood,0,0,0,r*.86,.060,2,28);
  b.ring(edgeWood,s*.035,0,0,r*.86,.041,2,28);
  b.ring(iron,0,0,0,r*.95,r*.05,1,28);
  b.ring(ironEdge,s*.048,0,0,r*.95,.017,1,28);
  b.cylinder(darkWood,0,0,0,r*.23,.13,'x',2);
  b.cylinder(iron,s*.072,0,0,r*.20,.045,'x');
  b.cylinder(brass,s*.101,0,0,r*.095,.027,'x');
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,spokeR=r*.51;
   b.plank(i%2?edgeWood:wood[i%wood.length],0,Math.cos(a)*spokeR,Math.sin(a)*spokeR,.08,r*.69,.055,[a,0,0],.009);
   b.cylinder(ironEdge,s*.059,Math.cos(a)*r*.86,Math.sin(a)*r*.86,.015,.012,'x');
  }
 }));
 return pivot;
}
function tyreWheel(parent,x,z,r,width){
 const s=Math.sign(x),pivot=new T.Group();pivot.position.set(x,r,z);pivot.name='trailer-wheel-pivot';parent.add(pivot);
 pivot.add(cachedMesh('trailer-wheel-'+s,b=>{
  // Rounded tread and warm, cream-pigment agricultural hub echo the tractor.
  b.ring(rubber,0,0,0,r*.78,r*.22,3,28);
  b.cylinder(rubber,0,0,0,r*.83,width*.88,'x',3);
  b.cylinder('#c9b38d',s*.083,0,0,r*.55,.025,'x');
  b.ring('#9b8a6d',s*.098,0,0,r*.48,.014);
  b.cylinder(ironEdge,s*.098,0,0,r*.21,.022,'x');
  b.cylinder(brass,s*.105,0,0,r*.11,.015,'x');
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;b.plank('#4d4840',0,Math.cos(a)*r*.96,Math.sin(a)*r*.96,width*.84,.025,.091,[a,0,0],.008,3);
   if(i%2===0)b.cylinder(iron,s*.105,Math.cos(a)*r*.37,Math.sin(a)*r*.37,.016,.010,'x');
  }
 }));
 return pivot;
}

export function dressHorseWagon(cart,shaft,wheelRadius){
 const frame=cachedMesh('horse-wagon-bed',b=>{
  floor(b,{w:1.72,d:2.18,y:.90,count:7});
  for(const s of[-1,1]){
   side(b,{x:s*.81,d:2.13,base:.93,rows:3,step:.13,thickness:.095});
   b.plank(darkWood,s*.57,.67,0,.117,.17,2.18);
   b.plank(endWood,s*.44,.58,-.16,.11,.15,.54);
   b.metal(iron,s*.57,.545,-.16,.09,.12,.37);
   b.metal(iron,s*.64,.65,.97,.19,.15,.19);
   for(const z of[-.80,.80])b.metal(iron,s*.72,.68,z,.21,.14,.17);
  }
  // Axle supports, front crossbar and forged stirrup step beneath the seat.
  b.metal(iron,0,.52,-.16,2.19,.11,.11);
  b.plank(darkWood,0,.66,.96,1.61,.16,.17);
  gate(b,{w:1.54,z:-1.04,y:.93,rows:3,step:.122});
  // A low front kickboard leaves the same seat and character foot clearance.
  gate(b,{w:1.39,z:1.035,y:.93,rows:1,step:.12});
  b.plank(endWood,0,1.115,.52,1.40,.12,.48);
  b.plank(edgeWood,0,1.2075,.52,1.37,.075,.46);
  b.plank(wood[1],0,1.455,.30,1.32,.36,.085,[-.07,0,0],.016);
  for(const x of[-.53,.53]){
   b.plank(darkWood,x,1.045,.52,.10,.25,.10);
   b.metal(iron,x,1.35,.34,.047,.34,.035);
   b.cylinder(ironEdge,x,1.56,.245,.021,.018,'z');
  }
  b.plank(edgeWood,0,1.646,.318,1.33,.065,.10,[-.07,0,0]);
 });
 cart.add(frame);
 // These must stay independent, directly named meshes with the exact old
 // attachment vectors and length, used by hitch geometry regression tests.
 for(const s of[-1,1]){
  const m=cachedMesh('hitch-shaft',b=>b.plank(endWood,0,0,0,1,1,1,[],.045));
  m.name='wagon-hitch-shaft';m.position.set(s*shaft.x,shaft.y,(shaft.start+shaft.end)/2);m.scale.set(.08,.10,shaft.end-shaft.start);cart.add(m);
 }
 return [-1,1].map(s=>woodenWheel(cart,s*1.02,-.16,wheelRadius,.52));
}
export function dressTractorTrailer(trailer){
 const frame=cachedMesh('tractor-trailer-bed',b=>{
  floor(b,{w:1.36,d:1.75,y:.49,count:6});
  for(const s of[-1,1]){
   side(b,{x:s*.655,d:1.78,base:.53,rows:3,step:.145,thickness:.072});
   b.plank(darkWood,s*.46,.33,0,.105,.12,1.65);
   b.metal(iron,s*.52,.26,-.052,.10,.117,.40);
   b.plank('#a38258',s*.47,.38,.20,.095,.09,.51);
   // Same old-tractor sage iron angle braces, with deliberately worn pigment.
   b.metal('#6a7164',s*.56,.39,.68,.20,.11,.23);
   b.rod(iron,[s*.52,.30,.66],[0,.31,1.45],.10,.115);
  }
  b.metal(iron,0,.29,-.05,1.48,.10,.10);
  b.metal('#6c7467',0,.31,1.24,.10,.12,.75);
  b.metal(iron,0,.31,1.53,.17,.10,.16);
  b.cylinder(brass,0,.356,1.53,.035,.058,'y');
  // Small non-electric red reflectors on the rear tailgate.
  for(const x of[-.53,.53]){
   b.metal(iron,x,.72,-.917,.134,.085,.022);
   b.metal('#ad4038',x,.72,-.932,.105,.064,.018);
   b.metal('#d97055',x,.735,-.943,.078,.017,.006);
  }
  for(const s of[-1,1])gate(b,{w:1.24,z:s*.85,y:.53,rows:3,step:.145});
 });
 trailer.add(frame);
 return [-1,1].map(s=>tyreWheel(trailer,s*.74,-.05,.29,.19));
}
