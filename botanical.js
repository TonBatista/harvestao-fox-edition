import * as T from './three.module.js';

const TAU=Math.PI*2,{cos,sin,pow}=Math;
const rand=n=>{const a=sin(n*82.173+3.61)*19377.27;return a-Math.floor(a)};
const cache=new Map(),materials=new Map();
function cached(key,create){
 if(!cache.has(key)){
  const g=create();g.userData.shared=true;g.computeBoundingSphere();cache.set(key,g);
 }
 return cache.get(key);
}

// A single leaf-space texture. The central rib, branching veins and turned
// edges run along the blade, even on a frond bent downward under its weight.
let vein;
function veinMap(){
 if(vein)return vein;
 const n=128,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n*2-1,t=(y+.5)/n,d=Math.abs(u);
  const wave=6.8*t-.85*d+.42*d*d+u*.09;
  const ribs=pow(Math.max(0,cos(TAU*wave)),9)*(1-d*d);
  const stem=Math.exp(-d*d*(560+1600*t));
  const v=195+18*t+12*u-21*d*d+24*ribs+49*stem+4*sin(35*t+5*u);
  data.set([Math.min(255,v+8*stem+3*ribs),Math.min(255,v+5),v-9-15*stem,255],4*(y*n+x));
 }
 vein=new T.DataTexture(data,n,n,T.RGBAFormat);vein.generateMipmaps=true;
 vein.magFilter=T.LinearFilter;vein.minFilter=T.LinearMipmapLinearFilter;vein.needsUpdate=true;
 return vein;
}

// Thin-sheet approximation to leaf scattering. Reuse the key light in view
// space. Thin sides glow more than the midrib, the diffuse pass stays opaque.
export function leafLight(m){
 const original=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>key+'-fox-thin-leaf-1';
 m.onBeforeCompile=function(shader,renderer){
  original.call(this,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
   vec3 sunLeaf = directionalLights[0].direction;
   float throughLeaf = clamp(.30 - .78*dot(normal,sunLeaf),0.,1.);
   float rimLeaf = max(0.,-dot(normalize(vViewPosition),sunLeaf));
   float thinLeaf = .73;
   #ifdef USE_MAP
    thinLeaf += .26*abs(fract(vMapUv.x)*2.-1.);
   #endif
   vec3 softLeaf = diffuseColor.rgb * vec3(1.24,1.08,.54);
   reflectedLight.indirectDiffuse += softLeaf * min(vec3(4.),directionalLights[0].color) *
    thinLeaf * throughLeaf * (.085+.145*rimLeaf*rimLeaf);
  #endif`);
 };
 return m;
}

export function foliage(kind='leaf'){
 if(!materials.has(kind)){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,side:T.DoubleSide,map:kind==='grass'?null:veinMap()});
  m.name='fox-folhagem-'+kind;m.userData.seasonSurface=kind==='ramagem'?'leaf':kind;
  if(kind==='ramagem')m.userData.paintedSpray=true;
  materials.set(kind,leafLight(m));
 }
 return materials.get(kind);
}

function meshData(){
 const p=[],uv=[],rgb=[],idx=[];
 const point=(x,y,z,u,t,c,k)=>{
  p.push(x,y,z);uv.push(u,t);rgb.push(c.r*k,c.g*k,c.b*k);
 };
 // Following a ribbon of triangular cross sections gives a real silhouette,
 // a raised central rib, and a single welded tip on both ends.
 function blade(x,y,z,a,length,rise,bow,width,twist,color,rows=4){
  const base=p.length/3,dx=cos(a),dz=sin(a),c=new T.Color(color);
  point(x,y,z,.5,0,c,.6);
  for(let j=1;j<rows;j++){
   const t=j/rows,arc=sin(Math.PI*t),w=width*pow(arc,.76)*(1.11-.20*t);
   const reach=length*t,lean=twist*w*t;
   const cx=x+dx*reach-dz*lean,cy=y+rise*t+arc*bow,cz=z+dz*reach+dx*lean;
   const lum=.77+.34*t,edge=w*(.21+twist*.26),k=p.length/3;
   point(cx-dz*w,cy-edge,cz+dx*w,0,t,c,lum*.94);
   point(cx,cy,cz,.5,t,c,lum*1.09);
   point(cx+dz*w,cy-.34*w+edge,cz-dx*w,1,t,c,lum);
   if(j===1)idx.push(base,k,k+1,base,k+1,k+2);
   else for(const h of [k,k+1])idx.push(h-3,h,h+1,h-3,h+1,h-2);
  }
  const end=p.length/3;
  point(x+dx*length,y+rise,z+dz*length,.5,1,c,1.14);
  idx.push(end-3,end,end-2,end-2,end,end-1);
 }
 // A shaded, irregular heart below the outer leaf whorls closes distant gaps.
 function heart(x,y,z,rx,ry,rz,c,seed){
  const n=8,base=p.length/3;
  for(let j=0;j<=4;j++){
   const t=j/4,a=Math.PI*t;
   for(let i=0;i<n;i++){
    const angle=i*TAU/n+j*.325,r=(.91+rand(seed+i+j*n)*.17)*sin(a);
    point(x+rx*r*cos(angle),y-ry*cos(a),z+rz*r*sin(angle),.5,t,c,.76+.27*t);
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){
   const a=base+j*n+i,b=base+j*n+(i+1)%n;
   if(j!==0)idx.push(a,a+n,b);
   if(j!==3)idx.push(b,a+n,b+n);
  }
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [name,data,size] of [['position',p,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,size));
  g.setIndex(idx);g.computeVertexNormals();return g;
 }
 return {blade,heart,finish};
}

const greens=['#55905c','#7eaa52','#87b65f','#62984b','#a5c863','#6faa63'];
export function plantLeaves(style=0){
 return cached('plant'+style,()=>{
  const b=meshData(),pot=style===2;
  for(let i=0;i<(pot?16:10);i++){
   const a=i*2.4+style,h=i/(pot?16:10),r=rand(4*i+style);
   const reach=(pot ? .46:.33)*(1-.66*h)*(.82+.32*r);
   b.blade(.013*cos(a),0,.013*sin(a),a,reach,
    (pot ? .58:.29)*h+.045+.076*rand(i+16),(.09+r*.08)*(pot?1.4:1),
    (.062+.038*rand(3+i))*(pot?1.12:style ? .73:1),
    rand(i*17)*1.4-.7,greens[(i+style)%greens.length],6);
  }
  return b.finish();
 });
}
export function pottedLeaves(k,parent,x,y,z,size){
 return k.mesh(parent,plantLeaves(2),foliage(),x,y,z,size,size,size);
}

// Rounded overlapping fans of leaves. Vary branch direction and break up the
// contour at the crown rather than cutting a regular diamond pattern into it.
export function leafyCrown(pine=false,variant=0){
 return cached('crown'+pine+variant,()=>{
  const b=meshData(),v=variant*145;
  if(pine){
   for(let level=0;level<6;level++){
    const h=1.91+.352*level,r=1.14-.147*level;
    b.heart(0,h-.205,0,.65*r,.344,.65*r,new T.Color('#396944'),v+level);
    for(let j=0;j<10;j++){
     const n=level*31+j+v,a=TAU*(j+rand(n)*.33)/10+.41*level,len=r*(.86+.2*rand(4*n));
     const y=h+.20*rand(n+34),tint=['#437a54','#5e9258','#63985b','#78a55f'][Math.min(3,Math.floor(level*.28+rand(n+55)*2.5))];
     b.blade(0,y,0,a,len,-.28-.235*rand(n+12),.105,.186*r,.15,tint);
     for(const side of [-1,1])for(let i=0;i<2;i++){
      const t=.29+i*.29;
      b.blade(cos(a)*len*t,y-.28*t,sin(a)*len*t,a+side*(.59-.095*i),(.58-i*.145)*len,-.255-.124*rand(n+i+side),.065,.094*r+.018,.65*side,tint,3);
     }
    }
   }
   for(let i=0;i<18;i++){
    const a=i*2.4,t=i/18;
    b.blade(0,3.58+t*.27,0,a,.52-.46*t,-.19+.46*t,.087,.111-.062*t,.52*sin(a),i%2?'#83ac55':'#6d994c');
   }
   return b.finish();
  }
  const lobes=[[-.6,2.24,-.15,.68,.56],[.57,2.24,.18,.69,.57],[-.33,2.77,.05,.77,.62],[.28,2.89,-.23,.72,.60],[-.17,2.12,.49,.70,.57],[.15,2.25,-.49,.74,.58],[-.57,2.48,.39,.5,.42],[.64,2.65,-.28,.59,.51],[.14,2.72,.44,.59,.48]];
  lobes.forEach(([x,y,z,r,h],j)=>{
   y+=(rand(v+j)-.5)*.18;
   const count=29;
   b.heart(x,y,z,r*.85,h*.89,r*.8,new T.Color(y>2.5?'#659342':'#426c45'),v+j);
   for(let i=0;i<count;i++){
    const n=v+j*53+i,t=(i+.5)/count,a=i*2.39996+rand(n)*.47+j;
    const yy=2*t-1,w=Math.sqrt(1-yy*yy),s=.82+rand(n+113)*.43;
    const radius=r*(.44*w+.05);
    const tint=new T.Color('#235c41').lerp(new T.Color('#9fbe45'),T.MathUtils.clamp((y-2.22)*.54+t*.43+.44*rand(n+3)-.19,0,1));
    b.blade(x+radius*cos(a),y+yy*h*.73,z+radius*sin(a),a+(rand(n*2)-.5)*.9,
     (.52*w+.22)*r*s,(.43*yy-.19)*h,.085+.038*s,(.116+.059*w)*s,1.8*rand(n+74)-.9,tint,4);
   }
  });
  return b.finish();
 });
}

// Each pinna springs from a shared arching rachis. Young upright spears in
// the centre give way to darker, more open fronds along the outer skirt.
export function coconutPalm(k,parent,x,z,scale){
 const p=new T.Group();p.name='coqueiro';p.position.set(x,0,z);
 p.rotation.y=TAU*rand(x*17+z);p.scale.setScalar(scale);parent.add(p);
 const stem=cached('stem',()=>{
  const g=new T.CylinderGeometry(1,1,1,11,24),a=g.attributes.position;
  for(let i=0;i<a.count;i++){
   const t=a.getY(i)+.5,r=.175-.068*t+.06*pow(1-t,10)+.014*(i%24>=12?1:0);
   a.setXYZ(i,.31*t*t+a.getX(i)*r,t*2.85,a.getZ(i)*r+.073*sin(t*Math.PI));
  }
  g.computeVertexNormals();return g;
 });
 k.mesh(p,stem,'#ad8256',0,-.051,0,1,1,1,'bark');
 const leaves=cached('palm',()=>{
  const b=meshData();
  for(let i=0;i<13;i++){
   const a=i*2.39996,dx=cos(a),dz=sin(a),upper=i>8;
   const span=upper ? .92+rand(i)*.49:1.54+.37*rand(i*9);
   const drop=upper ? .35+.41*rand(i*6):-.95+.78*rand(i+29);
   const height=.53+.29*rand(i*11),count=upper?8:11;
   const shade=new T.Color(upper?'#adca54':i%2?'#77ac4b':'#569553');
   b.blade(.31,2.85,0,a,span,drop,height,.051,.03,shade,12);
   for(let j=0;j<count;j++){
    const t=.09+.88*j/count,w=sin(Math.PI*pow(t,.78)),u=t*span;
    for(const side of [-1,1]){
     const y=2.85+drop*t+height*sin(t*Math.PI),len=(.23+.31*w)*(upper ? .74:1)*(.87+.25*rand(i*7+j+side));
     const reach=.60+.8*w;
     const tone=shade.clone().multiplyScalar(.72+.32*rand(i*27+j)+.18*t);
     b.blade(.31+dx*u,y-.005,dz*u,a+side*(1.17-.7*t),len,-len*(.38+t*.44),.037*reach,.046+.052*w,side*.56,tone,4);
    }
   }
  }
  return b.finish();
 });
 k.mesh(p,leaves,foliage('pine'),0,-.051,0);
 for(let j=0;j<3;j++){
  const a=j*2.37,r=.215+.035*j;
  const plant=k.mesh(p,plantLeaves(1),foliage(),r*cos(a),-.049,r*sin(a),.65+.1*j);
  plant.rotation.y=a;
 }
 for(let j=0;j<5;j++){
  const a=j*TAU/5;
  k.ball(p,j%2?'#9f7938':'#b39449',.31+.167*cos(a),2.79-j*.043,.167*sin(a),.127,.15,.124).rotation.z=cos(a)*.52;
 }
 return p;
}

// Individual fruiting bough. One mesh replaces a dense sphere and a
// separate instanced fringe. The five forks keep their previous transforms.
export function orchardBough(variant){
 return cached('bough'+variant,()=>{
  const b=meshData(),seed=variant*83;
  b.heart(0,0,0,.77,.81,.76,new T.Color('#386344'),seed);
  for(let i=0;i<34;i++){
   const t=(i+.5)/34,a=i*2.39996+variant,h=2*t-1,r=Math.sqrt(1-h*h);
   const reach=.65*r+.055;
   for(let j=-1;j<=1;j++){
    const m=seed+i*3+j,tone=new T.Color('#366844').lerp(new T.Color('#aac35d'),.58*t+.42*rand(m));
    const length=(.28+.22*r)*(.77+.44*rand(m+9));
    b.blade(reach*cos(a),h*.85,reach*sin(a),a+.7*j-.22+(rand(m+3)-.5)*.49,
     length,.29*h-.094+.14*(rand(m+6)-.5),.113,.126+.05*rand(m+79),j*.36+rand(m+7)-.5,tone,4);
   }
  }
  for(let i=0;i<13;i++){
   const a=i*2.4;
   b.blade(.12*cos(a),.68+.24*rand(seed+i),.12*sin(a),a,.42+.23*rand(seed-i),-.13,.18,.17,sin(a)*.48,greens[i%6]);
  }
  return b.finish();
 });
}

export function wildGrass(){
 return cached('grass',()=>{
  const p=[],idx=[],color=[];
  for(let i=0;i<6;i++){
   const a=i*2.4,c=cos(a),s=sin(a),h=.10+rand(i+4)*.162;
   const bend=.065+.127*rand(i+5),w=.014+.014*rand(i+37),k=p.length/3;
   for(const [u,y,v] of [[-w,0,.017],[w,0,.017],[-w*.67,h*.59,bend*.32],[w*.67,h*.59,bend*.32],[0,h,bend]]){
    p.push(u*c+v*s,y,v*c-u*s);
    const t=y/h;
    color.push(.34+.86*t,.56+.64*t,.34+.37*t);
   }
   idx.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(color,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
 });
}

// A handful of blossoms per patch, one instanced draw for a whole lawn.
// Use only locations the grass pass already cleared of paths and furniture.
export function wildflowers(parent,points,height){
 const chosen=points.filter(([x,z],i)=>i%14===3&&sin(x*.86)*cos(z*1.16)+.38*rand(i+4)>.49);
 if(!chosen.length)return;
 const patch=cached('flowers',()=>{
  const b=meshData();
  for(let j=0;j<3;j++){
   const angle=j*2.4,x=.113*cos(angle),z=.121*sin(angle),h=.133+.041*j;
   b.blade(x,0,z,angle,.022,h,0,.014,0,'#608746',2);
   for(let i=0;i<3;i++)b.blade(x,.01,z,i*2.1+angle,.099,.063,.039,.033,.1,'#8db842',2);
   for(let i=0;i<6;i++){
    const a=i*TAU/6+.37*j;
    b.blade(x+.022*cos(angle),h,z+.022*sin(angle),a,.062,.019,.018,.029,-.1,j===2?'#ffc24e':'#fffae6',2);
   }
   b.heart(x+.022*cos(angle),h+.02,z+.022*sin(angle),.022,.019,.022,new T.Color('#f7a733'),j);
  }
  return b.finish();
 });
 if(!materials.has('bloom')){
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91});
  m.userData.seasonSurface='grass';materials.set('bloom',m);
 }
 const blooms=new T.InstancedMesh(patch,materials.get('bloom'),chosen.length);
 const matrix=new T.Matrix4(),scale=new T.Vector3();
 chosen.forEach(([x,z],i)=>{
  matrix.makeRotationY(rand(i*7)*TAU).scale(scale.setScalar(.72+.55*rand(i+11))).setPosition(x,height,z);
  blooms.setMatrixAt(i,matrix);
 });
 blooms.receiveShadow=true;parent.add(blooms);
}

// Branch forks and folded leaf sprays share the same deterministic skeleton.
const sprays=new Map();
export function streetTree(kind,light=false){
 const key=kind+(light?5:0);
 if(sprays.has(key))return sprays.get(key);
 const wide=[1.18,1.02,1.25,1.04,.86][kind],tall=[1,1.12,.92,1.03,1.26][kind];
 const flower=['#e293d1','#ffc849',null,'#ff947e',null][kind];
 const limbs=[];
 const shape=meshData();
 const seed=kind*131;
 const greens=kind===4?['#28594b','#397557','#6b9a60','#92b568']:['#21472f','#37693e','#63923c','#a1bf4c'];
 const elbow=[.12,.92*tall,-.04];
 limbs.push([[0,0,0],elbow,.135],[elbow,[-.07,1.87*tall,.1],.098]);
 for(let i=0;i<8;i++){
  const a=i*2.399+seed,t=i/8,r=(1-.48*t)*wide;
  const y=(1.65+t*1.35)*tall;
  const origin=[.12-.19*t,(.92+.95*t)*tall,-.04+.14*t];
  const fork=[cos(a)*r*.74,y,sin(a)*r*.74];
  limbs.push([origin,fork,.064-t*.032]);
  for(const side of [-1,1]){
   const b=a+side*.64;
   const x=fork[0]+.36*wide*cos(b),z=fork[2]+.36*wide*sin(b),h=y+.22+.38*rand(i+seed+side);
   limbs.push([fork,[x,h,z],.035]);
   for(let j=0;j<15;j+=light?2:1){
    const n=seed+i*73+side*21+j,angle=j*2.4+b+.45*rand(n),f=j/15;
    const l=(.59+.48*rand(n+22))*(1-.29*f)*wide;
    const col=greens[Math.min(3,Math.floor(2.8*f+rand(n+20)))];
    shape.blade(x,h-.13+f*.33,z,angle,l,(f-.50)*.91*tall-(kind===4?.24:.03),.18,(light?.26:.16)+.076*rand(n+77),rand(n+81)*1.6-.8,col,light?2:3);
    if(flower&&j%5===2&&rand(n+9)>.32){
     const u=x+.74*l*cos(angle),v=z+.74*l*sin(angle);
     for(let p=0;p<5;p++)shape.blade(u,h+.16+f*.28,v,p*1.257,.115,.09,.035,.059,.25,p===2?'#ffdf9e':flower,2);
    }
   }
  }
 }
 const model={limbs,geometry:cached('street-canopy-'+key,()=>shape.finish())};
 sprays.set(key,model);return model;
}
