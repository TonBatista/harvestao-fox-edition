import {meadowPatches,paintMeadowPatch,paintMeadowFlowers} from './lush-grass.js';
import {beachPaint} from './ground-brush.js';
import {streetTree,foliage,plantLeaves,leafyCrown} from './botanical.js';
import {applyPastelTerrain} from './farm-lookdev.js?v=0.61.0';
import {colliderContains,compactSceneColliders} from './scene-collisions.js?v=0.47';
import {weatherStone,weatherSoil} from './ground-weathering.js?v=0.55.0';
import * as T from './three.module.js';import {artisanMaterial,cottage} from './art-direction.js?v=0.61.0';const shared=g=>{g.userData.shared=true;return g},G={box:shared(new T.BoxGeometry(1,1,1)),ball:shared(new T.SphereGeometry(1,16,12)),cylinder:shared(new T.CylinderGeometry(1,1,1,14)),rock:shared(new T.IcosahedronGeometry(1,2))},materials=new Map();function material(color,kind='plain'){if(color?.isMaterial)return color;const key=kind+color;if(!materials.has(key)){const m=kind==='plain'?new T.MeshStandardMaterial({color,roughness:.85}):kind==='pine'?artisanMaterial(color,'leaf').clone():artisanMaterial(color,kind);if(kind==='pine')m.userData.seasonSurface='pine';if(kind==='plain'&&color==='#8fa762')m.userData.seasonSurface='grass';materials.set(key,m)};return materials.get(key)}
// Reusable leaf silhouettes: detailed crowns without individual leaf draw calls.
const groundCache=new Map();
const noise=n=>{const f=Math.sin(n*127.1+311.7)*43758.5453;return f-Math.floor(f)};
function groundMaterial(kind,color){const key=kind+color;if(groundCache.has(key))return groundCache.get(key);const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');c.fillStyle=kind==='path'?'#8f8270':kind==='sand'?'#e6d7ad':'#799c50';c.fillRect(0,0,512,512);
 if(kind==='path'){for(let row=-1;row<10;row++)for(let col=-1;col<10;col++){const n=row*71+col*19,x=col*59+(row%2)*29+noise(n)*5,y=row*55+noise(n+3)*6;c.fillStyle=['#c1bda6','#d5ceb6','#aaa991','#c9c6b0'][Math.abs(row+col)%4];c.beginPath();c.roundRect(x+3,y+3,49+noise(n+1)*7,45+noise(n+2)*5,10);c.fill();c.strokeStyle='#f3e8ca55';c.lineWidth=2;c.stroke();weatherStone(c,x+1,y+1,55,51,n+417)}}
 for(let i=0;i<(kind==='moss'?14000:6500);i++){const x=noise(i+801)*512,y=noise(i+901)*512;c.fillStyle=kind==='moss'?(i%3?'#344c241d':'#f0e5a52b'):(i%2?'#69563e20':'#fff5d52e');if(kind==='moss'){c.beginPath();c.moveTo(x,y);c.lineTo(x+.5+noise(i)*1.6,y-2-noise(i+7)*4);c.lineWidth=.65;c.strokeStyle=c.fillStyle;c.stroke()}else c.fillRect(x,y,.5+noise(i+10)*1.8,.6)}
 if(kind!=='path')weatherSoil(c,512,kind);
 if(kind==='sand')beachPaint(c);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;const m=new T.MeshStandardMaterial({color:kind==='path'?'#ffffff':new T.Color(color).lerp(new T.Color('#ffffff'),.58),map,bumpMap:map,bumpScale:kind==='path'?.035:.016,roughness:.94});m.userData.seasonSurface=kind==='moss'?'ground':kind;// The same brush wash as the farm, with each biome's existing base pigment.
 if(kind==='moss')applyPastelTerrain(m,'turf');
 else if(kind==='path')applyPastelTerrain(m,'path');
 groundCache.set(key,m);return m;
}


function meadow(k,grounds,paths,exclude,budget=2600,groundHeight){
 const coarse=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
 // Pre-index footprints so thick vegetation does not create a costly
 // all-lawn × all-colliders search or touch the raised public paving.
 const obstacles=new Map(),cell=4;
 for(const c of k.colliders){
  if(!Number.isFinite(c.x)||!Number.isFinite(c.z))continue;
  const r=Math.max(c.r||0,c.rx||0,c.rz||0,Math.hypot(c.w||0,c.d||0)*.5)+.25;
  for(let i=Math.floor((c.x-r)/cell);i<=Math.floor((c.x+r)/cell);i++)for(let j=Math.floor((c.z-r)/cell);j<=Math.floor((c.z+r)/cell);j++){
   const key=i+':'+j;if(!obstacles.has(key))obstacles.set(key,[]);obstacles.get(key).push(c);
  }
 }
 for(const field of grounds){
  const clear=(x,z)=>!exclude?.(x,z)&&!paths.some(p=>Math.abs(x-p.x)<p.w/2+.24&&Math.abs(z-p.z)<p.d/2+.24)&&!(obstacles.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]).some(c=>colliderContains(c,x,z,.22));
  const y=groundHeight?(x,z)=>groundHeight(x,z,field.y):field.y;
  for(const points of meadowPatches(field,{clear,coarse})){
   k.dynamic.add(paintMeadowPatch(points,y,foliage('grass')));
   const flowers=paintMeadowFlowers(points,y);if(flowers)k.dynamic.add(flowers);
  }
 }
}

export function createKit(){ const disposers=[];const root=new T.Group(),fixed=new T.Group(),dynamic=new T.Group(),colliders=[],portals=[],interactions=[],signs=[],updates=[],grounds=[],paths=[],treePositions=[];root.add(fixed,dynamic);root.userData.treePositions=treePositions; function mesh(p,g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,kind='plain'){const o=new T.Mesh(g,material(c,kind));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=Math.max(sx,sy,sz)>.13&&!o.material.transparent;o.receiveShadow=true;(p||fixed).add(o);return o} const box=(p,c,x,y,z,w,h,d,kind='plain')=>mesh(p,G.box,c,x,y,z,w,h,d,kind),ball=(p,c,x,y,z,sx,sy=sx,sz=sx,kind='plain')=>mesh(p,G.ball,c,x,y,z,sx,sy,sz,kind),cyl=(p,c,x,y,z,r,h,kind='plain')=>mesh(p,G.cylinder,c,x,y,z,r,h,r,kind); function beam(p,c,a,b,r,kind='wood'){const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from),mid=from.clone().add(to).multiplyScalar(.5),o=cyl(p,c,mid.x,mid.y,mid.z,r,delta.length(),kind);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o} function ground(kind,color,w,d,x,z,y,h){const g=G.box.clone(),a=g.attributes.position,u=g.attributes.uv,repeat=kind==='sand'?5.74:1.7;for(let i=0;i<a.count;i++)u.setXY(i,(a.getX(i)*w+x)/repeat,(a.getZ(i)*d+z)/repeat);g.userData.shared=false;return mesh(fixed,g,groundMaterial(kind,color),x,y,z,w,h,d)}function floor(color,w,d,x=0,z=0,y=0,kind='earth'){if(kind==='moss'&&w*d>200)grounds.push({x,z,w,d,y:y-.005});return kind==='moss'||kind==='sand'?ground(kind,color,w,d,x,z,y-.13,.24):box(fixed,color,x,y-.13,z,w,.24,d,kind)}function path(x,z,w,d,color='#baa889'){paths.push({x,z,w,d});return ground('path',color,w,d,x,z,.011,.018)} function solid(x,z,w,d,options={}){const c={...options,x,z,w,d};colliders.push(c);return c}function roundSolid(x,z,r,options={}){const c={...options,x,z,r};colliders.push(c);return c} function tree(x,z,scale=1,species=null){const p=new T.Group(),seed=x*17+z*31,pine=species===null&&noise(seed)>.74;p.userData.seasonTree=true;p.userData.seasonEvergreen=pine;treePositions.push({x,z,scale,evergreen:pine});p.position.set(x,0,z);p.rotation.y=noise(seed+2)*6.28;p.scale.setScalar(scale);fixed.add(p);if(!pine){
 const {limbs,geometry}=streetTree(species??Math.floor(noise(seed+14)*5),true);
 for(const [a,b,r] of limbs)beam(p,'#745536',a,b,r,'bark');
 const crown=new T.Mesh(geometry,foliage('ramagem'));crown.castShadow=crown.receiveShadow=true;p.add(crown);
}else{cyl(p,'#9d8668',0,1.03,0,.17,2.06,'bark');for(let i=0;i<5;i++){const a=i*2.4;beam(p,'#948064',[0,1.1,0],[Math.cos(a)*.68,2.10+Math.sin(i)*.21,Math.sin(a)*.68],.055,'bark');const r=ball(p,'#9d8668',Math.cos(a)*.16,.07,Math.sin(a)*.16,.28,.075,.09,'bark');r.rotation.y=-a}mesh(p,leafyCrown(pine,Math.floor(noise(seed+14)*3)),foliage(pine?'pine':'leaf'));}roundSolid(x,z,.25*scale);return p} function rock(x,z,scale=1){const o=mesh(fixed,G.rock,'#a5aa9b',x,scale*.24,z,scale*.42,scale*.35,scale*.39,'stone');o.rotation.y=x*2+z;roundSolid(x,z,scale*.37);return o} function plant(x,z,scale=1,color='#708e4f'){const p=new T.Group();p.position.set(x,.025,z);p.scale.setScalar(scale);fixed.add(p);p.rotation.y=noise(x*27+z)*6.28;
 const tone=new T.Color(color).getHSL({});
 const flower=tone.h<.16||tone.h>.48;
 mesh(p,plantLeaves(noise(56*x+z)>.5?1:0),foliage());
 if(flower){
  for(let i=0;i<5;i++){
   const a=i*1.256637;
   const petal=ball(p,color,Math.sin(a)*.085,.283,Math.cos(a)*.085,.068,.032,.094);
   petal.rotation.set(-.36,a,0,'YXZ');
  }
  ball(p,'#ffcd73',0,.31,0,.078,.063,.078);
 }
 return p} function sign(x,z,text){
 const p=new T.Group(),stand=roundSolid(x,z,.04,{height:.59,kind:'sign-post'});p.name='small-property-sign';p.position.set(x,0,z);p.rotation.y=.62;p.scale.setScalar(.67);p.userData.signCollider=stand;fixed.add(p);
 cyl(p,'#927852',0,.34,0,.033,.68,'wood');box(p,'#96784f',0,.73,0,.94,.29,.075,'wood');box(p,'#c1a77b',0,.73,.044,.86,.22,.022,'wood');
 // Quiet etched strokes suggest an old wooden plaque; its words appear on interaction.
 for(const y of [.69,.75])box(p,'#a68d65',0,y,.058,.50,.009,.005,'wood');
 for(const xx of[-.37,.37])ball(p,'#746c51',xx,.73,.063,.016,.016,.007);
 const barn=/^(seu\s+)?celeiro$/i.test(String(text).trim());
 if(barn){const hanger=box(p,'#7f7052',.23,.49,.02,.035,.22,.045);const bell=ball(p,'#b99b57',.23,.39,.06,.072,.075,.065);box(p,'#c8ae6c',.23,.35,.06,.14,.025,.13);ball(p,'#7d704c',.23,.32,.06,.022,.025,.022);hanger.castShadow=bell.castShadow=false;}
 const point={type:barn?'barnBell':'sign',x,z,radius:.85,priority:-10,label:barn?'Celeiro · sino do rebanho':'Ler placa',data:{name:String(text),text:String(text)},sign:{x,y:.4891,z,width:.6298,height:.1943,rotation:.62}};
 interactions.push(point);signs.push(point);p.userData.signText=String(text);p.userData.signPoint=point;return p;
} function house(x,z,w,d,wall,roof,label,chimney=true){const o=cottage(x,z,w,d,wall,roof,chimney);fixed.add(o);solid(x,z,w+.2,d+.2);if(label)sign(x+w*.5+.45,z+d*.5+.2,label);return o} function settleSigns(bounds){
  const inPath=(x,z)=>paths.some(a=>Math.abs(x-a.x)<a.w/2+.25&&Math.abs(z-a.z)<a.d/2+.25),nearPortal=(x,z)=>portals.some(a=>Math.hypot(x-a.x,z-a.z)<(a.autoRadius??Math.min(.85,a.radius??1.4))+.95);
  for(const object of fixed.children){if(object.name!=='small-property-sign')continue;const point=object.userData.signPoint,stand=object.userData.signCollider,x=object.position.x,z=object.position.z;if(!point||!inPath(x,z)&&!nearPortal(x,z))continue;
   const candidates=[];for(const a of paths)if(Math.abs(x-a.x)<a.w/2+.3&&Math.abs(z-a.z)<a.d/2+.3)candidates.push([a.x-a.w/2-.4,z],[a.x+a.w/2+.4,z],[x,a.z-a.d/2-.4],[x,a.z+a.d/2+.4]);for(const r of[.65,1.2,1.8,2.5,3.4])for(let i=0;i<8;i++)candidates.push([x+Math.cos(i*Math.PI/4)*r,z+Math.sin(i*Math.PI/4)*r]);
   candidates.sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z));const best=candidates.find(([px,pz])=>Math.hypot(px-x,pz-z)<=3.6&&(!bounds||px>bounds[0]+.3&&px<bounds[1]-.3&&pz>bounds[2]+.3&&pz<bounds[3]-.3)&&!inPath(px,pz)&&!nearPortal(px,pz)&&!colliders.some(c=>c!==stand&&colliderContains(c,px,pz,.10)));
   if(best){object.position.x=point.x=point.sign.x=stand.x=best[0];object.position.z=point.z=point.sign.z=stand.z=best[1]}
  }
 }
function finish(options){settleSigns(options.bounds);compactSceneColliders(colliders);if(!options.indoors)meadow({colliders,dynamic},grounds,paths,options.groundExclusion,options.meadowBudget,options.groundHeight);root.name='region-'+options.id;return {...options,root,fixed,dynamic,colliders,portals,interactions,signs,treePositions,update(dt,time){for(const f of updates)f(dt,time)},dispose(){for(const fn of disposers.splice(0))fn();const geometry=new Set(),mats=new Set();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(!o.isMesh&&!o.isPoints&&!o.isLine)return;if(o.geometry&&!o.geometry.userData.shared)geometry.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.userData.regionOwned)mats.add(m)});geometry.forEach(g=>g.dispose());const textures=new Set();mats.forEach(m=>{for(const key of['map','normalMap','bumpMap','alphaMap'])if(m[key])textures.add(m[key]);m.dispose()});textures.forEach(t=>t.dispose());root.clear()}}} return {T,root,fixed,dynamic,colliders,portals,interactions,signs,treePositions,mesh,box,ball,cyl,beam,floor,path,tree,rock,plant,sign,settleSigns,house,solid,roundSolid,onDispose:fn=>disposers.push(fn),animate:fn=>updates.push(fn),portal:p=>portals.push({...p,type:'portal',radius:p.radius??1.4,autoRadius:p.autoRadius??Math.min(.85,p.radius??1.4)}),interact:p=>interactions.push({...p,radius:p.radius??1.6}),finish};}
