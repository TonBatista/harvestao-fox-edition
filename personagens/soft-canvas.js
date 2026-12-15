import {fabricSample} from './field-fabric.mjs';
// Reduced canvas renderer used only when the webview offers no WebGL.
// It uses the same glTF mesh, morph positions and bone transforms as WebGL.
import * as T from './three/three.module.js';
const clamp=(x,a=0,b=255)=>Math.max(a,Math.min(b,x));
export function softCanvas(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw new Error('Canvas 2D indisponível');
 const sampled=new WeakMap(),tmp=new T.Vector3(),base=new T.Vector3(),delta=new T.Vector3(),world=new T.Vector3(),light=new T.Vector3(-.4,.74,.55).normalize(),color=new T.Color();
 const shade=(mesh,face,i,j,k)=>{
  const m=mesh.material,map=m.map,uv=mesh.geometry.attributes.uv;
  if(map&&uv){
   if(!sampled.has(map)){
    let tex=null;try{const img=map.image,c=document.createElement('canvas');c.width=256;c.height=256;const context=c.getContext('2d',{willReadFrequently:true});context.drawImage(img,0,0,256,256);tex=context.getImageData(0,0,256,256).data;}catch{}
    sampled.set(map,tex);
   }
   const tex=sampled.get(map);if(tex){
    const x=clamp(Math.floor((uv.getX(i)+uv.getX(j)+uv.getX(k))*256/3),0,255);
    let y=clamp(Math.floor((uv.getY(i)+uv.getY(j)+uv.getY(k))*256/3),0,255);if(map.flipY)y=255-y;
    const i0=(y*256+x)*4,rgb=[tex[i0],tex[i0+1],tex[i0+2]];
    if(m.userData.shaderKind==='faceHair'){
     const P=mesh.geometry.attributes.position,ax=Math.abs((P.getX(i)+P.getX(j)+P.getX(k))/3),ay=(P.getY(i)+P.getY(j)+P.getY(k))/3;
     const [r,g,b]=rgb.map(n=>T.ColorManagement.workingColorSpace==='srgb-linear'?n/255<=.04045?n/3294.6:((n/255+.055)/1.055)**2.4:n/255);
     const S=T.MathUtils.smoothstep,mask=Math.max(S(ay,1.357,1.406),S(ax,.143,.222)*S(ay,1.124,1.183));
     const w=mask*S((g-b)/Math.max(.001,r-b),.49,.65)*S(r-b,.035,.105);
     const f=S(r-b,.035,.115)*S(r,.018,.19)*S(1-(g-b)/Math.max(.001,r-b)*.40,.56,.82)*(1-w);
     const skin=m.userData.shade.skin.value;
     color.setRGB(r,g,b).lerp(m.userData.shade.tone.value.clone().multiplyScalar(clamp((Math.max(.01,.213*r+.715*g+.072*b)/.38)**.61,.22,1.55)),w);
     color.r*=1+(skin.r-1)*f;color.g*=1+(skin.g-1)*f;color.b*=1+(skin.b-1)*f;color.convertLinearToSRGB();
     return [color.r*255,color.g*255,color.b*255];
    }
    return rgb;
   }
  }
  color.copy(m.color);
  const fabric=m.userData.fabric?.value||0;
  if(fabric){const p=mesh.geometry.attributes.position;
   const [shade,accent]=fabricSample(fabric,(p.getX(i)+p.getX(j)+p.getX(k))/3,(p.getY(i)+p.getY(j)+p.getY(k))/3,(p.getZ(i)+p.getZ(j)+p.getZ(k))/3);
   color.r=color.r*shade*(1-accent)+.86*accent;color.g=color.g*shade*(1-accent)+.76*accent;color.b=color.b*shade*(1-accent)+.60*accent;
  }
  color.convertLinearToSRGB();return [color.r*255,color.g*255,color.b*255];
 };
 const tiles=new Map(),N=64;
 function texture(m){
  const mode=m.userData.fabric?.value;
  if(mode!==1&&mode!==3)return null;
  const id=mode+':'+m.color.getHexString();
  if(tiles.has(id))return tiles.get(id);
  const period=mode===1?[1/8.4,1/8.4]:[18/119,20/119];
  const tile=document.createElement('canvas');tile.width=tile.height=N;
  const c=tile.getContext('2d'),im=c.createImageData(N,N),base=m.color;
  const srgb=v=>255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055);
  for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++){
   const [shade,accent]=fabricSample(mode,(xx+.5)/N*period[0],(yy+.5)/N*period[1],0),i=(yy*N+xx)*4;
   im.data.set([srgb(base.r*shade*(1-accent)+.86*accent),srgb(base.g*shade*(1-accent)+.76*accent),srgb(base.b*shade*(1-accent)+.60*accent),255],i);
  }
  c.putImageData(im,0,0);
  const result={pattern:ctx.createPattern(tile,'repeat'),scaleX:N/period[0],scaleY:N/period[1]};
  if(tiles.size>=30)tiles.delete(tiles.keys().next().value);
  tiles.set(id,result);return result;
 }
 function warp(tex,p,i,j,k,x,y,xx,yy,xxx,yyy){
  const u=i=>(p.getX(i)+.21*p.getZ(i))*tex.scaleX,v=i=>p.getY(i)*tex.scaleY;
  const a=u(i),b=v(i),c=u(j)-a,d=v(j)-b,e=u(k)-a,f=v(k)-b,det=c*f-d*e;
  if(Math.abs(det)<.006)return null;
  const A=((xx-x)*f-(xxx-x)*d)/det,B=((yy-y)*f-(yyy-y)*d)/det,C=((xxx-x)*c-(xx-x)*e)/det,D=((yyy-y)*c-(yy-y)*e)/det;
  return new DOMMatrix([A,B,C,D,x-A*a-C*b,y-B*a-D*b]);
 }
 let width=0,height=0;const info={render:{triangles:0}};
 function size(w,h){width=canvas.width=Math.round(w);height=canvas.height=Math.round(h);}
 function render(avatars,camera,ride){
  if(!width||!height)return;
  camera.updateMatrixWorld(true);
  let grad=ctx.createLinearGradient(0,0,0,height);grad.addColorStop(0,'#aebc94');grad.addColorStop(1,'#788c68');ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
  const groups=avatars.slice().sort((a,b)=>a.root.position.z-b.root.position.z);
  for(const a of groups){
   tmp.set(a.root.position.x,.012,a.root.position.z).project(camera);const x=(tmp.x*.5+.5)*width,y=(-tmp.y*.5+.5)*height;
   const r=(avatars.length===1?.30:.16)*Math.min(width,height);
   ctx.fillStyle='#56625355';ctx.beginPath();ctx.ellipse(x+3,y+8,r*1.03,r*.34,0,0,6.29);ctx.fill();
   ctx.fillStyle='#6d7253';ctx.beginPath();ctx.ellipse(x,y+3,r,r*.30,0,0,6.29);ctx.fill();
   ctx.fillStyle='#aaab80';ctx.beginPath();ctx.ellipse(x,y,r*.99,r*.28,0,0,6.29);ctx.fill();
   if(ride&&!a.root.userData.npc){
    tmp.set(0,.93,0).project(camera);ctx.fillStyle='#8d6c54';ctx.beginPath();ctx.roundRect(x-r*.20,(-tmp.y*.5+.5)*height,r*.40,Math.max(0,y-(-tmp.y*.5+.5)*height),r*.079);ctx.fill();
   }
  }
  const faces=[];info.render.triangles=0;
  for(const a of groups){
   a.root.updateMatrixWorld(true);
   const updated=new Set();
   for(const {o:m} of a.parts){
    if(!m.visible)continue;
    if(m.isSkinnedMesh&&!updated.has(m.skeleton)){m.skeleton.update();updated.add(m.skeleton);}
    const g=m.geometry,p=g.attributes.position,index=g.index,morph=g.morphAttributes.position||[],weights=m.morphTargetInfluences||[];
    const tex=texture(m.material);
    const pts=new Float32Array(p.count*6);
    for(let k=0;k<p.count;k++){
     base.fromBufferAttribute(p,k);tmp.copy(base);
     for(let s=0;s<morph.length;s++)if(weights[s]){delta.fromBufferAttribute(morph[s],k);if(!g.morphTargetsRelative)delta.sub(base);tmp.addScaledVector(delta,weights[s]);}
     if(m.isSkinnedMesh)m.applyBoneTransform(k,tmp);world.copy(tmp).applyMatrix4(m.matrixWorld);tmp.copy(world).project(camera);
     const n=k*6;pts[n]=(tmp.x*.5+.5)*width;pts[n+1]=(-tmp.y*.5+.5)*height;pts[n+2]=tmp.z;pts[n+3]=world.x;pts[n+4]=world.y;pts[n+5]=world.z;
    }
    const n=index?.count||p.count;
    for(let f=0;f<n;f+=3){
     const i=index?index.getX(f):f,j=index?index.getX(f+1):f+1,k=index?index.getX(f+2):f+2,u=i*6,v=j*6,w=k*6;
     if(m.material.userData.shaderKind==='skinClip'&&(p.getY(i)+p.getY(j)+p.getY(k))/3>m.material.userData.shade.clip.value)continue;
     if(m.material.userData.shaderKind==='armClip'){
      const c=m.material.userData.shade.clip.value;
      const ax=Math.abs((p.getX(i)+p.getX(j)+p.getX(k))/3),ay=(p.getY(i)+p.getY(j)+p.getY(k))/3;
      if(c>-1&&(ax-.225)*.667+(.952-ay)*.745<c)continue;
     }
     const x=pts[u],y=pts[u+1],xx=pts[v],yy=pts[v+1],xxx=pts[w],yyy=pts[w+1],det=(xx-x)*(yyy-y)-(xxx-x)*(yy-y);
     if(det>-.085)continue;
     const ax=pts[v+3]-pts[u+3],ay=pts[v+4]-pts[u+4],az=pts[v+5]-pts[u+5],bx=pts[w+3]-pts[u+3],by=pts[w+4]-pts[u+4],bz=pts[w+5]-pts[u+5];
     const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,brightness=.68+.37*Math.max(0,(nx*light.x+ny*light.y+nz*light.z)/(Math.hypot(nx,ny,nz)||1));
     const vc=g.attributes.color;const tone=vc?(vc.getX(i)+vc.getX(j)+vc.getX(k))/3:1;
     const rgb=shade(m,f,i,j,k).map(n=>Math.round(clamp(n*brightness*Math.sqrt(tone))));
     faces.push([pts[u+2]+pts[v+2]+pts[w+2],x,y,xx,yy,xxx,yyy,`rgb(${rgb.join(',')})`,tex,tex?warp(tex,p,i,j,k,x,y,xx,yy,xxx,yyy):null,brightness]);
    }
    info.render.triangles+=Math.floor(n/3);
   }
  }
  faces.sort((a,b)=>b[0]-a[0]);ctx.lineWidth=.23;
  for(const [z,x,y,xx,yy,xxx,yyy,c,tex,M,bright] of faces){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.lineTo(xxx,yyy);ctx.closePath();
   if(M&&tex.pattern){tex.pattern.setTransform(M);ctx.fillStyle=ctx.strokeStyle=tex.pattern;ctx.fill();ctx.stroke();
    if(bright<.98){ctx.fillStyle='rgba(0,0,0,'+((1-bright)*.72)+')';ctx.fill();}
   }else{ctx.fillStyle=ctx.strokeStyle=c;ctx.fill();ctx.stroke();}
  }
 }
 return {size,render,info};
}
