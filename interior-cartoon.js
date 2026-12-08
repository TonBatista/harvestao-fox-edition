/* Painted timber for the diorama interiors. This pass is cosmetic only. */
import * as T from './three.module.js';

const N=256;
const frac=n=>n-Math.floor(n);
const pick=n=>frac(Math.sin(n*19.371+42.71)*41562.117);
const PAINT_CACHE=new WeakMap();
const UV_CACHE=new WeakMap();
const PIN_GEOMETRY=new T.BoxGeometry(.052,.052,.019);
PIN_GEOMETRY.userData.shared=true;
const PIN_MATERIAL=new T.MeshStandardMaterial({color:'#67503c',roughness:.77,metalness:.18});
const CORD_GEOMETRY=new T.TorusGeometry(.082,.008,5,14);
CORD_GEOMETRY.userData.shared=true;
const CORD_MATERIAL=new T.MeshStandardMaterial({color:'#b89464',roughness:1});
const CHIP_GEOMETRY=new T.BoxGeometry(1,1,1);
CHIP_GEOMETRY.userData.shared=true;
const CHIP_MATERIAL=new T.MeshStandardMaterial({color:'#fffaf0',roughness:1});
const themes={
 living:{tint:'#ebd0ad',ambient:'#fff0db',sun:'#ffdeb1',exposure:1.02,scatter:0},
 reading:{tint:'#ccb891',ambient:'#fff0dc',sun:'#f6e0bd',exposure:1.02,scatter:0},
 barn:{tint:'#b78c68',ambient:'#f4e4ce',sun:'#ffd19f',exposure:1.00,scatter:35,material:'hay'},
 workshop:{tint:'#c69971',ambient:'#f0e4db',sun:'#ffcb99',exposure:1.00,scatter:29,material:'chips'},
 service:{tint:'#ded2b4',ambient:'#f4f3e7',sun:'#f8e7c7',exposure:1.035,scatter:0},
 mineral:{tint:'#b4a795',ambient:'#e7e9ef',sun:'#f4d5b5',exposure:1.00,scatter:23,material:'earth'},
 hall:{tint:'#d7ad81',ambient:'#fff0e0',sun:'#ffe0b6',exposure:1.01,scatter:0},
};
const kinds={
 house:'living',residentHome:'living',rosaHouse:'living',fisherHouse:'living',inn:'living',
 library:'reading',birdClub:'reading',chapel:'reading',
 barn:'barn',harasOffice:'barn',
 smithy:'workshop',carpenter:'workshop',mechanic:'workshop',toolroom:'workshop',
 agroShop:'service',vetClinic:'service',clothesShop:'service',artSchool:'service',clinic:'service',market:'service',
 mine:'mineral',lighthouse:'mineral',lighthouseUpper:'mineral',capoeiraHall:'hall',
};
export function interiorArtLighting(id){
 const info=themes[kinds[id]];return info?{ambient:info.ambient,sun:info.sun,exposure:info.exposure}:null;
}
let pigment;

function texture(){
 if(pigment)return pigment;
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=c.height=N;
 const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#f4e4cb';g.fillRect(0,0,N,N);
 const paints=['#b79a7630','#9b745932','#ffffff72','#d8ba893c','#c3a57a26'];
 for(let i=0;i<31;i++){
  const y=pick(i+10)*N,x0=pick(i+23)*-31,x1=69+pick(i+66)*198;
  const y0=y+(pick(i+431)-.5)*13;
  g.fillStyle=paints[i%paints.length];g.beginPath();g.moveTo(x0,y0);
  g.bezierCurveTo(x0+(x1-x0)*.43,y0+10,x1*.68,y0-12,x1,y0+1);
  g.bezierCurveTo(x1*.74,y0+4,x0+(x1-x0)*.23,y0+17,x0,y0+8);
  g.closePath();g.fill();
 }
 // Thin hand-painted fibers are broken into small tapered segments, with a dry brush highlight.
 for(let i=0;i<37;i++){
  const x=pick(i+211)*N,y=pick(i+87)*N,w=16+pick(i+520)*80,sy=pick(i+491)*4-2;
  g.strokeStyle=i%6===0?'#916e5148':i%3===0?'#fffaea8a':'#ad8a6341';
  g.lineWidth=.6+pick(i+720)*1.55;g.lineCap='round';g.beginPath();g.moveTo(x,y);
  g.bezierCurveTo(x+w*.31,y+sy,x+w*.73,y-sy*.65,x+w,y+sy*.45);g.stroke();
 }
 for(const [x,y,r] of [[48,61,1],[181,179,.78]]){
  for(let i=0;i<3;i++){
   g.strokeStyle=i?'#a7896556':'#9d7f5e72';g.lineWidth=(i?.8:1.45)*r;
   g.beginPath();g.ellipse(x+i*.61,y,(9+i*5)*r,(2.8+i*2.9)*r,-.12,0,Math.PI*2);g.stroke();
  }
 }
 pigment=new T.CanvasTexture(c);pigment.name='interior-cartoon-dry-brush';pigment.colorSpace=T.SRGBColorSpace;
 pigment.wrapS=pigment.wrapT=T.RepeatWrapping;pigment.anisotropy=2;
 return pigment;
}

function painted(source,map,theme){
 if(!PAINT_CACHE.has(source))PAINT_CACHE.set(source,new Map());
 const variants=PAINT_CACHE.get(source);
 if(variants.has(theme))return variants.get(theme);
 const m=source.clone();m.name='Pintura da madeira · '+(source.name||source.color.getHexString());
 m.map=map;
 // The texture supplies lighter/darker painted steps but the curated base tone still belongs to the room.
 m.color.lerp(new T.Color(theme.tint),.105);
 m.bumpMap=map;m.bumpScale=.008;m.roughness=.91;
 m.userData={...m.userData,interiorPaintedTimber:true,regionOwned:false};
 variants.set(theme,m);return m;
}
function grainBox(old,scale){
 let cases=UV_CACHE.get(old);if(!cases)UV_CACHE.set(old,cases=new Map());
 if(!old.boundingBox)old.computeBoundingBox();
 if(!old.boundingBox||old.boundingBox.isEmpty())return old;
 const bounds=old.boundingBox,shift=bounds.min.toArray(),size=bounds.getSize(new T.Vector3()).toArray();
 const dimensions=size.map((d,i)=>d*Math.abs(scale.getComponent(i)));
 if(dimensions.some(v=>v<.007||!Number.isFinite(v)))return old;
 const q=dimensions.map(d=>Math.max(.08,Math.round(d*7)/7));
 const sig=q.join('/');
 if(cases.has(sig))return cases.get(sig);
 // The visible grain follows the longest axis on each face. Repetition is in physical units, not stretched end to end.
 const geo=old.clone(),a=geo.getAttribute('position'),n=geo.getAttribute('normal'),u=geo.getAttribute('uv');
 if(!a||!n||!u)return old;
 for(let i=0;i<a.count;i++){
  const normal=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
  const out=normal.indexOf(Math.max(...normal)),p=[a.getX(i),a.getY(i),a.getZ(i)];
  const along=[0,1,2].filter(j=>j!==out).sort((x,y)=>q[y]-q[x]);
  const [s,t]=along;u.setXY(i,(p[s]-shift[s])/size[s]*Math.max(.24,q[s]/1.71)+.07*out,(p[t]-shift[t])/size[t]*Math.max(.15,q[t]/.89)+.09*out);
 }
 // This geometry is a reusable source for the region baker. Do not dispose it with a visited room.
 geo.userData.shared=true;cases.set(sig,geo);
 return geo;
}
function props(region){
 const b=region.bounds;
 if(!b||b.length!==4||!b.every(Number.isFinite))return [0,0];
 const [,right,back]=b;
 const left=b[0],span=right-left;
 const join=new T.Matrix4(),rot=new T.Quaternion(),p=new T.Vector3(),scale=new T.Vector3(1,1,1),axis=new T.Vector3(0,1,0);
 const fasteners=[],ties=[];
 const m=new T.Vector3();
 region.fixed.traverse(o=>{
  if(!o.isMesh||!o.material?.userData?.interiorPaintedTimber||o.geometry?.type!=='BoxGeometry')return;
  o.getWorldPosition(m);
  const w=Math.abs(o.scale.x),h=Math.abs(o.scale.y),d=Math.abs(o.scale.z);
  // Decorate actual back/left rail surfaces only: hanging ropes never cross the interior, a doorway, or an interactable.
  if(m.y<2.6||m.y>3.36||h<.1||h>.45)return;
  if(Math.abs(m.z-back)<.45&&w>span*.5&&d<.51){
   for(const x of [left+.43,Math.min(right-.42,m.x+w/2-.21)]){
    fasteners.push([x,m.y,m.z+d/2+.011,0]);
   }
   if(h>=.11)ties.push([left+.31,m.y,m.z,Math.PI/2,h,d]);
  }else if(Math.abs(m.x-left)<.45&&d>3.5&&w<.51){
   fasteners.push([m.x+w/2+.011,m.y,m.z-d/2+.42,Math.PI/2]);
   if(h>=.11)ties.push([m.x,m.y,m.z-d/2+.36,0,h,w]);
  }
 });
 if(fasteners.length){
  const pins=new T.InstancedMesh(PIN_GEOMETRY,PIN_MATERIAL,Math.min(10,fasteners.length));pins.name='interior-fixadores-da-madeira';
  fasteners.slice(0,pins.count).forEach(([x,y,z,r],i)=>{
   p.set(x,y,z);rot.setFromAxisAngle(axis,r);scale.set(1,1,1);join.compose(p,rot,scale);pins.setMatrixAt(i,join);
  });pins.receiveShadow=true;region.fixed.add(pins);
 }
 const ropeCount=Math.min(2,ties.length)*3;
 if(ropeCount){
  const wraps=new T.InstancedMesh(CORD_GEOMETRY,CORD_MATERIAL,ropeCount);wraps.name='interior-corda-na-viga';
  ties.slice(0,2).forEach(([x,y,z,r,h,depth],i)=>{
   for(let j=0;j<3;j++){
    p.set(x+(r?(j-1)*.019:0),y,z+(r?0:(j-1)*.019));
    rot.setFromAxisAngle(axis,r);scale.set((depth/2+.012)/.082,(h/2+.012)/.082,1);join.compose(p,rot,scale);wraps.setMatrixAt(i*3+j,join);
   }
  });wraps.receiveShadow=true;region.fixed.add(wraps);
 }
 return [Math.min(10,fasteners.length),ropeCount];
}

function addFloorAccents(region,theme){
 const b=region.bounds;if(!theme.scatter||!b?.every(Number.isFinite))return 0;
 let z=b[2],x=b[0],short=b[1]-b[0],long=b[3]-b[2];
 if(short<4||long<4)return 0;
 const ground=(region.id==='mine')?['#8c7a5c','#a38f73','#675944']:theme.material==='hay'?['#bb955b','#c4a36a','#a08057']:['#aa7752','#b39364','#9d7856'];
 const cloud=new T.InstancedMesh(CHIP_GEOMETRY,CHIP_MATERIAL,theme.scatter);
 cloud.name='interior-'+theme.material+'-na-borda';
 const M=new T.Matrix4(),Q=new T.Quaternion(),P=new T.Vector3(),S=new T.Vector3(),axis=new T.Vector3(0,1,0),color=new T.Color();
 for(let i=0;i<theme.scatter;i++){
  // Stay in the back strip or side strip, and away from the center entrance.
  const a=pick(i+553),b=pick(i+71),side=i%2;
  const cluster=.15*Math.sin(i*2.36)+.23;
  P.set(side?x+.25+cluster+a*.29:x+.54+b*(short-1.13),.047+a*.006,side?z+.44+b*(long-1.4):z+.29+a*.58);
  Q.setFromAxisAngle(axis,pick(i+550)*Math.PI*2);
  S.set(theme.material==='hay'?.012+a*.014:.024+a*.029,.004+b*.009,theme.material==='hay'?.083+b*.11:.032+a*.079);
  M.compose(P,Q,S);cloud.setMatrixAt(i,M);cloud.setColorAt(i,color.set(ground[i%ground.length]));
 }
 cloud.receiveShadow=true;region.fixed.add(cloud);return theme.scatter;
}

const IS_LARGE_FLOOR=(o)=>o.scale.y<.27&&Math.abs(o.scale.x*o.scale.z)>12;
export function decorateOtherInterior(region){
 if(!region?.indoors||region.id==='coop'||!region.fixed?.isObject3D||region.fixed.userData.interiorPaintPass)return region;
 const map=texture();if(!map)return region;
 const theme=themes[kinds[region.id]]||themes.living;
 let count=0;
 for(const root of [region.fixed,region.dynamic]){
  root?.traverse(o=>{
   const m=o.material;
   if(!o.isMesh||o.isInstancedMesh||!m?.isMeshStandardMaterial||!m.color||m.userData.seasonSurface!=='wood'||m.userData.interiorPaintedTimber||m.userData.regionOwned||m.transparent||IS_LARGE_FLOOR(o))return;
   o.material=painted(m,map,theme);
   if(o.geometry?.type==='BoxGeometry'&&o.geometry.userData.shared===true)o.geometry=grainBox(o.geometry,o.scale);
   count++;
  });
 }
 region.root?.updateMatrixWorld(true);
 const [pins,wraps]=props(region);
 region.fixed.userData.interiorPaintPass={paintedTimber:count,pins,wraps,floorAccents:addFloorAccents(region,theme)};
 return region;
}
