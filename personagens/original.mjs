// O tecido, o lenço, as alças e a mochila compartilham a mesma superfície UV.
const sources=new Map();
function source(face,Loader){
 if(!sources.has(face))sources.set(face,(Loader?Promise.resolve({GLTFLoader:Loader}):import('./three/vendor/GLTFLoader.js'))
  .then(({GLTFLoader})=>new GLTFLoader().loadAsync(new URL('./original-'+face+'.glb',import.meta.url).href))
  .then(g=>g.scene).catch(e=>{sources.delete(face);throw e}));
 return sources.get(face);
}
const keys=['pants','top','hat','detail','boot','accessory'];
function pigment(T,mesh,part){
 const m=mesh.material,uniforms={};
 for(const key of keys)uniforms['dye_'+key]={value:new T.Vector3(-1,-1,-1)};
 const shape=uniforms.origShape={value:new T.Vector2()};
 m.customProgramCacheKey=()=> 'ton-original-1-'+part;
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms);
  s.vertexShader='varying vec3 origP;uniform vec2 origShape;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   origP=position;
   float torso=smoothstep(.24,.62,position.y)*(1.-smoothstep(.94,1.09,position.y));
   float bulk=origShape.x*torso+origShape.y*smoothstep(.66,.91,position.y)*(1.-smoothstep(.96,1.09,position.y));
   transformed.x+=bulk*position.x*(1.-smoothstep(.20,.52,abs(position.x)));
   transformed.z+=bulk*position.z*(1.-smoothstep(.21,.48,abs(position.x)));
  `);
  s.fragmentShader='varying vec3 origP;\n'+keys.map(k=>'uniform vec3 dye_'+k+';').join('\n')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 tone=dye_detail;
    vec3 baseTone=diffuseColor.rgb;
    float v=dot(baseTone,vec3(.213,.715,.072));
    float ref=.115;
    float x=abs(origP.x), y=origP.y;
    ${part==='hat'?'tone=dye_hat;ref=.21;':part==='body'?`
     if(y<.255){tone=dye_boot;ref=.09;}
     else if(origP.z<-.138 && y>.63){tone=dye_accessory;ref=.115;}
     else if(y>.94 && x<.19 && origP.z>.05){tone=dye_detail;ref=.067;}
     else if(y>.65 && baseTone.r>baseTone.b && v>.21){tone=dye_top;ref=.59;}
     else if(baseTone.b>baseTone.g*.99 && baseTone.b>baseTone.r*.48){tone=dye_pants;ref=.063;}
    `:''}
    if(tone.r>=0.)diffuseColor.rgb=mix(baseTone,tone*clamp(v/ref,.09,2.3),.91);
  `);
 };
 return o=>{
  for(const key of keys){
   const u=uniforms['dye_'+key].value;
   if(o.colors[key]===originalColors[key])u.set(-1,-1,-1);
   else {const c=new T.Color(o.colors[key]);u.set(c.r,c.g,c.b)}
  }
  shape.value.set(({Esbelto:-.115,Robusto:.17,Forte:.055}[o.shape]||0)*o.silhouette,o.shape==='Forte'?.135*o.silhouette:0);
 };
}
export const originalColors={pants:'#57384e',top:'#eee0c3',hat:'#918650',detail:'#744330',boot:'#75432c',accessory:'#905b38'};
export function originalLook(face){
 return {face,outfit:'original',hat:'Invertido',accessory:'none',trim:'none',hair:'short',colors:{...originalColors,hair:face==='F'?'#b07d41':'#633824'}};
}
export function collection(T,root,bones,norm,Loader){
 let current,disposed=false;
 const loaded=new Map();
 function display(o){
  current=o;
  for(const [face,items] of loaded)for(const item of items){
   item.mesh.visible=o.outfit==='original'&&face===o.face&&(item.type!=='hat'||o.hat==='Invertido');
   if(item.mesh.visible)item.color(o);
  }
 }
 function ready(o,again){
  display(o);
  if(o.outfit!=='original')return false;
  if(loaded.has(o.face))return loaded.get(o.face).length>0;
  loaded.set(o.face,[]);
  root.userData.originalReady=source(o.face,Loader).then(scene=>{
   if(disposed)return false;
   const items=[],rigs=new Map();let canonical;
   scene.traverse(obj=>{
    if(!obj.isSkinnedMesh)return;
    const mesh=obj.clone(false),s=obj.skeleton;
    canonical??=s.bones;if(!rigs.has(s))rigs.set(s,new T.Skeleton(canonical.map(b=>{
      const id=norm(b.name).replaceAll('_','').replace(/001$/,'');
      const link=bones.get(id);if(!link)throw Error('Osso ausente '+id);return link.o;
    }),s.boneInverses));
    mesh.bind(rigs.get(s),obj.bindMatrix.clone());mesh.material=obj.material.clone();
    mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
    const name=norm(obj.name),type=name.includes('traje')?'body':name.includes('maos')?'hands':'hat';
    items.push({mesh,type,color:pigment(T,mesh,type)});
   });
   for(const item of items)root.add(item.mesh);
   loaded.set(o.face,items);again(current);return true;
  }).catch(e=>{console.warn('Traje original indisponível',e);return false});
  return false;
 }
 return {ready,dispose(){disposed=true;for(const items of loaded.values())for(const {mesh} of items){mesh.material.dispose();mesh.skeleton.dispose()}}};
}
