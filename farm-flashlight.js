const REACH=7.15;
const HALF_SPREAD=.43;
const GRID_X=16,GRID_Z=18;
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};

export function flashlightFrame({x,z,angle=0,minutes=360,indoors=false}){
 const heading=Number.isFinite(angle)?angle:0;
 const fx=Math.sin(heading),fz=Math.cos(heading),rx=fz,rz=-fx;
 const dark=indoors?.78:Math.max(1-smooth(340,500,minutes),smooth(1080,1280,minutes));
 return {fx,fz,rx,rz,x:x+rx*.17+fx*.29,z:z+rz*.17+fz*.29,reach:indoors?4.45:REACH,strength:.38+.62*dark,dark};
}

// Aim a soft spot into the scene and add a wide, softly feathered footprint
// over the actual ground. The spot lights objects; the footprint gives the
// longer, more readable falloff on terrain without using a second shadow map.
export function createFarmFlashlight(T,scene){
 const spot=new T.SpotLight('#ffe7ba',0,11,.52,.76,1.45);
 spot.castShadow=false;
 scene.add(spot,spot.target);
 const geometry=new T.PlaneGeometry(1,1,GRID_X,GRID_Z);
 const position=geometry.attributes.position;
 position.setUsage(T.DynamicDrawUsage);
 const material=new T.ShaderMaterial({
  uniforms:{strength:{value:0},spread:{value:HALF_SPREAD}},
  vertexShader:`varying vec2 beamUv;
   void main(){beamUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader:`varying vec2 beamUv;uniform float strength;uniform float spread;
   void main(){
    float d=beamUv.y;
    float spreadAt=mix(.060, .98, d*spread/.43);
    float side=abs(beamUv.x*2.0-1.0)/spreadAt;
    float edge=1.0-smoothstep(.16,1.0,side);
    float distanceFade=1.0-smoothstep(.12,1.0,d);
    float proximal=smoothstep(.0,.12,d);
    float alpha=proximal*edge*distanceFade*strength*.30;
    if(alpha<.002)discard;
    gl_FragColor=vec4(.94,.67,.33,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  blending:T.AdditiveBlending,depthWrite:false,transparent:true,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
 });
 const footprint=new T.Mesh(geometry,material);
 footprint.name='fox-flashlight-footprint';footprint.frustumCulled=false;footprint.visible=false;
 scene.add(footprint);
 let previous=null;
 const ground=(height,x,z)=>{const y=height(x,z);return Number.isFinite(y)?y:0};
 return {
  update({on,x,z,angle,minutes,indoors,area,height}){
   footprint.visible=Boolean(on);
   if(!on){spot.intensity=0;previous=null;return}
   const f=flashlightFrame({x,z,angle,minutes,indoors});
   const endX=f.x+f.fx*f.reach*.71,endZ=f.z+f.fz*f.reach*.71;
   spot.position.set(f.x,ground(height,f.x,f.z)+1.03,f.z);
   spot.target.position.set(endX,ground(height,endX,endZ)+.19,endZ);
   spot.distance=f.reach*1.34;
   spot.intensity=(indoors?18:27)*f.strength;
   material.uniforms.strength.value=.29+.71*f.dark;
   if(previous&&previous.area===area&&Math.abs(previous.x-f.x)<.006&&Math.abs(previous.z-f.z)<.006&&Math.abs(previous.angle-angle)<.003)return;
   previous={x:f.x,z:f.z,angle,area};
   const width=f.reach*HALF_SPREAD;
   const uv=geometry.attributes.uv;
   for(let i=0;i<position.count;i++){
    const forward=uv.getY(i)*f.reach,side=(uv.getX(i)*2-1)*width;
    const px=f.x+forward*f.fx+side*f.rx,pz=f.z+forward*f.fz+side*f.rz;
    position.setXYZ(i,px,ground(height,px,pz)+.030,pz);
   }
   position.needsUpdate=true;
  }
 };
}
