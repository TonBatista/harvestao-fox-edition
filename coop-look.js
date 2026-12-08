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

function sunPatch(p,x,z,angle,shade,sx,sz,order=1){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;const ctx=canvas.getContext('2d');
 ctx.translate(64,64);ctx.scale(1,.93);const g=ctx.createRadialGradient(0,0,3,0,0,63);
 if(shade==='shadow'){g.addColorStop(0,'rgba(53,32,19,.32)');g.addColorStop(.58,'rgba(64,43,26,.17)');g.addColorStop(1,'rgba(64,43,26,0)');}
 else{g.addColorStop(0,'rgba(255,194,99,.33)');g.addColorStop(.58,'rgba(255,177,75,.18)');g.addColorStop(1,'rgba(255,167,74,0)');}
 ctx.fillStyle=g;ctx.fillRect(-64,-64,128,128);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const material=own(new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
 const mesh=new T.Mesh(new T.PlaneGeometry(sx,sz),material);mesh.rotation.order='YXZ';mesh.rotation.set(-Math.PI/2,angle,0);mesh.position.set(x,.007+order*.001,z);mesh.renderOrder=order;p.add(mesh);return mesh;
}

function cozyWindow(k,x){
 const p=group(k.fixed,x,0,-4.19),top=2.82,mid=2.30;
 k.box(p,'#493221',0,mid,-.039,1.75,1.11,.15,'wood');
 k.box(p,'#a67343',0,mid-.55,.095,1.78,.14,.29,'wood');
 const sun=k.box(p,'#eed093',0,mid,.047,1.44,.84,.022);
 sun.material=own(sun.material.clone());sun.material.emissive.set('#f2a249');sun.material.emissiveIntensity=.80;sun.castShadow=false;
 for(const f of[-.73,0,.73])k.box(p,'#b48a55',f,mid,.086,.060,.97,.064,'wood');
 for(const y of[mid-.43,mid+.20,mid+.44])k.box(p,'#b48a55',0,y,.089,1.48,.040,.064,'wood');
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=64;
 const ctx=canvas.getContext('2d'),g=ctx.createLinearGradient(0,0,0,64);
 g.addColorStop(0,'rgba(255,203,124,.24)');g.addColorStop(.65,'rgba(255,195,108,.12)');g.addColorStop(1,'rgba(255,176,70,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,32,64);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const beamGeo=new T.BufferGeometry();
 beamGeo.setAttribute('position',new T.Float32BufferAttribute([x-.44,top-.57,-4.08,x+.50,top-.57,-4.08,x+1.99,.019,-1.32,x-.12,.019,-1.32],3));
 beamGeo.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));beamGeo.setIndex([0,1,2,0,2,3]);
 const beam=new T.Mesh(beamGeo,own(new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.72})));
 beam.renderOrder=2;k.dynamic.add(beam);
 sunPatch(k.dynamic,x+.86,-1.36,.24,'sun',2.65,3.55,2);
}

function plankMap(){
 const canvas=document.createElement('canvas');canvas.width=64;canvas.height=192;const ctx=canvas.getContext('2d');
 const edge=ctx.createLinearGradient(0,0,64,0);
 for(const [n,c]of [[0,'#665144'],[.045,'#c6b5a1'],[.15,'#dccbb7'],[.76,'#ebdeca'],[.94,'#aa9785'],[1,'#735c50']])edge.addColorStop(n,c);
 ctx.fillStyle=edge;ctx.fillRect(0,0,64,192);
 for(let i=0;i<27;i++){
  const x=rnd(100+i)*64,y=rnd(150+i)*80,length=40+rnd(60+i)*105;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-2,y+length*.25,x+4,y+length*.58,x,y+length);
  ctx.lineWidth=i%4?.55:1.2;ctx.strokeStyle=i%2?'rgba(76,53,38,.24)':'rgba(255,247,223,.33)';ctx.stroke();
 }
 for(const [x,y]of [[22,63],[42,139]])for(let i=0;i<3;i++){
  ctx.beginPath();ctx.ellipse(x,y,1.5+i*1.65,5+i*3,.14,0,Math.PI*2);ctx.strokeStyle='rgba(66,47,37,.22)';ctx.lineWidth=.7;ctx.stroke();
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
}

export function dressCoop(k){
 const p=k.fixed,boards=[],dust=[];
 for(let i=0;i<34;i++){
  const x=-4.82+i*.291, c=shades[Math.floor(rnd(12+i)*shades.length)];
  boards.push({x,y:1.56,z:-4.344,sx:.282,sy:2.98,sz:.056,c});
 }
 for(let i=0;i<30;i++){
  const z=-4.26+i*.294,c=shades[Math.floor(rnd(69+i)*shades.length)];
  boards.push({x:-4.86,y:1.56,z,sx:.058,sy:2.96,sz:.284,c});
 }
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.95,map:plankMap()}),boards,p);
 // Cross rails over the old wall, not through the walkable aisle.
 for(const y of[.18,1.0,3.04]){
  k.box(p,'#65432c',0,y,-4.26,9.90,.12,.12,'wood');
  k.box(p,'#65432c',-4.78,y,0,.12,.12,8.86,'wood');
 }
 for(const [x,c]of [[-4.69,'#82563a'],[0,'#75523a'],[4.65,'#82563a']]){
  k.box(p,c,x,1.55,-4.20,.20,3.05,.21,'wood');
  k.box(p,'#a47c52',x,.15,-4.20,.24,.23,.24,'wood');
 }
 for(let i=0;i<195;i++){
  const q=rnd(i+190),strand=i%6!==0;
  const x=(q-.5)*9.48,z= (rnd(i+600)-.5)*8.47;
  // Straw gathers near the stall fronts and edges; the central walking line reads clear.
  if(Math.abs(x)<.7&&z>0&&i%3!==0)continue;
  dust.push({x,y:.015+rnd(i+87)*.004,z,sx:strand?.010+rnd(i)*.009:.075,sy:strand?.005:.006,sz:strand?.060+rnd(i+110)*.125:.044,yaw:rnd(i+50)*6.28,c:straw[i%4]});
 }
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:1}),dust,p);
 for(const [x,z,sx,sz]of [[0,-3.15,10,2.4],[-4.37,-.1,1.1,8.1],[-4.17,3.1,1.6,1.4],[-1.1,1.8,7.9,.9]])sunPatch(k.dynamic,x,z,0,'shadow',sx,sz,1);
 for(const x of[-2.62,2.62])cozyWindow(k,x);
}

export function coopNest(k,p,seed){
 const b=(color,x,y,z,w,h,d)=>k.box(p,color,x,y,z,w,h,d,'wood');
 for(let i=0;i<3;i++)b(shades[(i+seed+1)%6],0,.20+i*.245,-.48,2.05,.218,.105);
 for(const sx of[-1,1]){
  for(let i=0;i<2;i++)b(shades[(i+seed+2)%6],sx*.95,.132+i*.20,0,.108,.174,1.07);
  b('#98714c',sx*.95,.523,0,.145,.095,1.12);
  for(const z of[-.452,.45])b('#765337',sx*.93,.27,z,.128,.54,.11);
 }
 b('#a5754c',0,.164,.49,2.04,.284,.105);
 b('#c09563',0,.318,.492,2.08,.065,.137);
 const base=k.box(p,'#9d7740',0,.067,0,1.88,.10,.88,'earth');base.castShadow=false;
 const cords=Array.from({length:46},(_,i)=>({x:(rnd(i+25*seed)-.5)*1.72,y:.133+rnd(60+i)*.031,z:(rnd(i+13)-.5)*.83,sx:.012,sy:.009,sz:.075+rnd(i+30)*.14,yaw:rnd(i+12*seed)*6.28,c:straw[(i+1)%4]}));
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:1}),cords,p);
}

export function coopPot(k,p){
 const color='#93613f',rim='#bd885a';
 k.cyl(p,'#754b32',0,.046,0,.263,.066);
 k.cyl(p,color,0,.134,0,.333,.156);
 k.cyl(p,'#5e412b',0,.218,0,.286,.020);
 const lip=new T.Mesh(new T.TorusGeometry(.306,.034,7,28),own(new T.MeshStandardMaterial({color:rim,roughness:.9})));
 lip.rotation.x=Math.PI/2;lip.position.y=.229;lip.castShadow=false;lip.receiveShadow=true;p.add(lip);
}
