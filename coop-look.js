import * as T from './three.module.js';
import {group} from './rural-room.js?v=0.55.2';

const shades=['#765032','#865c39','#976842','#8e6040','#68452e','#9c6c42'];
const straw=['#977442','#b59051','#c6a263','#dab87a'];
const kernels=['#ecad2c','#ffd55c','#d88a24','#f7bd39','#f5c44a'];
const rnd=(i)=>{const v=Math.sin(i*127.1+34.718)*43758.5453;return v-Math.floor(v);};
const own=(material)=>{material.userData.regionOwned=true;return material};
const unit=new T.Object3D();
function batch(geometry,material,specs,parent){
 const mesh=new T.InstancedMesh(geometry,own(material),specs.length),color=new T.Color();
 for(let i=0;i<specs.length;i++){
  const {x,y,z,sx,sy,sz,pitch=0,yaw=0,roll=0,c}=specs[i];
  unit.position.set(x,y,z);unit.scale.set(sx,sy,sz);unit.rotation.set(pitch,yaw,roll);unit.updateMatrix();mesh.setMatrixAt(i,unit.matrix);mesh.setColorAt(i,color.set(c));
 }
 mesh.castShadow=false;mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh);return mesh;
}

export function coopCorn(parent,seed=0){
 const p=group(parent,0,.220,0);p.name='coop-corn';
 const pieces=Array.from({length:30},(_,i)=>{
  const a=i*2.399+.08*Math.PI*seed, r=.225*Math.sqrt((i+.5)/30);
  return {x:Math.cos(a)*r,z:Math.sin(a)*r,y:.020+rnd(i+31*seed)*.028,sx:.033+rnd(i+1)*.013,sy:.018+rnd(i+4)*.010,sz:.022+rnd(i+7)*.011,pitch:(rnd(i+13)-.5)*.45,yaw:a,roll:(rnd(i+23)-.5)*.4,c:kernels[(i+seed)%kernels.length]};
 });
 batch(new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial({roughness:.76,emissive:'#e69b28',emissiveIntensity:.07}),pieces,p);p.visible=false;return p;
}

const texture=(canvas)=>{const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;};
const heightMap=map=>{const t=map.clone();t.colorSpace=T.NoColorSpace;t.needsUpdate=true;return t;};
function paintedFloor(k){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=460;
 const c=canvas.getContext('2d'),W=512,H=460;
 const brush=(x,y,sx,sy,colors)=>{c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,.04,0,0,1);for(const t of colors)g.addColorStop(...t);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()};
 // Reference 2: soft sandy tan throughout, with honey pools rather than a dark vignette.
 const ground=c.createLinearGradient(0,0,0,H);ground.addColorStop(0,'#c7a477');ground.addColorStop(.48,'#d0ae7e');ground.addColorStop(1,'#c5a173');
 c.fillStyle=ground;c.fillRect(0,0,W,H);
 for(let i=0;i<620;i++){
  const x=rnd(i+98)*W,y=rnd(i+350)*H,z=2+rnd(i+67)*23;
  brush(x,y,z*(1+rnd(i+602)),z,[[0,['#ffe3b46b','#98613c43','#dcb68549','#b588613b','#e7c3944e'][i%5]],[1,'#d8bb8900']]);
 }
 // Soft window patches: very diffuse brighter fringes and thin separation between the panes.
 for(const [x0,y0,size] of [[100,194,.99], [367,213,1.08]]){
  brush(x0+1,y0,106*size,122*size,[[0,'#ffe5af91'],[.53,'#ffd39c71'],[.78,'#fdbf8038'],[1,'#ffd69400']]);
  brush(x0-6,y0+41,65*size,71*size,[[0,'#fff0c875'],[.62,'#ffdb9c33'],[1,'#ffdb9c00']]);
  c.save();c.translate(x0,y0+11);c.transform(.91,.14,-.34,1.06,0,0);c.scale(size,size);
  for(const [x,y] of [[-42,-42],[8,-42],[-42,5],[8,5]])for(let e=13;e>=0;e--){
   c.fillStyle='rgba(255,232,173,'+(.017+(.010*(13-e)/13))+')';c.fillRect(x-e,y-e*.78,43+e*2,39+e*1.56);
  }
  c.restore();
 }
 for(let i=0;i<5100;i++){
  const x=rnd(i+1000)*W,y=rnd(i+9300)*H,r=rnd(i+326);
  c.fillStyle=['#94724d36','#c59d692b','#f8dab34a','#efd2a645','#b08c6835','#ffe5b43e'][i%6];
  c.fillRect(x,y,.42+r*1.75,.5+rnd(i+60)*1.25);
 }
 // Under-prop contact occlusion in the albedo, deliberately limited
 // to footprints; there is no room-wide black vignette.
 const spot=(x,z,rx,rz,tones)=>brush((x+5)*W/10,(z+4.5)*H/9,rx*W/10,rz*H/9,tones);
 spot(0,-4.30,5.4,.73,[[0,'#8d5a344d'],[.49,'#9e6f4934'],[1,'#99704500']]);
 spot(-4.79,-.38,.49,4.8,[[0,'#8c633e56'],[.53,'#a17b512c'],[1,'#a17b5100']]);
 spot(-4.65,-3.95,.71,.86,[[0,'#65433159'],[1,'#99704500']]);
 spot(4.65,-3.95,.63,.78,[[0,'#7250394b'],[1,'#99704500']]);
 for(const x of[-3.3,-1.1,1.1,3.3]){
  spot(x,-3.14,1.21,.72,[[0,'#77523863'],[.49,'#94633e43'],[1,'#99704500']]);
  for(const dx of[-.87,.87])spot(x+dx,-2.98,.25,.28,[[0,'#6b4d3656'],[.56,'#a4794b22'],[1,'#99704500']]);
  spot(x+.035,1.82,.47,.42,[[0,'#6d4b326a'],[.42,'#8462423d'],[1,'#97714700']]);
 }
 spot(3.56,3.42,.91,.79,[[0,'#64452f76'],[.49,'#8258395d'],[1,'#97714700']]);
 spot(3.69,3.64,.99,.61,[[0,'#9a6f483b'],[1,'#97714700']]);
 for(let i=0;i<128;i++){
  const x=rnd(i+680)*W,y=rnd(i+460)*H;if(y>110&&x>60&&x<461&&i%5!==0)continue;
  const a=rnd(i+460)*Math.PI*2,l=1+rnd(i+200)*8;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.33,y+Math.sin(a)*l*.65,x+Math.cos(a)*l,y+Math.sin(a)*l);
  c.lineWidth=.36+rnd(i+48)*.52;c.strokeStyle=['#f5d29c80','#a6885a48','#e0bd847a'][i%3];c.stroke();
 }
 const map=texture(canvas),material=own(new T.MeshStandardMaterial({map,bumpMap:heightMap(map),bumpScale:.019,roughness:.98,color:'#fff0d2',emissive:'#a7895e',emissiveIntensity:.072}));
 const floor=new T.Mesh(new T.PlaneGeometry(10,9),material);floor.name='coop-painted-dirt';floor.rotation.x=-Math.PI/2;floor.position.y=.008;floor.receiveShadow=true;k.fixed.add(floor);
}

// Hand-worked cedar. The broad streaks continue vertically, then local dry
// brush marks and bends gather around each cut knot.
function plankMap(){
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=256;const c=canvas.getContext('2d');
 const edge=c.createLinearGradient(0,0,96,0);
 for(const [n,t]of[[0,'#a6886e'],[.028,'#ddc3a4'],[.13,'#d4b898'],[.45,'#eed5b5'],[.85,'#d4b38e'],[.974,'#bc9a76'],[1,'#8c725b']])edge.addColorStop(n,t);
 c.fillStyle=edge;c.fillRect(0,0,96,256);
 for(let i=0;i<110;i++){
  const x=rnd(i+10)*96,y=-28+rnd(i+110)*180,len=56+rnd(i+210)*190;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-5,y+len*.26,x+(i%4-1.5)*3,y+len*.66,x+2,y+len);
  c.lineWidth=.3+rnd(i+310)*1.7;c.strokeStyle=i%3?'rgba(65,41,29,.19)':'rgba(255,226,187,.34)';c.stroke();
 }
 for(const [x,y] of [[28,72],[65,168],[43,251]]){
  for(let i=4;i>=0;i--){c.beginPath();c.ellipse(x,y,.9+i*1.7,4.8+i*3.1,.19,0,Math.PI*2);c.lineWidth=i?.62:1.4;c.strokeStyle=i%2?'#67473760':'#6c4c3867';c.stroke();}
  c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+43);c.strokeStyle='#50372881';c.stroke();
 }
 for(let i=0;i<110;i++){c.fillStyle=i%2?'#f9dbae39':'#5b3c301a';c.fillRect(rnd(i+410)*96,rnd(i+510)*256,.6,3+rnd(i+610)*12)}
 return texture(canvas);
}

// Chamfer a subdivided box in normalized space. Different proportions
// preserve the gold catching edges while remaining cheap to batch.
function softGeometry(w,h,d,r){
 const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.getAttribute('position'),u=g.getAttribute('uv'),v=new T.Vector3();
 const iw=w/2-r,ih=h/2-r,id=d/2-r;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  const qx=T.MathUtils.clamp(x,-iw,iw),qy=T.MathUtils.clamp(y,-ih,ih),qz=T.MathUtils.clamp(z,-id,id);
  v.set(x-qx,y-qy,z-qz).normalize();a.setXYZ(i,qx+v.x*r,qy+v.y*r,qz+v.z*r);
  // Tiling from local coordinates: knots and grain don't stretch along long rails.
  if(w>h*2)u.setXY(i,.5+y/.38+z/.31,.5+x/1.14);
  else if(d>h*3)u.setXY(i,.5+y/.35+x/.29,.5+z/1.09);
  else u.setXY(i,.5+x/.38+z/.44,.5+y/1.42);
 }
 g.computeVertexNormals();return g;
}
function wood(k){
 if(k.coopWood)return k.coopWood;
 const map=plankMap();map.wrapS=map.wrapT=T.RepeatWrapping;const relief=heightMap(map),materials=new Map();
 k.coopWood=(parent,c,x,y,z,w,h,d,r=.036)=>{
  if(!materials.has(c))materials.set(c,own(new T.MeshStandardMaterial({color:c,map,roughness:.92,bumpMap:relief,bumpScale:.021})));
  const mesh=new T.Mesh(softGeometry(w,h,d,Math.min(r,w*.21,h*.21,d*.21)),materials.get(c));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };return k.coopWood;
}
function nails(k,p,x,y,z){const n=k.ball(p,'#594b3d',x,y,z,.028,.028,.014);n.castShadow=false;const score=k.box(p,'#a99173',x,y+.003,z+.016,.025,.005,.005);score.castShadow=false;}

// A single instanced layer of matte dust per window; sizes pulse solely
// to softly fade at the beam's edges. No additive glitter or room-wide fog.
function shaftDust(k,tracks){
 const detail=document.createElement('canvas');detail.width=32;detail.height=32;const c=detail.getContext('2d');
 const fade=c.createRadialGradient(16,16,1,16,16,15);
 fade.addColorStop(0,'rgba(255,239,201,.79)');fade.addColorStop(.31,'rgba(255,231,178,.63)');
 fade.addColorStop(.66,'rgba(255,219,162,.26)');fade.addColorStop(1,'rgba(255,203,137,0)');
 c.fillStyle=fade;c.fillRect(0,0,32,32);
 const geometry=new T.PlaneGeometry(1,1),map=texture(detail),material=own(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,opacity:.81}));
 const mesh=new T.InstancedMesh(geometry,material,22),mote=new T.Object3D(),p=new T.Vector3();
 mesh.name='coop-shaft-dust';mesh.renderOrder=3;mesh.castShadow=false;mesh.receiveShadow=false;mesh.frustumCulled=false;k.dynamic.add(mesh);
 const data=Array.from({length:22},(_,i)=>({track:tracks[i%tracks.length],phase:rnd(i+971),rate:.023+rnd(i+922)*.025,angle:rnd(i+957)*Math.PI*2,offset:.12+rnd(i+964)*.69,size:.018+rnd(i+917)*.024}));
 const update=(_,clock)=>{
  const time=Number.isFinite(clock)?clock:0;
  for(let i=0;i<data.length;i++){
   const d=data[i],{from,to,side,cross}=d.track,amount=.11+((d.phase+time*d.rate)%1)*.78,twist=d.angle+time*.34+i*.1;
   const radius=(.18+.21*amount)*d.offset,fade=Math.sin((amount-.11)/.78*Math.PI);
   p.lerpVectors(from,to,amount).addScaledVector(side,radius*Math.cos(twist)).addScaledVector(cross,radius*Math.sin(twist));
   mote.position.copy(p);mote.rotation.set(-.58, .66,twist*.12);
   mote.scale.setScalar(d.size*(.56+.44*fade));mote.updateMatrix();mesh.setMatrixAt(i,mote.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 };
 update(0,0);k.animate(update);
}

function cozyWindow(k,x,turn){
 const p=group(k.fixed,x,0,-4.216),mid=2.23,b=wood(k);
 b(p,'#94663e',0,mid,0,2.04,1.20,.20,.055);
 b(p,'#b38250',0,mid,.12,1.89,1.04,.12,.05);
 const light=k.box(p,'#ffe8ad',0,mid,.194,1.69,.85,.036);
 light.material=own(new T.MeshBasicMaterial({color:'#fff1be',toneMapped:false}));light.castShadow=false;
 b(p,'#be935d',0,mid-.519,.198,2.08,.154,.38,.05);
 for(const dx of[-.842,0,.842])b(p,dx?'#c49c65':'#b79056',dx,mid,.237,.074,1.04,.076,.014);
 for(const y of[mid-.435,mid+.006,mid+.437])b(p,'#bb965f',0,y,.243,1.70,.066,.085,.012);
 for(const dx of[-.91,.91]){nails(k,p,dx,mid-.44,.285);nails(k,p,dx,mid+.46,.285);}
 // Layers around the ray axis, not just a pair of camera-facing strips.
 // The texture has a feathered width and distance falloff; ordinary alpha blending
 // keeps exactly the same softness in the browser and in glTF previews.
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=128;const c=canvas.getContext('2d');
 const fade=c.createLinearGradient(0,0,0,128);
 for(const [i,v]of [[0,.17],[.11,.182],[.37,.121],[.68,.062],[.88,.025],[1,0]])fade.addColorStop(i,'rgba(255,229,170,'+v+')');
 c.fillStyle=fade;c.fillRect(0,0,64,128);
 const feather=c.createLinearGradient(0,0,64,0);
 for(const [i,v]of [[0,0],[.09,.06],[.22,.42],[.4,.90],[.5,1],[.6,.9],[.78,.42],[.91,.06],[1,0]])feather.addColorStop(i,'rgba(255,255,255,'+v+')');
 c.globalCompositeOperation='destination-in';c.fillStyle=feather;c.fillRect(0,0,64,128);
 const map=texture(canvas),g=new T.BufferGeometry(),pts=[],uv=[],ix=[],tracks=[];
 const flat=new T.Vector3(1,0,0);
 for(const [j,dx] of [[0,-.42],[1,.39]]){
  const center=x+dx,skew=turn-.12+j*.08;
  const from=new T.Vector3(center,mid+.252-j*.115,-3.944);
  const to=new T.Vector3(center+skew,.228,.20+j*.70);
  const axis=to.clone().sub(from).normalize();
  const cross=new T.Vector3().crossVectors(axis,flat).normalize();
  const side=new T.Vector3().crossVectors(cross,axis).normalize();tracks.push({from,to,side,cross});
  for(const [slice,angle] of [[0,.07],[1,Math.PI*.52]]){
   const tangent=side.clone().multiplyScalar(Math.cos(angle)).addScaledVector(cross,Math.sin(angle));
   const n=pts.length/3;const startWidth=.386-(slice===1?.03:0),endWidth=.694+(slice===1?.03:0);
   const a=from.clone().addScaledVector(tangent,-startWidth),b=from.clone().addScaledVector(tangent,startWidth);
   const d=to.clone().addScaledVector(tangent,-endWidth),e=to.clone().addScaledVector(tangent,endWidth);
   for(const v of[a,b,e,d])pts.push(v.x,Math.max(.024,v.y),v.z);
   uv.push(0,1,1,1,1,0,0,0);ix.push(n,n+1,n+2,n,n+2,n+3);
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const beam=new T.Mesh(g,own(new T.MeshBasicMaterial({map,color:'#fff3d2',transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false})));
 beam.name='coop-window-shafts';beam.renderOrder=2;k.dynamic.add(beam);
 shaftDust(k,tracks);
}

function tuckedHay(k){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.34,.53,.12,.33,.53,.12,-.045,1,.61,.045,1,.61],3));
 g.setIndex([0,1,3,0,3,2,2,3,5,2,5,4]);g.computeVertexNormals();
 const bundles=[
  [-4.56,-3.70,.30],[-4.47,-2.77,.22],[-3.81,-2.94,.21],[-2.49,-2.91,.15],[-1.80,-2.83,.17],[-.37,-2.93,.19],[.46,-2.89,.17],[1.80,-2.86,.18],[2.62,-2.92,.15],[4.44,-3.59,.28],[4.56,-2.52,.17],
  [-4.53,-.95,.25],[-4.42,.35,.17],[-4.52,1.54,.23],[-4.34,2.68,.25],[-4.65,3.54,.20],[-3.70,3.78,.13],[4.49,-.71,.21],[4.67,.83,.20],[4.48,1.72,.21],[4.54,2.72,.24],[4.52,3.65,.23],[2.79,3.94,.19],[3.67,4.09,.24],[-2.03,-1.62,.125],[2.18,-1.94,.16]
 ];
 const spec=[],hay=['#d49e55','#e2b36b','#e8bd7b','#f4cf90','#bc8547'];
 for(const [i,[x,z,spread]] of bundles.entries())for(let j=0;j<10+(i%4);j++){
  const a=j*2.399+i*.75,dis=spread*.78*Math.sqrt(rnd(i*101+j)),h=.037+rnd(i*101+j+919)*(.056+spread*.22);
  spec.push({x:x+Math.cos(a)*dis,z:z+Math.sin(a)*dis,y:.020,
   sx:.012+rnd(i*32+j+96)*.016,sy:h,sz:.079+rnd(i*74+j+32)*.115,pitch:(rnd(j*82+i+12)-.48)*.86,yaw:a,roll:(rnd(i+36*j)-.5)*1.44,c:hay[(i+j)%hay.length]});
 }
 const mesh=batch(g,new T.MeshStandardMaterial({roughness:1,side:T.DoubleSide,emissive:'#a17741',emissiveIntensity:.105}),spec,k.fixed);
 mesh.name='coop-floor-hay-tufts';
}

export function dressCoop(k){
 const p=k.fixed,boards=[],chaff=[],b=wood(k);paintedFloor(k);
 const t=plankMap();
 for(let i=0;i<36;i++){const x=-4.865+i*.278,r=rnd(12+i);boards.push({x,y:1.58,z:-4.357+(.025*r),sx:.266,sy:3.0,sz:.060,c:['#a57952','#af8257','#a8794e','#b68b5d','#9e734f'][i%5]})}
 for(let i=0;i<33;i++){const z=-4.34+i*.267,r=rnd(69+i);boards.push({x:-4.866+(.025*r),y:1.58,z,sx:.061,sy:3.0,sz:.26,c:['#986f4d','#a17a59','#aa8058','#9c744f'][i%4]})}
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.98,map:t,bumpMap:heightMap(t),bumpScale:.028}),boards,p);
 for(const y of [.23,2.98]){
  b(p,y===.23?'#a67d53':'#9f734e',0,y,-4.248,9.92,y===2.98?.29:.18,.20,.067);
  b(p,'#aa8157',-4.77,y,0,.205,y===2.98?.29:.16,8.91,.065);
 }
 for(const x of[-4.77,0,4.77]){
  b(p,'#946b47',x,1.59,-4.13,.263,3.13,.31,.064);
  b(p,'#a67c52',x,.28,-4.107,.332,.42,.36,.061);
  for(const y of[1.34,2.91])nails(k,p,x,y,-3.969);
 }
 for(const z of[-3.6,-.8,2.4]){
  b(p,'#a37650',-4.608,1.56,z,.268,3.12,.247,.029);
  for(const y of[2.96,3.05])bolt(k,p,[-4.46,y,z],'x');
 }
 // Overhead timber follows the walls, never across the playable floor.
 b(p,'#9b6e48',-4.54,3.14,-.05,.285,.291,8.36,.039);
 b(p,'#9b6e48',4.68,3.12,-3.12,.22,.24,2.01,.028);
 b(p,'#a37650',4.68,1.55,-2.14,.20,3.10,.22,.027);
 b(p,'#a67950',0,2.27,4.38,1.94,.26,.22,.031);
 for(const x of[-.84,.84]){
  b(p,'#9e724b',x,1.11,4.39,.155,2.21,.179,.025);
  b(p,'#a77d53',x,.097,4.39,.196,.19,.21,.025);
  bolt(k,p,[x*.80,2.267,4.495],'z');
 }
 for(const x of[-.77,.77])tie(p,x,2.27,4.38,'x');
 tie(p,-4.54,3.14,-3.54,'z');
 // Bracing and short overhead rafter ends define a silhouette without hiding the aisle.
 for(const s of[-1,1]){
  const x=s*3.48,d=b(p,'#a47b57',x,2.86,-4.085,2.25,.142,.17,.036);d.rotation.z=s*.18;
  b(p,'#a47951',s*2.03,3.09,-3.91,.21,.19,.66,.059);
  b(p,'#b3875f',s*2.67,3.09,-3.97,.16,.15,.52,.036);
 }
 // Stage edges outside the existing portal and walking bounds aid diorama read.
 for(const yy of[-.16,-.29])for(const x of[-3.03,3.03])b(p,yy>-.20?'#95704e':'#6a4d39',x,yy,4.53,3.89,.10,.17,.026);
 b(p,'#7d5940',0,-.247,4.488,10.1,.175,.14,.039);
 // Straw is denser next to walls and stalls, with no blocking collision.
 for(let i=0;i<190;i++){
  const t=rnd(i+802);
  const x=t<.22?-4.63+rnd(i+196)*.93:t<.42?3.98+rnd(i+196)*.82:(rnd(i+196)-.5)*9.46;
  const z=t>=.42&&t<.69?-3.5+rnd(i+155)*1.55:(rnd(i+641)-.5)*8.5;
  if((Math.abs(x)<3.5&&z>-2.3&&i%8!==0)||Math.abs(x)<.73&&z>0)continue;
  chaff.push({x,y:.017+rnd(i+87)*.018,z,sx:.008+rnd(i)*.010,sy:.005,sz:.065+rnd(i+110)*.183,pitch:rnd(i+330)*.16,yaw:rnd(i+50)*6.28,c:straw[i%4]});
 }
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:1}),chaff,p);
 tuckedHay(k);
 const sacks=group(p,-3.90,.034,2.77);
 k.ball(sacks,'#ad925e',-.064,.27,-.20,.226,.29,.18,'fabric').rotation.z=.172;
 k.ball(sacks,'#b99b66',-.09,.53,-.193,.096,.059,.102,'fabric');
 k.cyl(sacks,'#8d5a3c',-.088,.497,-.193,.073,.028);
 cozyWindow(k,-2.62,-.70);cozyWindow(k,2.62,-.73);
}

const ink=new T.MeshStandardMaterial({color:'#71442d',roughness:.94});
const dry=new T.MeshStandardMaterial({color:'#d1a677',roughness:.92});
const sisal=[new T.MeshStandardMaterial({color:'#bc955f',roughness:.93}),new T.MeshStandardMaterial({color:'#d4b582',roughness:.96})];
function line(p,points,r,m,n=12){
 const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
 const o=new T.Mesh(new T.TubeGeometry(path,n,r,5,false),m);o.receiveShadow=true;p.add(o);return o;
}
function bolt(k,p,pos,axis){
 const [x,y,z]=pos,o=k.cyl(p,'#52443a',x,y,z,.032,.019);
 o.rotation[axis==='x'?'z':'x']=Math.PI/2;o.castShadow=false;
 if(axis==='x')k.box(p,'#3c3028',x+.011,y,z,.003,.005,.031);
 else k.box(p,'#3c3028',x,y,z+.011,.031,.005,.003);
}
function tie(p,x,y,z,axis){
 for(let k=0;k<4;k++){
  const shift=(k-1.5)*.023,pts=[];
  for(let i=0;i<33;i++){
   const a=i/32*Math.PI*2,s=Math.sin(a),c=Math.cos(a),a0=Math.sign(c)*Math.pow(Math.abs(c),.48)*(axis==='x'?.123:.159),a1=Math.sign(s)*Math.pow(Math.abs(s),.48)*(axis==='x'?.147:.162);
   pts.push(axis==='x'?[x+shift+i*.00034,y+a1,z+a0]:[x+a0,y+a1,z+shift+i*.00034]);
  }
  line(p,pts,.012,sisal[k%2],28);
 }
 if(axis==='x')line(p,[[x-.034,y+.026,z+.122],[x+.006,y-.012,z+.148],[x+.043,y+.041,z+.143],[x+.060,y-.079,z+.132]],.013,sisal[0],12);
}
export function finishCoopChest(k,p){
 const b=wood(k);
 b(p,'#9b6840',0,.39,0,1,.72,1.03,.028);
 for(let i=0;i<5;i++)b(p,i%2?'#ab7543':'#bb8450',(i-2)*.21,.796,0,.205,.088,1.10,.017);
 for(const x of[-.39,.39]){
  b(p,'#a5754b',x,.40,.53,.102,.75,.042,.010);
  k.box(p,'#544c40',x,.844,-.49,.10,.025,.15);
 }
 b(p,'#d9c798',0,.58,.538,.34,.16,.035,.017);
 b(p,'#51483d',0,.42,.574,.19,.077,.056,.013);
 for(const x of[-.315,-.105,.105,.315])line(p,[[x,.839,-.52],[x,.84,-.43],[x,.841,.12],[x,.839,.51]],.008,ink);
 const strokes=[[-.398,-.31,.09],[-.165,-.19,.38],[.048,-.45,-.01],[.22,-.36,.16],[.364,-.12,.41]];
 for(const [x,y,z] of strokes){
  const pts=Array.from({length:12},(_,i)=>{const t=i/11;return [x+.015*Math.sin(t*6.283+.6)+.019*t,.842,y+(z-y)*t]});
  line(p,pts,.006,ink);line(p,pts.slice(2,11).map(a=>[a[0]+.017,a[1],a[2]-.01]),.004,dry);
 }
 for(const y of[.23,.37])line(p,[[-.46,y,.516],[-.14,y+.009,.516],[.20,y-.010,.516],[.46,y+.006,.516]],.006,ink);
 for(const x of[-.39,.39])for(const y of[.18,.64])bolt(k,p,[x,y,.559],'z');
}

export function coopNest(k,p,seed){
 const b=wood(k),planks=['#d2a36d','#bb8855','#b88050','#c99864','#b28760'];
 // Recessed, open-bottom profile leaves the golden nesting surface visible.
 for(let i=0;i<2;i++)b(p,planks[(i+seed)%5],0,.155+i*.174,-.461,2.04,.151,.101,.023);
 for(const side of[-1,1]){
  const x=side*.938;
  b(p,'#ab8056',x,.251,-.449,.126,.507,.138,.026);
  b(p,'#ba8d5e',x,.176,.451,.125,.352,.135,.026);
  for(let i=0;i<2;i++)b(p,planks[(i+seed+1)%5],x,.118+i*.127,.008,.085,.107,.87,.022);
  b(p,'#c6996a',x,.331,-.02,.122,.081,1.05,.023).rotation.x=-.073;
  nails(k,p,x,.191,.528);
 }
 b(p,'#bc9063',0,.119,.49,1.977,.195,.111,.023);
 b(p,'#d0a878',0,.234,.49,2.054,.069,.135,.018);
 for(const x of[-.70,.70])b(p,'#bc946a',x,.115,.551,.083,.191,.032,.006);
 const base=k.box(p,'#c29e62',0,.067,-.014,1.76,.093,.842,'earth');base.castShadow=false;
 const nestBed=k.ball(p,'#d2ae73',0,.087,-.036,.70,.087,.357,'earth');nestBed.castShadow=false;
 const cords=Array.from({length:49},(_,i)=>({x:(rnd(i+25*seed)-.5)*1.65,y:.124+rnd(60+i)*.041,z:(rnd(i+13)-.5)*.776,sx:.010,sy:.009,sz:.065+rnd(i+30)*.154,pitch:rnd(i+741)*.23,yaw:rnd(i+12*seed)*6.28,c:['#bf9b63','#dcb77b','#e7c58c','#c59f61'][(i+1)%4]}));
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.99}),cords,p);
}

export function coopPot(k,p){
 const profile=[[.0,.035],[.205,.035],[.244,.05],[.28,.077],[.315,.139],[.331,.204],[.333,.235],[.321,.249],[.287,.242],[.277,.212],[.26,.17],[.235,.135],[0,.132]].map(([x,y])=>new T.Vector2(x,y));
 const pottery=new T.Mesh(new T.LatheGeometry(profile,24),own(new T.MeshStandardMaterial({color:'#a96b47',roughness:.85})));pottery.castShadow=true;pottery.receiveShadow=true;p.add(pottery);
 const lining=k.cyl(p,'#60412d',0,.156,0,.236,.010);lining.castShadow=false;
 for(const [y,r,c]of [[.116,.299,'#805236'],[.218,.332,'#c08b61'],[.242,.318,'#d7a16e']]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.010,6,24),own(new T.MeshStandardMaterial({color:c,roughness:.88})));ring.rotation.x=Math.PI/2;ring.position.y=y;ring.receiveShadow=true;p.add(ring);
 }
}
