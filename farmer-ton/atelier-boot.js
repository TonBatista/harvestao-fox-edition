// Bind the shaft to the shin while retaining the original foot/sole bind.
// The delivered GLBs put every boot vertex on the ankle, including cuffs
// touching shin-weighted trousers. That kicked the cuffs through the pants.
function ramp(start,end,value){
 const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
 return t*t*(3-2*t);
}
export function tailorAtelierBoot(mesh,name){
 const kind=/^[fm](chuva)galochas$/.test(name)?'rain':
  /^[fm](inverno|verao|exploracao)botasesolas$/.exec(name)?.[1];
 if(!kind||!mesh.isSkinnedMesh)return false;
 const geometry=mesh.geometry, p=geometry.getAttribute('position'), n=geometry.getAttribute('normal'),
  joints=geometry.getAttribute('skinIndex'),weights=geometry.getAttribute('skinWeight');
 if(!p||!joints||!weights)return false;
 const numbered=Object.fromEntries(mesh.skeleton.bones.map((bone,index)=>[bone.name.normalize('NFD').replace(/[\u0300-\u036f\s_]/g,''),index]));
 const shinByFoot=new Map([-1,1].map(side=>[numbered['Pe'+side],numbered['Joelho'+side]]));
 // Just the upper shaft; long boots stay recognizably taller, and the
 // short ankle boot must still overlap the separately skinned sock/hem.
 const tall=kind==='rain'||kind==='inverno';
 const a=.108,b=tall?.242:.170,drop=tall?.023:.0075;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),z=p.getZ(i),foot=joints.getX(i),shin=shinByFoot.get(foot);
  // Preserve stitching at the instep, toe, and sole contact point exactly.
  const cover=1-ramp(.171,.188,z)*(1-ramp(.145,.168,y));
  if(y<=a||cover<=0||shin===undefined||weights.getX(i)<.999)continue;
  const t=Math.max(0,Math.min(1,(y-a)/(b-a)));
  p.setY(i,y-drop*cover*ramp(a,b,y));
  if(n){
   const x=n.getX(i),ny=n.getY(i)/(1-drop*cover*6*t*(1-t)/(b-a)),nz=n.getZ(i),len=Math.hypot(x,ny,nz)||1;
   n.setXYZ(i,x/len,ny/len,nz/len);
  }
  const toShin=ramp(a,.167,y)*cover;
  joints.setXYZW(i,foot,shin,0,0);
  weights.setXYZW(i,1-toShin,toShin,0,0);
 }
 p.needsUpdate=true;if(n)n.needsUpdate=true;
 joints.needsUpdate=true;weights.needsUpdate=true;
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 return true;
}
