import * as T from './three.module.js';

// Keep all existing static batches and collision geometry. Per-object bounds
// travel with the baked vertices so a whole foreground tree can disappear
// without also hiding every tree that shares its material or draw call.
const target={value:new T.Vector3()},strength={value:0},subjectSize={value:new T.Vector2(.65,.86)};
const cache=new WeakMap();
const groundKinds=new Set(['ground','soil','path','sand','grass','water','exclude']);
const box=new T.Box3(),center=new T.Vector3(),half=new T.Vector3(),inverse=new T.Matrix4();
export function occluderBounds(owner){
 if(owner.userData.absoluteSurface||owner.userData.reliefSurface||owner.userData.cameraOcclusionExclude)return null;
 const kind=owner.material?.userData?.seasonSurface;
 if(groundKinds.has(kind))return null;
 box.setFromObject(owner);
 if(box.isEmpty())return null;
 box.getCenter(center);box.getSize(half).multiplyScalar(.5);
 // Terrain, road slabs, grass and tiny props must always remain visible.
 if(half.y<.40||half.x>9||half.z>9)return null;
 return {center:center.clone(),half:half.clone()};
}
export function updateCameraOcclusion(camera,position,{enabled=true,wide=false,zoom=camera.zoom}={}){
 const s=enabled?T.MathUtils.smoothstep(zoom,1.08,1.55):0;
 const height=wide?1.25:.85;
 target.value.set(position.x,position.y+height,position.z);
 subjectSize.value.set(wide?1.2:.62,height);
 strength.value=s;
}
export function currentCameraOcclusion(){return {strength:strength.value,target:target.value.clone()}}
const vertexDecl=`
uniform vec3 foxOcclusionTarget;
uniform vec2 foxOcclusionSubject;
uniform float foxOcclusionStrength;
varying float foxOcclusionFade;
`;
const boundsAttributes='attribute vec3 foxOccluderCenter;\nattribute vec3 foxOccluderHalf;\n';
const boundsUniforms='uniform vec3 foxOccluderCenter;\nuniform vec3 foxOccluderHalf;\n';
const vertexCode=mode=>`
#include <project_vertex>
foxOcclusionFade = 0.0;
if (foxOcclusionStrength > 0.001 && foxOccluderHalf.y > 0.0) {
 mat4 foxBoundsMatrix = modelViewMatrix;
 ${mode==='attribute'?`#ifdef USE_INSTANCING
 foxBoundsMatrix = modelViewMatrix * instanceMatrix;
 #endif`:''}
 vec3 foxC = (foxBoundsMatrix * vec4(foxOccluderCenter, 1.0)).xyz;
 vec3 foxR = abs(foxBoundsMatrix[0].xyz) * foxOccluderHalf.x
           + abs(foxBoundsMatrix[1].xyz) * foxOccluderHalf.y
           + abs(foxBoundsMatrix[2].xyz) * foxOccluderHalf.z;
 vec3 foxP = (viewMatrix * vec4(foxOcclusionTarget, 1.0)).xyz;
 vec2 foxGap = abs(foxC.xy - foxP.xy) - foxR.xy;
 float foxOverlap = (1.0 - smoothstep(foxOcclusionSubject.x, foxOcclusionSubject.x + 0.35, foxGap.x))
                  * (1.0 - smoothstep(foxOcclusionSubject.y, foxOcclusionSubject.y + 0.35, foxGap.y));
 // Camera space points closer to the camera have larger Z. The center
 // must be in front, so silhouettes behind the player stay untouched.
 float foxFront = smoothstep(0.12, 0.55, foxC.z - foxP.z);
 foxOcclusionFade = foxOverlap * foxFront * foxOcclusionStrength;
}
`;
const fragmentCode=`
#include <alphatest_fragment>
// Stable, opaque dither avoids transparency sorting and hidden foliage
// writing depth. At maximum fade not one fragment remains.
if (foxOcclusionFade > 0.001) {
 float foxNoise = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715))));
 if (foxOcclusionFade >= 0.999 || foxNoise < foxOcclusionFade) discard;
}
`;
export function occlusionMaterial(source,mode='attribute',bounds=null){
 if(!source?.isMaterial)return source;
 let modes=cache.get(source);
 if(!modes)cache.set(source,modes=new Map());
 if(mode!=='uniform'&&modes.has(mode))return modes.get(mode);
 const mat=source.clone(),compile=source.onBeforeCompile,key=source.customProgramCacheKey?.call(source)||'';
 mat.onBeforeCompile=function(shader,renderer){
  compile?.call(this,shader,renderer);
  shader.uniforms.foxOcclusionTarget=target;
  shader.uniforms.foxOcclusionSubject=subjectSize;
  shader.uniforms.foxOcclusionStrength=strength;
  if(mode==='uniform'){
   shader.uniforms.foxOccluderCenter={value:bounds.center};
   shader.uniforms.foxOccluderHalf={value:bounds.half};
  }
  shader.vertexShader=vertexDecl+(mode==='uniform'?boundsUniforms:boundsAttributes)+shader.vertexShader.replace('#include <project_vertex>',vertexCode(mode));
  shader.fragmentShader='varying float foxOcclusionFade;\n'+shader.fragmentShader.replace('#include <alphatest_fragment>',fragmentCode);
 };
 mat.customProgramCacheKey=()=>key+'|fox-camera-occlusion-v1-'+mode;
 mat.userData.cameraOcclusion=mode;
 if(mode!=='uniform')modes.set(mode,mat);
 return mat;
}
export function occludeInstancedOwner(mesh,bounds){
 if(!bounds)return;
 // Bake preserves the old world matrix on instanced leaves. Bounds must
 // be relative to that matrix, not to every tiny leaf's own transform.
 inverse.copy(mesh.matrix).invert();
 box.setFromCenterAndSize(bounds.center,bounds.half.clone().multiplyScalar(2)).applyMatrix4(inverse);
 const local={center:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5)};
 mesh.material=occlusionMaterial(mesh.material,'uniform',local);
}
export function occludeTreeInstances(mesh,boxes){
 if(!boxes.length)return;
 mesh.geometry=mesh.geometry.clone();
 const centers=new Float32Array(mesh.count*3),halves=new Float32Array(mesh.count*3);
 boxes.forEach((b,i)=>{if(b){b.center.toArray(centers,i*3);b.half.toArray(halves,i*3)}});
 mesh.geometry.setAttribute('foxOccluderCenter',new T.InstancedBufferAttribute(centers,3));
 mesh.geometry.setAttribute('foxOccluderHalf',new T.InstancedBufferAttribute(halves,3));
 mesh.material=occlusionMaterial(mesh.material,'tree-instance');
}
export function treeBounds(x,y,z,s){
 return {center:new T.Vector3(x,y+1.9*s,z),half:new T.Vector3(1.8*s,1.95*s,1.8*s)};
}
