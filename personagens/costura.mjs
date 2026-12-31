// Uma fonte compartilhada. Só instanciar quando o figurino pedir.
let source;
export function costura(T,Loader,root,bones,norm,parts){
 let pending=false,disposed=false,current;
 const pieces=[],skeletons=new Map();
 function apply(o){
  current=o;
  const winter=o.season===2,rain=o.season===3,hat=['Gorro','Bucket','Bone'].includes(o.hat);
  if(!pending&&(winter||rain||hat)&&typeof window!=='undefined'){
   pending=true;
   source??=(Loader?Promise.resolve({GLTFLoader:Loader}):import('./three/vendor/GLTFLoader.js'))
    .then(({GLTFLoader:L})=>new L().loadAsync(new URL('./costura.glb',import.meta.url).href));
   root.userData.costura=source.then(({scene})=>{
    if(disposed)return;
    scene.traverse(obj=>{
     if(!obj.isSkinnedMesh)return;
     const kind=obj.parent.name.match(/^(Casaco|Galocha|Gorro|Bone|Bucket)/)?.[0];
     if(!kind)return;
     const s=obj.skeleton,mesh=obj.clone(false);
     if(!skeletons.has(s))skeletons.set(s,new T.Skeleton(s.bones.map(b=>bones.get(norm(b.name).replaceAll('_',''))?.o??bones.get('pelveetronco').o),s.boneInverses));
     mesh.bind(skeletons.get(s),obj.bindMatrix.clone());
     const m=mesh.material=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.93});
     mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
     const bulk={value:0};
     m.onBeforeCompile=shader=>{
      shader.uniforms.folga=bulk;
      shader.vertexShader='uniform float folga;varying vec3 fibra;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       fibra=position;
       transformed.xz*=1.+folga*smoothstep(.36,.62,position.y)*(1.-smoothstep(.98,1.08,position.y));`);
      shader.fragmentShader='varying vec3 fibra;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       diffuseColor.rgb*=.97+.035*sin(136.*fibra.y+sin(58.*fibra.x))*sin(183.*(fibra.x+fibra.z));`);
     };
     pieces.push({kind,mesh,bulk,name:obj.material.name});
    });
    for(const p of pieces)root.add(p.mesh);
    apply(current);
   }).catch(e=>{source=null;console.warn('Costura indisponível',e)});
  }
  if(!pieces.length)return;
  for(const {kind,mesh,bulk,name} of pieces){
   mesh.visible=kind==='Casaco'?winter:kind==='Galocha'?rain:kind===o.hat;
   if(!mesh.visible)continue;
   const c=o.colors;
   bulk.value=kind==='Casaco'?({Esbelto:-.06,Robusto:.17,Forte:.10}[o.shape]||0)*o.silhouette:0;
   mesh.material.color.set(/Carneira/.test(name)?'#eed5aa':/Couro|Botões/.test(name)?'#65432f':kind==='Galocha'?c.boot:kind==='Casaco'?(/Tecido/.test(name)?c.top:c.detail):c.hat);
   if(/Viés|Pontos/.test(name))mesh.material.color.multiplyScalar(.73);
  }
  for(const {id,o:m} of parts){
   if((hat&&id==='Chapeu'+o.hat)||(winter&&['Blusa','Mangas','Bracos','Cinto'].includes(id))||(rain&&id==='Canelas'))m.visible=false;
  }
 }
 return {apply,dispose(){disposed=true;for(const p of pieces)p.mesh.material.dispose();for(const s of skeletons.values())s.dispose()}};
}
