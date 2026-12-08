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
function paintedFloor(k){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=460;
 const c=canvas.getContext('2d'),W=512,H=460;
 const brush=(x,y,sx,sy,colors)=>{c.save();c.translate(x,y);c.scale(sx,sy);const g=c.createRadialGradient(0,0,.04,0,0,1);for(const t of colors)g.addColorStop(...t);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()};
 c.fillStyle='#594130';c.fillRect(0,0,W,H);
 // Low-frequency pigment fields lay over a dirt base before the contrasting ochre flecks.
 for(let i=0;i<650;i++){
  const x=rnd(i+98)*W,y=rnd(i+350)*H,s=3+rnd(i+67)*48;
  brush(x,y,s*(1+rnd(i+602)),s,[[0,['#ba87564d','#2c211d5b','#74553f7d','#85655183','#be936834'][i%5]],[1,'#67432b00']]);
 }
 for(let i=0;i<4200;i++){
  const x=rnd(i+1000)*W,y=rnd(i+9300)*H,r=rnd(i+326);
  c.fillStyle=['#251a162c','#cda57536','#f3b57940','#e3b78831','#79513f19','#edc39126'][i%6];
  c.fillRect(x,y,.45+r*2,.45+rnd(i+60)*1.45);
 }
 // Cast windows share the trajectory of the floating shafts. Mullion silhouettes
 // are gaps between four painted panes; the offsets soften their edges.
 for(const [x0,w,op] of [[121,1,.48],[391,.90,.36]]){
  c.save();c.translate(x0,55);c.transform(.94,.12,-.28,1.0,0,0);c.scale(w,w);
  for(const [x,y] of [[-29,22],[7,22],[-29,73],[7,73]]){
   for(let step=7;step>=0;step--){
    c.fillStyle='rgba(255,178,80,'+(.023+step*.002)*op/.36+')';
    c.fillRect(x-step,y-step*.75,32+step*2,47+step*1.5);
   }
  }
  c.restore();
  brush(x0-14,130,83,106,[[0,'#f1b05f58'],[.55,'#ca874e36'],[1,'#cd784900']]);
 }
 brush(263,270,186,155,[[0,'#bd8d5d39'],[1,'#c1946500']]);
 // Dark edge occlusion and worn track keep the sun puddles visibly local.
 for(const [x,y,sx,sy] of [[20,160,63,325],[480,130,63,330],[240,8,340,82],[242,455,321,38], [420,164,66,30]]){
  brush(x,y,sx,sy,[[0,'#291b16a8'],[.39,'#34251d72'],[1,'#34251d00']]);
 }
 for(let i=0;i<300;i++){
  const x=rnd(i+890)*W,y=rnd(i+470)*H;if(y>90&&y<374&&x>96&&x<401&&i%4!==0)continue;
  const a=rnd(i+460)*Math.PI*2,l=2+rnd(i+200)*10;
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l*.4,y+Math.sin(a)*l*.67,x+Math.cos(a)*l,y+Math.sin(a)*l);
  c.lineWidth=.36+rnd(i+48)*.75;c.strokeStyle=['#eab5726b','#6b45338c','#c6955a8c'][i%3];c.stroke();
 }
 const map=texture(canvas);
 const material=own(new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.038,roughness:.98,color:'#e4c798'}));
 const floor=new T.Mesh(new T.PlaneGeometry(10,9),material);floor.name='coop-painted-dirt';floor.rotation.x=-Math.PI/2;floor.position.y=.008;floor.receiveShadow=true;k.fixed.add(floor);
}

// Hand-worked cedar. The broad streaks continue vertically, then local dry
// brush marks and bends gather around each cut knot.
function plankMap(){
 const canvas=document.createElement('canvas');canvas.width=96;canvas.height=256;const c=canvas.getContext('2d');
 const edge=c.createLinearGradient(0,0,96,0);
 for(const [n,t]of[[0,'#766253'],[.028,'#ceb395'],[.13,'#bc9f87'],[.45,'#dbc2a7'],[.85,'#c1a587'],[.974,'#896e57'],[1,'#5d493c']])edge.addColorStop(n,t);
 c.fillStyle=edge;c.fillRect(0,0,96,256);
 for(let i=0;i<95;i++){
  const x=rnd(i+10)*96,y=-28+rnd(i+110)*180,len=56+rnd(i+210)*190;
  c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x-5,y+len*.26,x+(i%4-1.5)*3,y+len*.66,x+2,y+len);
  c.lineWidth=.3+rnd(i+310)*1.7;c.strokeStyle=i%3?'rgba(65,41,29,.14)':'rgba(255,226,187,.34)';c.stroke();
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
 const map=plankMap();map.wrapS=map.wrapT=T.RepeatWrapping;const materials=new Map();
 k.coopWood=(parent,c,x,y,z,w,h,d,r=.036)=>{
  if(!materials.has(c))materials.set(c,own(new T.MeshStandardMaterial({color:c,map,roughness:.92,bumpMap:map,bumpScale:.021})));
  const mesh=new T.Mesh(softGeometry(w,h,d,Math.min(r,w*.21,h*.21,d*.21)),materials.get(c));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 };return k.coopWood;
}
function nails(k,p,x,y,z){const n=k.ball(p,'#594b3d',x,y,z,.028,.028,.014);n.castShadow=false;const score=k.box(p,'#a99173',x,y+.003,z+.016,.025,.005,.005);score.castShadow=false;}

function cozyWindow(k,x,turn){
 const p=group(k.fixed,x,0,-4.216),mid=2.29,b=wood(k);
 b(p,'#593924',0,mid,0,1.94,1.22,.20,.055);
 b(p,'#754d2f',0,mid,.12,1.74,1.04,.12,.05);
 const light=k.box(p,'#ffe8ad',0,mid,.194,1.43,.84,.036);
 light.material=own(new T.MeshBasicMaterial({color:'#ffcd79',toneMapped:false}));light.castShadow=false;
 b(p,'#9c6d45',0,mid-.519,.198,1.90,.164,.45,.05);
 for(const dx of[-.744,0,.744])b(p,dx?'#b08051':'#956139',dx,mid,.237,.074,1.04,.076,.014);
 for(const y of[mid-.435,mid+.006,mid+.437])b(p,'#b08256',0,y,.243,1.55,.066,.085,.012);
 for(const dx of[-.81,.81]){nails(k,p,dx,mid-.44,.285);nails(k,p,dx,mid+.46,.285);}
 // Two disjoint rays per window create a legible slatted light breakup. They're
 // broad tapered quads with hand-painted alpha (no volumetric render pass).
 const canvas=document.createElement('canvas');canvas.width=48;canvas.height=96;const c=canvas.getContext('2d');
 const fade=c.createLinearGradient(0,0,0,96);for(const [i,v]of [[0,.32],[.22,.27],[.6,.105],[1,0]])fade.addColorStop(i,'rgba(255,191,102,'+v+')');
 c.fillStyle=fade;c.fillRect(0,0,48,96);
 const feather=c.createLinearGradient(0,0,48,0);for(const [i,v]of [[0,0],[.18,.85],[.5,1],[.82,.85],[1,0]])feather.addColorStop(i,'rgba(255,255,255,'+v+')');
 c.globalCompositeOperation='destination-in';c.fillStyle=feather;c.fillRect(0,0,48,96);
 const map=texture(canvas),g=new T.BufferGeometry(),pts=[],uv=[],ix=[];
 for(const [j,dx] of [[0,-.40],[1,.36]]){
  const center=x+dx,skew=turn-.12+j*.08;
  pts.push(center-.28,mid+.385,-3.955,center+.278,mid+.385,-3.955,center+skew+.57,.020,.37+j*.58,center+skew-.55,.020,.37+j*.58);
  uv.push(0,1,1,1,1,0,0,0);ix.push(j*4,j*4+1,j*4+2,j*4,j*4+2,j*4+3);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const beam=new T.Mesh(g,own(new T.MeshBasicMaterial({map,color:'#f0a763',transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})));
 beam.name='coop-window-shafts';beam.renderOrder=2;k.dynamic.add(beam);
}

export function dressCoop(k){
 const p=k.fixed,boards=[],chaff=[],b=wood(k);paintedFloor(k);
 const t=plankMap();
 for(let i=0;i<36;i++){const x=-4.865+i*.278,r=rnd(12+i);boards.push({x,y:1.58,z:-4.357+(.025*r),sx:.266,sy:3.0,sz:.060,c:['#765138','#8b6140','#73503c','#a17147','#674936'][i%5]})}
 for(let i=0;i<33;i++){const z=-4.34+i*.267,r=rnd(69+i);boards.push({x:-4.866+(.025*r),y:1.58,z,sx:.061,sy:3.0,sz:.26,c:['#674833','#7d553c','#8b6345','#674935'][i%4]})}
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.98,map:t,bumpMap:t,bumpScale:.028}),boards,p);
 for(const y of [.23,1.27,3.05]){
  b(p,y===.23?'#8d603f':'#68462e',0,y,-4.248,9.92,y===3.05?.29:.18,.20,.067);
  b(p,'#785235',-4.77,y,0,.205,y===3.05?.29:.16,8.91,.065);
 }
 for(const x of[-4.77,0,4.77]){
  b(p,'#6a472e',x,1.59,-4.13,.263,3.13,.31,.064);
  b(p,'#916142',x,.28,-4.107,.332,.42,.36,.061);
  for(const y of[1.34,2.91])nails(k,p,x,y,-3.969);
 }
 for(const [z,yr]of [[-3.6,.05],[-.8,-.06],[2.4,.025]]){
  const post=b(p,'#805639',-4.605,1.53,z,.265,3.00,.23,.059);post.rotation.z=yr;
 }
 // Bracing and short overhead rafter ends define a silhouette without hiding the aisle.
 for(const s of[-1,1]){
  const x=s*3.48,d=b(p,'#765033',x,2.86,-4.085,2.25,.142,.17,.036);d.rotation.z=s*.18;
  b(p,'#86603e',s*2.03,3.09,-3.91,.21,.19,.66,.059);
  b(p,'#a7754c',s*2.67,3.09,-3.97,.16,.15,.52,.036);
 }
 // Stage edges outside the existing portal and walking bounds aid diorama read.
 for(const yy of[-.16,-.29])for(const x of[-3.03,3.03])b(p,yy>-.20?'#95704e':'#6a4d39',x,yy,4.53,3.89,.10,.17,.026);
 b(p,'#7d5940',0,-.247,4.488,10.1,.175,.14,.039);
 // Straw is denser next to walls and stalls, with no blocking collision.
 for(let i=0;i<460;i++){
  const t=rnd(i+802);
  const x=t<.22?-4.63+rnd(i+196)*.93:t<.42?3.98+rnd(i+196)*.82:(rnd(i+196)-.5)*9.46;
  const z=t>=.42&&t<.69?-3.5+rnd(i+155)*1.55:(rnd(i+641)-.5)*8.5;
  if(Math.abs(x)<.73&&z>0&&i%6!==0)continue;
  chaff.push({x,y:.017+rnd(i+87)*.018,z,sx:.008+rnd(i)*.010,sy:.005,sz:.065+rnd(i+110)*.183,pitch:rnd(i+330)*.16,yaw:rnd(i+50)*6.28,c:straw[i%4]});
 }
 batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:1}),chaff,p);
 const sacks=group(p,-4.53,0,2.7);
 k.ball(sacks,'#ad925e',-.064,.27,-.20,.226,.29,.18,'fabric').rotation.z=.172;
 k.ball(sacks,'#b99b66',-.09,.53,-.193,.096,.059,.102,'fabric');
 k.cyl(sacks,'#8d5a3c',-.088,.497,-.193,.073,.028);
 cozyWindow(k,-2.62,-.70);cozyWindow(k,2.62,-.73);
}

export function coopNest(k,p,seed){
 const b=wood(k),planks=['#a4764a','#92623b','#785033','#aa7b51','#875e3e'];
 for(let i=0;i<3;i++){const rear=b(p,planks[(i+seed)%5],0,.21+i*.216,-.461,2.05,.185,.14,.036);rear.rotation.z=(rnd(seed+4*i)-.5)*.027}
 for(const side of[-1,1]){
  const x=side*.938;
  b(p,'#704a31',x,.369,-.449,.137,.737,.151,.040);
  b(p,'#94643e',x,.256,.451,.141,.51,.146,.041);
  for(let i=0;i<2;i++)b(p,planks[(i+seed+1)%5],x,.145+i*.185,.008,.092,.161,.88,.030);
  const cap=b(p,'#b08055',x,.567,-.02,.136,.102,1.07,.03);cap.rotation.x=-.182;
  nails(k,p,x,.217,.533);
 }
 b(p,'#ad7c51',0,.211,.49,1.989,.367,.123,.028);
 b(p,'#c39466',0,.402,.49,2.077,.095,.167,.034);
 for(const x of[-.68,.68]){b(p,'#8c6244',x,.16,.571,.095,.281,.036,.009);nails(k,p,x,.214,.595);}
 const base=k.box(p,'#a17844',0,.079,-.014,1.76,.10,.842,'earth');base.castShadow=false;
 const nestBed=k.ball(p,'#b59158',0,.107,-.036,.69,.107,.369,'earth');nestBed.castShadow=false;
 const cords=Array.from({length:81},(_,i)=>({x:(rnd(i+25*seed)-.5)*1.64,y:.146+rnd(60+i)*.076,z:(rnd(i+13)-.5)*.776,sx:.010,sy:.009,sz:.069+rnd(i+30)*.174,pitch:rnd(i+741)*.33,yaw:rnd(i+12*seed)*6.28,c:straw[(i+1)%4]}));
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
