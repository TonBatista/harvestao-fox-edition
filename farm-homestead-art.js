import * as T from './three.module.js';
import {artisanMaterial} from './art-direction.js?v=0.61.0';
const hash=n=>{const r=Math.sin(n*176.61+91.6)*32761.221;return r-Math.floor(r)};
const palette={
 lime:['#e5cfa8','#ecdbbd','#d8c3a4'],
 rock:['#b9a893','#c6b49b','#d2bea1'],
 oak:['#9c6a47','#805639','#ac7751'],
 clay:['#b55c45','#a45343','#c77455','#ca7e5d','#b66b54'],
 moss:['#637e49','#819855','#97a962'],
 petal:['#f7cd8a','#ffede0','#d3989d']
};
const mats=new Map();
function mat(role,i=0){
 const key=role+':'+i;if(mats.has(key))return mats.get(key);
 const variants=palette[role],color=variants[(i%variants.length+variants.length)%variants.length];
 let m;if(role==='oak'||role==='clay')m=artisanMaterial(color,role==='oak'?'wood':'clay');
 else m=new T.MeshStandardMaterial({color,roughness:role==='petal'?.78:.94});
 if(role!=='oak'&&role!=='clay')m.userData.seasonSurface=({lime:'stone',rock:'stone',moss:'leaf'})[role]||'plain';
 mats.set(key,m);return m;
}
function chamfer(){
 const a=.45,path=new T.Shape();
 path.moveTo(-a,-a);path.lineTo(a,-a);path.lineTo(a,a);path.lineTo(-a,a);path.closePath();
 const g=new T.ExtrudeGeometry(path,{depth:.90,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:2,steps:1,curveSegments:2});g.translate(0,0,-a);return g;
}
const chamferBox=chamfer(), bulb=new T.SphereGeometry(1,10,6), rod=new T.CylinderGeometry(1,1,1,9);
const tileMesh=new T.SphereGeometry(1,10,7);
const shell=chamfer();
const doorShape=new T.Shape();doorShape.moveTo(-.57,0);doorShape.lineTo(.57,0);doorShape.lineTo(.57,1.24);doorShape.absellipse(0,1.24,.57,.37,0,Math.PI);doorShape.closePath();
const doorGeometry=new T.ExtrudeGeometry(doorShape,{depth:.056,bevelEnabled:true,bevelSegments:3,bevelThickness:.016,bevelSize:.016,steps:1,curveSegments:14});
export const amberGlass=new T.MeshStandardMaterial({color:'#8eafb8',emissive:'#5e645c',emissiveIntensity:.19,roughness:.36});
const hookMaterial=new T.MeshStandardMaterial({color:'#8e7252',roughness:.57,metalness:.3});
const lightMaterial=new T.MeshStandardMaterial({color:'#ffe3a2',emissive:'#f6a54f',emissiveIntensity:.36});
function mesh(target,geo,m,x,y,z,w=1,h=w,d=w,shadow=true){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=shadow;o.receiveShadow=true;target.add(o);return o;
}
function block(target,r,x,y,z,w,h,d,i=0){return mesh(target,chamferBox,mat(r,i),x,y,z,w,h,d)}
function peg(target,a,b,r,i=0){
 const pa=new T.Vector3(...a),pb=new T.Vector3(...b),delta=pb.clone().sub(pa);pa.lerp(pb,.5);
 const m=mesh(target,rod,mat('oak',i),pa.x,pa.y,pa.z,r,delta.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
}
function roof(t){
 const w=2.59,top=4.10,depth=4.16;
 // The lower pitch kicks up at the end; a small ridge bow breaks the silhouette.
 const point=(side,u,v)=>[side*w*u,top-1.50*u-.10*Math.sin(Math.PI*u)+.10*u**6+.065*Math.sin(Math.PI*v),depth*(v-.5)];
 for(const side of [-1,1]){
  const rows=8,cols=14;
  const panel=new T.PlaneGeometry(1,1,16,10),p=panel.attributes.position,uv=panel.attributes.uv;
  for(let k=0;k<p.count;k++){const [x,y,z]=point(side,uv.getX(k),side>0?1-uv.getY(k):uv.getY(k));p.setXYZ(k,x,y-.046,z);}
  panel.computeVertexNormals();mesh(t,panel,mat('clay',1),0,0,0);
  for(let row=0;row<rows;row++)for(let c=0;c<cols;c++){
   const s=side*3351+row*167+c,u=(row+.55)/rows,v=(c+.50+(row%2?.22:-.08))/cols,[x,y,z]=point(side,u,v);
   const t0=point(side,u-.01,v),t1=point(side,u+.01,v);
   const tile=mesh(t,tileMesh,mat('clay',Math.floor(hash(s)*5)),x,y+.027+hash(s+3)*.025,z,w/rows*.70,.057+hash(s+6)*.020,depth/cols*.66);
   tile.rotation.z=Math.atan2(t1[1]-t0[1],t1[0]-t0[0])+(side<0?Math.PI:0);
   tile.rotation.x=(hash(s+11)-.50)*.12;
  }
  for(const v of [0,1])for(let i=0;i<8;i++)peg(t,point(side,i/8,v),point(side,(i+1)/8,v),.082,1);
  const [x,y]=point(side,1,.5);block(t,'oak',x,y-.055,0,.14,.17,depth,1);
 }
 for(let i=0;i<16;i++) {
  const [x,y,z]=point(1,0,(i+.5)/16);
  mesh(t,bulb,mat('clay',i%3),x,y+.022,z,.143,.118,depth/16*.70);
 }
 const v=[],uv=[],index=[];
 for(const side of [-1,1]){
  const k=v.length/3,z=side*1.79;
  v.push(-2.19,2.44,z,2.19,2.44,z,0,4.10,z);uv.push(0,0,1,0,.5,1);
  index.push(k,k+(side>0?1:2),k+(side>0?2:1));
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
 mesh(t,g,mat('lime',2),0,0,0);block(t,'oak',0,3.213,1.83,.117,1.63,.111);
 for(const side of [-1,1])peg(t,[side*2.07,2.60,1.82],[0,4.04,1.82],.066,0);
 for(let row=0;row<7;row++)for(let c=0;c<2;c++){
  block(t,'rock',1.068+(c-.5)*.247+(row%2?.028:-.027),3.16+row*.185,-.61,.242,.178,.49,(row+c)%3);
 }
 block(t,'rock',1.068,4.41,-.61,.67,.137,.65,2);
 const soot=new T.MeshStandardMaterial({color:'#413930',roughness:1});
 mesh(t,chamferBox,soot,1.068,4.487,-.61,.42,.013,.41,false);
}
function glass(t,x,y,z,angle=0){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=angle;t.add(g);
 block(g,'oak',0,0,0,1.115,1.005,.208,1);
 mesh(g,chamferBox,amberGlass,0,.025,.109,.89,.80,.040);
 for(const sx of [-1,1])block(g,'oak',sx*.57,.01,.09,.17,1.06,.17,2);
 block(g,'oak',0,.025,.151,.034,.79,.05,2);block(g,'oak',0,.035,.15,.88,.034,.054,2);
 block(g,'oak',0,-.51,.12,1.24,.11,.32,2);
}
export function makeSunflowerCottage(){
 const t=new T.Group();t.name='sunflower-cottage-sculpt';
 mesh(t,shell,mat('lime'),0,1.45,0,4.46,2.64,3.57);
 for(const zs of [-1,1])for(let i=0;i<11;i++) {
  const x=(i-5)*.407,o=block(t,'rock',x,.185+.025*hash(i+4),zs*(1.775+.018*hash(i)),.411,.292,.155,i%3);
  o.rotation.z=(hash(i+17)-.5)*.12;
 }
 for(const xs of [-1,1])for(let i=0;i<8;i++){
  const z=(i-3.5)*.439;block(t,'rock',xs*2.237,.17+.031*hash(i+96),z,.169,.315,.441,(i+1)%3);
 }
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){
   const y=.43+i*.298,z=1.775,x=side*(2.155-(i%2?.077:0));
   block(t,'rock',x,y,z,i%2?.43:.30,.225,.192,i%3);
   block(t,'rock',side*2.219,y,1.61-(i%2?.091:0),.137,.223,i%2?.37:.30,(i+1)%3);
  }
 }
 block(t,'oak',0,2.523,1.806,4.48,.16,.20,0);
 for(const side of [-1,1])block(t,'oak',side*2.214,2.54,0,.18,.17,3.66,0);
 roof(t);
 mesh(t,doorGeometry,mat('oak',1),-.50,.20,1.838,1.05,1.04,1.06);
 mesh(t,doorGeometry,mat('oak',2),-.50,.215,1.923,.88,.97,.78);
 for(let i=0;i<5;i++)block(t,'oak',-.86+i*.177,.805,1.977,.012,1.12,.017,0);
 for(const y of [.47,1.22])block(t,'oak',-.50,y,2.000,.86,.09,.037,1);
 mesh(t,bulb,hookMaterial,-.19,.941,2.037,.045,.045,.034);
 for(let j=0;j<9;j++){
  const a=(j+.5)*Math.PI/9;
  const o=block(t,'rock',-.5+.637*Math.cos(a),1.43+.425*Math.sin(a),1.90,.214,.207,.21,j%3);o.rotation.z=(a-Math.PI/2)*.72;
 }
 for(const side of [-1,1])for(let j=0;j<4;j++)block(t,'rock',-.50+side*.638,.385+j*.275,1.89,.183,.244,.18,(j+1)%3);
 block(t,'rock',-.50,.053,2.02,1.23,.106,.42,2);
 glass(t,1.17,1.47,1.83);glass(t,2.257,1.40,-.15,Math.PI/2);glass(t,0,3.06,1.80);
 for(let i=0;i<5;i++)block(t,'oak',1.17,.92+i*.032,2.02,1.24,.031,.41,i%3);
 for(let i=0;i<15;i++){
  const x=.65+i*.075,y=1.075+hash(i+11)*.073,z=2.065+(hash(i+29)-.5)*.21;
  const leaf=mesh(t,bulb,mat('moss',i%3),x,y,z,.108,.084,.08,false);leaf.rotation.z=(hash(i)-.5)*1;
  if(i%3!==2)for(let j=0;j<4;j++){const a=j*Math.PI/2;mesh(t,bulb,mat('petal',i%3),x+.032*Math.sin(a),y+.080+.029*Math.cos(a),z+.045,.034,.031,.022,false);}
 }
 // Layered, low foundation plantings kept within the existing facade trim and
 // away from the doorway. The vegetation moves with the house in the editor.
 for(let i=0;i<28;i++){
  const front=i<12,z=front?1.823+hash(i+3)*.19:-1.49+(i-12)*.208;
  const x=front?(i<4?-2.06+i*.14:.71+(i-4)*.202):2.25+hash(i+24)*.14;
  const y=.091+hash(i+2)*.027,h=.10+hash(i+94)*.076;
  for(let j=0;j<4;j++){
   const a=j*2.399+i*.82;
   const leaf=mesh(t,bulb,mat('moss',(i+j)%3),x+Math.sin(a)*.054,y+h*.48,z+Math.cos(a)*.049,.037,h,.022,false);
   leaf.rotation.set(Math.cos(a)*.60,a,Math.sin(a)*.77);
  }
  if(i%3===1)for(let j=0;j<5;j++){
   const a=j*1.257+i;
   mesh(t,bulb,mat('petal',i%3),x+.025*Math.sin(a),y+h+.025,z+.027*Math.cos(a),.023,.014,.024,false);
  }
 }
 const sconce=mesh(t,rod,hookMaterial,-1.39,1.87,1.94,.083,.12,.083,false);
 sconce.rotateX(Math.PI/2);
 mesh(t,bulb,lightMaterial,-1.39,1.74,2.00,.071,.103,.072,false);
 mesh(t,rod,hookMaterial,-1.39,1.84,2.00,.092,.043,.092,false);
 mesh(t,rod,hookMaterial,-1.39,1.635,2.00,.088,.038,.088,false);
 return t;
}
