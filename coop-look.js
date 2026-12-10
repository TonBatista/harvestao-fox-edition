import * as T from './three.module.js';
import {group} from './rural-room.js?v=0.58.8';

export const COOP_PASTEL=Object.freeze({woodLight:'#d7ac8a',woodMid:'#c39273',outline:'#876653',cream:'#f3dfb1',peach:'#dca386',sage:'#95ac93'});
const straw=['#bc9870','#d0ad78','#dec38f','#ebd0a2'];
const kernels=['#e8ac43','#f9cf75','#dc9b47','#ecc16c','#f4ca76'];
export const COOP_WINDOW_X=Object.freeze([-2.52,1.78]);
const COOP_SUN_X=Object.freeze(COOP_WINDOW_X.map((x,i)=>x+(i?.24:-.34)));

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
 const ground=c.createLinearGradient(0,0,W*.55,H);ground.addColorStop(0,'#b88866');ground.addColorStop(.39,'#c9a07c');ground.addColorStop(.66,'#d8b18a');ground.addColorStop(1,'#977359');
 c.fillStyle=ground;c.fillRect(0,0,W,H);
 for(let i=0;i<590;i++){
  const x=rnd(i+98)*W,y=rnd(i+350)*H,z=2+rnd(i+67)*23;
  brush(x,y,z*(1+rnd(i+602)),z,[[0,['#fbe2bf5d','#9d73593a','#eac1a652','#b6866c3d','#efd0a755'][i%5]],[1,'#d8bb8900']]);
 }
 // The stronger four-pane patterns live in the separate day-controlled projection below.
 for(const x of COOP_SUN_X){
  brush((x+5)*W/10,196,94,92,[[0,'#ffe1a738'],[.49,'#ffd39c19'],[1,'#ffd69400']]);
 }
 for(let i=0;i<5100;i++){
  const x=rnd(i+1000)*W,y=rnd(i+9300)*H,r=rnd(i+326);
  c.fillStyle=['#9d755d35','#bf91682b','#fbe0b656','#edc7a34a','#bc927343','#ffebc949'][i%6];
  c.fillRect(x,y,.42+r*1.75,.5+rnd(i+60)*1.25);
 }
 for(let i=0;i<280;i++){
  const x=rnd(i+7471)*W,y=rnd(i+7519)*H;
  if(y>115&&y<H-80&&x>105&&x<W-100&&i%3!==0)continue;
  const a=-.43+rnd(i+7813)*1.9,l=2+rnd(i+7967)*11,w=.40+rnd(i+8819)*1.38,dx=l*Math.cos(a),dy=l*Math.sin(a);
  c.beginPath();c.moveTo(x,y);
  c.bezierCurveTo(x+dx*.31-dy*.13,y+dy*.24,x+dx*.74,y+dy*.70-w,x+dx,y+dy);
  c.bezierCurveTo(x+dx*.67,y+dy*.68+w,x+dx*.33,y+dy*.23+w,x,y);
  c.fillStyle=['#f9debd5a','#c58b734e','#aa806446','#f0c7a757'][i%4];c.fill();
  if(i%4===0){c.beginPath();c.moveTo(x,y+1.15);c.quadraticCurveTo(x+dx*.45,y+dy*.3+1.14,x+dx*.77,y+dy*.77+1.1);c.strokeStyle='#936c5645';c.lineWidth=.41;c.stroke();}
 }
 // Under-prop contact occlusion in the albedo, deliberately limited
 // to footprints; there is no room-wide black vignette.
 const spot=(x,z,rx,rz,tones)=>brush((x+5)*W/10,(z+4.5)*H/9,rx*W/10,rz*H/9,tones);
 spot(0,-4.30,5.4,.73,[[0,'#8d5a344d'],[.49,'#9e6f4934'],[1,'#99704500']]);
 spot(-4.79,-.38,.49,4.8,[[0,'#8c633e56'],[.53,'#a17b512c'],[1,'#a17b5100']]);
 spot(-4.65,-3.95,.71,.86,[[0,'#65433159'],[1,'#99704500']]);
 spot(4.65,-3.95,.63,.78,[[0,'#7250394b'],[1,'#99704500']]);
 for(const x of[-3.3,-1.1,1.1,3.3]){
  spot(x,-3.14,1.21,.72,[[0,'#946c5855'],[.49,'#94633e43'],[1,'#99704500']]);
  for(const dx of[-.87,.87])spot(x+dx,-2.98,.25,.28,[[0,'#6b4d3656'],[.56,'#a4794b22'],[1,'#99704500']]);
  spot(x+.035,1.82,.47,.42,[[0,'#88665461'],[.42,'#8462423d'],[1,'#97714700']]);
 }
 spot(3.56,3.42,.91,.79,[[0,'#8760505d'],[.49,'#8258395d'],[1,'#97714700']]);
 spot(3.69,3.64,.99,.61,[[0,'#9a6f483b'],[1,'#97714700']]);
 for(let i=0;i<128;i++){
  const x=rnd(i+680)*W,y=rnd(i+460)*H;if(y>110&&x>60&&x<461&&i%5!==0)continue;
  const a=rnd(i+460)*Math.PI*2,l=1+rnd(i+200)*8;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.33,y+Math.sin(a)*l*.65,x+Math.cos(a)*l,y+Math.sin(a)*l);
  c.lineWidth=.36+rnd(i+48)*.52;c.strokeStyle=['#f5d29c80','#a6885a48','#e0bd847a'][i%3];c.stroke();
 }
 const map=texture(canvas),material=own(new T.MeshStandardMaterial({map,bumpMap:heightMap(map),bumpScale:.014,roughness:.98,color:'#fff3e8',emissive:'#caa58b',emissiveIntensity:.047}));
 const floor=new T.Mesh(new T.PlaneGeometry(10,9),material);floor.name='coop-painted-dirt';floor.rotation.x=-Math.PI/2;floor.position.y=.008;floor.receiveShadow=true;k.fixed.add(floor);
}

// Hand-worked cedar. The broad streaks continue vertically, then local dry
// brush marks and bends gather around each cut knot.
function plankMap(){
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=256;const c=canvas.getContext('2d');
 const edge=c.createLinearGradient(0,0,96,0);
 for(const [n,t]of[[0,'#b18b76'],[.026,'#f3d4b8'],[.13,'#e5b99d'],[.44,'#f2d3b5'],[.84,'#e4bb9e'],[.973,'#c39a81'],[1,'#9b7968']])edge.addColorStop(n,t);
 c.fillStyle=edge;c.fillRect(0,0,96,256);
 for(let i=0;i<110;i++){
  const x=rnd(i+10)*96,y=-28+rnd(i+110)*180,len=56+rnd(i+210)*190;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-5,y+len*.26,x+(i%4-1.5)*3,y+len*.66,x+2,y+len);
  c.lineWidth=.37+rnd(i+310)*1.71;c.strokeStyle=i%3?'rgba(112,72,57,.24)':'rgba(255,235,202,.37)';c.stroke();
 }
 for(const [x,y] of [[28,72],[65,168],[43,251]]){
  for(let i=4;i>=0;i--){c.beginPath();c.ellipse(x,y,.9+i*1.7,4.8+i*3.1,.19,0,Math.PI*2);c.lineWidth=i?.62:1.4;c.strokeStyle=i%2?'#67473760':'#6c4c3867';c.stroke();}
  c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+43);c.strokeStyle='#50372881';c.stroke();
 }
 // Dry pigment patches are cut back at the edges to retain hand-drawn arcs.
 for(let i=0;i<39;i++){
  const x=5+rnd(i+7401)*87,y=-12+rnd(i+8453)*257,h=11+rnd(i+8841)*83,w=.55+rnd(i+8959)*2;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-w,y+h*.26,x+w*.43,y+h*.73,x+.8,y+h);
  c.bezierCurveTo(x+w*1.44,y+h*.76,x+w*.53,y+h*.34,x,y);
  c.fillStyle=['#fcdfb966','#bd876048','#9f695560','#ffe9ce5c'][i%4];c.fill();
 }
 for(let i=0;i<110;i++){c.fillStyle=i%2?'#f9dbae39':'#5b3c301a';c.fillRect(rnd(i+410)*96,rnd(i+510)*256,.6,3+rnd(i+610)*12)}
 return texture(canvas);
}

// Chamfer a subdivided box in normalized space. Different proportions
// preserve the gold catching edges while remaining cheap to batch.
function softGeometry(w,h,d,r,phase=0){
 const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.getAttribute('position'),u=g.getAttribute('uv'),v=new T.Vector3();
 const iw=w/2-r,ih=h/2-r,id=d/2-r;
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
  const qx=T.MathUtils.clamp(x,-iw,iw),qy=T.MathUtils.clamp(y,-ih,ih),qz=T.MathUtils.clamp(z,-id,id);
  v.set(x-qx,y-qy,z-qz).normalize();a.setXYZ(i,qx+v.x*r,qy+v.y*r,qz+v.z*r);
  // Tiling from local coordinates: knots and grain don't stretch along long rails.
  if(w>h*2)u.setXY(i,.5+y/.38+z/.31+phase,.5+x/1.14+phase*.42);
  else if(d>h*3)u.setXY(i,.5+y/.35+x/.29+phase,.5+z/1.09+phase*.42);
  else u.setXY(i,.5+x/.38+z/.44+phase,.5+y/1.42+phase*.42);
 }
 g.computeVertexNormals();return g;
}
function wood(k){
 if(k.coopWood)return k.coopWood;
 const map=plankMap();map.wrapS=map.wrapT=T.RepeatWrapping;const relief=heightMap(map),materials=new Map();
 k.coopWood=(parent,c,x,y,z,w,h,d,r=.036)=>{
  if(!materials.has(c))materials.set(c,own(new T.MeshStandardMaterial({color:c,map,roughness:.92,bumpMap:relief,bumpScale:.021})));
  const mesh=new T.Mesh(softGeometry(w,h,d,Math.min(r,w*.21,h*.21,d*.21),rnd(40*x+21*y+70*z+w*11)*.66),materials.get(c));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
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
 update(0,0);k.animate(update);return material;
}


function sunTextures(){
 const canvas=document.createElement('canvas');canvas.width=192;canvas.height=224;
 const c=canvas.getContext('2d');
 // Graduated pane imprints, with no hard rectangular patch outline.
 c.save();c.translate(96,116);c.transform(.91,.10,-.20,1,0,0);
 for(const [x,y,wide,high] of [[-46,-51,40,48],[5,-51,40,48],[-46,6,40,48],[5,6,40,48]]){
  for(let i=17;i>=0;i--){
   c.globalAlpha=.014+(17-i)*.0009;c.fillStyle='#ffd187';
   c.fillRect(x-i,y-i*.76,wide+2*i,high+i*1.52);
  }
 }
 c.restore();
 const aura=document.createElement('canvas');aura.width=128;aura.height=96;
 const ac=aura.getContext('2d');ac.save();ac.translate(64,48);ac.scale(63,45);
 const light=ac.createRadialGradient(0,0,.06,0,0,1);
 [[0,'#ffcf755e'],[.31,'#ffd47d45'],[.56,'#ffd0782a'],[.8,'#ffc96e10'],[1,'#ffcc7000']].forEach(a=>light.addColorStop(...a));
 ac.fillStyle=light;ac.fillRect(-1,-1,2,2);ac.restore();
 return {patch:texture(canvas),aura:texture(aura)};
}
function sunImprint(k,light,x,idx){
 const woodGlow=own(new T.MeshBasicMaterial({map:light.aura,transparent:true,depthWrite:false,opacity:.8,toneMapped:false,side:T.DoubleSide}));
 const halo=new T.Mesh(new T.PlaneGeometry(2.65,1.90),woodGlow);halo.position.set(x,2.23,-3.888);
 halo.name='coop-window-soft-halo';halo.renderOrder=1;k.dynamic.add(halo);
 const shine=own(new T.MeshBasicMaterial({map:light.patch,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2}));
 const floor=new T.Mesh(new T.PlaneGeometry(3.16,3.62),shine);
 floor.rotation.set(-Math.PI/2,0,idx?.11:-.09);
 floor.position.set(COOP_SUN_X[idx],.022,-.80+idx*.44);
 floor.name='coop-four-panes-on-floor';floor.renderOrder=1;k.dynamic.add(floor);
 return {woodGlow,shine};
}

function cozyWindow(k,x,turn,lightTextures,idx){

 const p=group(k.fixed,x,0,-4.216),mid=2.23,b=wood(k);
 b(p,'#94663e',0,mid,0,2.04,1.20,.20,.055);
 b(p,'#b38250',0,mid,.12,1.89,1.04,.12,.05);
 const light=k.box(p,'#ffe8ad',0,mid,.194,1.69,.85,.036);
 light.material=own(new T.MeshBasicMaterial({color:'#ffe6a3',toneMapped:false}));light.castShadow=false;
 const glow=sunImprint(k,lightTextures,x,idx);
 b(p,'#be935d',0,mid-.519,.198,2.08,.154,.38,.05);
 for(const dx of[-.842,0,.842])b(p,dx?'#c49c65':'#b79056',dx,mid,.237,.074,1.04,.076,.014);
 for(const y of[mid-.435,mid+.006,mid+.437])b(p,'#bb965f',0,y,.243,1.70,.066,.085,.012);
 for(const dx of[-.91,.91]){nails(k,p,dx,mid-.44,.285);nails(k,p,dx,mid+.46,.285);}
 // Layers around the ray axis, not just a pair of camera-facing strips.
 // The texture has a feathered width and distance falloff; ordinary alpha blending
 // keeps exactly the same softness in the browser and in glTF previews.
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=128;const c=canvas.getContext('2d');
 const fade=c.createLinearGradient(0,0,0,128);
 for(const [i,v]of [[0,.117],[.11,.128],[.37,.086],[.68,.042],[.88,.010],[1,0]])fade.addColorStop(i,'rgba(255,229,170,'+v+')');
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
 const dust=shaftDust(k,tracks);
 return {...glow,pane:light.material,shaft:beam.material,dust};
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
 for(let i=0;i<36;i++){const x=-4.865+i*.278,r=rnd(12+i);boards.push({x,y:1.84,z:-4.357+(.025*r),sx:.266,sy:3.56,sz:.060,c:['#bd8a6b','#ca9877','#b58265','#d0a080','#b78b74'][i%5]})}
 for(let i=0;i<33;i++){const z=-4.34+i*.267,r=rnd(69+i);boards.push({x:-4.866+(.025*r),y:1.84,z,sx:.061,sy:3.56,sz:.26,c:['#ae7e66','#b6876a','#b78d71','#aa8269'][i%4]})}
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.98,map:t,bumpMap:heightMap(t),bumpScale:.028}),boards,p);
 for(const y of [.23,3.44]){
  b(p,y===.23?'#a67d53':'#9f734e',0,y,-4.248,9.92,y===3.44?.29:.18,.20,.067);
  b(p,'#aa8157',-4.77,y,0,.205,y===3.44?.29:.16,8.91,.065);
 }
 for(const x of[-4.77,0,4.77]){
  b(p,'#946b47',x,1.59,-4.13,.263,3.13,.31,.064);
  b(p,'#a67c52',x,.28,-4.107,.332,.42,.36,.061);
  for(const y of[1.34,2.91])nails(k,p,x,y,-3.969);
 }
 for(const z of[-3.6,-.8,2.4]){
  b(p,'#ba9178',-4.608,1.56,z,.268,3.12,.247,.029);
  for(const y of[2.96,3.05])bolt(k,p,[-4.46,y,z],'x');
 }
 // Overhead timber follows the walls, never across the playable floor.
 b(p,'#be967c',-4.54,3.14,-.05,.285,.291,8.36,.039);
 b(p,'#be967c',4.68,3.12,-3.12,.22,.24,2.01,.028);
 b(p,'#ba9178',4.68,1.55,-2.14,.20,3.10,.22,.027);
 // Foreground cutaway: entry is still the same portal, but the crossbar no
 // longer masks the player or silhouettes in the reference's diagonal view.
 for(const x of[-.84,.84]){
  b(p,'#a77d53',x,.155,4.39,.196,.31,.21,.027);
  bolt(k,p,[x,.16,4.50],'z');
 }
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
 const grit=[];
 for(let i=0;i<180;i++){
  const x=(rnd(i+3851)-.5)*9.56,z=(rnd(i+4521)-.5)*8.61;
  if(Math.abs(x)<.95&&z>1.9)continue;
  const r=.020+rnd(i+1593)*.028;
  grit.push({x,y:.020+rnd(i+9011)*.008,z,sx:r,sy:r*.24,sz:r*.74,yaw:rnd(i+9001)*Math.PI*2,c:['#b49379','#c4a58a','#d0af91','#a3836b'][i%4]});
 }
 const specs=batch(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:1}),grit,p);specs.name='coop-reference-floor-grit';
 tuckedHay(k);
 const sacks=group(p,-3.90,.034,2.77);
 k.ball(sacks,'#a1ad91',-.064,.27,-.20,.226,.29,.18,'fabric').rotation.z=.172;
 k.ball(sacks,'#b0b79b',-.09,.53,-.193,.096,.059,.102,'fabric');
 k.cyl(sacks,'#8d5a3c',-.088,.497,-.193,.073,.028);
 const emit=sunTextures(),windows=COOP_WINDOW_X.map((x,i)=>cozyWindow(k,x,i?.24:-.34,emit,i));
 const dusk=new T.Color('#d4b073'),sun=new T.Color('#fff0bd');
 let last=-1;
 // Clock-driven so the same room does not show noon light during rain or at night.
 k.root.userData.coopReferenceLight=(profile)=>{
  const f=T.MathUtils.clamp(profile?.rays??.80,0,1);
  if(Math.abs(f-last)<.002)return;
  last=f;
  for(const m of windows){
   m.shine.opacity=.043+f*.92;
   m.woodGlow.opacity=.18+f*.84;
   m.pane.color.copy(dusk).lerp(sun,f);
   m.shaft.opacity=.16+f*.89;
   m.dust.opacity=.04+f*.38;
  }
 };
 k.root.userData.coopReferenceLight({rays:.82});
}

const ink=new T.MeshStandardMaterial({color:COOP_PASTEL.outline,roughness:.94});
const dry=new T.MeshStandardMaterial({color:'#e6bea1',roughness:.92});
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
 const b=wood(k),curved=z=>.815-.34*z*z;
 b(p,'#805136',0,.084,0,1.03,.13,1.06,.033);
 b(p,'#976439',0,.392,0,.987,.65,1.01,.029);
 for(const side of [-1,1]){
  for(let i=0;i<5;i++){
   const z=-.438+i*.219;
   b(p,i%2?'#9d693b':'#a77748',side*.504,.421,z,.042,.611,.207,.012);
  }
  for(let i=0;i<5;i++){
   const x=-.393+i*.197;
   b(p,i%2?'#a47243':'#ab7a4b',x,.398,side*.511,.184,.56,.035,.011);
  }
 }
 for(let i=0;i<7;i++){
  const z=-.477+i*.159;
  const piece=b(p,i%2?'#ad7742':'#bf8550',0,curved(z),z,1.086,.085,.163,.019);
  piece.rotation.x=Math.atan(.68*z);
  if(i<6){
   const zi=z+.079;
   line(p,[[-.491,curved(zi)+.039,zi],[0,curved(zi)+.039,zi],[.49,curved(zi)+.039,zi]],.004,ink,8);
  }
 }
 for(const x of[-.387,.387]){
  b(p,'#a5754b',x,.39,.534,.098,.687,.04,.013);
  const hinge=k.box(p,'#544c40',x,curved(-.48)+.054,-.49,.098,.025,.124);
  hinge.rotation.x=Math.atan(.68*-.49);hinge.castShadow=false;
 }
 b(p,'#d2bc8d',0,.538,.539,.31,.14,.036,.017);
 b(p,'#514438',0,.414,.574,.181,.075,.053,.013);
 const strokes=[[-.40,-.38,.06],[-.17,-.22,.34],[.055,-.46,-.02],[.21,-.35,.13],[.37,-.17,.39]];
 for(const [x,y,z] of strokes){
  const pts=Array.from({length:16},(_,i)=>{const t=i/15,w=y+(z-y)*t;return [x+.015*Math.sin(t*6.283+.6)+.019*t,curved(w)+.045,w]});
  line(p,pts,.0037,ink);line(p,pts.slice(2,14).map(a=>[a[0]+.014,a[1],a[2]-.006]),.0029,dry);
 }
 for(const y of[.23,.36])line(p,[[-.419,y,.528],[-.14,y+.009,.528],[.20,y-.010,.528],[.42,y+.006,.528]],.005,ink);
 for(const x of[-.387,.387])for(const y of[.17,.619])bolt(k,p,[x,y,.562],'z');
}

export function coopNest(k,p,seed){
 const b=wood(k),planks=['#dcb094','#cfa084','#cc9879','#d7a387','#c5a186'];
 // Recessed, open-bottom profile leaves the golden nesting surface visible.
 for(let i=0;i<(seed===0?3:2);i++)b(p,planks[(i+seed)%5],0,.155+i*.174,-.461,2.04,.151,.101,.023);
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
 const cords=Array.from({length:74},(_,i)=>({x:(rnd(i+25*seed)-.5)*1.65,y:.124+rnd(60+i)*.041,z:(rnd(i+13)-.5)*.776,sx:.010,sy:.009,sz:.065+rnd(i+30)*.154,pitch:rnd(i+741)*.23,yaw:rnd(i+12*seed)*6.28,c:['#bf9b63','#dcb77b','#e7c58c','#c59f61'][(i+1)%4]}));
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.99}),cords,p);
}

export function coopPot(k,p){
 const profile=[[.0,.035],[.205,.035],[.244,.05],[.28,.077],[.315,.139],[.331,.204],[.333,.235],[.321,.249],[.287,.242],[.277,.212],[.26,.17],[.235,.135],[0,.132]].map(([x,y])=>new T.Vector2(x,y));
 const pottery=new T.Mesh(new T.LatheGeometry(profile,24),own(new T.MeshStandardMaterial({color:'#ca9277',roughness:.85})));pottery.castShadow=true;pottery.receiveShadow=true;p.add(pottery);
 const lining=k.cyl(p,'#815f50',0,.156,0,.236,.010);lining.castShadow=false;
 for(const [y,r,c]of [[.116,.299,'#9d735a'],[.218,.332,'#dcb294'],[.242,.318,'#d7a16e']]){
  const ring=new T.Mesh(new T.TorusGeometry(r,.010,6,24),own(new T.MeshStandardMaterial({color:c,roughness:.88})));ring.rotation.x=Math.PI/2;ring.position.y=y;ring.receiveShadow=true;p.add(ring);
 }
}
