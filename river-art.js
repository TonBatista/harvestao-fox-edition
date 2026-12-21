import {upper,lower,stream} from './serra-course.js';
import * as T from './three.module.js';
import {valleyHeight,ravine,shoreX} from './v5-layout.js';
import {crossings,section,level,channelLength,archDistance} from './canyon.js';
import {waterMaterial} from './region-nature.js?v=0.60.25';
const wave=n=>.5+.5*Math.sin(n*13.37+Math.sin(n*2.8)*7);
export function bankPlants(k,x,z,i){
 const h=valleyHeight(x,z,true);
 const o=k.plant(x,z,.53+.49*wave(i),i%5?'#7b994f':'#ddbd60');
 o.position.y+=h-.04;o.updateMatrix();
}
function current(k){
 const pos=[],uv=[],index=[],n=Math.ceil(channelLength*3);
 for(let i=0;i<=n;i++){
  const s=i*channelLength/n,p=section(s),a=section(Math.max(0,s-.65)),b=section(Math.min(channelLength,s+.65));
  const dx=b.x-a.x,dz=b.z-a.z,r=(2.33+.08*Math.sin(s*1.7))/Math.hypot(dx,dz);
  for(const sign of [-1,1]){
   pos.push(p.x+sign*dz*r,level(s),p.z-sign*dx*r);uv.push(sign,s);
  }
  const j=2*i;if(i)index.push(j-2,j,j+1,j-2,j+1,j-1);
 }
 // Perfil transversal perpendicular à bissetriz, compartilhado pelas duas curvas.
 for(const line of [upper,lower]){
  let distance=0;
  line.forEach(([x,z,y],i)=>{
   const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],n=pos.length/3;
   distance+=Math.hypot(x-a[0],z-a[1]);
   const w=(i===0||i===line.length-1?1.47:1.64)/Math.hypot(dx,dz);
   for(const side of [-1,1]){
    pos.push(x+side*dz*w,y,z-side*dx*w);uv.push(side,distance);
   }
   if(i)index.push(n-2,n,n+1,n-2,n+1,n-1);
  });
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();
 const mat=waterMaterial(k,0x31989b,'river'),base=mat.onBeforeCompile;
 // UV.y cresce rio abaixo, inclusive depois da curva em direção ao mar.
 mat.onBeforeCompile=shader=>{
  base(shader);
  shader.vertexShader='varying vec2 flowUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflowUV=uv;');
  shader.fragmentShader='varying vec2 flowUV;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   float along=flowUV.y-natureTime*1.65;
   float lane=flowUV.x*21.+sin(flowUV.y*1.3)*.64;
   float line=sin(along*3.1+sin(lane*.23+along*.7)*1.1);
   float eddy=smoothstep(.38,.95,sin(lane+along*.84)+.35*sin(lane*1.8-along));
   float foam=smoothstep(.54,1.,line)*eddy*(.07+.32*abs(flowUV.x));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.97,.9),foam);
   #include <roughnessmap_fragment>`);
 };
 const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;mesh.name='Rio da Fenda';k.fixed.add(mesh);
}
// Lajes achatadas, com o eixo longo paralelo à corrente. Uma malha por trecho.
function strata(k){
 const geometry=new T.IcosahedronGeometry(1,0),material=new T.MeshStandardMaterial({roughness:.97});
 material.userData.regionOwned=true;material.userData.seasonSurface='stone';
 const o=new T.Object3D(),tint=new T.Color();
 for(let from=0;from<channelLength;from+=40){
  const rocks=new T.InstancedMesh(geometry,material,240);
  let n=0;
  for(let s=from;s<Math.min(channelLength-8,from+40);s+=1.46){
   const p=section(s);
   for(const side of [-1,1])for(const [j,d] of [3.2,5.03,5.79].entries()){
    const x=p.x+side*p.nx*d,z=p.z+side*p.nz*d;
    if(Math.abs(z+41)<3.15||stream(x,z).d<2.4||archDistance(x,z)<4.4||Math.abs(x-87)<2.9&&z>-25||Math.abs(ravine(x,z)-d)>.4)continue;
    const size=wave(s+side+j),y=valleyHeight(x,z,true);
    o.position.set(x,y+.01,z);o.rotation.set(0,Math.atan2(-p.nz,p.nx),.08*side);
    o.scale.set(.43+size*.29,.16+.21*size,1.02+.56*size);o.updateMatrix();
    rocks.setMatrixAt(n,o.matrix);rocks.setColorAt(n++,tint.set(['#9b7358','#754f42','#c1916b'][j]).multiplyScalar(.82+.26*size));
   }
  }
  rocks.count=n;rocks.computeBoundingSphere();rocks.receiveShadow=true;k.fixed.add(rocks);
 }
}
export function buildCanyon(k){
 for(const span of crossings)buildSpan(k,...span);
 strata(k);
 current(k);
 const F=k.fixed;
 for(const side of [-1,1]){
  let last=null;
  for(let i=0;i<channelLength;i+=1){
   const p=section(i),x=p.x+side*p.nx*6.58,z=p.z+side*p.nz*6.58;
   const offset=2.26+wave(i+side)*.81,u=p.x+p.nx*side*offset,v=p.z+p.nz*side*offset;
   if(stream(u,v).d>2.5&&archDistance(u,v)>5&&u<137){
    const size=.19+.56*wave(i*9+side),h=valleyHeight(u,v,true);
    k.ball(F,i%3?'#998274':'#bda791',u,h-.07,v,size,.56*size,.73*size,'stone');
    if(i%3===0&&Math.abs(u-87)>2)bankPlants(k,u,v,i);
   }
   if(stream(x,z).d<2.6||Math.abs(z+41)<2||archDistance(x,z)<3.9||Math.abs(x-87)<2.3&&z>-25||x>shoreX(z)-8||ravine(x,z)<6.15){last=null;continue}
   if(last&&Math.hypot(last[0]-x,last[2]-z)<2.45)continue;
   const h=valleyHeight(x,z,true);
   k.box(F,'#644431',x,h+.42,z,.13,.98,.13,'wood');
   const end=[x,h+.73,z];
   if(last&&Math.hypot(last[0]-x,last[2]-z)<4)k.beam(F,'#a97449',last,end,.063,'wood');
   last=end;
  }
 }
 const peg=(x,z)=>[x,valleyHeight(x,z)+.78,z];
 for(const x of [85.55,88.45]){
  k.solid(x,-16.85,.13,9.7);
  for(let i=0;i<=5;i++){
   const z=-12-i*1.93;
   k.box(F,'#674632',x,peg(x,z)[1]-.36,z,.16,1.05,.16,'wood');
   if(i)k.beam(F,'#c49661',peg(x,z),peg(x,z+1.93),.075,'wood');
  }
 }
 k.solid(87,-21.65,3,.14);
 k.beam(F,'#c49661',peg(85.55,-21.65),peg(88.45,-21.65),.075,'wood');
 for(let i=0;i<=16;i++){
  const z=-12.5-i*.5;
  k.box(F,i%3?'#be996b':'#b38459',87,valleyHeight(87,z)+.01,z,2.64,.091,.47,'wood');
 }
 const sign=k.sign(85.25,-11.2,'↓ Descida do rio · só a pé');
 sign.position.y=valleyHeight(85.25,-11.2);sign.updateMatrix();
 if(sign.userData.signPoint?.sign)sign.userData.signPoint.sign.y+=sign.position.y;
}

// Coordenadas locais ao tabuleiro. As peças usam a mesma geometria e os
// materiais do kit para entrar no agrupamento estático do terreno.
function buildSpan(k,x,z,ns,style){
 const h=valleyHeight(x,z),stone=style==='stone',F=k.fixed;
 const at=(u,y,v)=>[x+(ns?-v:u),h+y,z+(ns?u:v)];
 function block(color,u,y,v,w,b,d,angle=0){
  const o=k.box(F,color,...at(u,y,v),w,b,d,stone?'cottageStone':b<.21?'bridgeOak':'wood');
  if(ns)o.rotateY(-Math.PI/2);
  if(angle)o.rotateZ(angle);
 }
 const rock=['#968374','#b4a08a','#a28d78','#99897c'];
 if(stone){
  // A curva interna é contínua. As aduelas claras mostram a espessura do arco.
  const rise=h>6?4.6:1.49,curve=u=>-.65-rise*(u/5.9)**2;
  for(let i=-18;i<=18;i++){
   const u=i*.38,b=curve(u),a=Math.atan(-2*rise*u/34.81);
   block(rock[(i+20)%4],u,(b-.21)/2,0,.386,-b-.21,5.62);
   block(i%3?'#c2af98':'#b7a38d',u,-.1,0,.38,.24,5.94);
   for(const side of [-1,1]){
    block(i===0?'#f3d9a8':rock[(i+19)%4],u,b,side*2.82,.39/Math.cos(a),.47,.29,a);
    block(rock[(i+22)%4],u,.32,side*2.83,.378,.64,.34);
   }
  }
  for(const side of [-1,1])block('#dcc6a4',0,.71,side*2.83,14.08,.15,.44);
 }else{
  for(let i=-20;i<=20;i++)block(i%3?'#ac784b':'#c8975a',i*.345,-.083,0,.337,.19,5.93);
  for(const side of [-1,1]){
   const v=side*2.84;
   block('#593a32',0,-.36,v,14.4,.44,.28);
   block('#a05436',0,1.34,v,14.4,.18,.22);
   for(let i=0;i<=8;i++){
    const u=(i-4)*1.76;
    block('#63382a',u,.61,v,.17,1.65,.2);
    if(i<8)block('#bc7042',u+.88,.62,v,2.22,.16,.17,(i%2?1:-1)*.66);
   }
   for(const sign of [-1,1])block('#74472f',sign*4.7,-1.57,v,4.75,.32,.33,sign*(-.53));
  }
 }
}
