import * as T from './three.module.js';
// A compact vintage riding saddle, fitted around the barrel of the shared horse.
// The parent scales for ponies; the seat stays at the original riding anchor.
const cache=new Map();
let saddleGeometry, saddleMaterial, saddleParts;
function surface(fn,nu,nv){
 const pos=[],col=[],idx=[];
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
  const [x,y,z,c]=fn(-1+2*i/nu,-1+2*j/nv);pos.push(x,y,z);col.push(c.r,c.g,c.b);
 }
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function painted(hex,light=1){return new T.Color(hex).multiplyScalar(light)}
function material(hex,roughness=.89){const key=hex+'/'+roughness;if(!cache.has(key))cache.set(key,new T.MeshStandardMaterial({color:hex,roughness,side:T.DoubleSide}));return cache.get(key)}
function mesh(root,name,g,m){const a=new T.Mesh(g,m);a.name=name;a.castShadow=a.receiveShadow=true;root.add(a);return a}
function patch(root,name,fn,nu=20,nv=16){return mesh(root,name,surface(fn,nu,nv),new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}))}
const vec=(x,y,z)=>new T.Vector3(x,y,z);
function tube(root,name,points,r,hex,closed=false){return mesh(root,name,new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),Math.max(12,points.length*4),r,6,closed),material(hex))}
function oval(root,name,c,x,y,z,sx,sy,sz){const o=mesh(root,name,new T.SphereGeometry(1,12,8),material(c));o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
function saddleSurface(u,v,halfZ,halfX,top,drop){
 const taper=1-.16*Math.pow(Math.abs(v),6);return vec(Math.sin(u*1.21)*halfX*taper,top-drop*(1-Math.cos(u*1.21))-.014*v*v,v*halfZ*(1-.12*Math.pow(Math.abs(u),5)));
}
function batch(root){
 const pos=[],colors=[],normals=[],indices=[];for(const o of root.children){o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix),p=g.getAttribute('position'),n=g.getAttribute('normal'),c=g.getAttribute('color'),base=pos.length/3;pos.push(...p.array);normals.push(...n.array);if(c)colors.push(...c.array);else for(let i=0;i<p.count;i++)colors.push(o.material.color.r,o.material.color.g,o.material.color.b);if(g.index)for(const i of g.index.array)indices.push(base+i);else for(let i=0;i<p.count;i++)indices.push(base+i);g.dispose();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeBoundingSphere();return g;
}
export function dressSaddle(horse,seat){
 const root=new T.Group();root.name='sela-do-cavalo';root.position.set(0,seat.y,seat.z);horse.add(root);
 if(saddleGeometry){root.userData.parts=saddleParts;mesh(root,'sela-pintada',saddleGeometry,saddleMaterial);return root}
 // Soft oatmeal saddle cloth with a muted wine border and visibly woven bands.
 patch(root,'manta-de-linho',(u,v)=>{
  const p=saddleSurface(u,v,.37,.58,-.105,.59);
  const edge=Math.max(Math.abs(u),Math.abs(v)),stripe=edge>.84,hem=edge>.72&&edge<.79;
  const c=painted(stripe?'#985c4f':hem?'#b99a69':'#e3cba0',.93+.045*Math.sin(u*17+v*9)+.035*Math.cos(v*23));
  return [p.x,p.y,p.z,c];
 });
 // Concave dark leather seat, short raised cantle and rounded front pommel.
 patch(root,'assento-de-couro',(u,v)=>{
  const p=saddleSurface(u,v,.268,.345,-.035,.20);
  p.y+=.048*Math.pow(Math.abs(v),4)+.010*v;
  return [p.x,p.y,p.z,painted('#79503b',.86+.13*(1-u*u)+.07*Math.sin(v*7+u*12))];
 });
 oval(root,'pomo-frontal','#a7774d',0,.025,.205,.240,.055,.092);
 oval(root,'cantil-traseiro','#75462e',0,.008,-.215,.260,.067,.091);
 // Reinforced side flaps, tapered toward the stirrups.
 for(const s of [-1,1]){
  patch(root,'aba-de-couro'+s,(u,v)=>{
   const x=s*(.305+.235*(u+1)/2),y=-.080-.34*(u+1)/2+.024*v*v,z=v*(.245-.07*(u+1)/2)*(1.-.12*Math.pow(Math.max(0,u),4));
   return [x,y,z,painted(Math.abs(v)>.88?'#54382b':'#865538',.96+.055*Math.sin(v*14+u*3))];
  },12,12);
  const seam=[];for(let i=0;i<=12;i++){const t=i/12;seam.push(vec(s*(.319+.224*t),-.10-.303*t,.216-.032*t))}tube(root,'costura'+s,seam,.008,'#dbc094');
  // Leather strap, antique-brass buckle, D-shaped stirrup and flat tread.
  patch(root,'correia-de-estribo'+s,(u,v)=>[s*(.547+.007*v),-.27-.30*(u+1)/2,.025+v*.044,painted('#62432f',.91+.06*v)],4,4);
  const stirrup=[vec(s*.56,-.54,.02),vec(s*.56,-.60,-.071),vec(s*.56,-.71,-.083),vec(s*.56,-.724,.091),vec(s*.56,-.60,.10)];
  tube(root,'estribo'+s,stirrup,.019,'#c0a070',true);
  oval(root,'fivela'+s,'#c4a16a',s*.562,-.39,.025,.018,.042,.048);
 }
 // A single continuous girth wraps down both sides, preventing a floating saddle.
 patch(root,'barrigueira',(u,v)=>{
  const a=u*Math.PI*.95,x=Math.sin(a)*.55,y=-.15-.42*(1-Math.cos(a)),z=.06+v*.060;
  return [x,y,z,painted('#62412e',.91+.045*Math.cos(v*5))];
 },24,4);
 saddleParts=root.children.map(o=>o.name);saddleGeometry=batch(root);saddleMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.90,side:T.DoubleSide});
 for(const o of [...root.children]){root.remove(o);o.geometry.dispose();if(o.material.vertexColors)o.material.dispose()}
 root.userData.parts=saddleParts;mesh(root,'sela-pintada',saddleGeometry,saddleMaterial);return root;
}
