import * as T from './three.module.js';
import {readCoopHen} from './coop-hen-asset.js?v=0.58.3';
import {newCartoonFarmPet} from './pet-cartoon-art.js?v=0.58.7';

// Bound to the exact published asset Ton approved, not the experimental
// indoor hen found in the development branch.
export const PUBLISHED_HEN='galinha-fox.glb';
export const PUBLISHED_BLOB='b6438ed304cbe76ac7934eb544942beb17861f98';
const originHeight={chicken:1.01924626,rooster:1.11653111,duck:.85894775};
const cache=new Map();
let original,pending,maps={};
const smooth=T.MathUtils.smoothstep;
const G={whole:26,body:16,comb:18,beaks:[19,22,23],eyes:[4,20,21],wings:[1,3],tails:[6,8,10,12,14],feet:[24,25]};
const node=(root,i)=>root.getObjectByName('henPart'+i);
const sourceURL=()=>new URL('./'+PUBLISHED_HEN+'?v=0.58.3',import.meta.url).href;
export function preloadPublishedPets(){
 if(!pending&&typeof window!=='undefined')pending=(async()=>{
  const t=new T.TextureLoader(),loadTexture=n=>t.loadAsync(new URL('./approved-yard-assets/'+n+'?v=1',import.meta.url).href);
  const [hen,rooster,duck]=await Promise.all([fetch(sourceURL()).then(r=>{if(!r.ok)throw Error('Modelo publicado indisponível');return r.arrayBuffer();}).then(readCoopHen),loadTexture('galo-albedo.webp'),loadTexture('pato-albedo.webp')]);
  for(const a of [rooster,duck]){a.flipY=false;a.colorSpace=T.SRGBColorSpace;a.anisotropy=2;}
  original=hen;maps={rooster,duck};return hen;
 })().catch(e=>{console.warn('Não foi possível carregar os pets do modelo aprovado:',e.message);return null;});
 return pending;
}
// Used by deterministic tests: the same GLB parser runs in browser and Node.
export function setPublishedPetSource(hen,paintMaps={}){original=hen;maps=paintMaps;cache.clear();}
function remesh(n,fn){
 if(!n?.isMesh)return;
 const g=n.geometry.clone(),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const v=fn(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,...v);}
 // The published outline uses inward normals and inverted winding. Rebuilt
 // normals follow its triangles for both the main mesh and the outline shell.
 g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();g.userData.shared=true;n.geometry=g;
}
function form(n,fn){
 remesh(n,fn);for(const m of n.children)if(m.isMesh)remesh(m,fn);
}
function tint(n,color){
 const m=n.material.clone();m.color.multiply(new T.Color(color));n.material=m;
}
function paint(base,which){
 if(!maps[which])return;
 const m=base.material.clone();m.map=maps[which];base.material=m;
}
let webs;
function webbedPaw(side){
 if(!webs){
  const f=new T.Shape();f.moveTo(-.024,-.037);f.bezierCurveTo(-.053,-.016,-.099,.063,-.089,.098);
  f.bezierCurveTo(-.077,.114,-.052,.103,-.041,.095);f.bezierCurveTo(-.027,.139,.011,.121,.027,.102);
  f.bezierCurveTo(.060,.128,.095,.096,.091,.073);f.bezierCurveTo(.068,.024,.031,-.034,.021,-.038);f.closePath();
  const g=new T.ExtrudeGeometry(f,{depth:.014,steps:1,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:3,curveSegments:6});
  g.rotateX(Math.PI/2);
  webs=[-1,1].map(s=>{const a=g.clone();a.rotateY(s*.066);a.translate(s*.164,.032,.024);a.userData.shared=true;return a;});
  g.dispose();
 }
 return webs[side];
}
function makeRooster(root){
 const body=node(root,G.body);
 const portrait=(x,y,z)=>{
  const neck=smooth(y,.54,1.1),chest=smooth(z,.04,.48);
  return [x*(1-.049*neck),y*(1+.069*neck),z+.037*chest*neck];
 };
 form(body,portrait);paint(body,'rooster');
 for(const i of [...G.beaks,...G.eyes])form(node(root,i),portrait);
 const crest=node(root,G.comb);
 form(crest,(x,y,z)=>[x*.94,y+.085+Math.max(0,y-1.06)*.36,z*(1+.18*smooth(y,1.08,1.38))]);
 for(let k=0;k<G.tails.length;k++){
  const f=node(root,G.tails[k]),d=(k-2)/2;
  form(f,(x,y,z)=>{
   const tip=smooth(-z,.277,.753);
   return [x*(1+.29*tip),y+.34*tip-.07*tip*tip*tip+Math.abs(d)*-.07*tip,z-.193*tip];
  });
  tint(f,k%2?'#789b79':'#5d897d');
 }
 for(const id of G.wings)tint(node(root,id),'#dda46b');
}
// Lower painted contour from the published hen sculpt, where the wattle was
// modeled into the continuous shell. Undo just that depth, not the bill or eyes.
const wattleOutline=[[-.118,.679],[-.081,.608],[-.128,.533],[-.143,.456],[-.101,.409],[-.048,.403],[-.006,.448],[.026,.403],[.083,.391],[.126,.417],[.144,.481],[.113,.547],[.081,.606],[.108,.657],[.148,.689]];
export function cleanDuckThroat(x,y,z){
 if(z<.24||y<.365||y>.693||Math.abs(x)>.177)return z;
 let inside=false,min=1;
 for(let i=0;i<wattleOutline.length;i++){
  const a=wattleOutline[i],b=wattleOutline[(i+1)%wattleOutline.length],dx=b[0]-a[0],dy=b[1]-a[1];
  if((a[1]>y)!==(b[1]>y)&&x<(y-a[1])*dx/dy+a[0])inside=!inside;
  const t=T.MathUtils.clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy),0,1);
  min=Math.min(min,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy));
 }
 const mask=(1-smooth(inside?-min:min,-.039,.025))*(1-smooth(y,.635,.693))*smooth(z,.24,.31);
 const volume=.015+.022*(1-smooth(y,.45,.69))+.011*Math.abs(x)/.31;
 return z-mask*volume*1.14;
}
function makeDuck(root){
 const body=node(root,G.body);
 const duck=(x,y,z)=>[x*(1+.045*(1-smooth(y,.50,.88))),.84*y,z*(1.15+.035*smooth(y,.59,1.08))];
 form(body,(x,y,z)=>duck(x,y,cleanDuckThroat(x,y,z)));paint(body,'duck');
 for(const id of G.eyes)form(node(root,id),duck);
 node(root,G.comb).visible=false;
 for(const id of G.beaks)node(root,id).visible=false;
 // Broad two-piece spatulate bill; keep the original eyes, rounded head and
 // inked silhouette, but give the duck a clearly readable muzzle at pet scale.
 const duckBill=new T.Group();duckBill.name='pato-bico-largo-adaptado';node(root,G.whole).add(duckBill);
 const shape=new T.SphereGeometry(1,24,14),pts=shape.attributes.position;
 for(let i=0;i<pts.count;i++){
  const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i);
  pts.setXYZ(i,x*(.93+.22*z),y*(1-.29*z)-.17*z*z,z);
 }
 shape.computeVertexNormals();shape.userData.shared=true;
 for(const [label,color,y,h,z,r] of [['Bico baixo','#bf7340',.553,.029,.497,.134],['Bico alto','#eca856',.586,.048,.502,.151]]){
  const m=new T.Mesh(shape,new T.MeshStandardMaterial({color,roughness:.74}));m.name=label;
  m.position.set(0,y,z);m.scale.set(.151,h,r);m.castShadow=true;duckBill.add(m);
 }
 const dark=new T.MeshStandardMaterial({color:'#a06b42',roughness:.88});
 for(const side of [-1,1]){
  const nostril=new T.Mesh(shape,dark);nostril.position.set(side*.060,.626,.523);nostril.scale.set(.012,.005,.017);duckBill.add(nostril);
 }
 for(const id of G.wings){
  const w=node(root,id);w.position.y*=.84;w.position.z*=1.15;w.scale.set(1.00,.91,1.12);
 }
 for(const id of G.tails){
  const t=node(root,id);
  form(t,(x,y,z)=>[x*.91,.48+(y-.48)*.52,z*1.03]);
 }
 const shoe=new T.MeshStandardMaterial({color:'#dc9050',roughness:.79});
 for(let i=0;i<G.feet.length;i++){
  const u=node(root,G.feet[i]);u.geometry=webbedPaw(i);u.material=shoe;
 }
}
function visibleBounds(o){
 o.updateWorldMatrix(true,true);
 const box=new T.Box3();
 o.traverseVisible(m=>{if(!m.isMesh)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();box.union(g.boundingBox.clone().applyMatrix4(m.matrixWorld));});
 return box;
}
function variant(id){
 if(cache.has(id))return cache.get(id);
 const b=original.root.clone(true);
 if(id==='rooster')makeRooster(b);
 if(id==='duck')makeDuck(b);
 const r={tree:b,size:visibleBounds(b)};cache.set(id,r);return r;
}
export function makeCoopStylePet(id){
 if(!original)return newCartoonFarmPet(id);
 const proto=variant(id),model=proto.tree.clone(true);
 const root=new T.Group(),normalize=new T.Group(),body=new T.Group(),head=new T.Group(),legs=G.feet.map(i=>node(model,i)),wings=G.wings.map(i=>node(model,i));
 root.name='pet-original-coop-hen-'+id;root.userData.coopStylePet=id;root.userData.coopModel=PUBLISHED_BLOB;
 root.add(body);body.add(normalize);normalize.add(model,head);
 const f=originHeight[id]/(proto.size.max.y-proto.size.min.y);normalize.scale.setScalar(f);normalize.position.y=-proto.size.min.y*f;
 const mixer=new T.AnimationMixer(model),walk=mixer.clipAction(original.walk).play();
 const originalDuration=original.walk.duration;walk.paused=true;
 function articulate(time,{phase=0,walk:pace=0,peck=0}={}){
  const cycles=(phase/(Math.PI*2)%1+1)%1;walk.time=cycles*originalDuration;walk.setEffectiveWeight(T.MathUtils.clamp(pace,0,1));mixer.update(0);
  body.position.y=pace*.010*Math.abs(Math.sin(phase*2))+Math.sin(time*2.8)*.004;
  body.rotation.x=peck*.21+Math.sin(time*1.35)*.027;
  body.rotation.y=Math.sin(time*1.14)*.060*(1-pace);
  body.rotation.z=Math.sin(phase)*pace*(id==='duck'?.12:.055);
 }
 return {root,body,head,legs,wings,articulate,disposeArt(){mixer.stopAllAction();mixer.uncacheRoot(model);}};
}
