import {registerReferenceHero} from './avatar-reference.js?v=0.58.7';
import * as T from './three.module.js';
import {miniatureTexture} from './miniature-materials.js?v=0.58.8';

// The original movement controller animates the same articulated hierarchy.
// The portrait and shoulders are repositioned to match the miniature proportions.
const geometries=new Map();
function roundedBox(w,h,d,r){
 const key=[w,h,d,r].join('/');if(geometries.has(key))return geometries.get(key);
 const g=new T.BoxGeometry(w,h,d,4,4,3),p=g.attributes.position,core=new T.Vector3(w/2-r,h/2-r,d/2-r),v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);q.set(T.MathUtils.clamp(v.x,-core.x,core.x),T.MathUtils.clamp(v.y,-core.y,core.y),T.MathUtils.clamp(v.z,-core.z,core.z));v.sub(q).normalize().multiplyScalar(r).add(q);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();geometries.set(key,g);return g;
}
const sphere=new T.SphereGeometry(1,20,14),smallSphere=new T.SphereGeometry(1,6,4);
let clothGrain,clothRelief;
function fineCloth(){
 if(clothGrain)return clothGrain;
 const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.fillStyle='#fcfaf5';q.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=2){q.fillStyle=i%4?'#c5bfa408':'#ffffff16';q.fillRect(i,0,1,256);q.fillRect(0,i,256,1)}
 clothGrain=new T.CanvasTexture(c);clothGrain.colorSpace=T.SRGBColorSpace;clothGrain.wrapS=clothGrain.wrapT=T.RepeatWrapping;clothGrain.repeat.set(3,3);clothGrain.anisotropy=8;return clothGrain;
}
function material(color,kind='plain'){
 const m=new T.MeshStandardMaterial({color,roughness:kind==='metal'?.64:kind==='skin'?.53:.78,metalness:kind==='metal'?.48:0});
 if(kind==='fabric'){m.map=fineCloth();if(!clothRelief){clothRelief=m.map.clone();clothRelief.colorSpace=T.NoColorSpace;clothRelief.needsUpdate=true;}m.bumpMap=clothRelief;m.bumpScale=.00058}
 return m;
}
function add(parent,geometry,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx){const o=new T.Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=mat.userData.castShadow!==false;o.receiveShadow=true;parent.add(o);return o}
function ellipsoid(parent,mat,x,y,z,sx,sy=sx,sz=sx){return add(parent,sphere,mat,x,y,z,sx,sy,sz)}
function softBox(parent,mat,x,y,z,w,h,d,r=Math.min(w,h,d)*.38){return add(parent,roundedBox(w,h,d,r),mat,x,y,z)}
function clothPanel(parent,mat,x,y,z,w,h,d,r){
 const s=new T.Shape(),a=-w/2,b=-h/2;
 s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+h-r);s.quadraticCurveTo(a+w,b+h,a+w-r,b+h);s.lineTo(a+r,b+h);s.quadraticCurveTo(a,b+h,a,b+h-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:Math.min(d*.24,.004),bevelThickness:Math.min(d*.24,.004),bevelSegments:3,curveSegments:8});g.translate(0,0,-d/2);return add(parent,g,mat,x,y,z);
}
function curve(points){return new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),false,'centripetal')}
function seam(parent,mat,points,r=.003,steps=20){return add(parent,new T.TubeGeometry(curve(points),steps,r,4,false),mat)}
function stitches(parent,mat,points,size=.006,count=14){
 const path=curve(points);
 for(let i=0;i<count;i++){const u=(i+.5)/count,p=path.getPointAt(u),d=path.getTangentAt(u),m=add(parent,smallSphere,mat,p.x,p.y,p.z,size*.38,size*.38,size);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d)}
}
function ribbon(parent,mat,points,width=.045,depth=.009,steps=24){
 const path=curve(points),pos=[],uv=[],indices=[],normal=new T.Vector3(1,0,0);
 for(let i=0;i<=steps;i++){const u=i/steps,p=path.getPoint(u),t=path.getTangent(u);normal.set(1,0,0).addScaledVector(t,-t.x).normalize();for(const side of [-1,1]){const v=p.clone().addScaledVector(normal,side*width/2);pos.push(v.x,v.y,v.z);uv.push(side===-1?0:1,u)}}
 for(let i=0;i<steps;i++){let a=i*2;indices.push(a,a+1,a+3,a,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const m=add(parent,g,mat);m.material.side=T.DoubleSide;
 // Round piping gives the strap thickness and a padded canvas silhouette.
 for(const side of [-1,1]){const edge=[];for(let i=0;i<=10;i++){const u=i/10,p=path.getPoint(u),t=path.getTangent(u);normal.set(1,0,0).addScaledVector(t,-t.x).normalize();p.addScaledVector(normal,side*width/2);edge.push([p.x,p.y,p.z])}seam(parent,mat,edge,depth,24)}
 return m;
}
function buckle(parent,mat,x,y,z,w=.043,h=.055){
 const r=.005;
 seam(parent,mat,[[x-w/2,y-h/2+r,z],[x-w/2,y+h/2-r,z],[x-w/2+r,y+h/2,z],[x+w/2-r,y+h/2,z],[x+w/2,y+h/2-r,z],[x+w/2,y-h/2+r,z],[x+w/2-r,y-h/2,z],[x-w/2+r,y-h/2,z],[x-w/2,y-h/2+r,z]],r,32);
 seam(parent,mat,[[x,y-h/2,z],[x,y+h*.08,z-.002]],.003,4);
}
function lockGeometry(points,width,thickness){
 const c=curve(points),positions=[],uv=[],indices=[],n=16,sides=8;
 for(let i=0;i<=n;i++){const u=i/n,p=c.getPoint(u),t=c.getTangent(u),side=new T.Vector3().crossVectors(t,new T.Vector3(0,0,1)).normalize(),out=new T.Vector3().crossVectors(side,t).normalize(),r=(.76+.24*Math.sin(u*Math.PI))*(.04+.96*Math.pow(1-u,.45));
  for(let j=0;j<=sides;j++){const a=j/sides*Math.PI*2,v=p.clone().addScaledVector(side,Math.cos(a)*width*r).addScaledVector(out,Math.sin(a)*thickness*r);positions.push(v.x,v.y,v.z);uv.push(j/sides,u)}
 }
 for(let i=0;i<n;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();return g;
}
function wornCanvas(){
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');const fabric=miniatureTexture('fabric',1);q.fillStyle='#ebe0d0';q.fillRect(0,0,512,512);if(fabric?.image)q.drawImage(fabric.image,0,0,512,512);
 // Broad sun fading, little dust at the hem, and individual damaged yarns.
 const noise=n=>{const v=Math.sin(n*127.1+48.3)*43758.5453;return v-Math.floor(v)};
 for(let i=0;i<58;i++){const x=noise(i)*512,y=noise(i+200)*512,r=6+noise(i+900)*45,g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,i%3?'#fff1d517':'#79664915');g.addColorStop(1,'#ffffff00');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<100;i++){const x=noise(i+400)*512,y=noise(i+600)*512;q.strokeStyle=i%3?'#efdfc02b':'#8b7b5c20';q.lineWidth=.7;q.beginPath();q.moveTo(x,y);q.lineTo(x+2+noise(i+500)*8,y+(noise(i+300)-.5)*3);q.stroke()}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(1.4,1.4);map.anisotropy=8;return map;
}
function complexion(){
 const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle='#fff9ee';q.fillRect(0,0,512,256);
 for(const x of [.145,.355]){const y=.615,g=q.createRadialGradient(x*512,y*256,0,x*512,y*256,20);g.addColorStop(0,'#c77e6666');g.addColorStop(.42,'#d08b7140');g.addColorStop(1,'#dfab8a00');q.fillStyle=g;q.fillRect(x*512-21,y*256-21,42,42)}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
function nubuck(){
 const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle='#e6decd';q.fillRect(0,0,128,128);for(let i=0;i<2400;i++){const n=Math.sin(i*127.1+34.2)*43758.5453,x=(n-Math.floor(n))*128,m=Math.sin(i*83.3+91)*17822.11,y=(m-Math.floor(m))*128;q.fillStyle=i%3?'#ffffff16':'#68533f12';q.fillRect(x,y,.6,.6)}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,2);return tex;
}
// Baking only the static art in each articulated part keeps the new details
// inexpensive. No animated parent, eye or scarf pivot is folded into a mesh.
function bakePart(root){
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert(),byMaterial=new Map();
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));if(!byMaterial.has(o.material))byMaterial.set(o.material,[]);byMaterial.get(o.material).push(g)});
 root.clear();
 for(const [mat,parts] of byMaterial){const g=new T.BufferGeometry(),count=parts.reduce((n,p)=>n+p.attributes.position.count,0);for(const [name,width] of [['position',3],['normal',3],['uv',2]]){const data=new Float32Array(count*width);let cursor=0;for(const p of parts){if(p.attributes[name])data.set(p.attributes[name].array,cursor);cursor+=p.attributes.position.count*width}g.setAttribute(name,new T.BufferAttribute(data,width))}g.computeBoundingSphere();add(root,g,mat);parts.forEach(g=>g.dispose())}
}

export function createFarmer(scene,profile={}){
 const M={
  skin:material('#f1c9a0','skin'),ear:material('#dba789','skin'),nose:material('#e8bd96','skin'),blush:material('#d99f83','skin'),
  hair:material('#4d3322'),hairLight:material('#6c492d'),hairFine:material('#8d6740'),
  cap:material('#958e61','fabric'),capShade:material('#756e4c','fabric'),capSeam:material('#a39b72','fabric'),
  shirt:material('#eee7d3','fabric'),shirtShade:material('#d5cbb1','fabric'),shirtLight:material('#f4eedc','fabric'),
  glove:material('#a87248'),gloveShade:material('#795130'),gloveThread:material('#e0b58a'),
  overall:material('#777181','fabric'),overallDark:material('#5f596d','fabric'),overallLight:material('#938b9c','fabric'),
  thread:material('#b0ad89','fabric'),clothThread:material('#dfcbaa','fabric'),
  scarf:material('#896b94','fabric'),scarfShade:material('#70557c','fabric'),scarfLight:material('#aa8bb2','fabric'),
  boot:material('#855331'),bootDark:material('#654329'),bootLight:material('#aa744a'),sole:material('#573d2c'),lace:material('#e0be93'),
  brass:material('#b4a073','metal'),metalDark:material('#8b8065','metal'),
  pack:material('#95603a','fabric'),packFade:material('#a8734a','fabric'),packShade:material('#795035','fabric'),packEdge:material('#cca47c','fabric'),patch:material('#af7c51','fabric'),
  eye:material('#28231f'),iris:material('#66503c'),eyeWhite:material('#fff8e9'),glint:material('#fffbea'),mouth:material('#966953','skin')
 };
 // Tiny stitching and facial details remain visible without their own shadow draws.
 for(const key of ['thread','clothThread','brass','metalDark','packEdge','capSeam','lace','eyeWhite','eye','iris','glint','mouth','hairFine','blush','scarfLight','overallLight','gloveThread'])M[key].userData.castShadow=false;
 const bump=map=>{const a=map.clone();a.colorSpace=T.NoColorSpace;a.needsUpdate=true;return a};
 const packMap=wornCanvas(),packRelief=bump(packMap);for(const key of ['pack','packFade','packShade']){M[key].map=packMap;M[key].bumpMap=packRelief;M[key].bumpScale=.0018}
 const leatherMap=nubuck(),leatherRelief=bump(leatherMap);for(const key of ['boot','bootDark','bootLight','glove','gloveShade']){M[key].map=leatherMap;M[key].bumpMap=leatherRelief;M[key].bumpScale=.0015}
 M.bib=M.overall.clone();M.bib.name='avatar-bib';
 for(const [key,name] of [['cap','olive-backwards-cap'],['pack','explorer-pack-canvas'],['glove','caramel-leather'],['boot','cuffed-brown-leather'],['brass','aged-brass']])M[key].name=name;
 M.glint.roughness=.16;M.eye.roughness=.19;M.iris.roughness=.25;M.hair.roughness=M.hairLight.roughness=.43;M.skin.roughness=.64;
 const farmer=new T.Group(),body=new T.Group(),torso=new T.Group();farmer.name='farmer';farmer.scale.setScalar(.82);farmer.add(body);body.add(torso);torso.scale.set(.97,.91,.96);torso.position.y=.015;scene.add(farmer);
 // Short, softly gathered overalls follow the compact miniature silhouette.
 const torsoGeometry=new T.LatheGeometry([new T.Vector2(.20,.67),new T.Vector2(.25,.70),new T.Vector2(.258,.73),new T.Vector2(.25,.92),new T.Vector2(.237,1.045),new T.Vector2(.18,1.10),new T.Vector2(.12,1.115)],36);
 const shirt=add(torso,torsoGeometry,M.shirt);shirt.scale.z=.77;
 ellipsoid(torso,M.skin,0,1.13,0,.12,.13,.12);
 const pocket=clothPanel(torso,M.bib,0,.816,.222,.187,.104,.016,.025);pocket.name='bib-pocket';
 seam(torso,M.overallDark,[[-.089,.862,.237],[-.087,.795,.235],[0,.764,.241],[.087,.795,.235],[.089,.862,.237]],.0032,20);
 const belt=new T.Group();belt.name='avatar-leather-belt';torso.add(belt);
 const beltStrip=new T.CylinderGeometry(.271,.274,.055,48,1,true);beltStrip.scale(1,1,.83);
 add(belt,beltStrip,M.glove,0,.637,.005);buckle(belt,M.brass,0,.636,.242,.072,.048);
 for(const side of [-1,1]){
  softBox(belt,M.overallDark,side*.142,.637,.196,.024,.074,.020,.005);
  const beltTail=softBox(belt,M.glove,side*.187,.596,-.131,.174,.034,.012,.005);beltTail.rotation.z=side*.39;
 }
 for(const xx of [-.09,-.072])ellipsoid(belt,M.gloveShade,xx,.637,.228,.006,.006,.004);
 for(const side of [-1,1]){
  const x=side*.151;
  ribbon(torso,M.overallDark,[[x,.86,.212],[x,.99,.188],[x,1.091,.094],[x,1.093,-.055],[x,.99,-.166],[x,.78,-.19]],.058,.005);
  seam(torso,M.thread,[[x+side*.020,.91,.225],[x+side*.02,1.015,.17],[x+side*.02,1.09,.07],[x+side*.02,1.078,-.095]],.0021);
  ellipsoid(torso,M.brass,x,.902,.242,.020,.020,.009);
  ellipsoid(torso,M.metalDark,x,.902,.251,.004,.004,.003);
  seam(torso,M.overallDark,[[side*.25,.67,.11],[side*.27,.72,.08],[side*.267,.8,.045]],.007);
  seam(torso,M.overallLight,[[side*.216,.60,.124],[side*.235,.65,.14],[side*.252,.695,.12]],.0035);
 }
 // The small rucksack is soft canvas: a slumped body, gussets, faded flap,
 // stitched outside pocket, worn piping and restrained aged brass hardware.
 const backpack=new T.Group();backpack.name='small-worn-orange-backpack';torso.add(backpack);
 const bagGeo=new T.SphereGeometry(1,26,20),bp=bagGeo.attributes.position;
 for(let i=0;i<bp.count;i++){const rawX=bp.getX(i),rawY=bp.getY(i),rawZ=bp.getZ(i),x=Math.sign(rawX)*Math.pow(Math.abs(rawX),.52)*.215,y=Math.sign(rawY)*Math.pow(Math.abs(rawY),.50)*.25,z=Math.sign(rawZ)*Math.pow(Math.abs(rawZ),.65)*.105,shoulder=1-.10*T.MathUtils.smoothstep(y,.05,.25);bp.setXYZ(i,x*shoulder*1.05,y*1.06+Math.cos(x*12)*.005,z*1.21+(z<0?-.009*Math.cos(y*13)*Math.cos(x*7):0))}bagGeo.computeVertexNormals();
 add(backpack,bagGeo,M.pack,0,.851,-.378);
 ellipsoid(backpack,M.packShade,0,.85,-.248,.178,.214,.052);
 for(const side of [-1,1]){
  const gusset=softBox(backpack,M.packShade,side*.194,.825,-.362,.018,.300,.138,.008);gusset.rotation.z=side*.035;
  seam(backpack,M.packEdge,[[side*.178,.622,-.405],[side*.211,.677,-.44],[side*.208,.90,-.45],[side*.17,1.073,-.435]],.0031);
  seam(backpack,M.packShade,[[side*.185,.69,-.46],[side*.17,.81,-.475],[side*.178,.92,-.455]],.0028);
 }
 const flap=clothPanel(backpack,M.packFade,0,.992,-.481,.387,.199,.024,.042);flap.rotation.z=-.025;
 const flapEdge=[[-.179,1.058,-.499],[-.182,.953,-.500],[-.14,.906,-.501],[.128,.908,-.501],[.178,.951,-.500],[.178,1.058,-.499]];
 seam(backpack,M.packEdge,flapEdge,.003);stitches(backpack,M.clothThread,flapEdge,.0042,37);
 clothPanel(backpack,M.packFade,-.015,.744,-.484,.269,.164,.031,.034);
 const pocketEdge=[[-.139,.802,-.506],[-.139,.698,-.507],[-.109,.675,-.507],[.084,.675,-.507],[.116,.698,-.507],[.116,.802,-.506]];
 seam(backpack,M.packEdge,pocketEdge,.0024);stitches(backpack,M.clothThread,pocketEdge,.0041,30);
 for(const side of [-1,1]){
  const x=side*.111;
  softBox(backpack,M.packShade,x,.870,-.519,.033,.198,.019,.007);
  softBox(backpack,M.packFade,x,.877,-.531,.025,.173,.009,.005);
  buckle(backpack,M.brass,x,.837,-.541,.041,.048);
  for(const y of [.9,.924,.947])ellipsoid(backpack,M.metalDark,x,y,-.538,.0035,.004,.002);
  const sidePocket=new T.Group();sidePocket.position.set(side*.221,.783,-.391);sidePocket.rotation.y=side*Math.PI/2;backpack.add(sidePocket);
  clothPanel(sidePocket,M.packFade,0,.005,0,.103,.160,.026,.02);
  clothPanel(sidePocket,M.pack,0,.055,.018,.111,.072,.017,.018);
  ellipsoid(sidePocket,M.brass,0,.05,.030,.009,.009,.004);
 }
 const tag=softBox(backpack,M.patch,-.062,.762,-.509,.067,.035,.006,.002);tag.rotation.z=.035;
 seam(backpack,M.packShade,[[-.083,.765,-.514],[-.043,.765,-.514]],.0017,4);
 // Little frayed yarns at two corners, kept subtle at the playable scale.
 for(let i=0;i<6;i++){const x=-.11+i*.008;seam(backpack,M.packEdge,[[x,.677,-.507],[x-.004,.665-(i%2)*.005,-.508],[x-.002,.660-(i%2)*.004,-.507]],.0015,4)}
 ribbon(backpack,M.packShade,[[-.062,1.072,-.354],[-.061,1.143,-.355],[0,1.154,-.358],[.061,1.143,-.355],[.062,1.072,-.354]],.023,.0035,22);
 for(const side of [-1,1]){
  const points=[[side*.163,1.02,-.292],[side*.216,1.085,-.168],[side*.229,1.09,-.02],[side*.247,1.015,.137],[side*.244,.88,.188],[side*.24,.737,.17],[side*.231,.681,-.06],[side*.194,.722,-.281]];
  ribbon(torso,M.packShade,points,.040,.0049,36);
  seam(torso,M.packEdge,[[side*.239,1.074,-.1],[side*.249,1.06,.07],[side*.266,.97,.16],[side*.264,.82,.185]],.0020);
  buckle(torso,M.metalDark,side*.245,.813,.201,.033,.040);
 }
 // A folded violet kerchief remains independent for the existing cloth sway.
 const scarf=new T.Group();scarf.position.set(0,1.009,.050);body.add(scarf);
 const scarfRing=new T.Mesh(new T.TorusGeometry(.166,.028,10,38),M.scarf);scarfRing.rotation.x=Math.PI/2;scarfRing.scale.set(1.08,1,.91);scarf.add(scarfRing);
 seam(scarf,M.scarfLight,[[-.15,-.009,.115],[-.08,-.03,.16],[.06,-.026,.17],[.15,.008,.12]],.004);
 seam(scarf,M.scarfShade,[[-.16,.018,.1],[-.08,.008,.18],[.10,.013,.164]],.0045);
 const knot=ellipsoid(scarf,M.scarfLight,.092,-.012,.218,.036,.029,.028);knot.rotation.z=.4;
 scarf.scale.setScalar(.87);const tail=new T.Group();tail.scale.setScalar(.79);tail.position.set(.055,.989,.240);tail.rotation.z=-.28;body.add(tail);
 add(tail,lockGeometry([[0,0,0],[-.010,-.09,.035],[-.057,-.181,.022]],.046,.011),M.scarf);
 add(tail,lockGeometry([[.035,0,0],[.072,-.055,.018],[.096,-.123,.011]],.035,.010),M.scarfShade);
 seam(tail,M.scarfLight,[[-.021,-.025,.017],[-.033,-.095,.04],[-.060,-.157,.032]],.0024);
 // The head is deliberately sculpted around the reference: a huge rounded
 // backwards cap, an open adjustment arch, and just two sweeping chestnut locks.
 const head=new T.Group();head.position.y=1.30;head.scale.setScalar(1.075);body.add(head);const headArt=new T.Group();head.add(headArt);
 const faceGeo=new T.SphereGeometry(1,32,24),fp=faceGeo.attributes.position;
 for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i),cheek=1+.074*Math.exp(-Math.pow((y+.20)*3.5,2)),jaw=1-.055*T.MathUtils.smoothstep(-y,.19,.95);fp.setXYZ(i,x*.333*cheek*jaw,Math.sign(y)*Math.pow(Math.abs(y),.90)*.300-.016,z*(z>0?.286:.273))}faceGeo.computeVertexNormals();const faceMaterial=M.skin.clone();faceMaterial.map=complexion();add(headArt,faceGeo,faceMaterial);
 for(const side of [-1,1]){
  const ear=ellipsoid(headArt,M.skin,side*.330,-.015,-.004,.063,.078,.055);ear.rotation.z=side*-.16;
  ellipsoid(headArt,M.ear,side*.359,-.016,.033,.018,.036,.014);
 }
 ellipsoid(headArt,M.nose,0,-.068,.284,.027,.024,.027);
 ellipsoid(headArt,M.skin,-.005,-.061,.297,.011,.009,.007);
 seam(headArt,M.mouth,[[-.033,-.153,.262],[-.015,-.163,.266],[.014,-.163,.266],[.033,-.152,.262]],.0033,16);
 // Every eye layer remains under its original blink pivot (.083 vertically).
 const eyes=[];
 for(const side of [-1,1]){
  const e=new T.Group();e.position.set(side*.125,-.013,.265);e.scale.y=.083;head.add(e);eyes.push(e);
  const eyeArt=new T.Group();eyeArt.position.set(0,.005/.083,0);eyeArt.rotation.y=side*.12;e.add(eyeArt);
  ellipsoid(eyeArt,M.eyeWhite,0,0,0,.047,.85,.009);
  ellipsoid(eyeArt,M.iris,-side*.004,.030,.009,.031,.77,.009);
  ellipsoid(eyeArt,M.eye,-side*.006,.080,.017,.025,.68,.006);
  ellipsoid(eyeArt,M.glint,-.009,.34,.025,.006,.12,.0025);
  ellipsoid(eyeArt,M.glint,.009,-.31,.024,.0025,.045,.0018);
  // The upper lid sits on the face; the sclera is exposed mainly at the side.
  seam(headArt,M.hair,[[side*.125-.041,.035,.278],[side*.125-.030,.065,.280],[side*.125,.073,.280],[side*.125+.030,.063,.275],[side*.125+.041,.035,.269]],.0031,18);
  seam(headArt,M.hair,[[side*.084,.105,.287],[side*.111,.124,.285],[side*.145,.129,.274],[side*.169,.113,.256]],.0095,14);
 }
 const hairGeo=new T.SphereGeometry(1,32,20,0,Math.PI*2,0,Math.PI*.77);
 add(headArt,hairGeo,M.hair,0,.136,-.047,.341,.215,.281);
 for(const side of [-1,1]){
  add(headArt,lockGeometry([[side*.301,.186,.088],[side*.324,.070,.086],[side*.305,-.014,.061]],.046,.028),M.hair);
  add(headArt,lockGeometry([[side*.269,.147,-.157],[side*.302,.038,-.184],[side*.245,-.053,-.205]],.049,.023),M.hair);
 }
 // Row of sculpted nape locks wrapping into the silhouette of the short haircut.
 for(let j=0;j<9;j++){
  const a=(j/8-.5)*Math.PI,xx=Math.sin(a)*.30,zz=-.042-Math.cos(a)*.253;
  add(headArt,lockGeometry([[xx,.103,zz],[xx*1.04,.026+(j%3)*.007,zz-.013],[xx*.93,-.061-((j*7)%4)*.010,zz*.90]],.039,.025),j%3?M.hair:M.hairLight);
 }
 // The dark hair backing is visible through the cap opening.
 ellipsoid(headArt,M.hair,0,.205,.292,.121,.074,.018);
 // Two pointed forelocks sweep out beside the adjustment window.
 add(headArt,lockGeometry([[-.149,.154,.254],[-.215,.172,.266],[-.282,.144,.261],[-.331,.061,.244]],.041,.026),M.hairLight);
 add(headArt,lockGeometry([[-.212,.151,.221],[-.273,.109,.235],[-.293,.039,.229],[-.273,-.032,.218]],.034,.024),M.hairLight);
 const capArt=new T.Group();capArt.name='avatar-hat-cap';head.add(capArt);
 // Parametric crown: the opening at the front is actual missing cloth. Its
 // little bridge and snap holes sit over the dark hair, as on a backward cap.
 const capPos=[],capUv=[],capIndex=[],around=48,rows=24;
 function capHem(a){const x=Math.sin(a)*.413;return .161+(Math.cos(a)>0?.092*Math.exp(-Math.pow(x/.103,4)):0)}
 for(let j=0;j<=rows;j++)for(let i=0;i<=around;i++){
  const a=i/around*Math.PI*2,t=j/rows*Math.acos((capHem(a)-.193)/.352);capPos.push(Math.sin(a)*Math.sin(t)*.413,.193+Math.cos(t)*.352,-.036+Math.cos(a)*Math.sin(t)*.359);capUv.push(i/around,j/rows);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<around;i++){const a=j*(around+1)+i,b=a+around+1;capIndex.push(a,b,a+1,b,b+1,a+1)}
 const capGeo=new T.BufferGeometry();capGeo.setAttribute('position',new T.Float32BufferAttribute(capPos,3));capGeo.setAttribute('uv',new T.Float32BufferAttribute(capUv,2));capGeo.setIndex(capIndex);capGeo.computeVertexNormals();add(capArt,capGeo,M.cap);
 const band=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,t=Math.acos((capHem(a)-.193)/.352);band.push([Math.sin(a)*Math.sin(t)*.413,capHem(a),-.036+Math.cos(a)*Math.sin(t)*.359])}seam(capArt,M.capShade,band,.0065,72);
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2,points=[],end=Math.acos((capHem(a)-.193)/.352);for(let j=0;j<=12;j++){const t=j/12*end;points.push([Math.sin(a)*Math.sin(t)*.414,.193+Math.cos(t)*.353,-.036+Math.cos(a)*Math.sin(t)*.360])}seam(capArt,M.capSeam,points,.0013,30)}
 ellipsoid(capArt,M.capShade,0,.546,-.036,.022,.011,.022);
 ellipsoid(capArt,M.cap,0,.552,-.036,.016,.007,.016);
 const brimPositions=[],brimUv=[],brimIndex=[],nx=32,ny=6;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const a=(i/nx-.5)*Math.PI*.94,u=j/ny,r=.182+u*.17,x=Math.sin(a)*r,z=-.241-Math.cos(a)*r*.85,y=.171-u*.024+Math.sin(a)**2*.014;brimPositions.push(x,y,z);brimUv.push(i/nx,u)}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;brimIndex.push(a,b,a+1,b,b+1,a+1)}
 const brim=new T.BufferGeometry();brim.setAttribute('position',new T.Float32BufferAttribute(brimPositions,3));brim.setAttribute('uv',new T.Float32BufferAttribute(brimUv,2));brim.setIndex(brimIndex);brim.computeVertexNormals();M.capShade.side=T.DoubleSide;add(capArt,brim,M.capShade);const topBrim=add(capArt,brim,M.cap);topBrim.position.y=.007;
 const brimEdge=[];for(let i=0;i<=30;i++){const a=(i/30-.5)*Math.PI*.94;brimEdge.push([Math.sin(a)*.352,.152+Math.sin(a)**2*.014,-.241-Math.cos(a)*.352*.85])}seam(capArt,M.capSeam,brimEdge,.0018,38);
 softBox(capArt,M.capShade,0,.174,.325,.221,.031,.014,.005);
 softBox(capArt,M.cap,.023,.178,.337,.169,.025,.009,.003);
 for(const x of [-.021,.011,.043])ellipsoid(capArt,M.capShade,x,.178,.344,.0038,.0045,.002);
 // Compact shoulders and continuous trousers keep the original leg lengths and gait.
 const arms=[],legs=[],knees=[],feet=[];
 for(const side of [-1,1]){
  const arm=new T.Group();arm.position.set(side*.287,.914,0);body.add(arm);arms.push(arm);const armArt=new T.Group();arm.add(armArt);
  armArt.name='avatar-rolled-sleeve-and-glove';
  const sleeve=ellipsoid(armArt,M.shirt,side*.008,-.086,-.007,.098,.125,.094);sleeve.rotation.z=side*.12;
  for(let j=0;j<2;j++){const cuff=ellipsoid(armArt,j?M.shirtShade:M.shirtLight,side*.012,-.169-j*.026,.007,.095-j*.004,.025,.090);cuff.rotation.z=side*.055;}
  ellipsoid(armArt,M.skin,0,-.237,.018,.066,.077,.071);
  const wrist=ellipsoid(armArt,M.glove,0,-.269,.020,.082,.034,.080);wrist.rotation.z=side*.06;
  ellipsoid(armArt,M.glove,0,-.318,.025,.076,.071,.077);
  const thumb=ellipsoid(armArt,M.glove,-side*.059,-.311,.071,.032,.044,.033);thumb.rotation.z=side*.31;
  const cuffLine=Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return[Math.cos(a)*.081,-.267+side*.004*Math.cos(a),.020+Math.sin(a)*.083]});
  seam(armArt,M.gloveShade,cuffLine,.0022,27);stitches(armArt,M.gloveThread,cuffLine,.0042,18);
  seam(armArt,M.gloveShade,[[-side*.024,-.325,.098],[0,-.360,.094],[side*.038,-.359,.085]],.0027,10);
  bakePart(armArt);
  const leg=new T.Bone();leg.position.set(side*.155,.49,0);body.add(leg);legs.push(leg);const thighArt=new T.Group();leg.add(thighArt);thighArt.name='avatar-cargo-pocket';
  const cargo=new T.Group();cargo.position.set(side*.102,-.135,-.004);cargo.rotation.y=side*Math.PI/2;thighArt.add(cargo);
  clothPanel(cargo,M.overall,0,0,0,.156,.135,.031,.024);clothPanel(cargo,M.overallDark,0,.050,.020,.166,.070,.020,.021);
  seam(cargo,M.overallLight,[[-.065,.024,.035],[0,.010,.039],[.065,.024,.035]],.0024,12);bakePart(thighArt);
  const knee=new T.Bone();knee.position.y=-.22;leg.add(knee);knees.push(knee);const shinArt=new T.Group();knee.add(shinArt);
    const foot=new T.Group();foot.name='avatar-leather-boot';foot.position.y=-.21;knee.add(foot);feet.push(foot);
  ellipsoid(foot,M.sole,0,-.047,.065,.139,.029,.195);
  const bootGeometry=new T.SphereGeometry(1,24,16),bootPos=bootGeometry.attributes.position;
  for(let j=0;j<bootPos.count;j++)bootPos.setY(j,Math.max(-.72,bootPos.getY(j)));bootGeometry.computeVertexNormals();
  add(foot,bootGeometry,M.boot,0,.026,.073,.145,.111,.195);
  ellipsoid(foot,M.boot,0,.092,-.022,.106,.124,.108);
  const bootCuff=ellipsoid(foot,M.bootLight,0,.156,-.012,.115,.039,.112);bootCuff.rotation.x=.056;
  seam(foot,M.bootDark,[[-.095,.152,.038],[-.051,.138,.083],[.047,.137,.088],[.097,.152,.038]],.0025,17);
  seam(foot,M.bootLight,[[-.102,-.025,.17],[0,-.032,.236],[.102,-.025,.17]],.0021,20);
  for(let j=0;j<3;j++){const z=.041+j*.027,y=.148-j*.014;seam(foot,M.lace,[[-.035,y,z],[0,y+.005,z+.012],[.035,y,z+.020]],.0032,8)}
  bakePart(foot);
 }
 // Sew the bib, seat and both trouser legs into the same deforming garment.
 // The lower waist ring and both leg openings share positions and normals.
 const garmentPositions=[],garmentUv=[],garmentIndices=[],garmentSkin=[],garmentWeights=[];
 const garmentSides=48,garmentRows=24,legRows=24;
 const baseLocalY=(.56-.015)/.91,baseRadius=.249+.020*Math.sin(Math.PI*((baseLocalY-.55)/.45)),waistRx=baseRadius*.97,waistRz=baseRadius*.79*.96;
 function vertex(x,y,z,u,v,indices=[0,0,0,0],weights=[1,0,0,0]){garmentPositions.push(x,y,z);garmentUv.push(u,v);garmentSkin.push(...indices);garmentWeights.push(...weights)}
 function rings(start,rows){for(let j=0;j<rows;j++)for(let i=0;i<garmentSides;i++){const k=start+j*(garmentSides+1)+i;garmentIndices.push(k,k+1,k+garmentSides+2,k,k+garmentSides+2,k+garmentSides+1)}}
 for(let j=0;j<=garmentRows;j++)for(let i=0;i<=garmentSides;i++){
  const a=i/garmentSides*Math.PI*2,u=j/garmentRows,top=.843+.158*T.MathUtils.smoothstep(Math.cos(a),.67,.83),y=baseLocalY+u*(top-baseLocalY),radius=.249+.020*Math.sin(Math.PI*T.MathUtils.clamp((y-.55)/.45,0,1));
  vertex(Math.sin(a)*radius*.97,y*.91+.015,Math.cos(a)*radius*.79*.96,i/garmentSides,u*.6+.4);
 }
 rings(0,garmentRows);
 for(let sideIndex=0;sideIndex<2;sideIndex++){
  const side=sideIndex===0?-1:1,start=garmentPositions.length/3,hipIndex=sideIndex===0?1:3,kneeIndex=hipIndex+1;
  for(let j=0;j<=legRows;j++)for(let i=0;i<=garmentSides;i++){
   const a=i/garmentSides*Math.PI*2,u=j/legRows,sn=Math.sin(a),cs=Math.cos(a),y=.135+u*(.56-.135),r=.104+.014*Math.sin(Math.PI*u),loft=T.MathUtils.smoothstep(u,.58,1),inner=sn*side<0;
   const targetX=inner?0:sn*waistRx,targetY=inner?.475+.085*Math.abs(cs):.56,targetZ=cs*waistRz;
   const x=T.MathUtils.lerp(side*.155+sn*r,targetX,loft),yy=T.MathUtils.lerp(y,targetY,loft),z=T.MathUtils.lerp(cs*r*1.05+.012*T.MathUtils.smoothstep(u,.3,.8),targetZ,loft);
   const fixed=T.MathUtils.smoothstep(u,.58,1),kneeWeight=T.MathUtils.smoothstep(.365-y,0,.18),hipWeight=(1-fixed)*(1-kneeWeight),shinWeight=(1-fixed)*kneeWeight;
   vertex(x,yy,z,i/garmentSides,u*.4,[0,hipIndex,kneeIndex,0],[fixed,hipWeight,shinWeight,0]);
  }
  rings(start,legRows);
 }
 const garmentGeo=new T.BufferGeometry();garmentGeo.setAttribute('position',new T.Float32BufferAttribute(garmentPositions,3));garmentGeo.setAttribute('uv',new T.Float32BufferAttribute(garmentUv,2));garmentGeo.setAttribute('skinIndex',new T.Uint16BufferAttribute(garmentSkin,4));garmentGeo.setAttribute('skinWeight',new T.Float32BufferAttribute(garmentWeights,4));garmentGeo.setIndex(garmentIndices);garmentGeo.computeVertexNormals();
 const normalGroups=new Map(),normals=garmentGeo.attributes.normal;
 for(let j=0;j<garmentPositions.length/3;j++){const key=garmentPositions.slice(j*3,j*3+3).map(v=>Math.round(v*1e5)).join('/');if(!normalGroups.has(key))normalGroups.set(key,[]);normalGroups.get(key).push(j)}
 for(const points of normalGroups.values()){if(points.length<2)continue;const normal=new T.Vector3();for(const j of points)normal.add(new T.Vector3().fromBufferAttribute(normals,j));normal.normalize();for(const j of points)normals.setXYZ(j,normal.x,normal.y,normal.z)}
 const pelvis=new T.Bone();body.add(pelvis);const bibIndexCount=garmentRows*garmentSides*6;garmentGeo.clearGroups();garmentGeo.addGroup(0,bibIndexCount,0);garmentGeo.addGroup(bibIndexCount,garmentIndices.length-bibIndexCount,1);const garment=new T.SkinnedMesh(garmentGeo,[M.bib,M.overall]);garment.name='continuous-overalls-and-trousers';garment.castShadow=garment.receiveShadow=true;body.add(garment);body.updateWorldMatrix(true,true);garment.bind(new T.Skeleton([pelvis,legs[0],knees[0],legs[1],knees[1]]));
 const strawHat=new T.Group();strawHat.name='avatar-hat-straw';head.add(strawHat);const strawMat=material('#c8ad76','fabric'),strawEdge=material('#b59762','fabric');add(strawHat,new T.CylinderGeometry(.59,.61,.038,40),strawMat,0,.17,-.03);ellipsoid(strawHat,strawMat,0,.32,-.03,.37,.25,.33);add(strawHat,new T.CylinderGeometry(.368,.375,.07,36),M.scarf,0,.235,-.03);seam(strawHat,strawEdge,Array.from({length:49},(_,i)=>{const a=i/48*Math.PI*2;return[Math.sin(a)*.60,.195,-.03+Math.cos(a)*.60]}),.006,48);bakePart(strawHat);
 const beanie=new T.Group();beanie.name='avatar-hat-beanie';head.add(beanie);ellipsoid(beanie,M.cap,0,.32,-.035,.374,.28,.331);const hem=new T.Mesh(new T.TorusGeometry(.341,.047,10,40),M.capShade);hem.rotation.x=Math.PI/2;hem.position.set(0,.19,-.035);hem.scale.z=.94;beanie.add(hem);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;seam(beanie,M.capSeam,[[Math.sin(a)*.36,.205,-.035+Math.cos(a)*.31],[Math.sin(a)*.31,.43,-.035+Math.cos(a)*.27],[Math.sin(a)*.09,.576,-.035+Math.cos(a)*.08]],.003,12)}for(const side of[-1,1]){ellipsoid(beanie,M.cap,side*.34,.055,-.02,.078,.16,.16);seam(beanie,M.capSeam,[[side*.38,.16,.07],[side*.39,.03,.06],[side*.37,-.08,.02]],.006,10)}ellipsoid(beanie,M.capSeam,0,.64,-.035,.105,.10,.105);bakePart(beanie);bakePart(capArt);
 const uncoveredHair=new T.Group();uncoveredHair.name='avatar-uncovered-hair';head.add(uncoveredHair);ellipsoid(uncoveredHair,M.hair,0,.16,-.062,.344,.224,.284);add(uncoveredHair,lockGeometry([[-.24,.26,.08],[-.21,.31,.22],[-.09,.25,.29]],.045,.020),M.hairLight);bakePart(uncoveredHair);
 const skirt=new T.Group();skirt.name='avatar-country-dress';body.add(skirt);add(skirt,new T.CylinderGeometry(.252,.37,.43,36,2,true),M.overall,0,.468,.005);const dressHem=new T.Mesh(new T.TorusGeometry(.363,.012,6,36),M.overallLight);dressHem.rotation.x=Math.PI/2;dressHem.position.set(0,.258,.005);skirt.add(dressHem);seam(skirt,M.overallLight,[[0,.67,.257],[-.025,.49,.32],[-.04,.27,.367]],.0025,16);bakePart(skirt);
 bakePart(torso);bakePart(headArt);bakePart(scarf);bakePart(tail);
 const longHair=new T.Group();longHair.name='avatar-braids';head.add(longHair);
 for(const side of[-1,1]){
  add(longHair,lockGeometry([[side*.28,.08,-.12],[side*.34,-.13,-.10],[side*.32,-.43,.035],[side*.28,-.61,.09]],.064,.039),M.hair);
  for(let i=0;i<6;i++){const braid=ellipsoid(longHair,i%2?M.hairLight:M.hair,side*(.325+Math.sin(i*2.1)*.018),-.12-i*.072,-.09+i*.029,.056,.061,.047);braid.rotation.z=side*(i%2?.21:-.18)}
  ellipsoid(longHair,M.scarfLight,side*.29,-.55,.083,.061,.024,.052);
  add(longHair,lockGeometry([[side*.29,-.56,.09],[side*.27,-.64,.12],[side*.30,-.68,.12]],.036,.022),M.hairLight);
 }
 bakePart(longHair);M.hair.name='avatar-hair';M.hairLight.name='avatar-hair-light';M.hairFine.name='avatar-hair-fine';
 const winterSleeves=arms.map(arm=>{const g=new T.Group();arm.add(g);ellipsoid(g,M.overall,0,-.135,.005,.097,.175,.094);ellipsoid(g,M.overallDark,0,-.266,.014,.09,.028,.09);bakePart(g);return g});
 const winterCoat=new T.Group();body.add(winterCoat);ellipsoid(winterCoat,M.overall,0,.83,.015,.285,.35,.205);for(const x of[-.09,.09])seam(winterCoat,M.overallLight,[[x,.56,.19],[x,.88,.22],[x,1.1,.17]],.009,12);for(const y of[.68,.81,.94])ellipsoid(winterCoat,M.overallLight,0,y,.225,.025,.025,.015);bakePart(winterCoat);
 let applyReference=null;
 function setAppearance(value={}){const valid=c=>/^#[0-9a-f]{6}$/i.test(c||''),sex=value.sex==='female'?'female':'male',color=valid(value.hairColor)?value.hairColor:'#6c492d',hat=['cap','straw','beanie','none'].includes(value.hat)?value.hat:'cap',outfit=['overalls','workshirt','winter'].includes(value.outfit)||sex==='female'&&value.outfit==='dress'?value.outfit:'overalls',shirtColor=valid(value.shirtColor)?value.shirtColor:'#eee7d3',clothesColor=valid(value.clothesColor)?value.clothesColor:'#777181';const base=new T.Color(color),shirtBase=new T.Color(shirtColor.toLowerCase()==='#eee7d3'?'#dfceb1':shirtColor),clothBase=new T.Color(clothesColor.toLowerCase()==='#777181'?'#685167':clothesColor);M.hair.color.copy(base).multiplyScalar(.70);M.hairLight.color.copy(base);M.hairFine.color.copy(base).lerp(new T.Color('#ead7b1'),.25);M.cap.color.set(hat==='beanie'?shirtColor:'#958e61');M.capShade.color.copy(M.cap.color).multiplyScalar(.83);M.capSeam.color.copy(M.cap.color).lerp(new T.Color('#eee2cf'),.25);M.shirt.color.copy(shirtBase);M.shirtShade.color.copy(shirtBase).multiplyScalar(.86);M.shirtLight.color.copy(shirtBase).lerp(new T.Color('#fff9e8'),.2);M.overall.color.copy(clothBase);M.bib.color.copy(outfit==='workshirt'?shirtBase:clothBase);M.overallDark.color.copy(outfit==='workshirt'?shirtBase:clothBase).multiplyScalar(.82);M.overallLight.color.copy(outfit==='workshirt'?shirtBase:clothBase).lerp(new T.Color('#eee2cf'),.21);longHair.visible=sex==='female';headArt.scale.x=sex==='female'?.98:1;capArt.visible=hat==='cap';strawHat.visible=hat==='straw';beanie.visible=hat==='beanie';uncoveredHair.visible=hat==='none';skirt.visible=outfit==='dress';winterCoat.visible=outfit==='winter';winterSleeves.forEach(g=>g.visible=outfit==='winter');farmer.userData.avatar={sex,hairColor:color,hat,outfit,shirtColor,clothesColor};applyReference?.(farmer.userData.avatar);return farmer.userData.avatar}
 const appearance=setAppearance(profile);
 applyReference=registerReferenceHero({farmer,body,head,arms,legs,knees,feet},appearance);
 return {farmer,body,head,eyes,scarf,tail,arms,legs,knees,feet,setAppearance,get appearance(){return {...farmer.userData.avatar}}};
}
