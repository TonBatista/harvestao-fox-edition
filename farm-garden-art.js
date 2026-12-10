import * as T from './three.module.js';

// One continuous dirt mask. Path intersections should read as the same
// compacted surface, not as translucent rectangles overlaid on each other.
export function laneCoverage(x,z,lanes){
 let coverage=0;
 const ripple=.056*Math.sin(x*2.17+z*.67)+.038*Math.sin(x*5.1-z*3.4)+.026*Math.sin(x*11.3+z*7.7);
 for(const a of lanes){
  const u=(x-a.x)*a.c-(z-a.z)*a.s,v=(x-a.x)*a.s+(z-a.z)*a.c;
  const r=a.d<a.w?.59:.48, dx=Math.abs(u)-a.w*.5+r,dz=Math.abs(v)-a.d*.5+r;
  const border=Math.hypot(Math.max(0,dx),Math.max(0,dz))+Math.min(0,Math.max(dx,dz))-r;
  if(border<-.21)return 1;
  coverage=Math.max(coverage,1-T.MathUtils.smoothstep(border+ripple,-.29,.11));
 }
 return coverage;
}

export function makeFarmLaneSurface(lanes,paint,soil,applyLook){
 const side=56,x0=2,z0=0,k=768;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=k;const ctx=canvas.getContext('2d'),mask=ctx.createImageData(k,k);
 const discs=lanes.map(r=>({...r,c:Math.cos(r.angle||0),s:Math.sin(r.angle||0)}));
 for(let j=0;j<k;j++)for(let i=0;i<k;i++){
  const x=x0+((i+.5)/k-.5)*side,z=z0+((j+.5)/k-.5)*side;
  const value=Math.round(255*laneCoverage(x,z,discs)),o=(j*k+i)*4;
  mask.data[o]=mask.data[o+1]=mask.data[o+2]=value;mask.data[o+3]=255;
 }
 ctx.putImageData(mask,0,0);
 const alpha=new T.CanvasTexture(canvas),map=paint.clone();map.repeat.set(side/3.8,side/3.8);
 const material=soil.clone();material.map=map;material.bumpMap=null;material.alphaMap=alpha;
 material.alphaTest=0;material.alphaToCoverage=false;material.transparent=true;material.depthWrite=false;
 material.color.set('#e3c4a3');material.opacity=.98;applyLook(material,'path');
 const path=new T.Mesh(new T.PlaneGeometry(side,side),material);path.name='continuous-garden-paths';
 path.rotateX(-Math.PI/2);path.position.set(x0,.065,z0);path.receiveShadow=true;
 return path;
}
const seed=(i,s)=>{const r=Math.sin(i*125.249+s*59.413+11.157)*31891.933;return r-Math.floor(r);};
const palette=['#7f9b5c','#849858','#788e58','#9ca76a','#97a466','#618251','#aea875'];
const maker=new T.Object3D(),c=new T.Color();
function instance(m,i,x,y,z,sx,sy,sz,rotation,color){
 maker.position.set(x,y,z);maker.scale.set(sx,sy,sz);maker.rotation.set(0,rotation,0);maker.updateMatrix();
 m.setMatrixAt(i,maker.matrix);m.setColorAt(i,c.set(color));
}
function nativeMesh(positions,indices,colors){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
function tuftGeometry(){
 const v=[],idx=[],colors=[];
 for(let i=0;i<11;i++){
  const a=i*2.399963+haze(i)*.28, h=.34+seed(i,3)*.55, width=.035+seed(i,2)*.035,d=.05+seed(i,9)*.22;
  const sin=Math.sin(a),cos=Math.cos(a),sideOffset=.04*(seed(i,6)-.5),base=v.length/3;
  for(let j=0;j<=5;j++){
   const u=j/5,mid=d*u*u+.055*seed(i,44),w=width*(.85*Math.sin(Math.PI**.82*u)+.33)*(1-u)**.55,hv=h*(u-.11*u*u);
   const tint=.40+.53*u+.11*seed(i,1);
   for(const s of [-1,0,1]){
    v.push(sin*mid+cos*(w*s+sideOffset),hv+(s===0?.014*Math.sin(u*Math.PI):0),cos*mid-sin*(w*s+sideOffset));
    colors.push(tint*.89,tint*.99,tint*.86);
   }
   if(j){const k=base+(j-1)*3;idx.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5);}
  }
 }
 return nativeMesh(v,idx,colors);
}
function haze(i){return seed(i,4)-.5;}
function flowerGeometry(){
 const flower=new T.SphereGeometry(1,9,5);
 const v=[],idx=[],colors=[];
 function part(g,mat,x,y,z,sx,sy,sz,rot=0){
  const p=g.attributes.position,start=v.length/3,co=Math.cos(rot),si=Math.sin(rot),t=new T.Color(mat);
  for(let i=0;i<p.count;i++){
   const u=p.getX(i)*sx,w=p.getZ(i)*sz;
   v.push(x+u*co+w*si,y+p.getY(i)*sy,z-u*si+w*co);colors.push(t.r,t.g,t.b);
  }
  for(const i of g.index.array)idx.push(start+i);
 }
 part(flower,'#6d8751',0,.135,0,.014,.168,.013);
 part(flower,'#90a168',.062,.129,-.014,.073,.018,.030,-.44);
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;part(flower,'#fff7dd',.056*Math.cos(a),.291+.011*Math.cos(a),.052*Math.sin(a),.048,.017,.035,-a);}
 part(flower,'#eabc5f',0,.297,0,.038,.028,.038);
 flower.dispose();return nativeMesh(v,idx,colors);
}
// The relief lies outside the navigable farm. Its slopes catch and cast light
// with real geometry, without changing height sampling or old save coordinates.
export function gardenRelief(x,z){
 const edge=T.MathUtils.smoothstep(x,26.35,27.8);
 const gateGap=T.MathUtils.smoothstep(Math.abs(z+15),2.28,3.45);
 return edge*gateGap*(.09+.72*Math.exp(-((x-29.2)**2)/7.4)*( .72+.28*Math.sin(z*.73+1.3)));
}
function greenBank(){
 const grid=new T.PlaneGeometry(7.8,26,40,96);grid.rotateX(-Math.PI/2);grid.translate(29.45,0,-13.8);
 const p=grid.attributes.position,colors=[];
 const low=new T.Color('#93a875'),high=new T.Color('#799767');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),h=gardenRelief(x,z)*T.MathUtils.smoothstep(z,-26.8,-23.0)*(1-T.MathUtils.smoothstep(z,-3.0,-.8))*(1-T.MathUtils.smoothstep(x,31.1,33.3));
  p.setY(i,h-.038);
  const a=.27+.32*T.MathUtils.smoothstep(h,0,.65)+.18*Math.sin(.77*z+.73*x)*Math.sin(2*x+z);
  c.copy(low).lerp(high,a);colors.push(c.r,c.g,c.b);
 }
 grid.setAttribute('color',new T.Float32BufferAttribute(colors,3));grid.computeVertexNormals();
 const o=new T.Mesh(grid,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 o.name='contoured-garden-banks';o.receiveShadow=true;return o;
}
function rockSpur(root,gate){
 const meshGeometry=new T.IcosahedronGeometry(1,3),p=meshGeometry.attributes.position,colors=[];
 const a=new T.Color('#bdb39b'),b=new T.Color('#888b79'),g=new T.Color('#81945f');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),wave=.058*Math.cos(z*7.31+x*8.13)*Math.sin(y*8.95);
  p.setXYZ(i,x*(1.08+wave),Math.sign(y)*Math.pow(Math.abs(y),.84)*(.89+wave)+.05*x,z*(1.0+wave));
  c.copy(b).lerp(a,T.MathUtils.smoothstep(y,-.28,.58)*.88);
  const lobe=.4+.40*Math.cos(x*3+z*5)*Math.sin(z*3+y*7);
  c.lerp(g,T.MathUtils.smoothstep(y,.27,.81)*lobe);
  colors.push(c.r,c.g,c.b);
 }
 meshGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));meshGeometry.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({roughness:.94,vertexColors:true});mat.userData.seasonSurface='stone';
 const positions=[[3.0,-4.90,.68,.49,.44],[2.75,-3.99,.53,.34,.35],[4.20,-4.80,.58,.41,.37],[3.21,3.85,.62,.46,.51],[4.43,4.96,.88,.59,.65],[2.14,4.15,.27,.18,.31],[4.86,3.90,.32,.23,.29]];
 const o=new T.InstancedMesh(meshGeometry,mat,positions.length);o.name='moss-capped-verge-rocks';
 positions.forEach(([dx,dz,a,b,c],i)=>{const x=gate.x+dx,z=gate.z+dz;
  const obj=new T.Object3D();obj.position.set(x,gardenRelief(x,z)-.04,z);obj.scale.set(a,b,c);obj.rotation.set(.19*Math.cos(i*4),i*2.281,.19*Math.sin(i*4));obj.updateMatrix();o.setMatrixAt(i,obj.matrix);
 });
 o.castShadow=o.receiveShadow=true;root.add(o);
}
export function makeEntranceGarden(gate){
 const root=new T.Group();root.name='living-verges-at-farm-door';
 root.add(greenBank());rockSpur(root,gate);
 const grassGeo=tuftGeometry(),flowerGeo=flowerGeometry();
 const field=new T.InstancedMesh(grassGeo,new T.MeshStandardMaterial({vertexColors:true,color:'#e5e4ad',roughness:.94,side:T.DoubleSide}),810);
 const flowers=new T.InstancedMesh(flowerGeo,new T.MeshStandardMaterial({vertexColors:true,color:'#ffffff',roughness:1}),185);
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),new T.MeshStandardMaterial({color:'#d5cab7',roughness:.96}),52);
 field.name='sculpted-meadow-verges';flowers.name='wildflower-buttercups';stones.name='garden-small-stones';root.add(field,flowers,stones);
 for(const m of [field,flowers,stones])m.receiveShadow=true;
 const crests=[[-.75,-2.65,2.3,.51],[.35,2.79,2.15,.58],[-3.15,-2.55,1.36,.48],[-5.15,1.45,1.37,.61],[2.80,-3.85,1.7,.98],[3.15,3.65,1.95,1.32],[4.15,5.8,1.75,1.38],[4.0,-5.6,1.95,1.27]];
 function spot(i){
  const [a,b,rx,rz]=crests[i%crests.length],ang=seed(i,15)*Math.PI*2,r=Math.sqrt(seed(i,3)),xx=a+r*rx*Math.cos(ang),zz=b+r*rz*Math.sin(ang),x=gate.x+xx,z=gate.z+zz;
  return [x,gardenRelief(x,z)-.025,z,Math.max(.19,1-.47*r)];
 }
 for(let i=0;i<field.count;i++){
  const [x,y,z,w]=spot(i),s=.32+seed(i,11)*.76;
  instance(field,i,x,y,z,s*.7,(.20+.39*seed(i,7))*w,s*.7,seed(i,4)*Math.PI*2,palette[i%palette.length]);
 }
 for(let i=0;i<flowers.count;i++){
  const [x,y,z,w]=spot(i*4+261),s=w*(.50+.65*seed(i,23));
  instance(flowers,i,x,y,z,s,s,s,seed(i,44)*Math.PI*2,['#fff3de','#fbefd7','#ffc9ab','#edd4f1','#f2df99'][i%5]);
 }
 for(let i=0;i<stones.count;i++){
  const [x,y,z]=spot(i*2+138),s=.045+.090*seed(i,51);
  instance(stones,i,x,y+.019,z,s,.42*s,s*.65,seed(i,9)*6.3,['#c8b9a3','#ded0b8','#bab7a9'][i%3]);
 }
 return root;
}
