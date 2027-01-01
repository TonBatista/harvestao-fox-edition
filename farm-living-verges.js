import {grassMotion} from './grass-motion.js';
import {lushGrassGeometry,meadowPatches,meadowColor} from './lush-grass.js';
import {lawnKey,mow} from './lawn.js';
import {leafLight} from './botanical.js';
import * as T from './three.module.js';
import {laneCoverage} from './farm-garden-art.js?v=0.61.0';

const {sqrt,cos,sin,PI,round}=Math;
const smooth=T.MathUtils.smoothstep;
const seed=(i,s)=>{const n=sin(849.27*i+13.43*s+5.8)*46857.392;return n-Math.floor(n);};
const palette=['#729d46','#8ca853','#6b913e','#93ad5b','#578244','#7b9a4a','#a2b466'];
const patches=[
 [-4.25,3.8,2.85,1.8,490], [4.23,3.9,2.6,2.35,490],
 [-3.55,7.25,3.55,2.5,710], [2.68,7.20,3.25,2.4,710],
 [-4.95,.94,2.65,2.5,420], [4.91,.40,2.60,2.78,420],
];
const arch=[
 [21.45,-12.3,2.7,1.2,250],[21.05,-17.4,2.35,1.02,215],
 [24.8,-11.65,1.5,1.3,175],[24.15,-18.75,1.8,1.05,175],
];

export function lawnPointAllowed(x,z,{lanes,footprints,occupied,field,tile}){
 if(x<=-21.5||x>=25.65||z<=-25.65||z>=25.65||laneCoverage(x,z,lanes)>.32)return false;
 for(const p of footprints){
  const u=(x-p.x)*p.c-(z-p.z)*p.s,v=(x-p.x)*p.s+(z-p.z)*p.c;
  if(Math.abs(u)<p.w*.5+.20&&Math.abs(v)<p.d*.5+.20)return false;
 }
 if(Math.abs(x-24.9)<1.7&&Math.abs(z+15)<2.65)return false;
 const xx=round((x-field.x)/tile),zz=round((z-field.z)/tile);
 return !(xx>=0&&xx<field.cols&&zz>=0&&zz<field.rows&&occupied.has(xx+zz*field.cols));
}

export function vergePoints(house,mask){
 if(!house)return [];
 const angle=house.angle||0,c=cos(angle),s=sin(angle);
 return patches.concat(arch).map(([u,v,ru,rv,count],id)=>{
  const points=[];
  for(let i=0;i<count;i++){
   const q=i+983*id,theta=2*PI*seed(q,1),radius=sqrt(seed(q,2));
   const ring=radius*(1+.095*sin(3*theta+id)+.060*sin(7*theta));
   const a=u+ru*ring*cos(theta),b=v+rv*ring*sin(theta);
   const x=id<patches.length?house.x+a*c+b*s:a;
   const z=id<patches.length?house.z-a*s+b*c:b;
   if(!lawnPointAllowed(x,z,mask))continue;
   const pocket=.58+.42*(.5+.5*sin(a*2.88+b*.79)*sin(b*1.83-a*.46));
   const edge=1-.47*smooth(radius,.62,1.06);
   if(seed(q,5)>pocket*edge+.23)continue;
   points.push({x,z,a:seed(q,12)*2*PI,spread:.66+.53*seed(q,8),height:(.62+.55*seed(q,7))*edge*pocket,tone:Math.floor(seed(q,9)*palette.length)});
  }
  return points;
 });
}

// Low wildflowers and broad leaves read as a midground layer, rather
// than scattered disconnected blades. All share the existing safe lawn mask.
function flowerSprig(){
 const v=[],c=[],idx=[];
 function petal(cx,cy,cz,angle,length,width,shade){
  const base=v.length/3;
  for(let j=0;j<=5;j++){
   const t=j/5,r=t*length,w=(.20+.80*sin(PI*t))*width;
   for(let side=-1;side<=1;side++){
    v.push(cx+cos(angle)*r-sin(angle)*w*side,cy+t*.039-.053*t*t+Math.abs(side)*.008*sin(PI*t),cz+sin(angle)*r+cos(angle)*w*side);
    const factor=(.84+.16*t)*(side===0?1:.88);c.push(shade.r*factor,shade.g*factor,shade.b*factor);
   }
   if(j>0)for(let i=0;i<2;i++){const a=base+(j-1)*3+i;idx.push(a,a+1,a+4,a,a+4,a+3)}
  }
 }
 const green=new T.Color('#62913d'),cream=new T.Color('#fff1c7'),ochre=new T.Color('#f2b64e');
 const daisy=new T.Color('#fff0d0'),gold=new T.Color('#efb751');
 for(let k=0;k<3;k++){
  const a=k*2.4+.44,h=.19+.053*k,x=cos(a)*.065,z=sin(a)*.065;
  const n=v.length/3;
  for(let j=0;j<3;j++){
   const t=j/2;
   for(let side of [-1,1]){v.push(x*t+side*.010,h*t,z*t);c.push(green.r,green.g,green.b);}
   if(j){const q=n+(j-1)*2;idx.push(q,q+1,q+3,q,q+3,q+2);}
  }
  for(let j=0;j<6;j++)petal(x,h,z,a+j*PI/3,.068,.019,k===1?ochre:j%2?daisy:cream);
  for(let j=0;j<5;j++)petal(x,h+.008,z,a+j*PI*2/5,.023,.014,gold);
  petal(x*.5,h*.36,z*.5,a,.13,.036,green);petal(x*.6,h*.50,z*.6,a+.99,.11,.031,green);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function bladeBouquet(){
 const vertices=[],indices=[],colors=[];
 for(let i=0;i<6;i++){
  const a=i*2.399963,h=.115+.19*seed(i,3),w=.012+.012*seed(i,2),arc=.08+.093*seed(i,8),x=cos(a),z=sin(a),base=vertices.length/3;
  for(let j=0;j<3;j++){
   const u=j*.34,reach=.018+u*u*arc,half=w*(1-u*.95),y=h*u;
   const t=.53+.44*u;
   vertices.push(x*reach-z*half,y,z*reach+x*half,x*reach+z*half,y+.005,z*reach-x*half);
   colors.push(t*.83,t*.94,t*.68,t*.84,t*.98,t*.71);
   if(j){const k=base+(j-1)*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  vertices.push(x*arc,h,z*arc);colors.push(1.0,1.0,.78);indices.push(base+4,base+6,base+5);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();return g;
}

export function makeLivingVerges({smallDevice=false,denseField=false}={}){
 const root=new T.Group();root.name='woven-3d-grass-verges';
 const geo=lushGrassGeometry(),flowers=flowerSprig(),dummy=new T.Object3D(),color=new T.Color(),material=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
 leafLight(material);grassMotion(material);
 const flowerMaterial=grassMotion(new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}),{flower:true});
 const seasonColors=['#ffffff','#edeab8','#eacb81'];
 let last='',lastDay='',state;
 const cells=new Map();
 function index(m,i,p){
  const id=lawnKey(p.x,p.z);
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push({m,i,base:dummy.scale.y});
 }
 function paint(id){
  const scale=1-.91*Math.min(1,Math.max(0,state.lawnCuts?.[id]||0)/8);
  for(const {m,i,base} of cells.get(id)){
   m.instanceMatrix.array[i*16+5]=base*scale;
   m.instanceMatrix.needsUpdate=true;
  }
 }
 function cut(x,z,r){return mow(state,cells,x,z,r,paint)}

 function refresh(house,field,tile,plots,lanes,footprints,season,save={}){
  state=save;
  root.visible=season!==3;
  if(season===3)return;
  material.color.set(seasonColors[season]||seasonColors[0]);flowerMaterial.color.set(season===2?'#e1c89a':'#fff9ec');
  const keys=new Set(plots.filter(p=>p.tilled||p.obstacle||p.crop).map(p=>p.x+p.z*field.cols));
  const stamp=JSON.stringify([house,lanes,footprints,[...keys],state.farmStumps]);
  footprints=footprints.slice();
  for(const p of Object.values(state.farmStumps||{}))footprints.push({...p,w:.55,d:.55});
  const date=[state.year,state.season,state.day].join('/');
  if(stamp===last){
   if(lastDay!==date)for(const id of cells.keys())paint(id);
   lastDay=date;return;
  }
  lastDay=date;
  last=stamp;cells.clear();
  for(const m of [...root.children]){root.remove(m);m.dispose();}
  const mask={field,tile,occupied:keys,lanes,footprints:footprints.map(p=>({...p,c:cos(p.angle||0),s:sin(p.angle||0)}))};
  const all=vergePoints(house,mask);
  if(denseField){
   // The field remains fully farmable. As soon as a tile is worked,
   // its grass and the overhang of its neighbours are removed.
   const fieldBox={x:field.x+(field.cols-1)*tile/2,z:field.z+(field.rows-1)*tile/2,w:field.cols*tile,d:field.rows*tile};
   const clear=(x,z)=>Math.abs(z-1.1-1.34*sin(x*.287))>1.99&&[[0,0],[.29,0],[-.29,0],[0,.29],[0,-.29]].every(([u,v])=>lawnPointAllowed(x+u,z+v,mask));
   for(const patch of meadowPatches(fieldBox,{clear,coarse:smallDevice,spacing:smallDevice?.36:.30})){
    all.push(patch.map(p=>({...p,a:p.angle,height:p.height*.77,spread:p.scale,tone:0,dense:true})));
   }
  }
  // Small grass pockets flanking the doors. Reuse the same exclusion mask.
  const extra=[];
  for(const building of mask.footprints){
   if(!['barn','toolroom','coop','stable'].includes(building.farmObject))continue;
   for(let i=0;i<240;i++){
    const side=i%2?1:-1,dx=side*(building.w/2-.4+seed(i,11)*1.6),dz=building.d/2+seed(i,21)*1.7;
    const x=building.x+building.c*dx+building.s*dz,z=building.z-building.s*dx+building.c*dz;
    if(lawnPointAllowed(x,z,mask))extra.push({x,z,a:seed(i,2)*PI*2,height:.31+.57*seed(i,3),spread:.72,tone:i%palette.length});
   }
  }
  if(extra.length)all.push(extra);
  for(const points of all){
   const group=smallDevice&&!points[0]?.dense?points.filter((_,i)=>i%3!==2):points;
   if(!group.length)continue;
   const m=new T.InstancedMesh(geo,material,group.length);
   if(group[0]?.dense)m.name='mowable-dense-pasture';
   m.receiveShadow=true;
   group.forEach((p,i)=>{
    dummy.position.set(p.x,.065,p.z);dummy.rotation.set(0,p.a,0);
    dummy.scale.set(p.spread,p.height,p.spread);dummy.updateMatrix();
    m.setMatrixAt(i,dummy.matrix);index(m,i,p);m.setColorAt(i,p.dense?meadowColor(p.x,p.z,p.s,color):color.set(palette[p.tone]));
   });
   m.computeBoundingSphere();m.boundingSphere.radius+=.42;root.add(m);
  }
  const blooms=all.flatMap((patch,k)=>patch.filter((p,i)=>
   i%(p.dense?85:smallDevice?23:15)===0&&seed(i,k+25)>.15&&sin(p.x*.6+p.z*.7)>.20
  ));
  if(blooms.length){
   const m=new T.InstancedMesh(flowers,flowerMaterial,blooms.length);m.name='native-courtyard-wildflowers';m.receiveShadow=true;
   blooms.forEach((p,i)=>{const stretch=.72+.55*seed(i,16);dummy.position.set(p.x,.072,p.z);dummy.rotation.set(0,p.a,0);dummy.scale.set(stretch,stretch,stretch);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);index(m,i,p);});
   m.computeBoundingSphere();m.boundingSphere.radius+=.42;root.add(m);
  }
  for(const id of cells.keys())if(state.lawnCuts?.[id])paint(id);
 }
 return {root,refresh,cut};
}
