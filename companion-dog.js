import * as T from './three.module.js';
import {newCartoonDog} from './pet-cartoon-art.js?v=0.58.8';
import {migrateCompanion} from './profile-rules.js?v=0.47';
const DOG_OUTDOORS=new Set(['haras','farm','village','mountain','beach','lake','homestead','valleyTrail']);
const dogAllowed=area=>area==='house'||DOG_OUTDOORS.has(area);
const TAU=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const finitePoint=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function dogSegmentClear(a,b,blocked=()=>false){const distance=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(distance/.14));for(let i=1;i<=n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false}return true}
/** Local A* has a strict search budget and only runs when the direct route is blocked. */
export function findDogPath(start,goal,blocked=()=>false,{step=.42,maxNodes=640}={}){
 if(!finitePoint(start)||!finitePoint(goal)||blocked(goal.x,goal.z))return [];
 if(dogSegmentClear(start,goal,blocked))return [{x:goal.x,z:goal.z}];
 const tx=Math.round((goal.x-start.x)/step),tz=Math.round((goal.z-start.z)/step),margin=7,minX=Math.min(0,tx)-margin,maxX=Math.max(0,tx)+margin,minZ=Math.min(0,tz)-margin,maxZ=Math.max(0,tz)+margin;
 const key=(x,z)=>x+','+z,open=[{x:0,z:0,g:0,f:Math.hypot(tx,tz),parent:null}],cost=new Map([[key(0,0),0]]);let end=null,visited=0;
 while(open.length&&visited++<maxNodes){let best=0;for(let i=1;i<open.length;i++)if(open[i].f<open[best].f)best=i;const node=open.splice(best,1)[0],world={x:start.x+node.x*step,z:start.z+node.z*step};if(Math.hypot(world.x-goal.x,world.z-goal.z)<step*1.3&&dogSegmentClear(world,goal,blocked)){end=node;break}
  for(const [dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=node.x+dx,z=node.z+dz;if(x<minX||x>maxX||z<minZ||z>maxZ)continue;const g=node.g+(dx&&dz?Math.SQRT2:1),id=key(x,z);if(g>=(cost.get(id)??Infinity))continue;const next={x:start.x+x*step,z:start.z+z*step};if(!dogSegmentClear(world,next,blocked))continue;cost.set(id,g);open.push({x,z,g,f:g+Math.hypot(tx-x,tz-z),parent:node})}
 }
 if(!end)return [];const result=[{x:goal.x,z:goal.z}];for(let n=end;n?.parent;n=n.parent)result.push({x:start.x+n.x*step,z:start.z+n.z*step});return result.reverse();
}
function tractorSide(player,blocked,preferred=1){const a=Number.isFinite(player.angle)?player.angle:0;for(const side of[preferred,-preferred])for(const forward of[.18,.72,-.42])for(const distance of[1.75,2.10,2.5]){const x=player.x+Math.cos(a)*distance*side+Math.sin(a)*forward,z=player.z-Math.sin(a)*distance*side+Math.cos(a)*forward;if(!blocked(x,z))return{x,z,side}}return null}
function safeNear(player,blocked,driving=false){const angle=Number.isFinite(player.angle)?player.angle:0,d=driving?2:1.15,preferred={x:player.x-Math.sin(angle)*d+Math.cos(angle)*.40,z:player.z-Math.cos(angle)*d-Math.sin(angle)*.40};if(!blocked(preferred.x,preferred.z))return preferred;for(const radius of[.70,1.10,1.5,2,2.6])for(let i=0;i<16;i++){const a=angle+Math.PI+i*TAU/16,x=player.x+Math.sin(a)*radius,z=player.z+Math.cos(a)*radius;if(!blocked(x,z))return{x,z}}return null}
function targetPoint(target){const p=target?.worldPosition||target?.position||target;return finitePoint(p)?{x:p.x,z:p.z}:null}
/** Only the active scenery is consulted; the companion is retained across travel. */
export function createCompanionDog(scene,state={}){
 migrateCompanion(state);const art=newCartoonDog(),{root,body,head,eyes,ears,legs,tail}=art;root.scale.multiplyScalar(.70*.70);scene.add(root);root.visible=false;
 const avatar=new T.Group();for(const o of [...root.children])if(o.material!==art.shadowMaterial)avatar.add(o);root.add(avatar);
 const heart=new T.Group(),heartMat=new T.MeshBasicMaterial({color:'#c58c86',transparent:true,opacity:0,depthWrite:false});heart.name='dog-affection-heart';const hg=new T.Shape();hg.moveTo(0,-.09);hg.bezierCurveTo(-.28,.08,-.15,.24,0,.12);hg.bezierCurveTo(.15,.24,.28,.08,0,-.09);const hm=new T.Mesh(new T.ShapeGeometry(hg,10),heartMat);hm.material.side=T.DoubleSide;heart.add(hm);root.add(heart);heart.visible=false;
 let painted='';
 function appearance(){if(!state.companion||typeof state.companion!=='object')migrateCompanion(state);const coat=state.companion.coat||'caramel';if(coat!==painted){painted=coat;art.setCoat(coat)}}
 let area=null,time=0,angle=0,phase=0,speed=0,strideBlend=0,moving=false,barkSerial=0,guard=null,repath=0,path=[],lastGoal=null,accumulator=0,lastPlayer={x:0,z:0,angle:0},lastBlocked=()=>false,lastDriving=false,lastBounds=null,lastTrailer=null,followUntil=0,roamGoal=null,roamRest=0,riding=false,jump=0,petUntil=0,mode='roaming',escortSide=1;const repelled=new Map();let waitingOutside=null;
 function travel({player=lastPlayer,area:nextArea=area,blocked=lastBlocked}={}){if(!finitePoint(player))return false;if(!dogAllowed(nextArea)){if(DOG_OUTDOORS.has(area)&&root.visible)waitingOutside={area,x:root.position.x,z:root.position.z};root.visible=false;heart.visible=false;mode='waiting';path=[];speed=0;moving=false;return false}lastPlayer=player;lastBlocked=blocked||(()=>false);area=nextArea;const waiting=waitingOutside?.area===nextArea&&!lastBlocked(waitingOutside.x,waitingOutside.z)?waitingOutside:null;waitingOutside=null;const point=waiting||(lastDriving&&lastTrailer?.attached&&!lastTrailer.empty?tractorSide(player,lastBlocked,escortSide):safeNear(player,lastBlocked,lastDriving));root.visible=!!point;if(point)root.position.set(point.x,0,point.z);angle=Number.isFinite(player.angle)?player.angle:0;root.rotation.y=angle;speed=0;moving=false;guard=null;path=[];lastGoal=null;roamGoal=null;roamRest=1.5;repath=0;accumulator=0;strideBlend=0;riding=false;jump=0;mode=nextArea==='house'||time<followUntil?'following':'roaming';petUntil=0;avatar.rotation.z=0;heart.visible=false;body.position.y=0;head.position.y=.59;repelled.clear();appearance();return !!point}
 function whistle(){if(!root.visible||mode==='waiting')return false;followUntil=time+8;roamGoal=null;roamRest=0;path=[];repath=0;barkSerial++;mode='following';return true}
 function pet(){if(!root.visible||mode==='waiting'||riding||Math.hypot(root.position.x-lastPlayer.x,root.position.z-lastPlayer.z)>1.7)return false;petUntil=time+2.6;followUntil=Math.max(followUntil,time+5);path=[];speed=0;mode='petting';return true}
 function defend(target){if(!target||!['snake','spider'].includes(target.speciesId)||!root.visible||(target.area&&area&&target.area!==area))return false;const id=String(target.id||target.speciesId);if((repelled.get(id)||0)>time)return false;let point=targetPoint(target);if(!point)point={x:lastPlayer.x+Math.sin(lastPlayer.angle||0)*1.8,z:lastPlayer.z+Math.cos(lastPlayer.angle||0)*1.8};if(Math.hypot(point.x-lastPlayer.x,point.z-lastPlayer.z)>4.8)return false;guard={id,point,until:time+3.4};repelled.set(id,time+12);while(repelled.size>16)repelled.delete(repelled.keys().next().value);barkSerial++;riding=false;path=[];repath=0;return true}
 function watchVisitor(target,chase=false){if(!target||!root.visible||target.area!==area||riding&&!chase)return false;const point=targetPoint(target);if(!point)return false;if(guard&&!guard.visitor&&guard.until>time)return false;const id=String(target.id),fresh=guard?.id!==id;guard={id,point,visitor:true,chase:!!chase,until:time+.8};if(fresh){barkSerial++;path=[];repath=0}if(chase)riding=false;return true}
 function repels(id){return(repelled.get(String(id))||0)>time}
 function roamPoint(blocked){const b=lastBounds||[lastPlayer.x-10,lastPlayer.x+10,lastPlayer.z-10,lastPlayer.z+10];for(let i=0;i<24;i++){const x=b[0]+.8+Math.random()*Math.max(.1,b[1]-b[0]-1.6),z=b[2]+.8+Math.random()*Math.max(.1,b[3]-b[2]-1.6);if(!blocked(x,z)&&Math.hypot(x-root.position.x,z-root.position.z)>1)return{x,z}}return safeNear(lastPlayer,blocked)}
 function leaveTrailer(player,blocked){riding=false;jump=0;const point=lastDriving&&lastTrailer?.attached&&!lastTrailer.empty?tractorSide(player,blocked,escortSide):safeNear({x:root.position.x,z:root.position.z,angle},blocked,true)||safeNear(player,blocked);if(point)root.position.set(point.x,0,point.z);path=[];lastGoal=null;repath=0}
 function animatePose(dt,moved=0){
  phase+=moved*18;moving=moved>.0008;
  const targetStride=moving?Math.max(.54,Math.min(1,speed/2.5)):0;
  strideBlend+=(targetStride-strideBlend)*(1-Math.exp(-dt*12));
  const breath=Math.sin(time*2.1)*.006*(1-strideBlend);
  const bounce=Math.sin(phase*2)*.014*strideBlend+breath;
  body.position.y=bounce;head.position.y=.59+bounce;
  head.rotation.x=guard?-.07:Math.sin(time*.8)*.035;
  head.rotation.y=guard?0:Math.sin(time*.6)*.05;
  legs.forEach((leg,i)=>{
   const cycle=phase+[0,Math.PI,Math.PI,0][i], swing=Math.sin(cycle);
   leg.rotation.x=swing*.78*strideBlend;
   leg.position.y=leg.userData.restY+Math.max(0,Math.cos(cycle))*.073*strideBlend;
  });
  ears.forEach((ear,i)=>{ear.rotation.z=(i?1:-1)*(.12+Math.sin(phase*2+i)*.05*strideBlend)});
  tail.rotation.y=Math.sin(time*(guard?11:6))*(guard ? .22 : .53);
  tail.rotation.x=-.10+Math.sin(time*3)*.045;
  const blink=time%5.6;eyes.scale.y=blink>5.42?Math.max(.08,Math.abs(blink-5.51)/.09):1;
 }
 function step(dt,player,blocked,driving,indoors){
  time+=dt;for(const[id,until]of repelled)if(until<=time)repelled.delete(id);if(guard&&guard.until<=time)guard=null;
  const trailer=lastTrailer,canRide=trailer?.visible&&trailer.attached&&trailer.empty&&(driving||time>=followUntil&&Math.hypot(player.x-trailer.x,player.z-trailer.z)<4);
  if(riding&&!canRide)leaveTrailer(player,blocked);
  if(riding&&canRide&&!guard){jump=Math.min(1,jump+dt*2.8);root.position.set(trailer.x,.70*Math.sin(jump*Math.PI/2),trailer.z);angle=trailer.angle||0;root.rotation.y=angle;mode='riding';speed=0;moving=false;avatar.rotation.z=0;body.position.y=0;for(const leg of legs)leg.rotation.x=.28;tail.rotation.y=Math.sin(time*7)*.24;heart.visible=false;return}
  let goal=null;const following=time<followUntil||driving||indoors||!['farm','homestead','lake'].includes(area);
  if(time<petUntil){mode='petting';moving=false;speed=0;avatar.rotation.z+=(1.28-avatar.rotation.z)*(1-Math.exp(-dt*10));legs.forEach((leg,i)=>leg.rotation.x=Math.sin(time*12+i)*.22);tail.rotation.y=Math.sin(time*12)*.5;heart.visible=true;heart.position.set(0,1.25+(2.6-(petUntil-time))*.16,0);heart.rotation.y=-root.rotation.y+Math.PI/4;heartMat.opacity=Math.min(1,(petUntil-time)*2);return}avatar.rotation.z+=(0-avatar.rotation.z)*(1-Math.exp(-dt*10));heart.visible=false;
  if(canRide&&!guard){mode='boarding';goal={x:trailer.x,z:trailer.z};if(Math.hypot(root.position.x-goal.x,root.position.z-goal.z)<1.15){riding=true;jump=0;path=[];return}}
  else if(guard){mode='guarding';const dx=guard.point.x-player.x,dz=guard.point.z-player.z,length=Math.hypot(dx,dz)||1,point=guard.chase?{x:guard.point.x-dx/length*.9,z:guard.point.z-dz/length*.9}:{x:player.x+dx/length*.82,z:player.z+dz/length*.82};goal=!blocked(point.x,point.z)?point:safeNear(player,blocked,driving)}
  else if(following){const escort=driving&&trailer?.attached&&!trailer.empty;mode=escort?'escorting':'following';goal=escort?tractorSide(player,blocked,escortSide):safeNear(player,blocked,driving);if(goal?.side)escortSide=goal.side}
  else{mode='roaming';roamRest=Math.max(0,roamRest-dt);if(roamGoal&&Math.hypot(roamGoal.x-root.position.x,roamGoal.z-root.position.z)<.35){roamGoal=null;roamRest=1.2+Math.random()*2.8;path=[]}if(!roamGoal&&roamRest===0)roamGoal=roamPoint(blocked);goal=roamGoal}
  if(!goal){speed=0;animatePose(dt);return}
  const apart=Math.hypot(root.position.x-player.x,root.position.z-player.z);if(following&&apart>(indoors?16:38)&&!canRide){const near=driving&&trailer?.attached&&!trailer.empty?tractorSide(player,blocked,escortSide):safeNear(player,blocked,driving);if(near){root.position.set(near.x,0,near.z);path=[];lastGoal=null;speed=0}}
  repath-=dt;const goalChange=lastGoal?Math.hypot(goal.x-lastGoal.x,goal.z-lastGoal.z):Infinity;
  if(repath<=0||goalChange>.55){path=findDogPath(root.position,goal,blocked,{maxNodes:800});lastGoal={...goal};repath=mode==='roaming'?1.2:.42;if(!path.length&&mode==='roaming'){roamGoal=null;roamRest=1+Math.random()*2}}
  while(path.length&&Math.hypot(path[0].x-root.position.x,path[0].z-root.position.z)<.12)path.shift();const target=path[0],distance=target?Math.hypot(target.x-root.position.x,target.z-root.position.z):0,finalDistance=Math.hypot(goal.x-root.position.x,goal.z-root.position.z),desired=target&&finalDistance>.17?Math.min(mode==='roaming'?1.65:driving?8.6:6.2,finalDistance*3.4+.1):0;speed+=(desired-speed)*(1-Math.exp(-dt*11));let moved=0;
  if(target&&distance>.001){const length=Math.min(distance,speed*dt),dx=target.x-root.position.x,dz=target.z-root.position.z,nx=root.position.x+dx/distance*length,nz=root.position.z+dz/distance*length;if(dogSegmentClear(root.position,{x:nx,z:nz},blocked)){root.position.x=nx;root.position.z=nz;moved=length;const wanted=Math.atan2(dx,dz);angle=wrap(angle+wrap(wanted-angle)*(1-Math.exp(-dt*13)))}else{speed=0;repath=0;path=[]}}
  if(guard&&moved<.006){const wanted=Math.atan2(guard.point.x-root.position.x,guard.point.z-root.position.z);angle=wrap(angle+wrap(wanted-angle)*(1-Math.exp(-dt*10)))}
  root.position.y=0;root.rotation.y=angle;animatePose(dt,moved);
 }
 function loadedVehicleBlocked(x,z){if(lastBlocked(x,z))return true;const a=lastPlayer.angle||0,c=Math.cos(a),s=Math.sin(a),dx=x-lastPlayer.x,dz=z-lastPlayer.z,rx=root.position.x-lastPlayer.x,rz=root.position.z-lastPlayer.z;if(Math.abs(dx*c-dz*s)<.85&&Math.abs(dx*s+dz*c)<1.2&&!(Math.abs(rx*c-rz*s)<.85&&Math.abs(rx*s+rz*c)<1.2))return true;const cart=lastTrailer;if(!cart)return false;const ca=Number.isFinite(cart.angle)?cart.angle:a,cc=Math.cos(ca),ss=Math.sin(ca),cx=x-cart.x,cz=z-cart.z,px=root.position.x-cart.x,pz=root.position.z-cart.z;return Math.abs(cx*cc-cz*ss)<.92&&Math.abs(cx*ss+cz*cc)<1.03&&!(Math.abs(px*cc-pz*ss)<.92&&Math.abs(px*ss+pz*cc)<1.03)}
 function update(dt,{player=lastPlayer,area:nextArea=area,driving=false,blocked=lastBlocked,targets=[],indoors=false,bounds=lastBounds,trailer=null}={}){if(!finitePoint(player))return;if(!dogAllowed(nextArea)){if(root.visible)travel({player,area:nextArea,blocked});root.visible=false;mode='waiting';moving=false;return}lastPlayer=player;lastBlocked=typeof blocked==='function'?blocked:()=>false;lastDriving=!!driving;lastBounds=bounds;lastTrailer=trailer;appearance();if(nextArea!==area||!root.visible)travel({player,area:nextArea,blocked:lastBlocked});for(const target of targets)if(['snake','spider'].includes(target.speciesId)&&target.distance<3)defend(target);accumulator+=clamp(Number.isFinite(dt)?dt:0,0,.20);let frames=0;while(accumulator>=1/60&&frames++<12){const escort=driving&&lastTrailer?.attached&&!lastTrailer.empty,walk=escort?loadedVehicleBlocked:lastBlocked;step(1/60,player,walk,driving,indoors);accumulator-=1/60}}
 let sleepPath=null,sleepStage='',chairTime=0;
 function sleepPose(dt,stage,map=(x,z)=>({x,z})){root.visible=true;heart.visible=false;mode='sleeping';if(sleepStage!==stage){sleepStage=stage;if(stage==='settle'){chairTime=0;sleepPath=findDogPath(root.position,map(-3.8,2.05),lastBlocked)}if(stage==='wake')chairTime=0}
 if(stage==='settle'&&sleepPath?.length){const p=sleepPath[0],dx=p.x-root.position.x,dz=p.z-root.position.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*3.4);if(d>.01){root.position.x+=dx/d*step;root.position.z+=dz/d*step;root.rotation.y=Math.atan2(dx,dz)}phase+=step*11;legs.forEach((leg,i)=>leg.rotation.x=Math.sin(phase+i*Math.PI)*.4);if(d<.12)sleepPath.shift();return}
 chairTime=Math.min(1,chairTime+dt*2);if(stage==='wake'){const p=map(-3.8,1.1+chairTime*1.1);root.position.set(p.x,.65*(1-chairTime),p.z);avatar.rotation.z=(1-chairTime)*Math.PI/2;legs.forEach(l=>{l.rotation.x=0;l.position.y=l.userData.restY});body.position.y=0;head.rotation.x=0;return}
 const p=map(-3.77,1.20);root.position.lerp(new T.Vector3(p.x,.83,p.z),1-Math.exp(-dt*5));root.rotation.y=.10+(p.angle||0);avatar.rotation.z=Math.PI/2;avatar.scale.setScalar(.78);body.position.y=-.05+Math.sin(performance.now()*.002)*.008;head.rotation.x=-.2;legs.forEach(l=>l.rotation.x=-.6);eyes.scale.y=.06;
 }
 function endSleep(){avatar.scale.setScalar(1);sleepPath=null;sleepStage='';avatar.rotation.z=0;body.position.y=0;head.rotation.x=0;eyes.scale.y=1;root.position.y=0;followUntil=time+7;mode='following'}
 function dispose(){scene.remove(root);root.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose()});art.disposeArt();art.shadowMaterial.dispose();heartMat.dispose();root.clear();repelled.clear()}
 return{root,get elevation(){return mode==='riding'?.70*Math.sin(jump*Math.PI/2):0},sleepPose,endSleep,update,travel,defend,watchVisitor,repels,whistle,pet,get status(){return{present:root.visible,area,x:root.position.x,z:root.position.z,angle,moving,guarding:!!guard,protectedId:guard?.id||null,barkSerial,name:state.companion.name,coat:state.companion.coat,mode}},dispose};
}
