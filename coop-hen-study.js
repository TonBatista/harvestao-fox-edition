import * as T from './three.module.js';
import {borrowCoopHen,preloadCoopHen} from './coop-hen-asset.js?v=0.58.3';
import {LIVESTOCK} from './animal-care.js?v=0.61.11';

const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
const clay=new T.MeshStandardMaterial({vertexColors:true,roughness:.84});
const small=new T.SphereGeometry(1,10,8),block=new T.BoxGeometry(2,2,2);
const clamp=(n)=>Math.max(0,Math.min(1,n));
export const COOP_HEN_SIZE=.70;
const ease=(n)=>{n=clamp(n);return n*n*(3-2*n)};
const lerp=(a,b,t)=>a+(b-a)*t;
function smooth(a,b,c,d,t){return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))}
const group=(parent,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
const up=new T.Vector3();
function geometry(P,I,C){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function mesh(parent,name,g,material=painted,shadow=true){
 const m=new T.Mesh(g,material);m.name=name;m.castShadow=shadow;m.receiveShadow=shadow;parent.add(m);return m;
}
function solidParts(parent,name,list){
 const p=[],c=[],i=[],v=new T.Vector3(),q=new T.Quaternion(),m=new T.Matrix4();
 for(const [paint,x,y,z,rx,ry,rz,rot,shape=small] of list){
  const color=new T.Color(paint),a=shape.attributes.position,d=p.length/3;
  q.setFromEuler(new T.Euler(0,rot||0,0));m.compose(new T.Vector3(x,y,z),q,new T.Vector3(rx,ry,rz));
  for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(m);p.push(v.x,v.y,v.z);c.push(color.r,color.g,color.b)}
  for(let j=0;j<shape.index.count;j++)i.push(d+shape.index.getX(j));
 }
 return mesh(parent,name,geometry(p,i,c),clay,false);
}

// Upright single shell of the drawing, not a long anatomical neck or two volumes.
// [height, half-width, half-depth, front offset] from the belly to the forehead.
const SHELL=[
 [.076,0,0,.042],[.103,.180,.124,.045],[.160,.302,.206,.039],
 [.252,.409,.267,.023],[.353,.432,.290,.014],[.455,.411,.292,.005],
 [.557,.384,.287,.005],[.653,.351,.266,.024],[.748,.307,.228,.055],
 [.824,.249,.181,.071],[.883,.175,.125,.066],[.921,.099,.067,.060],[.946,0,0,.053]
];
function bodyAt(y){
 let j=0;while(j<SHELL.length-2&&SHELL[j+1][0]<y)j++;
 const a=SHELL[Math.max(0,j-1)],b=SHELL[j],c=SHELL[j+1],d=SHELL[Math.min(SHELL.length-1,j+2)],t=clamp((y-b[0])/(c[0]-b[0]));
 return [Math.max(.0001,smooth(a[1],b[1],c[1],d[1],t)),Math.max(.0001,smooth(a[2],b[2],c[2],d[2],t)),smooth(a[3],b[3],c[3],d[3],t)];
}
function frontAt(x,y){const [rx,rz,cz]=bodyAt(y);return cz+rz*Math.sqrt(Math.max(.025,1-x*x/(rx*rx)))}
function bodyShell(parent){
 const p=[],c=[],ix=[],rings=34,res=34,color=new T.Color(),ivory=new T.Color('#fff6de'),sand=new T.Color('#cbb18a');
 const add=(x,y,z,a)=>{
  p.push(x,y,z);
  const lift=ease((y-.096)/.59),warm=.94+.060*Math.max(0,a);
  color.copy(sand).lerp(ivory,lift).multiplyScalar(warm);c.push(color.r,color.g,color.b);
 };
 add(0,SHELL[0][0],SHELL[0][3],0);
 for(let r=1;r<rings;r++){
  const y=lerp(SHELL[0][0],SHELL.at(-1)[0],r/rings),[rx,rz,cz]=bodyAt(y);
  for(let i=0;i<res;i++){
   const t=i/res*Math.PI*2,x=Math.cos(t),z=Math.sin(t);
   add(rx*x,y,cz+rz*z,z);
   if(r===1)ix.push(0,1+i,1+(i+1)%res);
   else{const a=1+(r-2)*res+i,b=1+(r-2)*res+(i+1)%res;ix.push(a,a+res,b,b,a+res,b+res)}
  }
 }
 const top=p.length/3;add(0,SHELL.at(-1)[0],SHELL.at(-1)[3],1);
 for(let i=0;i<res;i++)ix.push(top-res+(i+1)%res,top-res+i,top);
 return mesh(parent,'white-upright-shell',geometry(p,ix,c),clay);
}

const MASK=[
 [0,.779],[-.099,.784],[-.206,.826],[-.273,.811],[-.321,.745],[-.327,.681],
 [-.298,.615],[-.252,.578],[-.199,.591],[-.151,.617],[-.119,.596],[-.117,.547],
 [-.143,.490],[-.169,.432],[-.150,.383],[-.112,.364],[-.069,.371],[-.041,.396],
 [-.030,.423],[-.006,.384],[.026,.369],[.074,.375],[.103,.405],[.098,.457],
 [.076,.510],[.066,.556],[.087,.584],[.121,.576],[.153,.544],[.212,.532],
 [.273,.550],[.318,.595],[.334,.659],[.321,.725],[.286,.780],[.231,.811],
 [.179,.806],[.112,.782],[.048,.775]
];
const CREST=[
 [-.272,.881],[-.291,.927],[-.281,1.015],[-.247,1.085],[-.190,1.148],
 [-.136,1.182],[-.079,1.185],[-.037,1.161],[-.016,1.113],[-.017,1.074],
 [.027,1.095],[.082,1.089],[.123,1.059],[.137,1.014],[.119,.978],
 [.161,.958],[.190,.914],[.180,.873],[.146,.840],[.109,.857],[.052,.883],
 [-.017,.903],[-.098,.909],[-.178,.898]
];
const WING=[
 [.148,.449],[.094,.529],[.019,.566],[-.063,.560],[-.145,.524],[-.207,.476],
 [-.229,.422],[-.208,.397],[-.226,.360],[-.192,.341],[-.183,.304],[-.112,.277],
 [-.037,.271],[.029,.301],[.092,.359],[.135,.404]
];
const TAIL=[
 [-.322,.268],[-.377,.310],[-.373,.359],[-.420,.395],[-.437,.447],
 [-.411,.472],[-.466,.528],[-.464,.573],[-.423,.608],[-.383,.596],[-.412,.650],
 [-.383,.700],[-.331,.723],[-.272,.702],[-.239,.749],[-.169,.762],
 [-.103,.731],[-.069,.675],[0,.655],[.069,.675],[.103,.731],[.169,.762],
 [.239,.749],[.272,.702],[.331,.723],[.383,.700],[.412,.650],[.383,.596],
 [.423,.608],[.464,.573],[.466,.528],[.411,.472],[.437,.447],[.420,.395],
 [.373,.359],[.377,.310],[.322,.268],[.169,.236],[0,.226],[-.169,.236]
];
function outline(points,steps,curve){
 const n=points.length,out=[];for(let i=0;i<n;i++)for(let j=0;j<steps;j++){
  const t=j/steps,p=points[i],q=points[(i+1)%n],a=points[(i+n-1)%n],d=points[(i+2)%n];
  out.push(curve?[smooth(a[0],p[0],q[0],d[0],t),smooth(a[1],p[1],q[1],d[1],t)]:[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]);
 }return out;
}
// Ear-clip into exact ragged silhouette before adding one subdivision per triangle.
// This handles a two-lobed wattle and crest without fan triangles spanning notches.
function paintedShape(parent,name,points,project,paintF,panel={smooth:true,rim:'#523624',thickness:.009,reverse:false}){
 const rim=panel.rim,thickness=panel.thickness,n=panel.smooth===false?points.length:points.length*3;
 const path=outline(points,panel.smooth===false?1:3,panel.smooth!==false);
 const triangulation=T.ShapeUtils.triangulateShape(path.map(([x,y])=>new T.Vector2(x,y)),[]);
 const p=[],col=[],indices=[];
 const rgb=new T.Color();
 const add=(x,y,raised)=>{
  const v=project(x,y,raised);p.push(...v);
  rgb.set(paintF(x,y,raised));col.push(rgb.r,rgb.g,rgb.b);
 };
 // Tessellate long diagonals before projection onto the curved shell. A coarse
 // triangle chord drops below the shell and creates white gaps in the red mask.
 const points2=path.map(([x,y])=>[x,y,0]);
 let triangles=triangulation;
 let boundary=new Set(path.map((_,i)=>edgeKey(i,(i+1)%path.length)));
 function edgeKey(a,b){return a<b?a+':'+b:b+':'+a;}
 const steps=name==='red-face-and-wattle'?3:name.startsWith('wing-')?2:1;
 for(let level=0;level<steps;level++){
  const midpoints=new Map(),border=new Set(),split=[];
  function midpoint(a,b){
   const key=edgeKey(a,b);if(midpoints.has(key))return midpoints.get(key);
   const pa=points2[a],pb=points2[b],edge=boundary.has(key),i=points2.length;
   points2.push([(pa[0]+pb[0])*.5,(pa[1]+pb[1])*.5,edge?0:.40]);midpoints.set(key,i);
   if(edge){border.add(edgeKey(a,i));border.add(edgeKey(i,b));}return i;
  }
  for(const [a,b,c] of triangles){const d=midpoint(a,b),e=midpoint(b,c),f=midpoint(c,a);split.push([a,d,f],[d,b,e],[e,c,f],[d,e,f]);}
  triangles=split;boundary=border;
 }
 for(const [x,y,raised] of points2)add(x,y,raised);
 for(const [a,b,c] of triangles)if(panel.reverse)indices.push(a,c,b);else indices.push(a,b,c);
 if(rim&&thickness){
  const delta=new T.Vector3(),center=new T.Vector3(),normal=new T.Vector3(),bitangent=new T.Vector3();
  const bare=path.map(([x,y])=>new T.Vector3(...project(x,y,0)));
  const colRim=new T.Color(rim),ring=p.length/3,res=6;
  for(let j=0;j<n;j++){
   center.copy(bare[j]);
   delta.copy(bare[(j+1)%n]).sub(bare[(j+n-1)%n]).normalize();
   normal.copy(delta).cross(up.set(0,1,0)).normalize();
   if(normal.lengthSq()<.0001)normal.copy(delta).cross(up.set(0,0,1)).normalize();
   bitangent.copy(delta).cross(normal).normalize();
   for(let l=0;l<res;l++){
    const t=l/res*Math.PI*2,u=normal.clone().multiplyScalar(thickness*Math.cos(t)).addScaledVector(bitangent,thickness*Math.sin(t)).add(center);
    p.push(u.x,u.y,u.z);col.push(colRim.r,colRim.g,colRim.b);
    const a=ring+j*res+l,b=ring+j*res+(l+1)%res,c=ring+((j+1)%n)*res+l,d=ring+((j+1)%n)*res+(l+1)%res;indices.push(a,c,b,b,c,d);
   }
  }
 }
 return mesh(parent,name,geometry(p,indices,col),painted,false);
}
function platedColor(top,bottom,scale,from=.3){
 const hi=new T.Color(top),lo=new T.Color(bottom),out=new T.Color();
 return (_x,y,raised)=>out.copy(lo).lerp(hi,ease((y-from)*scale)).multiplyScalar(raised?1.025:1);
}
function eggPaint(parent){
 const deformable=[bodyShell(parent)];
 const bodyGlaze=platedColor('#fff7e0','#e8cda1',3.7,.28);
 const positive=(x,y,raised)=>[x,y,frontAt(x,y)+.014+raised*.012];
 // Mask and double wattle are one uninterrupted cut shape.
 deformable.push(paintedShape(parent,'red-face-and-wattle',MASK,positive,
  platedColor('#ed6252','#c74332',2.8,.38),{smooth:true,rim:'#553324',thickness:.009}));
 // Crest curves backward from the front of the brow as in the drawing.
 const crownFront=(x,y,raised)=>[x,y,.138+.03*x+raised*.033-(y-.87)*.19];
 const crownBack=(x,y,raised)=>[x,y,.116+.03*x-raised*.026-(y-.87)*.19];
 const crestPaint=platedColor('#ee594a','#c43727',3,.855);
 deformable.push(paintedShape(parent,'oversized-comb',CREST,crownFront,crestPaint,{smooth:true,rim:'#533726',thickness:.011}));
 deformable.push(paintedShape(parent,'comb-back',CREST,crownBack,crestPaint,{smooth:true,rim:null,reverse:true}));
 for(const side of [-1,1]){
  const wing=(z,y,raised)=>{
   const [rx,rz,cz]=bodyAt(y),r=(z-cz)/rz;
   return [side*(rx*Math.sqrt(Math.max(.045,1-r*r))+.005+raised*.035),y,z];
  };
  deformable.push(paintedShape(parent,side<0?'wing-left':'wing-right',WING,wing,bodyGlaze,{smooth:true,rim:'#7b5436',thickness:.007,reverse:side>0}));
 }
 const tailPaint=platedColor('#cfb384','#987b51',1.75,.28);
 const tail=(x,y,raised)=>[x,y,-.256-Math.abs(x)*.20-(y-.235)*.245-raised*.020];
 deformable.push(paintedShape(parent,'ochre-tail-fan',TAIL,tail,tailPaint,{smooth:true,rim:'#6c5033',thickness:.009,reverse:true}));
 deformable.push(paintedShape(parent,'diamond-beak',[[0,.685],[-.075,.608],[-.062,.576],[0,.515],[.064,.576],[.075,.608]],
  (x,y,raised)=>[x,y,frontAt(x,y)+.052+raised*.059],platedColor('#ffe087','#d58b35',7,.52),
  {smooth:false,rim:'#5d3a24',thickness:.010}));
 // The dark horizontal line separates upper and lower wedge.
 deformable.push(paintedShape(parent,'beak-split',[[-.064,.579],[.064,.581],[.063,.570],[-.061,.569]],
  (x,y,raised)=>[x,y,frontAt(x,y)+.064+Math.max(0,1-Math.abs(x)/.064)*.043+raised*.005],()=> '#714621',{smooth:false}));
 const eyes=[];
 for(const side of [-1,1]){
  const cx=side*(side<0?.191:.185),cy=side<0?.711:.702;
  const eye=[[-.035,-.032],[-.023,-.052],[.003,-.050],[.025,-.036],[.036,-.010],[.032,.020],[.013,.039],[-.008,.042],[-.025,.022]];
  const rotate=(x,y)=>{
   const a=side*.29,c=Math.cos(a),s=Math.sin(a);return [cx+x*c-y*s,cy+x*s+y*c];
  };
  const body=(x,y,raised)=>{const [rx,ry]=rotate(x,y);return [rx,ry,frontAt(rx,ry)+.032+raised*.007]};
  eyes.push(paintedShape(parent,side<0?'bean-eye-left':'bean-eye-right',eye,body,()=> '#272018',{smooth:true}));
  const highlight=(x,y,raised)=>{const [rx,ry]=rotate(x,y);return [rx,ry,frontAt(rx,ry)+.044+raised*.004]};
  eyes.push(paintedShape(parent,side<0?'cream-glint-left':'cream-glint-right',[[-.009,.029],[.003,.030],[.009,.023],[.006,.011],[-.004,.010],[-.010,.018]],highlight,()=> '#fff0cb',{smooth:true}));
 }
 return {deformable,eyes};
}
function binder(objects,eyes){
 const list=[...objects.map(o=>[o,false]),...eyes.map(o=>[o,true])].map(([o,blink])=>{
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,orig=p.array.slice(),orn=n.array.slice();
  o.geometry.boundingSphere.radius+=.27;p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  const weight=Float32Array.from({length:p.count},(_,i)=>ease((orig[i*3+1]-.27)/.58)*(.4+.60*ease((orig[i*3+2]+.27)/.51)));let ey=0;for(let i=1;i<orig.length;i+=3)ey+=orig[i];ey/=p.count;
  return {p,n,orig,orn,weight,blink,ey};
 });
 const tmp=new T.Vector3();let last=[Infinity,Infinity,Infinity];
 return (pitch,yaw,blink)=>{
  if(Math.abs(last[0]-pitch)+Math.abs(last[1]-yaw)+Math.abs(last[2]-blink)<.003)return;last=[pitch,yaw,blink];
  const cx=Math.cos(pitch),sx=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
  for(const {p,n,orig,orn,weight,blink:isEye,ey} of list){
   for(let i=0;i<p.count;i++){
    const q=i*3,w=weight[i],x=orig[q],yy=isEye?ey+(orig[q+1]-ey)*blink:orig[q+1],y=yy-.485,z=orig[q+2]-.02,xx=cy*x+sy*z,zz=-sy*x+cy*z;
    p.setXYZ(i,x+(xx-x)*w,yy+(cx*y-sx*zz-y)*w,orig[q+2]+(sx*y+cx*zz-z)*w);
    const nx=orn[q],ny=orn[q+1],nz=orn[q+2],dx=cy*nx+sy*nz,dz=-sy*nx+cy*nz;
    tmp.set(nx+(dx-nx)*w,ny+(cx*ny-sx*dz-ny)*w,nz+(sx*ny+cx*dz-nz)*w).normalize();n.setXYZ(i,tmp.x,tmp.y,tmp.z);
   }p.needsUpdate=true;n.needsUpdate=true;
  }
 };
}
export function buildCoopHen(k,x,z,seed=0,animalId='pipoca',{stationary=false}={}){
 const base=group(k.dynamic,'coop-hen-'+animalId,x,0,z),body=group(base,'torso-pivot');
 const {deformable,eyes}=eggPaint(body),deform=binder(deformable,eyes);
 base.scale.setScalar((.90+(Math.abs(seed)%5)*.009)*COOP_HEN_SIZE);
 const feet=[];let sculpt=null;preloadCoopHen();
 for(const s of[-1,1]){
  const foot=group(base,s<0?'leg-left':'leg-right',s*.135,.136,.08);
  const parts=[['#bb733e',0,-.052,0,.037,.074,.033],['#d7a067',0,-.110,.033,.054,.020,.064]];
  for(const toe of [-1,0,1])parts.push(['#dfab71',toe*.032,-.115,.069,.012,.015,.034,toe*.25,block]);
  solidParts(foot,'feet',parts);feet.push(foot);
 }
 const idleYaw=stationary?0:.48+Math.sin(seed*1.4)*.76;base.rotation.y=idleYaw;
 k.animate((_dt,time)=>{
  const p=time+seed*.59,phase=((p*1.04)%7.3+7.3)%7.3;
  const peck=!stationary&&phase<.8?Math.pow(Math.sin(phase/.8*Math.PI),2):0;
  const walkPhase=base.userData.walkPhase,moving=Number.isFinite(walkPhase);
  const gait=stationary&&moving?walkPhase:p*5.4,walking=.5+.5*Math.sin(p*.9),step=stationary?(moving?.8:0):walking*walking*(1-peck);
  const dr=.145*Math.sin(p*.65);
  if(!stationary){base.position.x=x+Math.sin(idleYaw)*dr;base.position.z=z+Math.cos(idleYaw)*dr;base.rotation.y=idleYaw+Math.sin(p*.56)*.22;}
  if(!sculpt){
   sculpt=borrowCoopHen();
   if(sculpt){base.add(sculpt.model);body.visible=false;for(const foot of feet)foot.visible=false;}
  }
  if(sculpt){
   const cycle=stationary?(moving?gait/(Math.PI*2):0):p*.78;
   sculpt.mixer.setTime((((cycle%1)+1)%1)*sculpt.duration);
   sculpt.model.rotation.x=peck*.32;sculpt.model.position.y=-peck*.027;
   sculpt.model.scale.y=1-Math.max(0,peck)*.045;
   return;
  }
  body.position.y=Math.abs(Math.sin(gait))*step*.017-peck*.048;body.scale.y=1+Math.sin(p*2.2)*.014;
  body.rotation.x=peck*.48+Math.sin(gait)*step*.045;
  const blinkPhase=((p+.11)%3.55+3.55)%3.55,blink=blinkPhase<.125?Math.max(.15,Math.abs(1-blinkPhase/.0625)):1;
  deform(peck*.63+Math.sin(p*2.6)*.027,(1-peck)*Math.sin(p*.98)*.073,blink);
  feet.forEach((leg,i)=>{const swing=Math.sin(gait+i*Math.PI);leg.rotation.x=step?swing*step*.32:0;leg.position.y=.136+Math.max(0,swing)*step*.042;});
 });
 const name=LIVESTOCK.find(a=>a.id===animalId)?.name||'Galinha';
 k.interact?.({x,z,label:'Acariciar '+name,type:'pet',data:{name,animal:'chicken',animalId},radius:1.3});
 return base;
}
