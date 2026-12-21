import * as T from './three.module.js';

// Local +Z is the front of a cushion. Both faces meet a narrow welt along
// their perimeter. One template for loose pillows and one for firmer seats.
const forms=new Map(),fabrics=new Map();
function fabric(print){
 if(fabrics.has(print))return fabrics.get(print);
 const cvs=document.createElement('canvas');cvs.width=cvs.height=256;
 const c=cvs.getContext('2d');
 const tile=print==='embroidered',contrast=print==='stripe';
 c.fillStyle=tile?'#c86736':contrast?'#426957':'#88a47c';c.fillRect(0,0,256,256);
 if(tile){
  for(let j=0;j<3;j++){
   c.lineWidth=j===0?4:2;c.strokeStyle=j===1?'#823e27':'#ffdb9e';
   c.setLineDash?.(j===2?[4,4]:[]);
   c.beginPath();c.roundRect(12+j*5,12+j*5,232-j*10,232-j*10,18);c.stroke();
  }
  c.setLineDash?.([]);
  c.lineCap='round';
  for(let i=0;i<8;i++){
   c.save();c.translate(128,128);c.rotate(i*Math.PI/4);
   c.beginPath();c.moveTo(0,20);c.quadraticCurveTo(-28,48,0,77);
   c.quadraticCurveTo(28,48,0,20);c.fillStyle=i%2?'#f6bb71':'#ffdfa1';c.fill();
   c.strokeStyle='#af4f27';c.lineWidth=3;c.beginPath();c.moveTo(0,22);c.lineTo(0,53);c.stroke();
   c.fillStyle='#fff0b0';c.beginPath();c.arc(0,90,4.5,0,Math.PI*2);c.fill();c.restore();
  }
  c.fillStyle='#ffc97e';c.beginPath();c.arc(128,128,13,0,Math.PI*2);c.fill();
 }else if(contrast){
  for(let x=0;x<256;x+=32){
   c.fillStyle='#efe0ae';c.fillRect(x+4,0,7,256);
   c.fillStyle='#93ae86';c.fillRect(x+15,0,3,256);
  }
 }else{
  // A quiet broken twill for larger panels, picked out in the light.
  for(let y=-16;y<257;y+=10)for(let x=0;x<256;x+=16){
   c.strokeStyle='rgba(240,255,202,.105)';c.lineWidth=2.4;c.beginPath();
   c.moveTo(x,y);c.lineTo(x+8,y+6);c.lineTo(x+16,y);c.stroke();
  }
 }
 for(let i=0;i<256;i+=2){
  c.fillStyle='rgba(53,31,20,.10)';c.fillRect(0,i,256,1);
  c.fillStyle='rgba(255,246,212,.115)';c.fillRect(i,0,1,256);
 }
 const map=new T.CanvasTexture(cvs);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=2;
 const m=new T.MeshStandardMaterial({map,roughness:.97,vertexColors:true,bumpMap:map,bumpScale:.009});
 m.userData.seasonSurface='exclude';fabrics.set(print,m);return m;
}
function shell(loose){
 if(forms.has(loose))return forms.get(loose);
 const positions=[],uv=[],colors=[],indices=[],n=loose?16:12,stride=n+1;
 for(const sign of [1,-1]){
  const base=positions.length/3;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
   // Closely spaced loops round the folded edge and leave a stuffed centre.
   const x=Math.sin(Math.PI*(i/n-.5)),y=Math.sin(Math.PI*(j/n-.5));
   const dx=1-x*x,dy=1-y*y,corner=x*x*y*y;
   const seam=Math.sqrt(dx*dy),puff=Math.pow(seam,loose ? .68:.415);
   const dart=(Math.sin(y*17+x)*Math.pow(x,8)+Math.cos(x*15-y*.9)*Math.pow(y,8))*seam;
   const pinch=loose ? .31:.06;
   const a=.5*x*(1-.069*corner-(loose ? .092:.008)*dy);
   const b=.5*y*(1-.069*corner-(loose ? .085:.008)*dx);
   const z=.5*sign*((loose ? .058:.29)*(1-.5*corner)+(loose ? .942:.71)*puff+pinch*dart);
   positions.push(a,b,z);uv.push(.5+x*.5,.5+y*.5);
   const ao=.63+.37*puff+.48*pinch*dart;
   colors.push(ao,ao,ao);
   const k=base+j*stride+i;
   if(i<n&&j<n)indices.push(...(sign>0?[k,k+1,k+stride,k+1,k+stride+1,k+stride]:[k,k+stride,k+1,k+1,k+stride,k+stride+1]));
  }
 }
 const rim=[];
 for(let i=0;i<n;i++)rim.push(i);
 for(let i=0;i<n;i++)rim.push(n+stride*i);
 for(let i=0;i<n;i++)rim.push(stride*stride-1-i);
 for(let i=0;i<n;i++)rim.push(stride*(n-i));
 const path=[];
 for(let i=0;i<rim.length;i++){
  const j=rim[i],k=rim[(i+1)%rim.length],offset=stride*stride;
  indices.push(j,j+offset,k,k,j+offset,k+offset);
  path.push(new T.Vector3(positions[3*j],positions[3*j+1],0));
 }
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 shell.setIndex(indices);shell.computeVertexNormals();
 const cord=new T.TubeGeometry(new T.CatmullRomCurve3(path,true),n*5,loose ? .018:.01,5,true);
 shell.userData.shared=cord.userData.shared=true;
 const result={shell,cord};forms.set(loose,result);return result;
}

export function cushion(parent,xyz,size,rotation=[0,0,0],print='sage'){
 const loose=print!=='sage',shape=shell(loose),g=new T.Group();
 g.name='almofada-'+print;g.position.fromArray(xyz);g.scale.fromArray(size);
 g.rotation.set(...rotation);parent.add(g);
 const cover=new T.Mesh(shape.shell,fabric(print));cover.castShadow=cover.receiveShadow=true;g.add(cover);
 if(!fabrics.has('welt'))fabrics.set('welt',new T.MeshStandardMaterial({color:'#e2c28d',roughness:.92}));
 const trim=new T.Mesh(shape.cord,fabrics.get('welt'));trim.receiveShadow=true;g.add(trim);
 return g;
}
