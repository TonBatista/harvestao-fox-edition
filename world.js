import {grassMotion,updateGrassMotion} from './grass-motion.js';
import {lushGrassGeometry,meadowColor} from './lush-grass.js';
import {socialMotion} from './social-motion.js';
import {gesture as fieldGesture} from './tool-gesture.js';
import {groundPatches} from './visibility-budget.js';
import {surveyActive as pilotDistrict} from './survey7.js';
import {waterClock} from './water-art.js?v=0.61.11';
import {bathingVisual,bathPose} from './banho.js';
import {attachTractor} from './tractor-v2.js?v=0.61.20';
import {truck,chassis,pickupArt} from './pickup.js?v=0.61.24';
import {supportPose} from './chassis-grade.js?v=0.62.1';
import {districtDatum,districts,locate,trailSupports,tyreSurface} from './v5-layout.js?v=0.61.11';
import {RUN_CYCLE_DISTANCE,RUN_DEAD_ZONE,playerRunSpeed,playerRunMotion} from './farmer-ton/run-control.js?v=0605';
import {poseSaddleLeg,SADDLE_RIDER_LIFT} from './farmer-ton/rider-saddle-pose.js?v=1';
import {sampleStride,runSuspension,sampleArmSwing} from './farmer-ton/avatar-motion.js?v=0606';
import {preloadPublishedPets} from './coop-yard-pets.js?v=0.58.8';
import {createAvatarRig,installTonFarmer,REST as TON_REST} from './farmer-ton/rig.js?v=0.61.0';
import {laneCoverage} from './farm-garden-art.js?v=0.61.0';
import {updateCameraOcclusion} from './camera-occlusion.js?v=0.61.13';
import {staticOccluderBounds,registerOcclusionBatch,registerGroveOcclusion,updateStaticOcclusion,releaseStaticOcclusion} from './camera-occlusion-fast.js?v=0.61.15';
import {makeOrchardOcclusion} from './orchard-occlusion.js?v=0.58.7r7';
import {makeOrchardTree} from './farm-orchard-art.js?v=0.58.7r7';
import {makeEntranceGarden,makeFarmLaneSurface} from './farm-garden-art.js?v=0.61.0';

import {makeLivingVerges} from './farm-living-verges.js?v=0.61.0';
import {paintPlotMicroScenery,courtyardVerge} from './field-diorama.js?v=0.58.7r11';
import {paintedRoomLight} from './interior-cartoon.js?v=0.58.8';
import {COOP_WINDOW_X} from './coop-look.js?v=0.58.8';
import {farmExteriorTextures,farmDaylight,coopDaylight,dressFarmReference,applyPastelTerrain,createFarmPastelMotes,PASTEL_TERRAIN} from './farm-lookdev.js?v=0.61.0';
import {pickHouseBed} from './bed-interaction.js?v=0.58.0';
import {lotPoint} from './lot-layout.js?v=0.60.18';
import {createShippingReaction} from './shipping-reaction.js?v=0.54.0';
import {collisionField,tractorFootprint} from './vehicle-collisions.js?v=0.61.0';
import {horseHopPose,horseHopClearsStump,planHorseHop} from './horse-hop.js?v=0.60.20';
import {horseDrive,horseFootprint,horseStep} from './horse-movement.js?v=0.60.11';
import {createHorseDrink,createHorseDrinkVisual} from './horse-drinking.js?v=0.60.20';
import {createHorseRecall,planHorseRecall} from './horse-recall.js?v=0.60.14';
import {bedPose} from './sleep-pose.js?v=sono1';
import {collectionProfile,collectionTarget,harvestPose} from './harvest-motion.js?v=0.60.19';
import {economyState} from './rural-economy.js?v=0.61.24';
import {axeGrade,rideBonus,tractorCondition,markTractorWork,tractorEfficiency,cartEfficiency,cartCondition} from './player-skills.js?v=5';
import {createHorseCart,OWNED_HORSE_SCALE} from './horse-cart.js?v=0.61.24';
import {createCartReins} from './cart-reins.js?v=0.61.2';
import {clearSnow} from './snow-rules.js?v=0.60.18';
import {deckAt} from './waterfront.js';
import {terrainHeight as baseHeight} from './valley-terrain.js?v=0.61.11';
import {createActivityArt} from './valley-life.js?v=0.61.0';
import {createFarmEntrance} from './farm-entrance.js?v=0.60.18';
import {createFarmStructures} from './farm-structures.js?v=0.61.15';
import {migrateFarmLayout,farmObject,farmPoint,farmPaths,farmFootprints} from './farm-customization.js?v=0.61.0';
import {MAIN_FIELD,LEGACY_FIELD,fieldForState,fieldForProperty,migrateCultivation,isPlantablePlot} from './cultivation-layout.js?v=0.61.0';
import {MAIN_FARM_BOUNDS} from './farm-layout.js?v=0.47';
import {migrateFarmStumps,findFarmStump,moveFarmStump,snapFarmStump} from './farm-stumps.js?v=0.61.0';
import {createFarmStumpArt} from './farm-stumps-art.js?v=0.49';
import {createRemoteFarmer,validRemotePose} from './remote-farmer.js?v=0608';
import {vehicleAccess} from './vehicle-access.js?v=0.60.18';
import {buildHomestead} from './region-homesteads.js?v=0.61.11';
import {colliderContains,planAutoHop,hopPosition} from './collision-rules.js?v=0.47';
import {createFarmPets} from './farm-pets.js?v=0.58.8';
import {applyRuralLighting,createRuralNightEffects,createScenicLantern} from './rural-night-fx.js?v=0.61.0';
import {createRuralRain} from './rural-rain.js?v=0.60.18';
import {ruralDayPhase} from './rural-day-cycle.js?v=0.60.19';
import {createNightVisitors} from './night-visitors.js?v=0.61.24';
import {createCompanionDog} from './companion-dog.js?v=0.58.8';
import {createWildlifeDefense} from './companion-threats.js?v=0.47';
import {createTractorTracks} from './tractor-tracks.js?v=0.47';
import {createSeasonalScenery} from './seasonal-scenery.js?v=0.61.11';
import {createSeasonalParticles} from './seasonal-particles.js?v=0.47';
import {propertyKey} from './transport-rules.js?v=0.61.24';
import {solveTrailer} from './trailer-physics.js?v=0.47';
import * as T from './three.module.js';
import {createFarmFlashlight} from './farm-flashlight.js?v=1';
import {createTractor} from './tractor-art.js?v=0.61.24';
import {LIVESTOCK as ANIMALS,animalStatus,woolDaysRemaining} from './animal-care.js?v=0.61.11';
import {createTransportDisplay} from './transport-art.js?v=0.61.24';
import {heldArtId,productInput,stationDistance} from './station-controls.js?v=0.61.24';
import {createRegionManager,isIndoorArea} from './region-manager.js?v=0.61.24';
import {terrainTexture} from './terrain-materials.js?v=0.47';
import {loadMiniatureMaterials,miniatureTexture,contactTexture,soilEdgeTexture} from './miniature-materials.js?v=0.58.8';
import {miniatureLens} from './coop-lens.js?v=0.62.3';
import {artisanMaterial,cottage,canopyGeometry,meadowGeometry} from './art-direction.js?v=0.61.0';
import {TILE,CROPS,cropBlocksPassage,harvestTarget,frontTile} from './simulation.js?v=0.61.0';
import {createCropArt} from './crop-art.js?v=0.60.18';
const seedGeo=new T.SphereGeometry(1,5,3);
const geo={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,16,12),cylinder:new T.CylinderGeometry(1,1,1,12),cone:new T.ConeGeometry(1,1,12),leaf:new T.SphereGeometry(1,8,5)};
const materials=new Map();function mat(c){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.9}));return materials.get(c)}
function mesh(parent,g,color,x,y,z,sx=1,sy=sx,sz=sx){const m=new T.Mesh(g,typeof color==='string'?mat(color):color);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=Math.max(sx,sy,sz)>.12;m.receiveShadow=true;parent.add(m);return m}
const box=(p,c,x,y,z,sx,sy,sz)=>mesh(p,geo.box,c,x,y,z,sx,sy,sz),ball=(p,c,x,y,z,sx,sy=sx,sz=sx)=>mesh(p,geo.ball,c,x,y,z,sx,sy,sz),cyl=(p,c,x,y,z,r,h)=>mesh(p,geo.cylinder,c,x,y,z,r,h,r);
const rand=n=>{const v=Math.sin(n*127.1+34.2)*43758.5453;return v-Math.floor(v)};
function texture(a,b,repeat){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=a;g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){g.fillStyle=i%2?b:'#ffffff12';g.beginPath();g.ellipse(rand(i)*256,rand(i+999)*256,.3+rand(i+777)*2,.3+rand(i+444)*1.2,rand(i+111)*6,0,7);g.fill()}const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeat,repeat);tex.colorSpace=T.SRGBColorSpace;return tex}
// Preserve indexed vertices while merging each visible region. This avoids
// temporary geometry clones and repeated vertex transforms when a crop changes.
function bake(group,cellSize=Infinity,occlusionEnabled=true){
 group.updateMatrixWorld(true);const buckets=new Map(),preservedInstances=[],ownerBounds=new Map(),occlusionRecords=new Map();
 group.traverse(o=>{
  if(!o.isMesh)return;let owner=o;while(owner.parent&&owner.parent!==group)owner=owner.parent;if(group.name==='orchard-sculpt')owner=group;
  for(let p=o;p&&p!==group;p=p.parent){if(p.userData.cameraOcclusionRoof){owner=p;break}}
  if(!ownerBounds.has(owner))ownerBounds.set(owner,occlusionEnabled?staticOccluderBounds(owner):null);const bounds=ownerBounds.get(owner);
  let record=null;if(bounds){if(!occlusionRecords.has(owner))occlusionRecords.set(owner,{bounds,parts:[],hidden:false});record=occlusionRecords.get(owner)}
  if(o.isInstancedMesh){for(const object of record?[o]:groundPatches(o))preservedInstances.push({object,matrix:o.matrixWorld.clone(),record});return;}
  const x=owner.matrixWorld.elements[12],z=owner.matrixWorld.elements[14],shadow=o.castShadow&&!o.material.userData.noShadow,key=Math.floor(x/cellSize)+':'+Math.floor(z/cellSize)+':'+o.material.id+':'+(shadow?1:0);
  let bucket=buckets.get(key);if(!bucket)buckets.set(key,bucket={material:o.material,shadow,objects:[],occludes:false});bucket.objects.push({o,record});bucket.occludes ||= !!record;
 });
 const result=new T.Group(),normalMatrix=new T.Matrix3();
 for(const {material,shadow,objects,occludes} of buckets.values()){
  let vertexCount=0,indexCount=0;for(const {o} of objects){vertexCount+=o.geometry.attributes.position.count;indexCount+=o.geometry.index?.count||o.geometry.attributes.position.count}
  const paintUvs=material.userData.interiorPaintedTimber?new Float32Array(vertexCount*2):null;
  const colors=material.vertexColors?new Float32Array(vertexCount*3).fill(1):null;
  const positions=new Float32Array(vertexCount*3),normals=new Float32Array(vertexCount*3),uvs=new Float32Array(vertexCount*2),indices=vertexCount>65535?new Uint32Array(indexCount):new Uint16Array(indexCount);
  const ranges=[];
  let vertexOffset=0,indexOffset=0;
  for(const {o,record} of objects){
   const g=o.geometry,p=g.attributes.position.array,n=g.attributes.normal?.array,uv=g.attributes.uv?.array,paintUv=g.attributes.harvestPaintUv?.array,color=g.attributes.color?.array,m=o.matrixWorld.elements;normalMatrix.getNormalMatrix(o.matrixWorld);const q=normalMatrix.elements,count=g.attributes.position.count;
   for(let i=0;i<count;i++){
    const j=i*3,k=(vertexOffset+i)*3,x=p[j],y=p[j+1],z=p[j+2];positions[k]=m[0]*x+m[4]*y+m[8]*z+m[12];positions[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];positions[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
    if(n){const nx=q[0]*n[j]+q[3]*n[j+1]+q[6]*n[j+2],ny=q[1]*n[j]+q[4]*n[j+1]+q[7]*n[j+2],nz=q[2]*n[j]+q[5]*n[j+1]+q[8]*n[j+2],length=Math.hypot(nx,ny,nz)||1;normals[k]=nx/length;normals[k+1]=ny/length;normals[k+2]=nz/length}
    if(uv){const v=(vertexOffset+i)*2;uvs[v]=uv[i*2];uvs[v+1]=uv[i*2+1]}
    if(colors&&color){colors[k]=color[j];colors[k+1]=color[j+1];colors[k+2]=color[j+2]}
    if(paintUvs&&paintUv){const v=(vertexOffset+i)*2;paintUvs[v]=paintUv[i*2];paintUvs[v+1]=paintUv[i*2+1]}
   }
   const sourceIndex=g.index?.array,indexLength=sourceIndex?sourceIndex.length:count;if(record)ranges.push({record,start:indexOffset,count:indexLength});for(let i=0;i<indexLength;i++)indices[indexOffset+i]=vertexOffset+(sourceIndex?sourceIndex[i]:i);indexOffset+=indexLength;vertexOffset+=count;
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3));geometry.setAttribute('normal',new T.BufferAttribute(normals,3));geometry.setAttribute('uv',new T.BufferAttribute(uvs,2));geometry.setIndex(new T.BufferAttribute(indices,1));if(colors)geometry.setAttribute('color',new T.BufferAttribute(colors,3));if(paintUvs)geometry.setAttribute('harvestPaintUv',new T.BufferAttribute(paintUvs,2));geometry.computeBoundingSphere();
  if(occludes)geometry.index.setUsage(T.DynamicDrawUsage);
  const o=new T.Mesh(geometry,material);for(const {record,start,count} of ranges)record.parts.push({mesh:o,start,count,kind:'range'});o.castShadow=shadow;o.receiveShadow=true;o.matrixAutoUpdate=false;result.add(o);
 }
 for(const {object,matrix,record} of preservedInstances){result.add(object);object.matrix.copy(matrix);matrix.decompose(object.position,object.quaternion,object.scale);object.matrixAutoUpdate=false;if(record)record.parts.push({mesh:object,kind:'visible'});else if(object.name==='Bosque')registerGroveOcclusion(object)}result.updateMatrixWorld(true);result.matrixAutoUpdate=false;registerOcclusionBatch(result,[...occlusionRecords.values()]);return result;
}
export async function createWorld(canvas,state){
 const terrainHeight=(area,x,z)=>area==='lake'?(deckAt(state,x,z)||baseHeight(area,x,z)):baseHeight(area,x,z);
 migrateCultivation(state);migrateFarmLayout(state);await Promise.all([loadMiniatureMaterials(),preloadPublishedPets()]);const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});const maximumPixelRatio=Math.min(devicePixelRatio,matchMedia('(pointer: coarse)').matches?1.25:1.5);renderer.setPixelRatio(maximumPixelRatio);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;let renderDirty=true,shadowElapsed=0;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;const lens=miniatureLens(renderer);
const scene=new T.Scene();const flashlight=createFarmFlashlight(T,scene);let flashlightOn=true;scene.background=new T.Color('#a9b798');scene.fog=new T.FogExp2('#a9b798',.012);const camera=new T.OrthographicCamera(-10,10,10,-10,.1,210);const ambient=new T.HemisphereLight('#f5f2e8','#667657',1.18);scene.add(ambient);const sun=new T.DirectionalLight('#fff3df',3.25);sun.position.set(-10,19,9);sun.castShadow=true;const touchShadows=matchMedia('(pointer: coarse)').matches,shadowSize=touchShadows?1024:2048;sun.shadow.mapSize.set(shadowSize,shadowSize);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:65});sun.shadow.normalBias=.025;sun.shadow.bias=-.0001;sun.shadow.radius=4;sun.shadow.blurSamples=8;scene.add(sun);scene.add(sun.target);
const ruralNight=createRuralNightEffects(scene),ruralRain=createRuralRain(scene,{coarse:matchMedia('(pointer: coarse)').matches});
const farmEdgeLight=new T.DirectionalLight('#c6e1ff',0);farmEdgeLight.position.set(4,6,-8);scene.add(farmEdgeLight);
const coopFill=new T.SpotLight('#ffdcaa',5.9,10,Math.PI*.24,.80,1.68);
const coopRim=new T.SpotLight('#ffd196',5.35,10,Math.PI*.25,.78,1.68);
coopFill.position.set(COOP_WINDOW_X[0],2.57,-3.84);coopRim.position.set(COOP_WINDOW_X[1],2.57,-3.84);coopFill.target.position.set(COOP_WINDOW_X[0]-.34,.03,-.67);coopRim.target.position.set(COOP_WINDOW_X[1]+.24,.03,-.71);
coopFill.visible=false;coopRim.visible=false;scene.add(coopFill,coopRim,coopFill.target,coopRim.target);

let regions=null;const fixed=new T.Group(),forest=new T.Group(),colliders=[],farmTrees=[];
const soilMap=miniatureTexture('earth',6),grassMap=miniatureTexture('moss',32);
const soilWidth=MAIN_FIELD.cols*TILE,soilDepth=MAIN_FIELD.rows*TILE,soilCenterX=MAIN_FIELD.x+(MAIN_FIELD.cols-1)*TILE/2,soilCenterZ=MAIN_FIELD.z+(MAIN_FIELD.rows-1)*TILE/2,soilLeft=soilCenterX-soilWidth/2,soilRight=soilCenterX+soilWidth/2,soilTop=soilCenterZ-soilDepth/2,soilBottom=soilCenterZ+soilDepth/2;soilMap.repeat.set(soilWidth/2.8,soilDepth/2.8);
const exterior=farmExteriorTextures(soilWidth,soilDepth);
for(const map of [soilMap,grassMap,exterior.turf,exterior.soil])map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const groundMaterial=new T.MeshStandardMaterial({map:exterior.turf,color:PASTEL_TERRAIN.turfTint,roughness:.98,bumpMap:exterior.turfRelief,bumpScale:.010});
applyPastelTerrain(groundMaterial,'turf');
const farmPlane=box(fixed,groundMaterial,2,-.22,0,48,.4,52);farmPlane.castShadow=false;
const soilMaterial=new T.MeshStandardMaterial({map:exterior.soil,bumpMap:exterior.soilRelief,bumpScale:.038,roughness:.92,color:PASTEL_TERRAIN.soilTint,alphaMap:exterior.edge,alphaTest:.28,alphaToCoverage:true});soilMaterial.userData.noShadow=true;groundMaterial.userData.noShadow=true;soilMaterial.userData.seasonSurface='soil';groundMaterial.userData.seasonSurface='ground';applyPastelTerrain(soilMaterial,'soil');
const earthGeometry=new T.PlaneGeometry(soilWidth,soilDepth,128,128);earthGeometry.rotateX(-Math.PI/2);const ep=earthGeometry.attributes.position;
for(let i=0;i<ep.count;i++){const x=ep.getX(i),z=ep.getZ(i);ep.setY(i,.012*Math.sin(x*7.1+z*8.3)+.009*Math.sin(z*14.3-x*7)+.009*Math.sin(x*2.9-z*3.7))}earthGeometry.computeVertexNormals();mesh(fixed,earthGeometry,soilMaterial,soilCenterX,.035,soilCenterZ);
const fieldPaintBounds={width:soilWidth,depth:soilDepth,centerX:soilCenterX,centerZ:soilCenterZ};
dressFarmReference(fixed,fieldPaintBounds);
const pastureMotes=createFarmPastelMotes(scene,fieldPaintBounds);
// Paths remain separate so each moved doorway reconnects to the perimeter lanes.
const farmPathArt=new T.Group();farmPathArt.name='farm-paths-static';scene.add(farmPathArt);
function syncFarmPaths(){for(const mesh of [...farmPathArt.children]){farmPathArt.remove(mesh);mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.alphaMap.dispose();mesh.material.dispose()}farmPathArt.add(makeFarmLaneSurface(farmPaths(state),exterior.soil,soilMaterial,applyPastelTerrain));}
syncFarmPaths();
const orchardFade=makeOrchardOcclusion(),borderCopse=new T.Group();borderCopse.name='see-through-entrance-trees';scene.add(borderCopse);
function tree(x,z,size=1){farmTrees.push({x,z,scale:size,evergreen:false});const g=makeOrchardTree(x*13+z*7,document.documentElement?.dataset?.survey==="7");g.position.set(x,0,z);g.scale.setScalar(size);if(x>=25&&z>=-23&&z<=-5){const piece=bake(g);borderCopse.add(piece);orchardFade.attach(piece,x,z,size)}else forest.add(g);colliders.push({x,z,r:.38*size})}
for(let i=0;i<20;i++)tree(-22+i*2.5,-27-rand(i)*1.4,1+rand(i+8)*.5);for(let i=0;i<16;i++){if(Math.abs(-25+i*3.35-8)>2.6)tree(-24-rand(i+17)*1.4,-25+i*3.35,1.05);if(Math.abs(-25+i*3.35+15)>2.6)tree(28+rand(i+9)*1.2,-25+i*3.35,.95+rand(i)*.35)}
for(let i=0;i<12;i++){
 const x=-21+i*4.2;
 if(Math.abs(x-12)<=2.5)continue;
 // Two non-harvestable perimeter trees stood on the new bend outside the gate.
 const verge=pilotDistrict&&i===6?-2.4:pilotDistrict&&i===7?18.9:x;
 tree(verge,27.5+rand(i+712),.85+rand(i+813)*.25);
}
for(const x of[-19,-15,-10,-5,1,7,13,19,24])tree(x,-25.1,.83);for(const x of[-18,-11,-4,3,20,25])tree(x,25.1,.8);for(const z of[-19,-12,-5,2,15,22])tree(-21.1,z,.78);for(const z of[-23,-8,0,8,16,23])tree(25.1,z,.78);
// End grain follows irregular growth rings and radial hairline cracks.
const cutMap=document.createElement('canvas');cutMap.width=cutMap.height=256;const cq=cutMap.getContext('2d');
cq.fillStyle='#c6aa7c';cq.fillRect(0,0,256,256);
for(let i=0;i<3300;i++){cq.fillStyle=i%2?'#fff0cd15':'#79573612';cq.fillRect(rand(i+777)*256,rand(i+111)*256,1.5,1)}
for(let r=9;r<155;r+=6+rand(r)*4){cq.strokeStyle=r%2?'#82603d88':'#9b764b99';cq.lineWidth=.7+rand(r+1)*1.4;cq.beginPath();for(let k=0;k<=100;k++){const a=k*Math.PI*2/100,rr=r+Math.sin(a*3+r)*1.1+Math.sin(a*7-r)*.5,x=119+Math.cos(a)*rr,y=132+Math.sin(a)*rr*.96;k?cq.lineTo(x,y):cq.moveTo(x,y)}cq.stroke()}
for(let i=0;i<5;i++){const a=rand(i+882)*6.28;cq.strokeStyle='#65482b99';cq.lineWidth=.75;cq.beginPath();cq.moveTo(119+Math.cos(a)*(57+rand(i)*35),132+Math.sin(a)*(57+rand(i)*35));cq.lineTo(119+Math.cos(a)*155,132+Math.sin(a)*155);cq.stroke()}
const cutTexture=new T.CanvasTexture(cutMap);cutTexture.colorSpace=T.SRGBColorSpace;
const cutMaterial=new T.MeshStandardMaterial({map:cutTexture,bumpMap:cutTexture,bumpScale:.008,roughness:1});
const stumpArt=createFarmStumpArt(state,{barkMaterial:artisanMaterial('#c7b89a','bark'),cutMaterial,rootMaterial:artisanMaterial('#bcaa8c','bark')});scene.add(stumpArt.root);colliders.push(...stumpArt.colliders);let stumpSelection=null,stumpGhost=null,expectedStumpPosition=null;const stumpPreview=new T.Mesh(new T.RingGeometry(.30,.39,28),new T.MeshBasicMaterial({color:'#91b583',transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false}));stumpPreview.rotation.x=-Math.PI/2;stumpPreview.visible=false;scene.add(stumpPreview);
function fence(x,z,rot=0){let g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;for(const dx of [-1,1]){box(g,'#a48048',dx,.48,0,.16,.96,.17);mesh(g,geo.cone,'#c3a16b',dx,1.01,0,.12,.16,.12)}for(const y of [.38,.76])box(g,'#bd9c63',0,y,0,2.1,.13,.11);fixed.add(g);colliders.push({x,z,w:2.1,d:.20,angle:rot,kind:'fence'})}
for(let i=0;i<24;i++)if(Math.abs(-21+i*2-12)>2)fence(-21+i*2,26.2);for(let i=0;i<26;i++)if(Math.abs(-25+i*2-8)>2)fence(-22.2,-25+i*2,Math.PI/2);
const farmStructures=createFarmStructures(state,bake);scene.add(farmStructures.root);colliders.push(...farmStructures.refresh());
for(const [building,x,z] of [['house',-2.9,2.1],['house',2.9,2.1],['barn',2.03,1.84],['toolroom',1.52,1.91]]){const art=farmStructures.objects.get(building);if(art)createScenicLantern(art,{x,z});}
const farmEntrance=createFarmEntrance();scene.add(farmEntrance.root);const entranceGarden=makeEntranceGarden({x:24.9,z:-15});scene.add(entranceGarden);const livingVerges=makeLivingVerges({smallDevice:matchMedia('(pointer: coarse)').matches,denseField:true});scene.add(livingVerges.root);colliders.push(...farmEntrance.colliders);
// Long blades, clover and small meadow flowers rendered in one instanced draw call.
const blade=lushGrassGeometry(),grassMaterial=new T.MeshStandardMaterial({color:'#fffef8',vertexColors:true,roughness:1,side:T.DoubleSide});
grassMaterial.userData.seasonSurface='grass';grassMotion(grassMaterial);const grassCells=new Map(),dummy=new T.Object3D(),grassColor=new T.Color();let k=0;
for(let i=0;k<15800&&i<280000;i++){
 const x=rand(i*3)*48-22,z=rand(i*3+1)*52-26;
 const edgeGap=Math.min(x-soilLeft,soilRight-x,z-soilTop,soilBottom-z);if(edgeGap>.34||(edgeGap>-.12&&rand(i+121)<.70))continue;
 if(z>-7.8&&z<-5.6&&x>-11&&x<12)continue;
 if(x>8.8&&x<11.2&&z>-7.8&&z<7.5)continue;
 if(z<-7.6&&z>-12.3&&x>-10&&x<13)continue;
 const key=Math.floor(x/8)+':'+Math.floor(z/8);let cell=grassCells.get(key);if(!cell)grassCells.set(key,cell=[]);cell.push({i,x,z});k++;
}
const meadow=new T.Group();meadow.name='meadow-regions';
for(const cell of grassCells.values()){
 const grass=new T.InstancedMesh(blade,grassMaterial,cell.length);
 for(let j=0;j<cell.length;j++){const {i,x,z}=cell[j];dummy.position.set(x,-.015,z);dummy.rotation.set((rand(i+18)-.5)*.4,rand(i+30)*6,(rand(i+20)-.5)*.4);dummy.scale.set(.72+rand(i+28)*.55,.72+rand(i+29)*.68,.72+rand(i+31)*.55);dummy.updateMatrix();grass.setMatrixAt(j,dummy.matrix);grass.setColorAt(j,meadowColor(x,z,i,grassColor))}
 grass.computeBoundingSphere();grass.receiveShadow=true;grass.matrixAutoUpdate=false;meadow.add(grass);
}
scene.add(meadow);
for(let i=0;i<75;i++){const x=-21.5+rand(i*7)*.7,z=-24+rand(i*7+1)*48;ball(fixed,i%3?'#ead694':'#b994be',x,.22,z,.065,.07,.065)}
for(let i=0;i<170;i++){const x=soilLeft+rand(i+180)*soilWidth,z=rand(i+190)>.5?soilTop-.35:soilBottom+.35;if(rand(i+200)>.4){const pebble=ball(fixed,['#9b8a6c','#b09b74','#887c63'][i%3],x,.07,z+(rand(i+210)-.5)*.5,.045+rand(i+220)*.05,.035,.06);pebble.rotation.y=i}}
for(let i=0;i<100;i++){const x=-21.5+rand(i+240)*.7,z=-24+rand(i+250)*48;for(let j=0;j<3;j++){let leaf=mesh(fixed,geo.leaf,'#789545',x+Math.sin(j*2.1)*.07,.08,z+Math.cos(j*2.1)*.07,.07,.025,.1);leaf.rotation.y=j*2.1}}
// Low moss clusters soften the transition around the cultivated clearing.
const moss=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({map:miniatureTexture('moss',1),bumpMap:miniatureTexture('moss',1),bumpScale:.05,color:'#d2d7a6',roughness:1}),900);
for(let i=0;i<900;i++){const side=i%4,u=rand(i+601),j=(rand(i+602)-.5)*1.15;
const x=side<2?soilLeft+u*soilWidth:(side===2?soilLeft:soilRight)+j;
const z=side<2?(side===0?soilTop:soilBottom)+j:soilTop+u*soilDepth;
dummy.position.set(x,.025,z);dummy.rotation.set(0,rand(i+604)*6,0);
const size=.025+rand(i+605)*.10;dummy.scale.set(size,.009+rand(i+606)*.022,size*(.4+rand(i+610)*.7));dummy.updateMatrix();moss.setMatrixAt(i,dummy.matrix);
moss.setColorAt(i,new T.Color().setHSL(.22+rand(i+607)*.035,.38,.42+rand(i+608)*.12));}
moss.material.userData.seasonSurface='grass';moss.receiveShadow=true;scene.add(moss);
const staticArt=bake(fixed);staticArt.name='static-art';scene.add(staticArt);const forestArt=bake(forest,8);forestArt.name='forest-regions';scene.add(forestArt);
let seasonalScenery=null;
const plots=new T.Group();scene.add(plots);const plotChunks=new Map();let plotBuilds=0;
const contactMaterial=new T.MeshBasicMaterial({map:contactTexture(),transparent:true,opacity:.23,depthWrite:false});
const shadowGeometry=new T.PlaneGeometry(1.05,1.05);shadowGeometry.rotateX(-Math.PI/2);
const cropShadows=new T.InstancedMesh(shadowGeometry,contactMaterial,MAIN_FIELD.cols*MAIN_FIELD.rows);cropShadows.renderOrder=1;scene.add(cropShadows);const shadowDummy=new T.Object3D();
const {cropModel,weedModel}=createCropArt();
const dry=new T.MeshStandardMaterial({map:miniatureTexture('earth',.55),roughness:1});dry.bumpMap=dry.map;dry.bumpScale=.036;dry.color.set('#b4a085');dry.alphaMap=soilEdgeTexture(.32);dry.transparent=true;dry.depthWrite=false;dry.userData.noShadow=true;dry.userData.seasonSurface='soil';const wet=new T.MeshStandardMaterial({map:dry.map,bumpMap:dry.map,bumpScale:.025,color:'#483b2b',roughness:.66,alphaMap:dry.alphaMap,transparent:true,depthWrite:false});wet.userData.noShadow=true;wet.userData.seasonSurface='soil';applyPastelTerrain(dry,'bed');applyPastelTerrain(wet,'bed');
// Rounded soil mounds with shallow, continuous furrows.
const bedGeometry=new T.PlaneGeometry(1.22,1.22,12,12);bedGeometry.rotateX(-Math.PI/2);
const bedPositions=bedGeometry.attributes.position;
for(let i=0;i<bedPositions.count;i++){let x=bedPositions.getX(i),z=bedPositions.getZ(i);const cx=Math.max(0,Math.abs(x)-.38),cz=Math.max(0,Math.abs(z)-.38),len=Math.hypot(cx,cz);if(len>.22){x=Math.sign(x)*(.38+cx/len*.22);z=Math.sign(z)*(.38+cz/len*.22)}const edge=Math.max(0,1-Math.pow(Math.abs(x)/.59,8))*Math.max(0,1-Math.pow(Math.abs(z)/.59,8));bedPositions.setXYZ(i,x+Math.sin(z*37+x*11)*.015*(1-edge),.001+edge*(.064+.019*Math.cos(x*Math.PI*7)+.012*Math.sin(z*14+x*9)),z+Math.cos(x*29-z*13)*.015*(1-edge))}bedGeometry.computeVertexNormals();
function rebuild(){
 seasonalScenery?.updateSnowMask(state);
 const field=fieldForState(state);let shadowCount=0;
 const layoutPaintKey=field===MAIN_FIELD?JSON.stringify(state.farmLayout):'';
 const court=field===MAIN_FIELD?farmObject(state,'house'):null;
 const laneMask=field===MAIN_FIELD?farmPaths(state).map(r=>({...r,c:Math.cos(r.angle||0),s:Math.sin(r.angle||0)})):null;
 if(court)livingVerges.refresh(court,field,TILE,state.plots,laneMask,farmFootprints(state),state.season,state);
 for(const p of state.plots){if(!p.crop)continue;const growth=Math.min(1,p.age/CROPS[p.crop].days);if(growth<.15)continue;shadowDummy.position.set(field.x+p.x*TILE,.087,field.z+p.z*TILE);shadowDummy.scale.setScalar(.25+growth*.48);shadowDummy.updateMatrix();cropShadows.setMatrixAt(shadowCount++,shadowDummy.matrix)}
 cropShadows.count=shadowCount;cropShadows.instanceMatrix.needsUpdate=true;cropShadows.computeBoundingSphere();
 const regions=new Map();for(const p of state.plots){const key=Math.floor(p.x/4)+':'+Math.floor(p.z/4);let items=regions.get(key);if(!items)regions.set(key,items=[]);items.push(p)}
 let changed=false;
 for(const [key,items] of regions){
  const signature=[field.x,field.z,field.cols,field.rows,state.season===3,layoutPaintKey].join(':')+'|'+items.map(p=>[p.x,p.z,p.tilled,p.wet,p.crop,p.age,p.obstacle].join(',')).join(';'),old=plotChunks.get(key);
  if(old?.signature===signature)continue;
  if(old){seasonalScenery?.release(old.art);plots.remove(old.art);old.art.traverse(o=>{if(o.isMesh)o.geometry.dispose()})}
  const g=new T.Group();for(const p of items){const x=field.x+p.x*TILE,z=field.z+p.z*TILE;if(field===MAIN_FIELD&&state.season!==3)paintPlotMicroScenery(g,p,x,z,laneCoverage(x,z,laneMask),courtyardVerge(x,z,court));if(p.tilled){mesh(g,bedGeometry,p.wet?wet:dry,x,.045,z);for(let i=0;i<9;i++){const seed=p.x*97+p.z*13+i;mesh(g,seedGeo,p.wet?'#66533b':'#8b6a45',x+(rand(seed)-.5)*.96,.083,z+(rand(seed+30)-.5)*.96,.018+rand(seed+50)*.018,.013,.025)}}if(p.crop)cropModel(g,p,x,z);if(p.obstacle==='stone'){const rock=mesh(g,new T.IcosahedronGeometry(1,2),artisanMaterial('#a4ab98','stone'),x,.21,z,.32,.26,.3);rock.rotation.y=p.x;ball(g,'#7d864f',x+.12,.23,z+.1,.13,.06,.1)}if(p.obstacle==='branch'){let b=cyl(g,artisanMaterial('#9f8d69','bark'),x,.11,z,.09,.7);b.rotation.z=1.35;b.rotation.y=.5;let b2=cyl(g,'#b59055',x+.15,.12,z+.15,.045,.38);b2.rotation.z=.9;b2.rotation.y=-.6}if(p.obstacle==='weed')weedModel(g,x,z)}
  const art=bake(g,Infinity,false);art.name='plots-'+key;seasonalScenery?.bind(art,{filter:object=>object.material?.userData?.seasonSurface==='soil'});plots.add(art);plotChunks.set(key,{signature,art});plotBuilds++;changed=true;
 }
 for(const [key,old] of plotChunks)if(!regions.has(key)){seasonalScenery?.release(old.art);plots.remove(old.art);old.art.traverse(o=>{if(o.isMesh)o.geometry.dispose()});plotChunks.delete(key);changed=true}
 if(changed){renderDirty=true;renderer.shadowMap.needsUpdate=true}
}
rebuild();
const farmArt=new T.Group();farmArt.name="farm-art";for(const child of [...scene.children])if(child.isMesh||child.isGroup||child.isPoints)farmArt.add(child);scene.add(farmArt);scene.add(plots,cropShadows);
seasonalScenery=createSeasonalScenery({season:state.season});for(const {art} of plotChunks.values())seasonalScenery.bind(art,{filter:object=>object.material?.userData?.seasonSurface==='soil'});const seasonalParticles=createSeasonalParticles(scene,{coarse:matchMedia('(pointer: coarse)').matches});
const warmFarmSun=new T.Color('#ffdfb6'),courtBounce=new T.Color('#899066'),courtKey=new T.Color('#ffdfa9');
function lerpFarmFill(old,desired,evening){return T.MathUtils.lerp(desired,old,evening);}
const seasonalSkies=['#b6c6a1','#aec5ad','#c9b796','#d8e4e9'],seasonalSun=['#fff2df','#fff2d5','#ffdfa9','#dbe9ff'].map(c=>new T.Color(c)),seasonalGround=['#859481','#7b9075','#9c866b','#9caebd'];let seasonalArea=null;
function seasonalMesh(object){if(object.material?.userData?.verge)return true;if(object.isInstancedMesh)return !!object.material.userData.seasonSurface;for(let p=object;p&&p!==seasonalArea;p=p.parent)if(p.name==='static-art'||p.name==='forest-regions'||p.name==='meadow-regions'||p.name==='farm-destinations'||p.name==='farm-stumps'||p.name.endsWith('-static'))return true;return false}
function setSeasonalArea(next){seasonalScenery.setOrigin(next.mapOrigin?.[0],next.mapOrigin?.[1]);if(next.id==='farm')next.label=state.profile?.farmName||'Sua fazenda';seasonalScenery.updateSnowMask(state);seasonalScenery.setSeason(state.season);seasonalScenery.setIndoors(!!next.indoors);seasonalArea=next.id==='farm'?farmArt:next.root;if(!next.indoors)seasonalScenery.bind(seasonalArea,{filter:seasonalMesh});seasonalParticles.setArea({bounds:next.bounds,treePositions:next.id==='farm'?farmTrees:next.treePositions||[]});renderDirty=true}
// Refined art uses the same joint hierarchy and animation pivots.
const {farmer,body,head,eyes,scarf,tail,arms,legs,knees,feet,setAppearance,syncTonPose,handGripWorld,avatarReady}=installTonFarmer(createAvatarRig(scene),null,state.profile,()=>{queueMicrotask(()=>{renderDirty=true;renderer.shadowMap.needsUpdate=true;});});
const swim=bathingVisual(scene);
let bathing=null;
function cancelBath(){
 if(!bathing)return;
 bathing=null;swim.hide();farmer.visible=true;playerShadow.visible=true;
 camera.zoom=zoomValue;camera.updateProjectionMatrix();renderDirty=true;
}
function startBath(){
 if(bathing||regions.active.id!=='mountain'||driving||horseRiding||hop||state.held||state.carryingHay||
    Math.hypot(state.player.x+2.48,state.player.z+7.15)>1.25)return false;
 stop();
 const job=bathing={start:null};
 swim.prepare(state.profile).then(ok=>{
  if(job!==bathing)return;
  if(!ok){cancelBath();return}
  job.start=performance.now();renderDirty=true;
 }).catch(()=>{if(job===bathing)cancelBath()});
 return true;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBath()});
window.addEventListener('pagehide',cancelBath);
window.addEventListener('blur',cancelBath);
const remoteFarmer=createRemoteFarmer(scene);let networkRole='solo',vehiclePermission=()=>true;
function networkLocation(){const area=regions?.active.id||'farm';return {region:area,routeKey:area==='residentHome'?String(state.residentHomeArea||'valleyTrail')+':'+String(state.residentHome||''):area==='valleyTrail'?[state.valleyRoute?.from,state.valleyRoute?.to].sort().join(':'):null,lotId:area==='homestead'?state.homesteads?.selected||null:['house','barn'].includes(area)&&state.buildingReturn?.area==='homestead'?state.buildingReturn.lotId||null:null}}
function setRemotePose(p){if(!validRemotePose(p))return false;const changed=remoteFarmer.set(p);if(changed)renderDirty=true;return changed}
function clearRemotePose(){remoteFarmer.clear();renderDirty=true}
function multiplayerTick(dt){if(remoteFarmer.tick(Math.max(0,Math.min(.1,Number(dt)||0)),networkLocation()))renderDirty=true}
function setNetworkRole(role){cancelBath();cancelStumpMove();networkRole=['guest','host'].includes(role)?role:'solo'}
function setVehiclePermission(fn){vehiclePermission=typeof fn==='function'?fn:()=>true}
function cancelVehicleControl(){if(horseHop)resetHorseHop(true);horseRiding=false;inTruck=false;driving=false;resetVehicleBrake();vehicleTravel=0;trailerWheelTravel=0;stop();renderDirty=true;renderer.shadowMap.needsUpdate=true}function setAvatar(profile){cancelBath();setAppearance(profile);if(regions?.active.id==='farm')regions.active.label=profile.farmName;renderDirty=true;renderer.shadowMap.needsUpdate=true}
const wrapAngle=angle=>T.MathUtils.euclideanModulo(angle+Math.PI,Math.PI*2)-Math.PI;state.player.angle=Number.isFinite(state.player.angle)?wrapAngle(state.player.angle):Math.PI;farmer.rotation.y=state.player.angle;
const shaftAxis=new T.Vector3(0,0,1),shaftEnd=new T.Vector3(),shaftGrip=new T.Vector3(),shaftQ=new T.Quaternion();
const waterHandleGeometry=new T.TorusGeometry(.15,.025,5,14);const equipment=new T.Group();arms[1].add(equipment);function toolModel(id){renderDirty=true;renderer.shadowMap.needsUpdate=true;equipment.clear();if(id==='hand'||id==='seed')return;
 if(id==='brush'){
  box(equipment,'#b18e60',0,-.33,.25,.29,.08,.20);
  box(equipment,'#86623e',0,-.28,.25,.16,.045,.12);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(equipment,'#675a40',-.11+i*.055,-.42,.18+j*.07,.025,.13,.025);return;
 }
 if(id==='mower'){
  box(equipment,'#696f66',0,-.60,.14,.045,.98,.045);
  cyl(equipment,'#447860',0,-1.06,.14,.28,.12);
  box(equipment,'#d89142',0,-.94,.14,.23,.13,.23);
  return;
 }
 if(id==='milker'){
  cyl(equipment,'#849b98',0,-.46,.16,.153,.33);
  cyl(equipment,'#c6d2c8',0,-.28,.16,.153,.033);
  const handle=new T.Mesh(waterHandleGeometry,mat('#727a6c'));handle.position.set(0,-.25,.16);equipment.add(handle);
  const tube=cyl(equipment,'#554b42',.15,-.36,.22,.032,.24);tube.rotation.z=.84;
  cyl(equipment,'#a4b3a7',.236,-.45,.26,.048,.13);return;
 }
 if(id==='shears'){
  for(const side of [-1,1]){
   const blade=box(equipment,'#b7c7c0',side*.065,-.30,.31,.065,.040,.31);
   blade.rotation.y=side*.36;
   ball(equipment,'#805947',side*.091,-.30,.11,.077,.047,.067);
  }
  ball(equipment,'#606c64',0,-.273,.235,.035,.018,.034);return;
 }
 if(id==='flashlight'){
 const handle=cyl(equipment,'#5a6857',0,-.42,.19,.068,.30);handle.rotation.x=Math.PI/2;
 const rim=cyl(equipment,'#c99856',0,-.42,.342,.101,.092);rim.rotation.x=Math.PI/2;
 const lens=cyl(equipment,'#eedbae',0,-.42,.396,.080,.022);lens.rotation.x=Math.PI/2;
 box(equipment,'#e6c785',0,-.349,.19,.054,.020,.058);return;
 }if(id==='camera'){box(equipment,'#6d7b69',0,-.38,.13,.36,.23,.19);box(equipment,'#414b42',0,-.39,.245,.30,.15,.06);const lens=cyl(equipment,'#33413f',0,-.39,.30,.10,.10);lens.rotation.x=Math.PI/2;const glass=cyl(equipment,'#9fb8af',0,-.39,.357,.071,.012);glass.rotation.x=Math.PI/2;box(equipment,'#c5c0a7',.10,-.245,.13,.075,.035,.07);box(equipment,'#c9c1a2',-.11,-.29,.235,.065,.045,.018);return}if(id==='water'){cyl(equipment,'#6f9293',0,-.43,.15,.17,.29);const handle=new T.Mesh(waterHandleGeometry,mat('#9fb2a5'));handle.position.set(0,-.25,.15);equipment.add(handle);let spout=cyl(equipment,'#a3b7ab',0,-.4,.4,.035,.3);spout.rotation.x=1.1;ball(equipment,'#b8c5ae',0,-.33,.54,.09,.035,.07)}else{let h=cyl(equipment,'#a6824b',0,-.34,.3,.035,.85);h.rotation.x=Math.PI/2;if(id==='snowShovel'){const scoop=box(equipment,'#9cb4b4',0,-.34,.76,.53,.10,.37);scoop.rotation.x=-.25;box(equipment,'#c3c9b7',0,-.32,.94,.54,.13,.035)}if(id==='hoe')box(equipment,'#879390',0,-.35,.7,.27,.2,.055);if(id==='axe')box(equipment,'#8c9992',.03,-.34,.65,.31,.07,.24);if(id==='hammer')box(equipment,'#7c8782',0,-.34,.65,.4,.2,.22);if(id==='sickle'){let blade=box(equipment,'#bcc6ab',.1,-.34,.65,.37,.035,.08);blade.rotation.y=.5}}}toolModel(state.tool);
const playerShadow=new T.Mesh(shadowGeometry,new T.MeshBasicMaterial({map:contactTexture(),transparent:true,opacity:.30,depthWrite:false}));playerShadow.scale.set(.67,.67,.67);playerShadow.renderOrder=1;scene.add(playerShadow);
await avatarReady;
const carried=new T.Group();carried.name="held-item-model";body.add(carried);let lastHeld=null,lastHay=null;function heldModel(){renderDirty=true;renderer.shadowMap.needsUpdate=true;carried.clear();if(state.held){const artId=heldArtId(state.held);if(artId==='chickenFeed'){box(carried,'#c8b789',0,0,0,.32,.34,.21);box(carried,'#e3d3a7',0,.02,.114,.22,.22,.016);ball(carried,'#bd9552',0,.02,.132,.06,.07,.016)}else if(state.held==='egg'){ball(carried,'#efe5c8',0,0,0,.16,.22,.16)}else if(artId==='milk'||artId==='mayo'){
  const milk=state.held==='milk',color=milk?'#f0e9d5':'#e8d6a0';
  cyl(carried,color,0,-.020,0,.139,.31);
  ball(carried,color,0,.113,0,.135,.08,.135);
  cyl(carried,milk?'#89a19c':'#b19864',0,.19,0,.091,.060);
  cyl(carried,milk?'#b1c2b0':'#e7dcc0',0,-.05,0,.141,.115);
 }else if(state.held==='wool'){
  for(let i=0;i<9;i++){
   const angle=i*2.4;
   ball(carried,i%3?'#ece4cd':'#d7ccb2',Math.sin(angle)*.094,(i%3-1)*.076,Math.cos(angle)*.091,.12,.11,.12);
  }
 }else if(artId==='cheese'){
  cyl(carried,'#e3b967',0,-.04,0,.19,.19);
  cyl(carried,'#eed197',0,.058,0,.187,.02);
 }else if(state.held==='burntEgg'||state.held.startsWith('dish:boiledEgg:')){
  const burnt=state.held==='burntEgg';
  ball(carried,burnt?'#312822':'#f7e8c4',0,0,0,.205,.055,.157);
  ball(carried,burnt?'#584031':'#eeb443',.022,.048,.014,.083,.050,.077);
 }else if(CROPS[state.held])cropModel(carried,{crop:state.held,age:CROPS[state.held].days},0,0,true);carried.position.set(0,2.05,.08)}
 else if(state.carryingHay){
  box(carried,'#bb9856',0,0,0,.32,.20,.23);
  for(const x of [-.13,-.06,.015,.10])box(carried,'#d6b86f',x,.02,0,.025,.18,.245);
  for(const x of [-.085,.085])box(carried,'#8a7145',x,.02,0,.016,.21,.25);
 }
 lastHay=state.carryingHay;lastHeld=state.held}
const target=new T.Mesh(new T.PlaneGeometry(1.18,1.18),new T.MeshBasicMaterial({color:'#ffe6a1',transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide}));target.rotation.x=-Math.PI/2;target.position.y=.14;scene.add(target);const border=new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(1.16,1.16)),new T.LineBasicMaterial({color:'#fff0ad',transparent:true,opacity:.55}));border.rotation.x=-Math.PI/2;border.position.y=.145;scene.add(border);
const pollenGeometry=new T.BufferGeometry(),pollenPosition=new Float32Array(120*3);for(let i=0;i<120;i++){pollenPosition[i*3]=rand(i+301)*28-14;pollenPosition[i*3+1]=.4+rand(i+401)*3;pollenPosition[i*3+2]=rand(i+501)*26-12}pollenGeometry.setAttribute('position',new T.BufferAttribute(pollenPosition,3));const pollen=new T.Points(pollenGeometry,new T.PointsMaterial({color:'#fff0b5',size:.035,transparent:true,opacity:.5,depthWrite:false}));farmArt.add(pollen);
const activityArt=createActivityArt(state,(x,z)=>!blocked(x,z),()=>networkRole!=='guest');scene.add(activityArt.root);
const particles=[];function effect(type){pendingEffect={type,delay:.36}}
function emitEffect(type){const field=fieldForState(state),p=frontTile(state);const x=p?field.x+p.x*TILE:state.player.x,z=p?field.z+p.z*TILE:state.player.z;for(let i=0;i<12;i++){const m=ball(scene,type==='water'?'#bbebed':type==='leaf'?'#94ac51':'#c4a36d',x,.5,z,.035);particles.push({m,v:new T.Vector3((rand(i+t)*2-1)*1.2,.6+rand(i+2)*1.3,(rand(i+3)*2-1)*1.2),life:.65})}}
let plantingMask=null,plantingMaskSignature='',hammockTime=0,hammockExit=null,layoutSignature=JSON.stringify(state.farmLayout);
let zoomValue=1,zoomTarget=1;const minimumZoom=.08,maximumZoom=3.4;
function setZoom(value){if(!Number.isFinite(value))return zoomTarget;const next=T.MathUtils.clamp(value,minimumZoom,maximumZoom);if(next!==zoomTarget){zoomTarget=next;renderDirty=true}return zoomTarget}
const herdGrounds=new Map([['farm',{bounds:[...MAIN_FARM_BOUNDS],colliders}]]);let hop=null,jumpHeight=0,hopCooldown=0,hopCount=0;let viewHeight=12,t=0,actionTime=0,actionTool=state.tool,pendingEffect=null,gait=0,motion=0,travel=0,speed=0;const limbStride={},velocity=new T.Vector3(),desired=new T.Vector3(),displacement=new T.Vector3(),deltaVelocity=new T.Vector3(),playerTarget=new T.Vector3(),look=new T.Vector3();const actionKeys=[[0,0],[.22,-2.4],[.38,-2.4],[.52,-.65],[.72,-.75],[1,0]];const follow=new T.Vector3(state.player.x,0,state.player.z),offset=new T.Vector3(9,13,9),right=new T.Vector3(.707,0,-.707),down=new T.Vector3(.707,0,.707),portraitOffset=new T.Vector3(9,3.62,9),dioramaOffset=new T.Vector3(),coopOffset=new T.Vector3(5.40,10.15,11.15),coopDown=new T.Vector3(coopOffset.x,0,coopOffset.z).normalize(),coopRight=new T.Vector3(coopDown.z,0,-coopDown.x);function resize(){renderDirty=true;const a=innerWidth/innerHeight;viewHeight=(regions?.active.viewHeight||12)*(a<.7?1.125:1);camera.left=-viewHeight*a/2;camera.right=viewHeight*a/2;camera.top=viewHeight/2;camera.bottom=-viewHeight/2;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}resize();addEventListener('resize',resize);
function interiorPoint(x,z,anchorX=-3.7,anchorZ=-2.17,inverse=false){return regions?.active.furniture?.mapPoint(x,z,anchorX,anchorZ,inverse)||{x,z,angle:0}}
const farmPets=createFarmPets(scene,state),nightVisitors=createNightVisitors(scene,state);let sleepScene=null,sleepStart=null;function setSleepScene(v){if(v&&!sleepScene){
 const start=interiorPoint(state.player.x,state.player.z,-3.7,-2.17,true);
 const near=start.x<-4.25?-1:1;
 sleepStart={...state.player,side:near};
 for(const side of [near,-near]){
  const landing=interiorPoint(-3.7+1.48*side,-2.04);
  if(regions.fits(regions.active,landing.x,landing.z)){
   sleepStart.side=side;
   sleepStart.exit={x:landing.x,z:landing.z,angle:landing.angle+side*Math.PI/2};
   break;
  }
 }
}if(!v)sleepStart=null;sleepScene=v;renderDirty=true;if(!v){
 companion.endSleep();farmer.rotation.set(0,state.player.angle||0,0,'XYZ');
 head.rotation.set(0,0,0);carried.visible=true;
 if(camera.zoom!==zoomValue){camera.zoom=zoomValue;camera.updateProjectionMatrix()}
 const quilt=regions?.active.root.getObjectByName('fox-sleep-quilt');
 quilt?.userData.drape(1,0,0,0);
 quilt?.parent.getObjectByName('fox-sleep-pillow')?.userData.press(0);
 quilt?.parent.getObjectByName('fox-bed-contact')?.userData.shade({contact:0,settle:1});
 }
 return sleepStart?.exit;
}
let visitorChase=false,lastVisitorAlert=0;const companion=createCompanionDog(scene,state),tractorTracks=createTractorTracks(scene,{coarse:matchMedia('(pointer: coarse)').matches}),wildlifeDefense=createWildlifeDefense({state,getRegion:()=>regions?.active,dog:companion,canWalk:(x,z)=>!blocked(x,z)});
const horseCart=createHorseCart(scene,state,(h,next)=>horseCollision(h.x,h.z).allows(horseCart.samples(h,next),horseCart.samples(h,h)));let horseRiding=false,horseHop=null,horseJumpHeight=0,horseJumpCooldown=0,horseReverse=false;
const cartReins=createCartReins(scene);
const bedTarget=new T.Vector3();
function poseForSleep(){
 const from=sleepScene.stage==='wake'?state.player:sleepStart;
 const start=interiorPoint(from.x,from.z,-3.7,-2.17,true);
 const pose=bedPose(sleepScene.stage,sleepScene.progress,{x:start.x,z:start.z,side:sleepStart.side,angle:(from.angle||0)-start.angle});
 const anchor=interiorPoint(pose.x,pose.z);
 farmer.position.set(anchor.x,pose.y,anchor.z);
 farmer.rotation.set(pose.lean,anchor.angle+pose.yaw,0,'YXZ');
 body.rotation.set(0,0,0);body.position.y=0;body.scale.setScalar(1);
 head.rotation.set(pose.neck,pose.glance,-.058*pose.eyes);
 playerShadow.material.opacity=0;equipment.visible=false;carried.visible=false;
 for(let i=0;i<2;i++){
  const l=pose.limbs[i];
  legs[i].rotation.set(l.hip,0,l.spread);
  knees[i].rotation.set(l.knee,0,0);feet[i].rotation.set(l.ankle,0,0);
  arms[i].rotation.set(l.arm,0,l.out);
 }
 return pose;
}
const pickup=pickupArt();scene.add(pickup.root);
let inTruck=false,steer=0;
function parkedHere(area=regions?.active.id){
 const p=truck(state);return networkRole==='solo'&&p.area===area&&(area!=='homestead'||p.lotId===state.homesteads?.selected);
}
function parkedBox(){const p=truck(state);return {x:p.x,z:p.z,w:1.74,d:3.8,angle:p.angle}}
function nearTruck(){
 const d=truck(state);return !horseRiding&&!driving&&parkedHere()&&colliderContains(parkedBox(),state.player.x,state.player.z,1.05);
}
function truckExit(){
 const d=truck(state),a=d.angle;
 // Tente as portas antes das extremidades. Uma célula cercada
 // por obstáculos não é uma saída, mesmo que o centro esteja livre.
 const slots=[];
 for(const lateral of [1.48,1.78,1.9])for(const offset of [.25,-.45,.95,-1.2,1.55,-1.7])
  for(const side of [1,-1])slots.push([side*lateral,offset]);
 for(const end of [2.58,-2.58,2.88,-2.88])for(const offset of [0,.6,-.6])slots.push([offset,end]);
 for(const [u,v] of slots){
  const x=d.x+u*Math.cos(a)+v*Math.sin(a),z=d.z-u*Math.sin(a)+v*Math.cos(a);
  // A saída não deve trocar o distrito e deixar a picape fora do alcance.
  const origin=districts[d.area];
  if(origin&&locate(x+origin[0],z+origin[1])!==d.area)continue;
  if(colliderContains(parkedBox(),x,z,.4)||!clearDismountPoint(x,z))continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if([.22,.44,.66].every(r=>clearDismountPoint(x+dx*r,z+dz*r)))return {x,z,angle:a};
  }
 }
}
function togglePickup(){
 const d=truck(state);
 if(inTruck){
  stop();const p=truckExit();if(!p)return {changed:false,message:'Sem espaço para descer. Manobre ou use Menu → Resgatar caminhonete.'};
  Object.assign(state.player,p);driving=inTruck=false;
 }else{
  if(networkRole!=='solo'||!nearTruck()||state.held||state.carryingHay||hop||stumpSelection)return {message:'Use no modo solo com as mãos livres.'};
  Object.assign(state.player,{x:d.x,z:d.z,angle:d.angle});driving=inTruck=true;actionTime=0;
 }
 pickup.door();stop();resetVehicleBrake();renderDirty=true;renderer.shadowMap.needsUpdate=true;
 return {changed:true,message:inTruck?'X abre a caçamba · Y para descer':'Caminhonete estacionada.'};
}
function rescuePickup(){
 const d=truck(state),area=regions.active.id;
 if(networkRole!=='solo'||horseRiding||driving&&!inTruck||regions.indoors||area!=='village'&&!parkedHere())
  return {message:'Em modo solo, vá à praça da Vila ou à região onde deixou a caminhonete.'};
 const spots=[];
 if(area==='village')for(const z of [-3.5,-6,7,12])for(const x of [1.5,-1.5,0])spots.push([x,z,Math.PI]);
 else for(const r of [4,6,8])for(let i=0;i<12;i++){
  const t=i*Math.PI/6;spots.push([state.player.x+r*Math.sin(t),state.player.z+r*Math.cos(t),t]);
 }
 for(const [x,z,angle] of spots){
  const a={x,z,angle,area,lotId:area==='homestead'?state.homesteads?.selected:null};
  if(!inTruck&&Math.hypot(x-state.player.x,z-state.player.z)<2.7)continue;
  const field=horseCollision(x,z,true,true,false,null,true);
  if(!field.allows(chassis(a).map(p=>({...p,r:p.r+.16}))))continue;
  if(regions.active.portals.some(p=>Math.hypot(x-p.x,z-p.z)<3.2))continue;
  Object.assign(d,a);if(inTruck)Object.assign(state.player,{x,z,angle});
  stop();renderDirty=true;return {changed:true,message:(area==='village'?'Caminhonete na praça da Vila.':'Caminhonete resgatada por perto.')+' A carga foi preservada.'};
 }
 return {message:'Não há vaga livre. Tente de outro ponto da estrada.'};
}
const tractor=createTractor();scene.add(tractor.root);
attachTractor(tractor,()=>{renderDirty=true;renderer.shadowMap.needsUpdate=true}).catch(e=>console.warn('Usando trator clássico',e));
let driving=false,vehicleTravel=0,trailerWheelTravel=0,lastVehicleCargo=null,lastTrailerAttached=false;
let brakeHold=0,brakingVehicle=null;
function resetVehicleBrake(){brakeHold=0;brakingVehicle=null;}
function markVehicleBrake(){brakeHold=.48;brakingVehicle=inTruck?'pickup':'tractor';renderDirty=true;}
function tractorData(){const previous=state.tractor;if(!previous||typeof previous!=='object'||Array.isArray(previous))state.tractor={};const d=state.tractor;if(!Number.isFinite(d.x))d.x=11.6;if(!Number.isFinite(d.z))d.z=4.7;if(!Number.isFinite(d.angle))d.angle=Math.PI;if(typeof d.area!=='string')d.area='farm';d.cutter=d.cutter===true;d.trailer=d.trailer===true;return d}
tractorData();const transportedHerd=createTransportDisplay(state);scene.add(transportedHerd.root);
function nearTractor(){return vehicleAccess(state,regions?.active.id||'farm',{driving}).nearDriver}
function tractorAtBarnEntrance(){return vehicleAccess(state,regions?.active.id||'farm',{driving}).barnService}
// Doorways must remain clear before an on-foot player can enter a building.
function canUsePortal(point){
 if(!point||typeof point.to!=='string')return false;
 if(!isIndoorArea(point.to))return true;
 if(driving||horseRiding)return false;
 const d=tractorData(),area=regions?.active.id||'farm',sameLot=area!=='homestead'||d.lotId===state.homesteads?.selected;
 if(d.area!==area||!sameLot)return true;
 if(Math.hypot(d.x-point.x,d.z-point.z)<=3.2)return false;
 if(d.trailer&&Number.isFinite(d.trailerX)&&Number.isFinite(d.trailerZ)&&Math.hypot(d.trailerX-point.x,d.trailerZ-point.z)<=2.3)return false;
 return true;
}
function canEnterArea(id){if(horseHop)return false;if((driving||horseRiding)&&isIndoorArea(id))return false;const portal=regions?.active.portals?.find(p=>p.to===id);return !portal||canUsePortal(portal)}
function clearDismountPoint(x,z){return !playerBlocked(x,z,false,true)&&!(regions?.active.portals||[]).some(p=>Math.hypot(x-p.x,z-p.z)<(p.autoRadius??Math.min(.85,p.radius??1.4))+.55)}

function refreshVehicle(){updateTractor(0);renderDirty=true;renderer.shadowMap.needsUpdate=true}
const saddleRotation=new T.Quaternion(),saddleAxis=new T.Vector3(1,0,0);
let saddleArc=null,emote=null,lookAhead=0;
function signal(kind){
 emote={kind,time:0};renderDirty=true;
}
function beginSaddleArc(up){
 saddleArc={up,wagon:horseCart.attached,start:farmer.position.clone(),area:regions.active.id,time:0};
}
function toggleHorse(){
  const h=economyState(state).horse;
  if(horseRiding){
   if(horseHop)return {changed:false,message:'Espere o cavalo pousar para desmontar.'};
   const p=horseCart.driverPose;
   for(const distance of [1.55,2.15,2.8])for(const side of [-1,1]){
    const x=p.x+Math.cos(p.angle)*side*distance,z=p.z-Math.sin(p.angle)*side*distance;
    if(!clearDismountPoint(x,z))continue;
    beginSaddleArc(false);horseRiding=false;state.player.x=x;state.player.z=z;stop();renderDirty=true;
    return {changed:true,message:'Você desmontou.'};
   }
   return {changed:false,message:'Estacione em um espaço livre para descer.'};
  }
  if(driving||hop||stumpSelection||state.held||state.carryingHay||!h.owned||h.area!==regions.active.id||Math.min(Math.hypot(h.x-state.player.x,h.z-state.player.z),Math.hypot(horseCart.driverPose.x-state.player.x,horseCart.driverPose.z-state.player.z))>3)return {changed:false,message:'Aproxime-se do cavalo com as mãos livres.'};
  if(networkRole==='guest')return {changed:false,message:'O dono da fazenda conduz o cavalo nesta versão.'};
  beginSaddleArc(true);horseRecall.stop();horseRiding=true;state.player.x=h.x;state.player.z=h.z;state.player.angle=h.angle;stop();
  return {changed:true,message:'X acopla ou desacopla a carroça. Y desmonta.'};
 }
 function toggleHorseCart(){
  if(horseHop)return {changed:false,message:'Espere o cavalo pousar.'};
  if(driving||networkRole==='guest')return {changed:false,message:'Estacione o trator e use o cavalo da sua fazenda.'};
  const h=economyState(state).horse,collisions=horseCollision(h.x,h.z,false);
  if(!horseCart.attached&&cartCondition(state)<=0)return {changed:false,message:'Carroça quebrada. Fale com o mecânico na oficina.'};
  const result=horseCart.toggle(regions.active.id,horseRiding,(after,before)=>collisions.allows(after,before));
  if(result.changed){horseRecall.stop();stop();renderDirty=true;renderer.shadowMap.needsUpdate=true}
  return result;
 }
 const horseRecall=createHorseRecall(), recallFootprint=p=>horseFootprint(p,OWNED_HORSE_SCALE);
 const horseDrink=createHorseDrink(),horseDrinkVisual=createHorseDrinkVisual(scene,horseCart.head);
 function updateHorseDrink(dt,horse,area,recall){
  const water=area==='farm'?regions.active.colliders.find(c=>c.farmObject==='horseWater'):null;
  return horseDrink.update(dt,horse,{water,player:state.player,footprint:recallFootprint,
   fieldAt:(x,z)=>horseCollision(x,z,true,false,true,water),
   eligible:!!water&&horse.owned&&horse.area===area&&!horseRiding&&!horseCart.attached&&!horseRecall.active&&!recall&&networkRole!=='guest'});
 }
 function recallField(x,z){return horseCollision(x,z,true,false,true)}
 function planRecall(h){
  return planHorseRecall(h,state.player,recallField,recallFootprint,regions.active.portals);
 }
 function callHorse(){
  const area=regions.active.id,h=economyState(state).horse,player=state.player,name=h.name||'Canela';
  if(!h.owned||networkRole==='guest'||horseRiding)return {changed:false};
  if(regions.indoors)return {changed:false,outside:true};
  if(h.area!==area)return {changed:false,otherArea:true,name};
  horseDrink.stop(14);
  if(horseRecall.active)return {changed:true,name};
  const field=recallField(h.x,h.z);
  if(Math.hypot(h.x-player.x,h.z-player.z)<2.28&&field.allows(recallFootprint(h),[])&&
     [0.2,0.4,0.6,0.8].every(a=>field.allows([{x:player.x+(h.x-player.x)*a,z:player.z+(h.z-player.z)*a,r:.18}],[])))
   return {changed:false,near:true,name};
  const route=planRecall(h);
  if(!route.path)return {changed:false,space:!route.space,blocked:route.space,name};
  horseCart.parkForRecall(h);
  horseRecall.start(route.path,area,player);
  renderDirty=true;
  return {changed:true,name};
 }
 function toggleTractor(){if(inTruck)return togglePickup();if(horseRiding)return {changed:false,message:'Desça da carroça primeiro.'};if(stumpSelection)return {changed:false,message:'Coloque ou devolva o toco antes de usar o trator.'};if(hop)return{changed:false,message:'Espere terminar o pulinho antes de usar o trator.'};const d=tractorData();if(driving){const candidates=[[-1.25,0],[1.25,0],[0,1.6],[0,-1.6],[-2,0],[2,0],[0,2.4],[0,-2.4]];let point=null;for(const [x,z]of candidates){const a=d.angle,p=[d.x+x*Math.cos(a)+z*Math.sin(a),d.z-x*Math.sin(a)+z*Math.cos(a)];if(clearDismountPoint(p[0],p[1])){point=p;break}}if(!point)return {changed:false,message:'Afaste o trator das portas e estacione em um espaço livre para descer.'};driving=false;resetVehicleBrake();state.player.x=point[0];state.player.z=point[1];stop();renderDirty=true;renderer.shadowMap.needsUpdate=true;return {changed:true,message:'Você desceu do trator. Aproxime-se e use X para dirigir.'}}
if(!nearTractor())return {changed:false,message:'Aproxime-se do trator estacionado na fazenda.'};if(tractorCondition(state)<=0)return {changed:false,message:'Trator quebrado. Fale com o mecânico na oficina.'};if(state.held||state.carryingHay)return {changed:false,message:'Guarde o que está nas mãos antes de subir no trator.'};if(vehiclePermission()===false)return {changed:false,message:'O outro jogador está usando o trator. Espere ele descer.'};driving=true;state.player.x=d.x;state.player.z=d.z;state.player.angle=d.angle;actionTime=0;stop();resetVehicleBrake();renderDirty=true;renderer.shadowMap.needsUpdate=true;return {changed:true,message:'No trator! Direcional dirige · X liga/desliga a roçadeira · Y desce.'}}
function vehicleAction(){if(inTruck)return {message:"Estacione a caminhonete primeiro."};const d=tractorData();if(!driving)return {changed:false,message:'Entre no trator para usar a roçadeira.'};if(d.trailer&&!d.cutter)return {changed:false,message:'Desacople a carretinha para ligar a roçadeira.'};if(!d.cutter&&tractorCondition(state)<=0)return {changed:false,message:'A roçadeira precisa de revisão na oficina.'};d.cutter=!d.cutter;renderDirty=true;return {changed:true,message:d.cutter?'Roçadeira ligada. Passe sobre as ervas; pedras e galhos precisam de ferramentas.':'Roçadeira desligada.'}}
function toggleTrailer(){if(inTruck)return {message:"Estacione a caminhonete primeiro."};const d=tractorData();if(!driving&&!nearTractor()&&!tractorAtBarnEntrance())return {changed:false,message:regions?.active.id==='barn'?'Estacione o trator perto do portão do celeiro para usar a carretinha por aqui.':'Aproxime-se do trator para acoplar a carretinha.'};if(d.cargo)return {changed:false,message:'Desembarque o animal no celeiro ou no pasto antes de desacoplar.'};updateTractor(0);d.trailer=!d.trailer;if(d.trailer)d.cutter=false;refreshVehicle();return {changed:true,message:d.trailer?'Carretinha acoplada. Agora escolha um animal para embarcar.':'Carretinha desacoplada e estacionada.'}}
// Samples can belong to another root for several frames at a crossing.
function seatChassis(root,area,x,z,yaw,front,rear,halfTrack,hitch=null){
 const origin=districts[area];
 function sample(u,v){
  if(!origin)return terrainHeight(area,u,v);
  const X=u+origin[0],Z=v+origin[1],id=locate(X,Z),[a,b]=districts[id];
  return terrainHeight(id,X-a,Z-b)+districtDatum(id)-districtDatum(area)+tyreSurface(X,Z);
 }
 const {y,pitch,roll}=supportPose(sample,x,z,yaw,front,rear,halfTrack,hitch);
 root.position.set(x,y,z);root.rotation.set(pitch,yaw,roll,'YXZ');
}
function updateTractor(distance){
 const p=truck(state);
 pickup.root.visible=parkedHere();
 if(pickup.root.visible){
  seatChassis(pickup.root,p.area,p.x,p.z,p.angle,1.34,-1.28,.68);
  pickup.update({...p,sheared:p.animal?woolDaysRemaining(state,p.animal)>0:false},inTruck?distance*Math.sign(velocity.x*Math.sin(p.angle)+velocity.z*Math.cos(p.angle)):0,inTruck?steer:0);
 }
 if(inTruck)distance=0;
 const d=tractorData();if(driving&&!inTruck){d.x=state.player.x;d.z=state.player.z;d.angle=state.player.angle;d.area=regions?.active.id||'farm';d.lotId=d.area==='homestead'?state.homesteads?.selected:null}tractor.root.visible=d.area===(regions?.active.id||'farm')&&(d.area!=='homestead'||d.lotId===state.homesteads?.selected);if(tractor.root.visible)seatChassis(tractor.root,d.area,d.x,d.z,d.angle,.945,-.62,[.515,.596]);
 if(tractor.trailer.parent!==scene)scene.add(tractor.trailer);let trailerDistance=0;if(d.trailer){const reset=!lastTrailerAttached||d.trailerArea!==d.area||d.trailerLot!==d.lotId,p=solveTrailer(d,{x:d.trailerX,z:d.trailerZ,angle:d.trailerAngle},reset);d.trailerX=p.x;d.trailerZ=p.z;d.trailerAngle=p.angle;d.trailerArea=d.area;d.trailerLot=d.lotId;trailerDistance=(reset?0:trailerWheelTravel)+(p.wheelTravel||0);tractor.trailer.visible=tractor.root.visible}else{if(!Number.isFinite(d.trailerX))d.trailerX=11.6;if(!Number.isFinite(d.trailerZ))d.trailerZ=7.8;if(!Number.isFinite(d.trailerAngle))d.trailerAngle=Math.PI;tractor.trailer.visible=(d.trailerArea||'farm')===(regions?.active.id||'farm')&&(d.trailerArea!=='homestead'||d.trailerLot===state.homesteads?.selected)}trailerWheelTravel=0;if(tractor.trailer.visible){
 const hitch=d.trailer?tractor.root.position.y+1.23*Math.sin(tractor.root.rotation.x):null;
 seatChassis(tractor.trailer,d.trailer?d.area:d.trailerArea,d.trailerX,d.trailerZ,d.trailerAngle,.15,-.25,.74,hitch);
}lastTrailerAttached=d.trailer;const rolling=driving&&!inTruck?distance*Math.sign(velocity.x*Math.sin(d.angle)+velocity.z*Math.cos(d.angle)):0;
 tractor.animate(rolling,d.cutter,trailerDistance);
 tractor.v2?.drive(rolling,driving&&!inTruck?steer:0);if(networkRole!=='guest'&&tractor.root.visible&&(driving&&!inTruck||state.coopDriver))activityArt.controls.crush(d.x,d.z,d.angle);
 const animal=ANIMALS.find(a=>a.id===d.cargo),sheared=animal?.species==='sheep'&&woolDaysRemaining(state,d.cargo)>0,cargoStamp=(d.cargo||'')+(sheared?':tosada':'');if(lastVehicleCargo!==cargoStamp){tractor.setCargo(animal?{...animal,sheared}:(d.cargo?{species:'cow'}:null));lastVehicleCargo=cargoStamp}if(driving&&!inTruck&&d.cutter&&!d.trailer&&regions?.isFarm&&distance>0&&tractorCondition(state)>0){
  const offset=1.23-tractor.cutter.position.z;
  if(livingVerges.cut(d.x-offset*Math.sin(d.angle),d.z-offset*Math.cos(d.angle),.94))renderDirty=true;
 }
 if(driving&&!inTruck&&d.cutter&&state.season===3)clearSnow(state,d.x,d.z,1.6);if(driving&&!inTruck&&d.cutter&&(regions?.isFarm||regions?.active.id==='homestead')){let changed=false;const field=fieldForState(state);nearPlots(state.plots,field,d.x,d.z,1.18,(p,x,z)=>{if(p.obstacle==='weed'&&Math.hypot(x-d.x,z-d.z)<1.18){p.obstacle=null;markTractorWork(state);changed=true}return false});if(changed){if(tractorCondition(state)<=0)d.cutter=false;rebuild()}}}
function nearPlots(plots,field,x,z,reach,test){if(field===MAIN_FIELD&&(!plantingMask||plantingMaskSignature!==layoutSignature)){plantingMask=Array.from({length:MAIN_FIELD.cols*MAIN_FIELD.rows},(_,i)=>isPlantablePlot({x:i%MAIN_FIELD.cols,z:Math.floor(i/MAIN_FIELD.cols)},MAIN_FIELD,state));plantingMaskSignature=layoutSignature}const minCol=Math.max(0,Math.ceil((x-reach-field.x)/TILE)),maxCol=Math.min(field.cols-1,Math.floor((x+reach-field.x)/TILE)),minRow=Math.max(0,Math.ceil((z-reach-field.z)/TILE)),maxRow=Math.min(field.rows-1,Math.floor((z+reach-field.z)/TILE));for(let row=minRow;row<=maxRow;row++)for(let col=minCol;col<=maxCol;col++){const p=plots[row*field.cols+col];if(p&&(field===MAIN_FIELD?plantingMask[row*field.cols+col]:true)&&test(p,field.x+col*TILE,field.z+row*TILE))return true}return false}
function blocked(x,z,ignoreJumpable=false,onFoot=false){for(const c of activityArt.colliders)if(!((driving||horseRiding)&&!onFoot&&c.kind==='snow')&&colliderContains(c,x,z,(driving||horseRiding)&&!onFoot?.6:.23))return true;for(const c of transportedHerd.colliders||[])if(colliderContains(c,x,z,(driving||horseRiding)&&!onFoot?.6:.23))return true;if(regions){if(!regions.fits(regions.active,x,z,ignoreJumpable))return true;if((driving||horseRiding)&&!onFoot){const b=regions.active.bounds;if(x<b[0]+.6||x>b[1]-.6||z<b[2]+.6||z>b[3]-.6)return true;for(const c of regions.active.colliders){if(ignoreJumpable&&c.jumpable===true)continue;if(colliderContains(c,x,z,.6))return true}}if(!regions.isFarm&&regions.active.id!=='homestead')return false}else{if(x<MAIN_FARM_BOUNDS[0]||x>MAIN_FARM_BOUNDS[1]||z<MAIN_FARM_BOUNDS[2]||z>MAIN_FARM_BOUNDS[3])return true;for(const c of colliders){if(ignoreJumpable&&c.jumpable===true)continue;if(colliderContains(c,x,z,(driving||horseRiding)&&!onFoot?.6:.23))return true}}const field=fieldForState(state);const mounted=(driving||horseRiding)&&!onFoot,flags={mounted,cutting:mounted&&tractorData().cutter};return nearPlots(state.plots,field,x,z,.44,(p,px,pz)=>cropBlocksPassage(p,x-px,z-pz,flags))}
// Vehicle footprints belong to the avatar; the dog keeps its own boarding route.
function playerBlocked(x,z,ignoreJumpable=false,onFoot=false){if((!inTruck||onFoot)&&parkedHere()&&colliderContains(parkedBox(),x,z,.23))return true;if((!horseRiding||onFoot)&&horseCart.colliders(regions?.active.id||'farm').some(c=>colliderContains(c,x,z,driving&&!onFoot?.6:.23)))return true;if(blocked(x,z,ignoreJumpable,onFoot))return true;const d=tractorData(),area=regions?.active.id||'farm',lot=state.homesteads?.selected;if((!driving||inTruck||onFoot)&&d.area===area&&(area!=='homestead'||d.lotId===lot)&&colliderContains({x:d.x,z:d.z,w:1.50,d:2.56,angle:d.angle},x,z))return true;const cartArea=d.trailer?d.area:d.trailerArea||'farm',cartLot=d.trailer?d.lotId:d.trailerLot;if((!driving||inTruck||onFoot||!d.trailer)&&cartArea===area&&(area!=='homestead'||cartLot===lot)&&Number.isFinite(d.trailerX)&&Number.isFinite(d.trailerZ)&&colliderContains({x:d.trailerX,z:d.trailerZ,w:1.60,d:1.92,angle:d.trailerAngle},x,z,driving&&!onFoot?.6:.23))return true;return false}
function resetHop(){hop=null;jumpHeight=0;hopCooldown=.12}
function safeHopGround(plan){const first=plan.progress<.5?0:1;for(const u of[first,1-first]){const p=hopPosition(plan,u);if(!playerBlocked(p.x,p.z))return p}for(let i=1;i<10;i++){const p=hopPosition(plan,i/10);if(!playerBlocked(p.x,p.z))return p}for(let r=.35;r<=2.8;r+=.35)for(let i=0;i<20;i++){const a=i*Math.PI/10,x=plan.x+Math.sin(a)*r,z=plan.z+Math.cos(a)*r;if(!playerBlocked(x,z))return{x,z}}const b=regions?.active.bounds||[...MAIN_FARM_BOUNDS];for(let z=b[2]+.35;z<b[3]-.3;z+=.45)for(let x=b[0]+.35;x<b[1]-.3;x+=.45)if(!playerBlocked(x,z))return{x,z};return null}
function recoverHop(plan){const p=safeHopGround(plan);resetHop();velocity.set(0,0,0);speed=0;if(p){state.player.x=p.x;state.player.z=p.z}else if(regions){regions.travel('farm',undefined,true)}renderDirty=true;renderer.shadowMap.needsUpdate=true;return true}
function advanceHop(dt){const plan=hop,oldX=state.player.x,oldZ=state.player.z,next=Math.min(1,plan.progress+dt/plan.duration),p=hopPosition(plan,next);if(playerBlocked(p.x,p.z,true)||next===1&&playerBlocked(p.x,p.z)){recoverHop(plan);return false}plan.progress=next;state.player.x=p.x;state.player.z=p.z;state.player.angle=plan.angle;jumpHeight=p.height;const moved=Math.hypot(p.x-oldX,p.z-oldZ);speed=moved/dt;travel+=moved;gait+=moved/1.52*Math.PI*2;renderDirty=true;if(next===1){hop=null;jumpHeight=0;hopCooldown=.18;velocity.set(Math.sin(plan.angle)*Math.min(4.6,speed),0,Math.cos(plan.angle)*Math.min(4.6,speed))}return moved>1e-6}
function safePlayer(){if(horseHop){const p=horseHopPose(horseHop,0);return {...state.player,x:p.x,z:p.z,angle:p.angle}}if(!hop)return{...state.player};const p=safeHopGround(hop);return{...state.player,x:p?.x??hop.x,z:p?.z??hop.z,angle:hop.angle}}
function trackArea(){return (regions?.active.id||'farm')+':'+(regions?.active.lotId||'')}
function trackGround(x,z){const region=regions?.active;if(!region||region.indoors||!['farm','homestead'].includes(region.id)||!regions.fits(region,x,z))return null;const field=fieldForState(state),col=Math.round((x-field.x)/TILE),row=Math.round((z-field.z)/TILE);if(col>=0&&col<field.cols&&row>=0&&row<field.rows){const p=state.plots[row*field.cols+col];if(p?.crop||p?.obstacle||!isPlantablePlot(p,field,state))return null;return 'soil'}return 'grass'}
function trackGroundHeight(x,z){const field=fieldForState(state),col=Math.round((x-field.x)/TILE),row=Math.round((z-field.z)/TILE);if(col>=0&&col<field.cols&&row>=0&&row<field.rows){const p=state.plots[row*field.cols+col],xx=x-(field.x+col*TILE),zz=z-(field.z+row*TILE);if(p?.tilled){const edge=Math.max(0,1-Math.pow(Math.abs(xx)/.59,8))*Math.max(0,1-Math.pow(Math.abs(zz)/.59,8));return .034+edge*(.064+.019*Math.cos(xx*Math.PI*7)+.012*Math.sin(zz*14+xx*9))}}const main=field.cols===MAIN_FIELD.cols&&field.rows===MAIN_FIELD.rows,xx=x-(main?soilCenterX:.875),zz=z-(main?soilCenterZ:3.875);return Math.abs(xx)<(main?soilWidth/2:8.4)&&Math.abs(zz)<(main?soilDepth/2:8.4)?.023+.012*Math.sin(xx*7.1+zz*8.3)+.009*Math.sin(zz*14.3-xx*7)+.009*Math.sin(xx*2.9-zz*3.7):.035}
function stop(){if(driving&&speed>.15)markVehicleBrake();velocity.set(0,0,0);speed=0;if(hop)recoverHop(hop)}
 // Test the horse and axle footprints with their own clearances.
 function horseCollision(x,z,includeParked=true,tractorMode=false,recalling=false,ignore=null,recovery=false){
  const area=regions.active.id,lot=state.homesteads?.selected,b=regions.active.bounds;
  const nearby=(c)=>Math.abs(c.x-x)<5+Math.max(c.r||0,c.w||0,c.d||0,c.rx||0,c.rz||0)
    &&Math.abs(c.z-z)<5+Math.max(c.r||0,c.w||0,c.d||0,c.rx||0,c.rz||0);
  const solids=regions.active.colliders.filter(c=>c!==ignore&&(tractorMode?!(c.jumpable&&c.height<=.50)&&!c.stumpId:!c.jumpable||c.height>.25||c.stumpId)&&nearby(c));
  if(tractorMode&&districts[area])regions.adjacentSolids(x,z,solids);
  for(const c of activityArt.colliders)if(c.kind!=='snow'&&nearby(c))solids.push(c);
  for(const c of transportedHerd.colliders||[])if(nearby(c))solids.push(c);
  const d=tractorData();
  if(!inTruck&&!recovery&&parkedHere(area))solids.push(parkedBox());
  if((!tractorMode||inTruck||recovery)&&d.area===area&&(area!=='homestead'||d.lotId===lot))solids.push({x:d.x,z:d.z,w:1.50,d:2.56,angle:d.angle});
  if((!tractorMode||inTruck||recovery||!d.trailer)&&(d.trailer?d.area:d.trailerArea||'farm')===area&&(area!=='homestead'||(d.trailer?d.lotId:d.trailerLot)===lot)&&Number.isFinite(d.trailerX))solids.push({x:d.trailerX,z:d.trailerZ,w:1.60,d:1.92,angle:d.trailerAngle});
  if(tractorMode)solids.push(...horseCart.colliders(area));
  if(!tractorMode&&includeParked&&(!horseCart.attached||recalling)){
   const parked=horseCart.colliders(area).filter(c=>c.kind==='horse-cart');
   solids.push(...parked);
  }
  if(area==='farm'||area==='homestead'){
   const field=fieldForState(state);
   nearPlots(state.plots,field,x,z,4.8,(p,px,pz)=>{
    if(p.obstacle&&p.obstacle!=='weed')solids.push({x:px,z:pz,w:.60,d:.60});
    return false;
   });
  }
  // The trailer tail extends 3.68 m behind the driver. A 3 m tile
  // margin creates a phantom wall when reversing over a seam.
  const bounds=tractorMode&&districts[area]&&area!=='valleyTrail'
   ?[b[0]-1.25,b[1]+1.25,b[2]-1.25,b[3]+1.25]:b;
  const field=collisionField(solids,bounds);
  if(!tractorMode&&area!=='valleyTrail')return field;
  return {...field,allows(points,...args){
   return trailSupports(area,points)&&field.allows(points,...args);
  }};
 }
 function resetHorseHop(recover=false){
  if(recover&&horseHop){
   const launch=horseHopPose(horseHop,0),landing=horseHopPose(horseHop,1);
   const order=horseHop.progress>.52?[landing,launch]:[launch,landing];
   const next=order.find(p=>horseCollision(p.x,p.z).allows(recallFootprint(p),[]))||launch;
   const pose={x:next.x,z:next.z,angle:next.angle};Object.assign(state.player,pose);
   horseCart.commit(economyState(state).horse,pose);velocity.set(0,0,0);
  }
  horseHop=null;horseJumpHeight=0;horseJumpCooldown=.30;
  renderDirty=true;renderer.shadowMap.needsUpdate=true;
 }
 function advanceHorseHop(dt){
  const plan=horseHop,next=Math.min(1,plan.progress+dt/plan.duration),p=horseHopPose(plan,next);
  const field=horseCollision(p.x,p.z,true,false,false,next===1?null:plan.obstacle);
  if(!field.allows(recallFootprint(p),[])||!horseHopClearsStump(plan,p,OWNED_HORSE_SCALE)){resetHorseHop(true);return false}
  const distance=Math.hypot(p.x-state.player.x,p.z-state.player.z);
  const pose={x:p.x,z:p.z,angle:p.angle};
  Object.assign(state.player,pose);horseCart.commit(economyState(state).horse,pose);
  plan.progress=next;horseJumpHeight=p.height;
  speed=distance/dt;travel+=distance;gait=(gait+distance/RUN_CYCLE_DISTANCE*Math.PI*2)%(Math.PI*2);
  renderDirty=true;renderer.shadowMap.needsUpdate=true;
  if(next===1){resetHorseHop();velocity.set(Math.sin(p.angle)*speed,0,Math.cos(p.angle)*speed)}
  regions.cross();return distance>1e-6;
 }
 function tryHorseHop(oldX,oldZ,angle,direction){
  if(!horseRiding||horseCart.attached||horseReverse||horseJumpCooldown>0||regions.indoors)return null;
  const stumps=regions.active.colliders.filter(c=>c.stumpId&&Math.abs(c.x-oldX)<3.6&&Math.abs(c.z-oldZ)<3.6);
  if(!stumps.length)return null;
  const fields=new Map();
  return planHorseHop({x:oldX,z:oldZ,angle},direction,stumps,{scale:OWNED_HORSE_SCALE,speed:Math.max(speed,direction.length()*.80),
   footprint:recallFootprint,available(points,before,ignore){
    if(!fields.has(ignore))fields.set(ignore,horseCollision(oldX,oldZ,true,false,false,ignore));
    return fields.get(ignore).allows(points,before);
   }});
 }
 function moveHorse(x,z,dx,dz,angle,oldAngle){
  moveMounted(x,z,dx,dz,angle,oldAngle,false);
 }
 function moveMounted(x,z,dx,dz,angle,oldAngle,tractorMode){
  const actor=tractorMode?(inTruck?truck(state):tractorData()):economyState(state).horse,turn=wrapAngle(angle-oldAngle);
  const steps=Math.min(16,Math.max(1,Math.ceil(Math.max(Math.hypot(dx,dz)/.12,Math.abs(turn)/.055))));
  let current={x,z,angle:oldAngle},cart=tractorMode?{x:actor.trailerX,z:actor.trailerZ,angle:actor.trailerAngle}:null;
  const footprint=(p,previous=cart)=>inTruck?chassis(p):tractorMode?tractorFootprint(p,actor.trailer?solveTrailer(p,previous):null):horseCart.samples(actor,p);
  for(let i=0;i<steps;i++){
   const field=horseCollision(current.x,current.z,true,tractorMode),start=footprint(current),a=current.angle+turn/steps,sx=dx/steps,sz=dz/steps;
   const target={x:current.x+sx,z:current.z+sz,angle:a},slide=field.slide(footprint(target),sx,sz);
   const candidates=[target,{x:current.x+slide[0],z:current.z+slide[1],angle:a},
    {x:current.x+sx,z:current.z,angle:a},{x:current.x,z:current.z+sz,angle:a},
    {x:current.x+sx,z:current.z+sz,angle:current.angle},{x:current.x,z:current.z,angle:a}];
   const next=tractorMode?candidates.find(p=>field.allows(footprint(p),start)):horseStep(current,sx,sz,turn/steps,footprint,field);
   if(!next)break;
   if(tractorMode){if(actor.trailer){cart=solveTrailer(next,cart);trailerWheelTravel+=cart.wheelTravel||0}Object.assign(actor,next)}else horseCart.commit(actor,next);
   current=next;
  }
  Object.assign(state.player,current);
  if(tractorMode&&actor.trailer&&cart){actor.trailerX=cart.x;actor.trailerZ=cart.z;actor.trailerAngle=cart.angle}
 }

function move(dx,dy,dt){
 if(bathing){stop();return false}
 if(hammockTime>0){stop();return false}if(dt<=0)return false;horseJumpCooldown=Math.max(0,horseJumpCooldown-dt);if(horseHop)return advanceHorseHop(dt);hopCooldown=Math.max(0,hopCooldown-dt);if(hop)return advanceHop(dt);if(actionTime>0){stop();return false}
 const oldX=state.player.x,oldZ=state.player.z,oldAngle=state.player.angle,previousSpeed=speed;
 brakeHold=Math.max(0,brakeHold-dt);
 const coopControls=regions?.active.id==='coop';desired.copy(coopControls?coopRight:right).multiplyScalar(dx).addScaledVector(coopControls?coopDown:down,dy);
 const strength=Math.min(1,desired.length()),active=strength>RUN_DEAD_ZONE;
 if(!active&&speed<.20)horseReverse=false;
 if(inTruck&&(active||speed>.01))pickup.latch();
 if(driving&&!active)steer*=Math.exp(-dt*7);
 if(active){desired.normalize();const angle=Math.atan2(desired.x,desired.z);if(driving){const raw=wrapAngle(angle-state.player.angle),reverse=Math.abs(raw)>2.35,delta=wrapAngle(angle+(reverse?Math.PI:0)-state.player.angle);steer=T.MathUtils.clamp(delta,-.49,.49);state.player.angle=wrapAngle(state.player.angle+T.MathUtils.clamp(delta,-dt*2.6,dt*2.6));desired.set(Math.sin(state.player.angle),0,Math.cos(state.player.angle)).multiplyScalar((inTruck?(reverse?-4:9.2):(reverse?-3.5:6.3)*(economyState(state).tractorTuned?1.1:1)*tractorEfficiency(state))*strength*(1-Math.min(.65,Math.abs(delta)*.22)))}else if(horseRiding){const command=horseDrive(state.player.angle,angle,dt,horseCart.attached);horseReverse=command.reverse;state.player.angle=command.angle;desired.set(Math.sin(command.angle),0,Math.cos(command.angle)).multiplyScalar((horseCart.attached?5.6*cartEfficiency(state):6.5)*rideBonus(state)*strength*command.factor);if(velocity.dot(desired)<0)velocity.set(0,0,0)}else{desired.multiplyScalar(playerRunSpeed(strength));state.player.angle=angle}}else desired.set(0,0,0);
 if(driving&&previousSpeed>.15&&(!active||velocity.dot(desired)<-.02))markVehicleBrake();
 if(active){const h0=terrainHeight(regions?.active.id,oldX,oldZ),h1=terrainHeight(regions?.active.id,oldX+desired.x*.1,oldZ+desired.z*.1);desired.multiplyScalar(1/(1+Math.max(0,h1-h0)*1.6))}
 // Exact exponential integration keeps acceleration consistent at 30, 60 and 120 fps.
 const rate=active?(driving?5:14):(driving?8:30),decay=Math.exp(-rate*dt);
 displacement.copy(desired).multiplyScalar(dt).addScaledVector(deltaVelocity.copy(velocity).sub(desired),(1-decay)/rate);
 velocity.lerp(desired,1-decay);
 if(!active&&velocity.length()<.025)velocity.set(0,0,0);
 if(active&&!driving&&!horseRiding&&!state.held&&!state.carryingHay&&!stumpSelection&&hopCooldown===0){const candidates=regions?.active.colliders||colliders,plan=planAutoHop(state.player,desired,candidates,playerBlocked);if(plan){hop=plan;hopCount++;velocity.set(0,0,0);return advanceHop(dt)}}const nx=oldX+displacement.x,nz=oldZ+displacement.z;
 if(horseRiding){
  const takeoff=active&&strength>.46?tryHorseHop(oldX,oldZ,state.player.angle,desired):null;
  if(takeoff){horseHop=takeoff;hopCount++;return advanceHorseHop(dt)}
  moveHorse(oldX,oldZ,displacement.x,displacement.z,state.player.angle,oldAngle);
  if(state.player.x===oldX)velocity.x=0;
  if(state.player.z===oldZ)velocity.z=0;
 }else if(driving){
  moveMounted(oldX,oldZ,displacement.x,displacement.z,state.player.angle,oldAngle,true);
  if(state.player.x===oldX)velocity.x=0;
  if(state.player.z===oldZ)velocity.z=0;
 }else{
  if(!playerBlocked(nx,oldZ))state.player.x=nx;else velocity.x=0;
  if(!playerBlocked(state.player.x,nz))state.player.z=nz;else velocity.z=0;
 }
 const distance=Math.hypot(state.player.x-oldX,state.player.z-oldZ);
 speed=distance/dt;travel+=distance;if(driving){vehicleTravel+=distance;if(previousSpeed>.2&&speed<previousSpeed-dt*1.2)markVehicleBrake();}
 gait=(gait+distance/RUN_CYCLE_DISTANCE*Math.PI*2)%(Math.PI*2);
 regions.cross();return distance>1e-6;
}
const shippingReaction=createShippingReaction(),trashReaction=createShippingReaction();
function trashBounce(){
 const box=regions.active.root.getObjectByName('kitchen-trash-bin');if(!box)return;
 trashReaction.start(box);
 const pos=box.getWorldPosition(new T.Vector3());pos.y+=.73;
 for(let i=0;i<10;i++){
  const a=i*2.399,spread=.45+rand(i+63)*.55,m=ball(scene,['#7d876b','#b8a580','#6a715e'][i%3],pos.x,pos.y,pos.z,.025+rand(i+28)*.023);
  particles.push({m,v:new T.Vector3(Math.cos(a)*spread,1.6+rand(i+70)*.85,Math.sin(a)*spread),life:.42});
 }
 renderDirty=true;
}
function shippingBounce(){const box=regions.isFarm?farmStructures.objects.get('shipping'):regions.active.root.getObjectByName('shipping-box');shippingReaction.start(box);renderDirty=true}
const strideGround=(x,z)=>terrainHeight(regions?.active.id,x,z);
let harvestScene=null;
const harvestPalm=new T.Vector3(),harvestCrop=new T.Vector3(),harvestGoal=new T.Vector3();
function startHarvest(plot){
 if(!plot||!CROPS[state.held]||!['farm','homestead'].includes(regions.active.id))return false;
 const field=fieldForState(state);
 return startCollection('crop',{x:field.x+plot.x*TILE,z:field.z+plot.z*TILE});
}
function startCollection(kind,point){
 if(harvestScene||actionTime>0||hop||driving||horseRiding||sleepScene||hammockTime>0)return false;
 const region=regions.active,profile=collectionProfile(kind),target=collectionTarget(state.player,point,kind);
 stop();actionTool='harvest';actionTime=profile.duration;
 const dx=target.x-state.player.x,dz=target.z-state.player.z;
 if(Math.hypot(dx,dz)>.12)state.player.angle=Math.atan2(dx,dz);
 if(kind==='egg')region.holdEggDuringReach?.(point?.data?.animalId);
 harvestScene={...target,kind,region,duration:profile.duration,item:state.held,hay:state.carryingHay,
  groundY:strideGround(target.x,target.z),grabbed:false};
 renderDirty=true;return true;
}
function finishHarvestVisual(complete=false){
 const pickup=harvestScene;if(!pickup)return;
 harvestScene=null;
 if(pickup.kind==='crop'&&!pickup.grabbed)rebuild();
 if(pickup.kind==='egg'){
  pickup.region.holdEggDuringReach?.(null);
  if(complete&&pickup.region.id==='barn'&&regions.active===pickup.region)
   regions.travel('barn',[state.player.x,state.player.z],true);
 }
}
function update(dt,moving){if(pickup.root.visible&&pickup.animate())renderDirty=true;const activityRevision=activityArt.controls.revision;activityArt.controls.update(dt,regions?.active.id,terrainHeight(regions?.active.id,state.player.x,state.player.z));if(activityRevision!==activityArt.controls.revision)renderDirty=true;refreshFarmLayout();const shippingMoved=shippingReaction.update(dt),trashMoved=trashReaction.update(dt);if(shippingMoved||trashMoved){renderDirty=true;renderer.shadowMap.needsUpdate=true}syncStumps();if(hammockTime>0){hammockTime=Math.max(0,hammockTime-dt);if(hammockTime===0){farmer.rotation.z=0;farmer.rotation.x=0;if(hammockExit){state.player.x=hammockExit.x;state.player.z=hammockExit.z}hammockExit=null;renderDirty=true}}if(dt===0&&!renderDirty&&lastHeld===state.held)return;t+=dt;pastureMotes?.update(t,state.minutes,state.weather,regions?.isFarm&&(state.season===0||state.season===1));alertTime=Math.max(0,alertTime-dt);alertSprite.visible=alertTime>0;if(alertTime>0){alertSprite.position.set(state.player.x,1.82+jumpHeight+Math.sin((1.45-alertTime)*5)*.035,state.player.z);const pop=Math.min(1,(1.45-alertTime)*9);alertSprite.scale.set(.32*pop,.48*pop,1);alertMaterial.opacity=Math.min(1,alertTime*4)}waterClock(t);regions?.update(dt,t);transportedHerd.update(networkRole==='guest'?0:dt,t,regions?.active.id);updateAnimalHeart(dt);equipment.visible=!driving&&!state.held&&!state.carryingHay&&(state.tool==='camera'||state.tool==='snowShovel'||state.tool==='milker'||state.tool==='shears'||state.tool==='brush'||!regions||regions.isFarm||regions.active.id==='homestead');pollen.visible=state.season===0||state.season===1;pollen.rotation.y=Math.sin(t*.05)*.025;pollen.position.y=Math.sin(t*.3)*.05;actionTime=Math.max(0,actionTime-dt);
 const activePickup=harvestScene&&actionTool==='harvest'&&state.held===harvestScene.item&&state.carryingHay===harvestScene.hay;
 const harvest=activePickup&&actionTime>0?harvestPose(1-actionTime/harvestScene.duration,harvestScene.kind):null;
 if(harvest?.grasped&&!harvestScene.grabbed){harvestScene.grabbed=true;
  if(harvestScene.kind==='crop')rebuild();
  if(harvestScene.kind==='egg')harvestScene.region.holdEggDuringReach?.(null);
 }
 if(harvestScene&&!harvest)finishHarvestVisual(activePickup&&actionTime===0);
 if(pendingEffect){pendingEffect.delay-=dt;if(pendingEffect.delay<=0){emitEffect(pendingEffect.type);pendingEffect=null}}updateTractor(vehicleTravel);const horseArea=regions?.active.id;if(horseRiding||networkRole==='guest')horseRecall.stop();const horse=economyState(state).horse,recall=horseRecall.update(dt,horse,state.player,horseArea,recallField,recallFootprint,()=>planRecall(horse));const drink=updateHorseDrink(dt,horse,horseArea,recall);if(recall?.moving||drink){renderDirty=true;if(recall?.moving||drink?.moving||drink?.lower>0)renderer.shadowMap.needsUpdate=true}horseCart.update(dt,horseArea,horseRiding,moving&&horseRiding,t,networkRole!=='guest',recall||drink,{jump:horseHop?.progress,height:horseJumpHeight,reverse:horseReverse,turn:horseRiding?T.MathUtils.clamp(Math.sin(horse.angle-horseCart.root.rotation.y)/Math.max(.001,dt)*.33,-1,1):0,pace:horseRiding?(horseReverse?1:horseCart.attached?2:1+2*T.MathUtils.smoothstep(speed,1,4)):undefined});horseDrinkVisual.update(drink,drink?.muzzle?terrainHeight('farm',drink.muzzle.x,drink.muzzle.z):0);vehicleTravel=0;wildlifeDefense.update(dt);const habitat={player:state.player,area:regions?.active.id,bounds:regions?.active.bounds,blocked,indoors:!!regions?.indoors};farmPets.update(dt,habitat);nightVisitors.update(dt,habitat);const visitor=nightVisitors.status;if(visitor.active&&!driving)companion.watchVisitor(nightVisitors.guardTarget(),visitorChase&&visitor.retreating);if(!visitor.active)visitorChase=false;if(visitor.alertSerial!==lastVisitorAlert){lastVisitorAlert=visitor.alertSerial;if(visitor.active)showAlert('danger')}if(!sleepScene)companion.update(dt,{player:state.player,area:regions?.active.id,driving,blocked,indoors:!!regions?.indoors,bounds:regions?.active.bounds,trailer:{attached:tractorData().trailer,empty:!tractorData().cargo,x:tractorData().trailerX,z:tractorData().trailerZ,angle:tractorData().trailerAngle,visible:tractor.trailer.visible}});if(sleepScene)companion.sleepPose(dt,sleepScene.stage,(x,z)=>interiorPoint(x,z,-3.8,1.1));else companion.root.position.y=companion.elevation+terrainHeight(regions?.active.id,companion.root.position.x,companion.root.position.z);tractorTracks.update(dt,{tractor:tractorData(),driving:driving&&!inTruck,area:trackArea(),indoors:!!regions?.indoors,season:state.season,groundAt:trackGround,heightAt:trackGroundHeight});farmer.position.set(state.player.x-(driving?Math.sin(state.player.angle)*(!inTruck&&tractor.v2?.62:.50):0),(driving&&!inTruck&&tractor.v2?.642:driving?.52:.05+jumpHeight)+terrainHeight(regions?.active.id,state.player.x,state.player.z),state.player.z-(driving?Math.cos(state.player.angle)*(!inTruck&&tractor.v2?.62:.50):0));playerShadow.position.set(state.player.x,.06+terrainHeight(regions?.active.id,state.player.x,state.player.z),state.player.z);playerShadow.scale.setScalar(.67*(1-jumpHeight*.22));playerShadow.material.opacity=.30*(1-jumpHeight*.35);if(!Number.isFinite(state.player.angle))state.player.angle=Number.isFinite(farmer.rotation.y)?farmer.rotation.y:Math.PI;if(!Number.isFinite(farmer.rotation.y))farmer.rotation.y=state.player.angle;const diff=wrapAngle(state.player.angle-farmer.rotation.y);farmer.rotation.y=wrapAngle(farmer.rotation.y+diff*(1-Math.exp(-dt*18)));motion+=(playerRunMotion(speed,moving)-motion)*(1-Math.exp(-dt*20));const runBlend=T.MathUtils.smoothstep(speed,1.45,3.6);const bounce=driving||horseRiding||hammockTime>0||hop?0:runSuspension(gait,runBlend,motion);
const blinkPhase=t%4.7,blink=blinkPhase>4.49?1-Math.sin((blinkPhase-4.49)/.21*Math.PI)*.94:1;for(const eye of eyes)eye.scale.y=.083*blink;farmer.userData.applyHeroBlink?.(blink);farmer.userData.applySmile?.(.18+.30*Math.pow(Math.max(0,Math.sin(t*.92+1.05)),2)+.46*motion);body.position.y=bounce-(farmer.userData.tonModelActive?.033:.0)*motion+Math.sin(t*2.1)*.005*(1-motion);body.rotation.x=(.039+.116*runBlend)*motion+Math.cos(gait*2+.21)*(.012+.010*runBlend)*motion;
const planted=!(driving||horseRiding||hammockTime||hop||sleepScene||actionTime>0);
body.rotation.y=planted?Math.sin(gait-.27)*(.043+runBlend*.020)*motion:0;
body.rotation.z=planted?Math.sin(gait-.30)*(.022+runBlend*.013)*motion:0;
head.rotation.z=Math.sin(gait)*.017*motion;
head.rotation.x=harvest?.head??0;
const aim=driving?steer*.44:moving&&!horseRiding?T.MathUtils.clamp(diff,-.31,.31):0;
lookAhead+=(aim-lookAhead)*(1-Math.exp(-dt*11));
head.rotation.y=lookAhead;
head.rotation.z-=lookAhead*.22;
body.position.z=harvest?.reach??0;
const actionProgress=harvest?0:1-actionTime/.72,hit=actionTime>0?Math.sin(Math.max(0,(actionProgress-.24)/.76)*Math.PI):0;
const stroke=actionTime>0&&!harvest&&!driving&&!horseRiding&&!state.held&&!state.carryingHay?fieldGesture(actionTool,actionProgress):null;
const carryingProduct=!!state.held||!!state.carryingHay;
 if(emote){
  emote.time+=dt;
  if(emote.time>.85||driving||horseRiding||moving||bathing||sleepScene)emote=null;
  else renderDirty=true;
 }
 const expressive=!(driving||horseRiding||carryingProduct||sleepScene||bathing||hop||hammockTime>0);
 const social=expressive&&(actionTime>0?socialMotion(actionTool,actionProgress):
   emote&&state.tool==='hand'?socialMotion(emote.kind,emote.time/.85):null);
 if(social){body.rotation.x=social.bow;head.rotation.z=social.roll}
 else if(expressive&&planted&&state.stamina<=8&&!moving){
  body.rotation.x+=.14+.032*Math.sin(4*t);head.rotation.x+=.14;
 }
body.scale.set(1+hit*.018,1-hit*.025,1+hit*.018);
if(harvest){
 body.position.y=harvest.drop;
 body.rotation.x=harvest.pitch;
 body.scale.set(harvest.scaleXZ,harvest.scaleY,harvest.scaleXZ);
}else if(actionTime>0&&(actionTool==='hand'||actionTool==='seed'))body.rotation.x=Math.sin(actionProgress*Math.PI)*.28;
if(stroke){body.rotation.x=stroke.pitch;body.scale.y-=.018*stroke.weight;}
for(let i=0;i<2;i++){const sample=sampleStride(gait+i*Math.PI,runBlend,motion,limbStride),{footZ,lift,toe}=sample;
 legs[i].rotation.y=legs[i].rotation.z=knees[i].rotation.y=knees[i].rotation.z=feet[i].rotation.y=feet[i].rotation.z=0;
 const tonMesh=farmer.userData.tonModelActive,L1=tonMesh?TON_REST.thigh:.22,L2=tonMesh?TON_REST.shin:.23;
 const fy=-(tonMesh?L1+L2-.006:.43)-bounce+lift,fz=footZ-.015,dist=Math.min(L1+L2-.001,Math.hypot(fy,fz));
 const bend=Math.acos(Math.max(-1,Math.min(1,(dist*dist-L1*L1-L2*L2)/(2*L1*L2))));
 const hip=Math.atan2(-fz,-fy)-Math.atan2(L2*Math.sin(bend),L1+L2*Math.cos(bend));
 legs[i].rotation.x=hip;knees[i].rotation.x=bend;feet[i].rotation.x=-hip-bend-body.rotation.x+toe*motion;
 let arm=sampleArmSwing(gait+i*Math.PI,runBlend,motion);
if(actionTime>0&&!harvest){if(actionTool==='water')arm=-.9*Math.sin(Math.min(1,actionProgress/.2)*Math.PI/2)*Math.min(1,(1-actionProgress)/.2);
else if(actionTool==='camera')arm=-1.48*Math.sin(Math.min(1,actionProgress/.20)*Math.PI/2)*Math.min(1,(1-actionProgress)/.20);
else if(actionTool==='hand'||actionTool==='seed')arm=-1.1*Math.sin(actionProgress*Math.PI);
else{const keys=actionKeys;let at=keys.findIndex(k=>k[0]>=actionProgress);at=Math.max(1,at);const a=keys[at-1],b=keys[at],t=(actionProgress-a[0])/(b[0]-a[0]);arm=a[1]+(b[1]-a[1])*t;if(i===0)arm*=.78;}}
const cropArm=i===1?-1.42:-.94;
 if(social)arm=i?social.right:social.left;
 if(stroke)arm=i===1?stroke.arm:stroke.other;
 arms[i].rotation.x=harvest
   ?T.MathUtils.lerp(i===1?-.12:-.23,cropArm,harvest.carry)
   :carryingProduct?cropArm:stumpSelection?-1.12:state.tool==='camera'?Math.min(-.82,arm):arm;
 const idleArm=!state.held&&!state.carryingHay&&actionTime<=0?1-T.MathUtils.smoothstep(motion,0,1):0;
 arms[i].rotation.z=(i===0?1:-1)*.054+(stroke?stroke.spread*(i===1?1:-.4):0)+(i===0?-.083:.036)*idleArm; if(hop){const tuck=Math.sin(hop.progress*Math.PI);legs[i].rotation.x=-.34*tuck;knees[i].rotation.x=.78*tuck;feet[i].rotation.x=-.44*tuck;arms[i].rotation.x=-.42*tuck;arms[i].rotation.z=(i===0?1:-1)*(.06+.14*tuck)}}
if(hammockTime>0){const pose=farmObject(state,'hammock');farmer.position.set(pose.x,.92,pose.z);farmer.rotation.set(0,pose.angle,-Math.PI/2);body.position.y=0;body.rotation.x=0;for(let i=0;i<2;i++){legs[i].rotation.x=-.10;knees[i].rotation.x=.22;feet[i].rotation.x=-.12;arms[i].rotation.x=-.65;arms[i].rotation.z=(i===0?1:-1)*.13}playerShadow.material.opacity=0;}else{farmer.rotation.z=0;farmer.rotation.x=0;}if(horseRiding){const h=economyState(state).horse,p=horseCart.driverPose;farmer.position.set(p.x,p.y+terrainHeight(h.area,p.x,p.z)+(horseCart.attached?0:SADDLE_RIDER_LIFT),p.z);farmer.rotation.y=p.angle;equipment.visible=false}if(driving){
 const rig=inTruck?pickup.root:tractor.root;
 const seat=inTruck?(pickup.cab?.seat??{x:.27,y:.41,z:.31}):tractor.v2?{x:0,y:.642,z:-.62}:{x:0,y:.52,z:-.50};
 farmer.position.copy(seat).applyQuaternion(rig.quaternion).add(rig.position);
 farmer.rotation.order='YXZ';farmer.quaternion.copy(rig.quaternion);equipment.visible=false;
}if(driving||horseRiding){body.position.y=0;const saddle=horseRiding&&!horseCart.attached,wagon=horseRiding&&horseCart.attached;body.rotation.x=saddle?(horseCart.driverPose.pitch||0)*.44+(moving&&!horseReverse ? .075 : 0):0;for(let i=0;i<2;i++){if(saddle)poseSaddleLeg(legs[i],knees[i],feet[i],i?1:-1);else if(driving&&!inTruck&&tractor.v2){legs[i].rotation.set(-1.13,0,(i?1:-1)*.34);knees[i].rotation.set(.54,0,0);feet[i].rotation.set(.59,0,0)}else{legs[i].rotation.set(-1.25,0,0);knees[i].rotation.set(1.45,0,0);feet[i].rotation.set(-.20,0,0);}arms[i].rotation.x=saddle?-.74+Math.sin(t*4+i*.24)*.065:wagon?-1.19+Math.sin(t*4+i*.28)*.025:-.95;arms[i].rotation.z=(i===0?1:-1)*(wagon?.17:-.07)}}
// Feed the sleep joints into the skinning pass, not the proxy after it.
if(saddleArc){
 const a=saddleArc;
 a.time+=dt;
 const u=Math.min(1,a.time/.46);
 if(u>=1||a.area!==regions.active.id||driving||a.up!==horseRiding||speed>.65)saddleArc=null;
 else {
  const along=T.MathUtils.smoothstep(u,0,1);
  const y=T.MathUtils.lerp(a.start.y,farmer.position.y,T.MathUtils.smoothstep(u,a.up?.15:0,a.up?1:.85));
  farmer.position.lerp(a.start,1-along);
  farmer.position.y=y+.11*Math.sin(u*Math.PI);
  const mount=a.up?u:1-u;
  if(!a.wagon){
   for(let i=0;i<2;i++){
    const side=i?1:-1;
    const seat=T.MathUtils.smoothstep(mount,i?.43:.18,1);
    poseSaddleLeg(legs[i],knees[i],feet[i],side);
    const flex=Math.sin(mount*Math.PI)*(i?.4:.89);
    const temp=saddleRotation;
    legs[i].quaternion.slerp(temp.setFromAxisAngle(saddleAxis,-flex),1-seat);
    knees[i].quaternion.slerp(temp.setFromAxisAngle(saddleAxis,flex),1-seat);
    feet[i].quaternion.slerp(temp.identity(),1-seat);
    arms[i].rotation.x=-1.22*Math.sin(mount*Math.PI)-.74*mount;
   }
  }
  body.rotation.x+=.22*Math.sin(u*Math.PI);
 }
}
flashlight.update({on:flashlightOn&&state.tool==='flashlight'&&!state.held&&!state.carryingHay&&!driving&&!horseRiding&&!sleepScene&&!hammockTime,x:state.player.x,z:state.player.z,angle:state.player.angle,minutes:state.minutes,area:regions?.active.id,indoors:regions?.indoors,height:strideGround});
const restPose=sleepScene&&regions?.active.id==='house'?poseForSleep():null;
 if(harvest&&harvestScene){
  harvestCrop.set(harvestScene.x,harvestScene.groundY+harvestScene.height,harvestScene.z);
  harvestGoal.set(.20,.79,.47);body.localToWorld(harvestGoal);
  harvestGoal.lerp(harvestCrop,1-harvest.targetLift);
 }
 syncTonPose?.(!restPose&&(!!state.held||state.tool!=='hand'),restPose?null:equipment,{time:t,dt,closedEyes:restPose?.eyes,motion:restPose||harvest?0:motion,gait,runBlend,seated:horseRiding&&!horseCart.attached,wheel:inTruck?pickup.cab?.hands():driving&&tractor.v2?.hands(),tractorGrip:driving&&(inTruck?!!pickup.cab:!!tractor.v2),reins:horseRiding&&horseCart.attached,suspended:driving||horseRiding||hammockTime>0||!!hop||!!sleepScene,carrying:!restPose&&(!!state.held||!!state.carryingHay),acting:!restPose&&actionTime>0,action:restPose?0:hit,worldYaw:farmer.rotation.y,groundSample:strideGround,
  hoe:stroke&&actionTool==="hoe"?Math.max(0,actionProgress):null,mounting:!!saddleArc,social,collection:harvestScene?.kind,stationary:harvest?.plant??0,harvest:!restPose&&harvest?{weight:harvest.reachWeight,goal:harvestGoal,curl:harvest.curl}:null});
// Rotate around the same grip used by syncTonPose, not the shoulder.
 equipment.rotation.set(0,0,0);equipment.scale.z=1;
 if(stroke&&actionTool===state.tool&&equipment.visible){
  const tilt=stroke.tilt;
  equipment.rotation.x=tilt;
  equipment.position.y+=.35*(Math.cos(tilt)-1)+.075*Math.sin(tilt);
  equipment.position.z+=.35*Math.sin(tilt)+.075*(1-Math.cos(tilt));
  if(actionTool==='hoe'&&handGripWorld){
   const w=T.MathUtils.smoothstep(actionProgress,.03,.18)*(1-T.MathUtils.smoothstep(actionProgress,.79,.98));
   equipment.parent.worldToLocal(handGripWorld(1,shaftGrip));
   equipment.parent.worldToLocal(handGripWorld(0,shaftEnd)).sub(shaftGrip);
   if(shaftEnd.lengthSq()>.0004){
    shaftQ.setFromUnitVectors(shaftAxis,shaftEnd.normalize());
    equipment.quaternion.slerp(shaftQ,w);
    equipment.scale.z=1+.46*w;
    equipment.position.copy(shaftGrip).sub(shaftEnd.set(0,-.35,.075*equipment.scale.z).applyQuaternion(equipment.quaternion));
   }
  }
 }
if(restPose){
 const quilt=regions.active.root.getObjectByName('fox-sleep-quilt');
 quilt?.userData.drape(restPose.cover,restPose.drape,restPose.settle,t,farmer);
 quilt?.parent.getObjectByName('fox-sleep-pillow')?.userData.press(restPose.press);
 quilt?.parent.getObjectByName('fox-bed-contact')?.userData.shade(restPose);
}
 const holdingReins=!saddleArc&&horseRiding&&horseCart.root.visible&&(horseCart.attached?horseCart.cart.visible:horseCart.canela.model?.userData.canela04);
 cartReins.update(holdingReins?horseCart.head:null,handGripWorld,horseCart.root.rotation.y,horseCart.attached?horseCart.cart.rotation.y:horseCart.root.rotation.y,t,dt,moving);
scarf.rotation.y=Math.sin(gait-.4)*.07*motion;tail.rotation.x=Math.sin(gait-.5)*.15*motion;
if(lastHeld!==state.held||lastHay!==state.carryingHay)heldModel();
 if(!restPose){
  carried.visible=!harvest||harvest.grasped;
  if(carryingProduct&&handGripWorld){
   handGripWorld(1,harvestPalm);
   body.worldToLocal(harvestPalm);
   carried.position.copy(harvestPalm);
   carried.position.y-=CROPS[state.held] ? .105 : .070;
   carried.position.z+=.035;
  }
 }
 const canAim=!driving&&!horseRiding&&(!regions||regions.isFarm||regions.active.id==='homestead');let p=canAim?frontTile(state):null;if(canAim&&!state.held&&!state.carryingHay&&state.tool==='hand')p=harvestTarget(state,p??null)||p;target.visible=border.visible=!!p;if(p){const field=fieldForState(state);target.position.x=border.position.x=field.x+p.x*TILE;target.position.z=border.position.z=field.z+p.z*TILE}for(let i=particles.length-1;i>=0;i--){const q=particles[i];q.life-=dt;q.v.y-=dt*3;q.m.position.addScaledVector(q.v,dt);q.m.scale.multiplyScalar(.97);if(q.life<0){scene.remove(q.m);particles.splice(i,1)}}if(Math.abs(zoomValue-zoomTarget)>.0001){zoomValue+=(zoomTarget-zoomValue)*(1-Math.exp(-dt*10));if(Math.abs(zoomValue-zoomTarget)<.001)zoomValue=zoomTarget;camera.zoom=zoomValue;camera.updateProjectionMatrix()}follow.lerp(playerTarget.set(state.player.x,0,state.player.z),1-Math.exp(-dt*8));const closeView=T.MathUtils.smoothstep(zoomValue,1,2.8);look.copy(follow);if(regions?.isFarm){const overview=1-T.MathUtils.smoothstep(zoomValue,.18,.65);look.lerp(playerTarget.set(2,0,0),overview)}look.y+=terrainHeight(regions?.active.id,state.player.x,state.player.z)+.2+.55*closeView;look.z-=.9*(1-closeView);const inCoop=regions?.active.id==='coop';
if(inCoop){const weight=.21*(1-.72*closeView);look.x*=1-weight;look.z=look.z*(1-weight)-2.9*weight;look.y+=(innerWidth<innerHeight?1.05:.63)*(1-closeView)}
if(!regions?.indoors){const low=regions?.isFarm?T.MathUtils.smoothstep(zoomValue,.94,2.95)*.94:T.MathUtils.smoothstep(zoomValue,1.48,2.87);dioramaOffset.copy(offset).lerp(portraitOffset,low);if(regions?.isFarm)dioramaOffset.multiplyScalar(1+4*(1-T.MathUtils.smoothstep(zoomValue,.24,.64)));look.y+=.39*low;}
if(restPose){
 const center=interiorPoint(-3.7,-2.17);
 const focus=restPose.focus;
 look.lerp(bedTarget.set(center.x,.95,center.z),focus);
 const width=camera.right-camera.left;
 const targetZoom=Math.min(viewHeight/4.25,width/4.45);
 const z=zoomValue+(targetZoom-zoomValue)*focus;
 if(Math.abs(z-camera.zoom)>.0001){camera.zoom=z;camera.updateProjectionMatrix()}
}
if(bathing&&bathing.start!==null){
 const pose=bathPose((performance.now()-bathing.start)/1000);
 if(pose.done||regions.active.id!=='mountain'||driving||horseRiding)cancelBath();
 else{
  farmer.visible=false;playerShadow.visible=false;equipment.visible=false;renderDirty=true;
  const at=swim.show(state.player,pose,t,dt),a=pose.amount;
  look.lerp(bedTarget.set(at.x,at.y+.85,at.z),a);
  dioramaOffset.lerp(bedTarget.set(4,4.6,14),a);
  camera.zoom=zoomValue+(Math.min(viewHeight/5,(camera.right-camera.left)/3.8)-zoomValue)*a;
  camera.updateProjectionMatrix();
 }
}
camera.position.copy(look).add(inCoop?coopOffset:regions?.indoors?offset:dioramaOffset);camera.lookAt(look);const evening=ruralDayPhase(state.minutes).night;seasonalScenery.clouds(t,evening,state.weather);sun.intensity=3.25;sun.color.set(state.weather==='rain'?'#e4e9d9':'#fff2df');ambient.intensity=state.weather==='rain'?1.25:1.18;ambient.color.set('#f5f2e8');scene.background.set('#a9b798');if(regions?.indoors){sun.intensity=1.55;sun.color.set("#ffe4b5");ambient.intensity=1.6;scene.background.set("#b8ac94");scene.fog.density=0}else scene.fog.density=regions?.isFarm&&zoomValue<.4?.005:.012;ambient.color.set('#f5f2e8');coopFill.visible=inCoop;coopRim.visible=inCoop;renderer.toneMappingExposure=inCoop?1.11:1.12;
updateCameraOcclusion(camera,farmer.position,{enabled:!restPose&&!bathing,wide:driving||horseRiding});
if(updateStaticOcclusion(scene,camera,farmer.position,dt,{enabled:!restPose&&!bathing,wide:driving||horseRiding})){renderDirty=true;renderer.shadowMap.needsUpdate=true;}
if(orchardFade.update(camera,state.player,dt,regions?.isFarm&&camera.zoom<=1.08)){renderDirty=true;renderer.shadowMap.needsUpdate=true;}
if(farmEntrance.updateArch(state.player.x,state.player.z,regions?.active.id==='farm')){renderDirty=true;renderer.shadowMap.needsUpdate=true;}
livingVerges.root.visible=!!regions?.isFarm&&state.season!==3;
const farmLight=regions?.isFarm?farmDaylight(state.minutes,state.weather):null;
if(inCoop){const c=coopDaylight(state.minutes,state.weather);sun.intensity=c.sun;sun.color.set('#ffe9cc');ambient.color.set('#f0e8da');ambient.intensity=c.fill;scene.background.set('#a38d77');renderer.toneMappingExposure=c.exposure;coopFill.intensity=c.window;coopRim.intensity=c.window*.87;regions.active.root.userData.coopReferenceLight?.(c);}
else if(farmLight){entranceGarden.visible=state.season!==3;ambient.intensity=lerpFarmFill(ambient.intensity,farmLight.fill,evening);ambient.color.set(state.weather==='rain'?'#dde7e9':'#e4efff');sun.intensity*=state.weather==='rain'?.44:1.07;sun.color.lerp(warmFarmSun,farmLight.amber);renderer.toneMappingExposure=farmLight.exposure;
 if(state.weather!=='rain'&&evening<.6){const artLight=(1-evening/.6);ambient.groundColor.set('#667657').lerp(courtBounce,.38*artLight);sun.color.lerp(courtKey,.18*artLight);}}
if(!farmLight||state.weather==='rain'||evening>=.6)ambient.groundColor.set('#667657');
farmEdgeLight.intensity=farmLight?.edge||0;
shadowElapsed+=dt;const shadowInterval=restPose?1/18:(moving||motion>.05||actionTime>0)?1/(touchShadows&&!inCoop?20:30):inCoop?.115:.5;
const shadowExtent=inCoop?7.7:14;
if(sun.shadow.camera.right!==shadowExtent){
 Object.assign(sun.shadow.camera,{left:-shadowExtent,right:shadowExtent,top:shadowExtent,bottom:-shadowExtent});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=inCoop?.029:.041;sun.shadow.radius=inCoop?3.2:2.7;renderer.shadowMap.needsUpdate=true;
}if(shadowElapsed>=shadowInterval){renderer.shadowMap.needsUpdate=true;shadowElapsed%=shadowInterval}if(renderer.shadowMap.needsUpdate){const texel=28/shadowSize,cx=Math.round(state.player.x/texel)*texel,cz=Math.round(state.player.z/texel)*texel;if(inCoop){sun.position.set(-1.5,11,-2.0);sun.target.position.set(.4,0,1.2)}else{sun.position.set(cx-10+(farmLight?.shadowReach||0)*26,19-(farmLight?.shadowReach||0)*14,cz+9-(farmLight?.shadowReach||0)*22);sun.target.position.set(cx,0,cz)}}seasonalScenery.setSeason(state.season);seasonalScenery.setIndoors(!!regions?.indoors);seasonalParticles.update(dt,{season:state.season,indoors:!!regions?.indoors,player:state.player});if(!regions?.indoors){scene.background.set(farmLight&&state.season<2?'#a9c6d1':seasonalSkies[state.season]);sun.color.lerp(seasonalSun[state.season],.25);ambient.groundColor.set(farmLight&&state.season<2?'#778e72':seasonalGround[state.season]);}else if(inCoop)ambient.groundColor.set('#a48b6d');else{const roomTone=paintedRoomLight(regions.active.id);ambient.color.set(roomTone.sky);ambient.groundColor.set(roomTone.bounce);ambient.intensity=roomTone.fill;sun.color.set(roomTone.key);sun.intensity=roomTone.keyIntensity;}
const ruralPhase=applyRuralLighting({minutes:state.minutes,weather:state.weather,indoors:!!regions?.indoors,sun,ambient,background:scene.background});
// Only the player's currently driven vehicle can illuminate. Parked lamps
// are unpowered, including their emissive lenses and residual brake hold.
const lampLevel=regions?.indoors?0:ruralPhase.lamps;
const lampNear=root=>root.visible&&Math.hypot(root.position.x-state.player.x,root.position.z-state.player.z)<19;
const tractorPowered=driving&&!inTruck&&tractor.root.visible;
const pickupPowered=driving&&inTruck&&pickup.root.visible;
tractor.v2?.lights(tractorPowered?lampLevel:0,tractorPowered&&lampNear(tractor.root),tractorPowered&&brakeHold>0&&brakingVehicle==='tractor'?1:0);
pickup.cab?.lights(pickupPowered?lampLevel:0,pickupPowered&&lampNear(pickup.root),pickupPowered&&brakeHold>0&&brakingVehicle==='pickup'?1:0);
if(!regions?.indoors)scene.fog.color.copy(scene.background);
ruralNight.update(dt,{phase:ruralPhase,regionRoot:regions?.isFarm?farmStructures.root:regions?.active.root,id:regions?.active.id,player:state.player,indoors:!!regions?.indoors,weather:state.weather,season:state.season,bounds:regions?.active.bounds,heightAt:(x,z)=>terrainHeight(regions?.active.id,x,z)});
ruralRain.update(dt,{area:regions?.active.id,center:look,bounds:regions?.active.bounds,heightAt:strideGround,indoors:!!regions?.indoors,weather:state.weather,season:state.season,viewSpan:Math.max(camera.right,camera.top)/camera.zoom});
updateGrassField(dt,ruralPhase);lens.render(scene,camera,inCoop);renderDirty=false}
let frameAverage=16.7,slowSeconds=0,fastSeconds=0,qualityCooldown=0;
function observeFrame(milliseconds){
 if(!Number.isFinite(milliseconds)||milliseconds<1)return;const seconds=Math.min(.25,milliseconds/1000),sample=Math.min(100,milliseconds);
 frameAverage+=(sample-frameAverage)*.08;qualityCooldown=Math.max(0,qualityCooldown-seconds);
 slowSeconds=frameAverage>27?slowSeconds+seconds:0;fastSeconds=frameAverage<18.5?fastSeconds+seconds:0;
 const ratio=renderer.getPixelRatio(),floor=Math.min(.8,maximumPixelRatio);
 if(!qualityCooldown&&slowSeconds>1.6&&ratio>floor+.01){renderer.setPixelRatio(Math.max(floor,Math.round((ratio-.15)*100)/100));slowSeconds=fastSeconds=0;qualityCooldown=5;renderDirty=true}
 else if(!qualityCooldown&&slowSeconds>2.1&&ratio<=floor+.01&&!lens.economy){lens.setEconomy(true);slowSeconds=fastSeconds=0;qualityCooldown=12;renderDirty=true}
 else if(!qualityCooldown&&fastSeconds>18&&lens.economy&&renderer.extensions.has('EXT_color_buffer_float')){lens.setEconomy(false);slowSeconds=fastSeconds=0;qualityCooldown=20;renderDirty=true}
 else if(!qualityCooldown&&fastSeconds>10&&ratio<maximumPixelRatio-.01){renderer.setPixelRatio(Math.min(maximumPixelRatio,Math.round((ratio+.1)*100)/100));slowSeconds=fastSeconds=0;qualityCooldown=10;renderDirty=true}
}

let grassActorsRegion=null,grassResidents=[];
const grassActorPosition=new T.Vector3();
function updateGrassField(dt,phase){
 const active=regions?.active,inside=!!regions?.indoors;
 if(!active||inside){updateGrassMotion({time:t,dt,area:active?.id,enabled:false});return}
 if(active!==grassActorsRegion){
  grassActorsRegion=active;grassResidents=[];
  active.root.traverse(o=>{if(o.userData?.residentModelBound)grassResidents.push(o)});
 }
 const player={x:state.player.x,z:state.player.z,radius:driving?1.45:horseRiding?1.02:.78,strength:driving?.95:horseRiding?.92:movingGrassStrength()};
 const candidates=[];
 function add(o,radius,strength){
  if(!o?.visible)return;
  o.getWorldPosition(grassActorPosition);const {x,z}=grassActorPosition;
  const d=Math.hypot(x-player.x,z-player.z);if(d<13)candidates.push({x,z,radius,strength,d});
 }
 add(companion.root,.47,.78);add(remoteFarmer.groundContact,.74,.9);
 if(!horseRiding)add(horseCart.root,.91,.84);
 for(const p of farmPets.soundTargets||[]){const d=Math.hypot(p.x-player.x,p.z-player.z);if(d<13)candidates.push({x:p.x,z:p.z,radius:.42,strength:.70,d});}
 for(const o of grassResidents)add(o,.65,.85);
 for(const p of transportedHerd.photoSubjects||[])if(['cow','sheep','chicken'].includes(p.speciesId))add(p.object,p.speciesId==='cow'?.78:.43,.72);
 candidates.sort((a,b)=>a.d-b.d);
 updateGrassMotion({time:t,dt,area:active.id,wind:state.weather==='rain'?1.48:1,sun:(1-(phase?.night??0))*(state.weather==='rain'?.10:1),origin:active.mapOrigin??districts[active.id]??[0,0],player,others:candidates.slice(0,3)});
}
function movingGrassStrength(){return .60+.40*Math.min(1,Math.abs(speed)/1.7)}

regions=createRegionManager({scene,state,bake,farmRoot:farmArt,farmColliders:colliders,canTravel:canEnterArea,
 vehicleSpawn(region,x,z,angle){
  if(!driving)return !parkedHere(region.id)||!colliderContains(parkedBox(),x,z,.23);
  if(!inTruck&&region.id!=='valleyTrail')return !parkedHere(region.id)||!colliderContains(parkedBox(),x,z,1.18);
  const pose={x,z,angle},cart=tractorData().trailer?solveTrailer(pose,{},true):null;
  const points=inTruck?chassis(pose):tractorFootprint(pose,cart);
  if(!inTruck&&parkedHere(region.id)&&!collisionField([parkedBox()],region.bounds).allows(points))return false;
  if(inTruck){
   const d=tractorData(),other=[];
   if(d.area===region.id)other.push({x:d.x,z:d.z,angle:d.angle,w:1.50,d:2.56});
   if((d.trailer?d.area:d.trailerArea||'farm')===region.id&&Number.isFinite(d.trailerX))other.push({x:d.trailerX,z:d.trailerZ,angle:d.trailerAngle,w:1.6,d:1.92});
   if(!collisionField(other,region.bounds).allows(points))return false;
  }
  return trailSupports(region.id,points)&&collisionField(region.colliders,region.bounds).allows(points);
 },
 onCache(region){seasonalScenery.bind(region.root,{filter:seasonalMesh})},
 onDiscard(region){releaseStaticOcclusion(region.root);seasonalScenery.release(region.root)},onLeave(previous){cancelBath();finishHarvestVisual();if(actionTool==='harvest')actionTime=0;if(horseHop)resetHorseHop(true);horseReverse=false;horseRecall.stop();horseDrink.stop();horseDrinkVisual.update(null);hammockTime=0;hammockExit=null;farmer.rotation.z=0;cancelStumpMove();wildlifeDefense.clear();if(!previous.mapOrigin){if(previous.id!=='farm')releaseStaticOcclusion(previous.root);seasonalScenery.release(previous.root)}},onChange(next,delta){if(horseRiding){const h=economyState(state).horse;h.area=next.id;h.x=state.player.x;h.z=state.player.z;h.angle=state.player.angle}resetHop();rememberHerdGround(next);setSeasonalArea(next);visitorChase=false;const habitat={player:state.player,area:next.id,bounds:next.bounds,blocked,indoors:next.indoors};farmPets.travel(habitat);nightVisitors.travel(habitat);companion.travel({player:state.player,area:next.id,blocked});tractorTracks.setArea(trackArea());transportedHerd.setBarnResidents?.(next.residentIds||[]);if(driving){if(next.indoors){if(!inTruck)tractorData().cutter=false;inTruck=driving=false}else{const d=inTruck?truck(state):tractorData();if(!delta&&d.trailer)lastTrailerAttached=false;
  if(delta&&d.trailer){
   d.trailerX+=delta.x;d.trailerZ+=delta.z;d.trailerArea=next.id;
  }
  d.area=next.id;d.lotId=next.id==='homestead'?state.homesteads?.selected:null;d.x=state.player.x;d.z=state.player.z;d.angle=state.player.angle}}plots.visible=cropShadows.visible=next.id==='farm'||next.id==='homestead';rebuild();if(delta){follow.x+=delta.x;follow.z+=delta.z}else{stop();follow.set(state.player.x,0,state.player.z)}farmer.rotation.y=state.player.angle;pendingEffect=null;actionTime=0;for(const q of particles)scene.remove(q.m);particles.length=0;renderDirty=true;renderer.shadowMap.needsUpdate=true;resize()}});companion.travel({player:state.player,area:regions.active.id,blocked});tractorTracks.setArea(trackArea());farmPets.travel({player:state.player,area:regions.active.id,bounds:regions.active.bounds,blocked,indoors:regions.active.indoors});nightVisitors.travel({player:state.player,area:regions.active.id,bounds:regions.active.bounds,blocked,indoors:regions.active.indoors});resize();
// Saves antigos podem ter sido gravados sob a cabine.
if(parkedHere()&&colliderContains(parkedBox(),state.player.x,state.player.z,.23)){
 const free=truckExit();if(free)Object.assign(state.player,free);
}
function refreshFarmLayout(){migrateFarmLayout(state);const signature=JSON.stringify(state.farmLayout);if(signature===layoutSignature)return false;layoutSignature=signature;if(regions?.isFarm)seasonalScenery.release(farmArt);for(let i=colliders.length-1;i>=0;i--)if(colliders[i].farmObject)colliders.splice(i,1);colliders.push(...farmStructures.refresh());syncFarmPaths();regions?.refreshFarmLayout?.();if(regions?.isFarm){rememberHerdGround(regions.active);setSeasonalArea(regions.active);if(blocked(state.player.x,state.player.z)){const gate=farmPoint(state,'house',0,4.3);state.player.x=gate.x;state.player.z=gate.z;follow.set(gate.x,0,gate.z)}}rebuild();renderDirty=true;renderer.shadowMap.needsUpdate=true;return true}
function restInHammock(duration=6){if(!regions?.isFarm||driving||state.held||state.carryingHay||stumpSelection||hammockTime>0)return false;const pose=farmObject(state,'hammock');if(Math.hypot(state.player.x-pose.x,state.player.z-pose.z)>4.5)return false;stop();hammockExit={x:state.player.x,z:state.player.z};hammockTime=Math.max(1,Math.min(10,Number(duration)||6));renderDirty=true;return true}
function rememberHerdGround(region){if(!['farm','homestead'].includes(region.id))return;const key=region.id==='farm'?'farm':'homestead:'+region.lotId;herdGrounds.set(key,{bounds:[...region.bounds],colliders:region.id==='farm'?region.colliders:region.colliders.map(c=>({...c,passages:c.passages?.map(p=>({...p}))}))})}
function herdGround(property){if(herdGrounds.has(property))return herdGrounds.get(property);const id=property?.split(':')[1],h=state.homesteads;if(!id||!h?.owned?.includes(id)||!h.lots?.[id]?.barn)return null;const copy={...state,homesteads:{...h,selected:id,owned:[...h.owned],lots:Object.fromEntries(Object.entries(h.lots).map(([key,value])=>[key,{...value}]))}};const region=buildHomestead(copy);rememberHerdGround(region);region.dispose();return herdGrounds.get(property)}

function stumpTarget(){const angle=Math.round(state.player.angle/(Math.PI/2))*Math.PI/2;return snapFarmStump(state,stumpSelection,state.player.x+Math.sin(angle)*1.35,state.player.z+Math.cos(angle)*1.35)}
function syncStumps(){
 if(stumpSelection){const p=state.farmStumps?.[stumpSelection];if(regions?.active.id!=='farm'||state.tool!=='hand'||state.held||state.carryingHay||!p||p.x!==expectedStumpPosition?.x||p.z!==expectedStumpPosition?.z)cancelStumpMove();}
 if(stumpSelection){const p=stumpTarget(),others=Object.entries(state.farmStumps).filter(([id])=>id!==stumpSelection),free=others.every(([,q])=>Math.hypot(p.x-q.x,p.z-q.z)>=1-1e-8)&&canPlaceStump(p.x,p.z,stumpSelection);stumpPreview.visible=true;stumpPreview.position.set(p.x,.22,p.z);stumpPreview.material.color.set(free?'#8fba78':'#c58979');renderDirty=true}else stumpPreview.visible=false;
 if(stumpArt.sync(stumpSelection)){renderDirty=true;renderer.shadowMap.needsUpdate=true;}
}
function beginStumpMove(id){
 if(regions?.active.id!=='farm'||driving||hop||state.tool!=='hand'||state.held||state.carryingHay)return {changed:false,message:'Deixe as mãos livres e aproxime-se de um toco da fazenda.'};
 const p=migrateFarmStumps(state)[id];if(!p||Math.hypot(p.x-state.player.x,p.z-state.player.z)>1.5)return {changed:false,message:'Aproxime-se do toco que quer mudar.'};
 cancelStumpMove();stumpSelection=id;expectedStumpPosition={...p};stumpGhost=stumpArt.carry(id);if(stumpGhost){stumpGhost.position.set(0,.59,.40);body.add(stumpGhost)}stop();syncStumps();return {changed:false,message:'Toco nas mãos. A prévia mostra o encaixe alinhado. X coloca; Y devolve.'};
}
function cancelStumpMove(){stumpPreview.visible=false;if(stumpGhost){body.remove(stumpGhost);stumpGhost=null}const had=!!stumpSelection;stumpSelection=null;expectedStumpPosition=null;if(had){stumpArt.sync();renderDirty=true;renderer.shadowMap.needsUpdate=true}return {changed:false,message:had?'Toco devolvido ao local original.':'Você está com as mãos livres.'}}
function canPlaceStump(x,z,id){
 if(horseCart.colliders('farm').some(c=>colliderContains(c,x,z,.27)))return false;
 const radius=.27,b=MAIN_FARM_BOUNDS;if(x<b[0]+.5||x>b[1]-.5||z<b[2]+.5||z>b[3]-.5)return false;
 for(const c of colliders)if(c.stumpId!==id&&colliderContains(c,x,z,radius))return false;
 for(const c of transportedHerd.colliders||[])if(colliderContains(c,x,z,radius))return false;
 if(nearPlots(state.homePlots||state.plots,MAIN_FIELD,x,z,.62+radius,(p,px,pz)=>!!(p.tilled||p.crop||p.obstacle)&&Math.abs(px-x)<.62+radius&&Math.abs(pz-z)<.62+radius))return false;
 const d=tractorData();if(d.area==='farm'&&colliderContains({x:d.x,z:d.z,w:1.50,d:2.56,angle:d.angle},x,z,radius))return false;
 const cartArea=d.trailer?d.area:d.trailerArea||'farm';if(cartArea==='farm'&&Number.isFinite(d.trailerX)&&Number.isFinite(d.trailerZ)&&colliderContains({x:d.trailerX,z:d.trailerZ,w:1.60,d:1.92,angle:d.trailerAngle},x,z,radius))return false;
 return Math.hypot(x-state.player.x,z-state.player.z)>.55;
}
function placeStump(){if(!stumpSelection)return {changed:false,message:'Pegue primeiro um toco com as mãos livres.'};if(regions?.active.id!=='farm'){cancelStumpMove();return {changed:false,message:'Coloque os tocos dentro da sua fazenda.'}}const p=stumpTarget(),r=moveFarmStump(state,stumpSelection,p.x,p.z,{expected:expectedStumpPosition,canPlace:canPlaceStump});if(r.changed){cancelStumpMove();syncStumps();rebuild()}return r}

function animalCanWalk(x,z,radius=.43,id,area,property){const key=property||propertyKey(state,area),ground=herdGround(key);if(!ground)return false;const b=ground.bounds;if(x<b[0]+radius||x>b[1]-radius||z<b[2]+radius||z>b[3]-radius)return false;for(const c of ground.colliders){const passableStump=c.jumpable===true&&c.height<=.50&&(c.kind==='low-stump'||['boundary-stump','natural-stump'].includes(c.label));if(!passableStump&&colliderContains(c,x,z,radius))return false;}const plots=key==='farm'?(state.homePlots||state.plots):state.homesteads?.lots?.[key.split(':')[1]]?.plots;if(!Array.isArray(plots))return false;const field=fieldForProperty(key),reach=.48+radius;if(nearPlots(plots,field,x,z,reach,(p,px,pz)=>!!(p.crop||p.obstacle)&&Math.abs(x-px)<reach&&Math.abs(z-pz)<reach))return false;if(!state.herdRoutes?.[id]&&area===regions?.active.id&&key===propertyKey(state,area)&&Math.hypot(x-state.player.x,z-state.player.z)<radius+.30)return false;return true}
transportedHerd.setWalkability?.(animalCanWalk);
const alertCanvas=document.createElement('canvas');alertCanvas.width=64;alertCanvas.height=96;const aq=alertCanvas.getContext('2d');aq.fillStyle='#f7e3ac';aq.beginPath();aq.roundRect(6,4,52,76,23);aq.fill();aq.strokeStyle='#9e7d4e';aq.lineWidth=3;aq.stroke();aq.fillStyle='#725735';aq.font='bold 61px Georgia';aq.textAlign='center';aq.fillText('!',32,65);const alertMap=new T.CanvasTexture(alertCanvas),alertMaterial=new T.SpriteMaterial({map:alertMap,transparent:true,depthTest:false,toneMapped:false}),alertSprite=new T.Sprite(alertMaterial);alertSprite.visible=false;alertSprite.renderOrder=25;scene.add(alertSprite);let alertTime=0;function showAlert(kind='bird'){alertTime=1.45;alertSprite.visible=true;alertMaterial.color.set(kind==='danger'?'#f2c7a4':'#fff4cf');renderDirty=true}
const heartCanvas=document.createElement('canvas');
heartCanvas.width=heartCanvas.height=64;
const heartInk=heartCanvas.getContext('2d');
heartInk.beginPath();heartInk.moveTo(32,54);
heartInk.bezierCurveTo(16,42,7,34,7,22);heartInk.bezierCurveTo(7,9,25,6,32,19);
heartInk.bezierCurveTo(39,6,57,9,57,22);heartInk.bezierCurveTo(57,34,48,42,32,54);
heartInk.closePath();heartInk.fillStyle='#df8096';heartInk.fill();
heartInk.strokeStyle='#f9d6d8';heartInk.lineWidth=3;heartInk.stroke();
const heartMap=new T.CanvasTexture(heartCanvas);
heartMap.colorSpace=T.SRGBColorSpace;
const animalHeart=new T.Sprite(new T.SpriteMaterial({map:heartMap,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
animalHeart.visible=false;animalHeart.renderOrder=26;scene.add(animalHeart);
let animalHeartTarget=null,animalHeartArea=null,animalHeartTime=0;
function showAnimalHeart(id){
 const subjects=[...(regions.active.photoSubjects||[]),...transportedHerd.photoSubjects];
 const subject=id==='horse'?{object:horseCart.root,speciesId:'horse'}:subjects.find(a=>(a.id==='barn-'+id||a.id==='pasture-'+id)&&a.object?.visible);
 if(!subject)return;
 animalHeartTarget=subject;animalHeartArea=regions.active;
 animalHeartTime=1.25;renderDirty=true;
}
function updateAnimalHeart(dt){
 if(!animalHeartTarget||animalHeartArea!==regions.active){animalHeart.visible=false;animalHeartTarget=null;return}
 animalHeartTime=Math.max(0,animalHeartTime-dt);
 animalHeart.visible=animalHeartTime>0&&animalHeartTarget.object.visible;
 if(!animalHeart.visible){animalHeartTarget=null;return}
 const age=1.25-animalHeartTime;
 animalHeartTarget.object.getWorldPosition(animalHeart.position);
 animalHeart.position.y+=(animalHeartTarget.speciesId==='horse'?2.5:animalHeartTarget.speciesId==='chicken'?.85:animalHeartTarget.speciesId==='sheep'?1.13*.8:1.56*.8)+age*.39;
 animalHeart.scale.setScalar(.40*Math.min(1,.45+age*5));
 animalHeart.material.opacity=Math.min(1,animalHeartTime*3.8);
}
const photographPosition=new T.Vector3(),photographClip=new T.Vector3(),photoCanvas=document.createElement('canvas');photoCanvas.width=384;photoCanvas.height=256;const photoContext=photoCanvas.getContext('2d');
function photoTargets(){const subjects=[...(regions?.active.photoSubjects||[]),...transportedHerd.photoSubjects],result=[];for(const subject of subjects){if(!subject.object)continue;let visible=true;for(let o=subject.object;o;o=o.parent)if(!o.visible){visible=false;break}if(!visible)continue;subject.object.getWorldPosition(photographPosition);photographPosition.y+=subject.offsetY||0;const distance=Math.hypot(photographPosition.x-state.player.x,photographPosition.z-state.player.z);if(distance>10)continue;photographClip.copy(photographPosition).project(camera);const screenX=(photographClip.x+1)/2,screenY=(1-photographClip.y)/2,inFrame=photographClip.z>=-1&&photographClip.z<=1&&screenX>.04&&screenX<.96&&screenY>.06&&screenY<.93,centering=Math.max(0,1-Math.hypot(screenX-.5,screenY-.5)*1.5),score=Math.round(100*(centering*.65+Math.max(0,1-distance/10)*.35));if(inFrame&&distance<9&&regions.active.birdEncounters?.observe(subject.id))showAlert('bird');result.push({id:subject.id,speciesId:subject.speciesId,name:subject.name,area:subject.area||regions.active.id,x:photographPosition.x,z:photographPosition.z,screenX,screenY,distance,inFrame,score})}return result}
function capturePhoto(subject){lens.render(scene,camera,regions?.active.id==='coop');const source=renderer.domElement,w=source.width,h=source.height,cropW=Math.min(w,h*1.5)*.75,cropH=cropW*2/3,cx=Math.max(cropW/2,Math.min(w-cropW/2,(subject?.screenX??.5)*w)),cy=Math.max(cropH/2,Math.min(h-cropH/2,(subject?.screenY??.5)*h));photoContext.drawImage(source,cx-cropW/2,cy-cropH/2,cropW,cropH,0,0,384,256);return photoCanvas.toDataURL('image/jpeg',.55)}
function pickBed(clientX,clientY){
 const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
 return pickHouseBed(ray.ray,regions.active);
}
function pickKitchen(clientX,clientY){
 const spots=regions.active.interactions?.filter(p=>p.type==='cookingSkills'||p.type==='kitchenTrash');
 if(!spots?.length)return null;
 const rect=canvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return null;
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);
 const boxes={cookingSkills:[[3.54,.3,-4.39],[4.86,1.25,-3.12]],kitchenTrash:[[4.79,.02,-3.52],[5.37,.74,-2.95]]};
 let nearest=null,distance=Infinity;
 for(const point of spots){const [min,max]=boxes[point.type];const hit=ray.ray.intersectBox(new T.Box3(new T.Vector3(...min),new T.Vector3(...max)),new T.Vector3());if(hit){const d=ray.ray.origin.distanceToSquared(hit);if(d<distance){nearest=point;distance=d}}}
 return nearest;
}
function pickSign(clientX,clientY){const rect=canvas.getBoundingClientRect();const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),camera);let best=null,score=Infinity;if(!driving&&!horseRiding&&!state.held&&!state.carryingHay){const hits=ray.intersectObjects([horseCart.root,horseCart.cart],true).filter(hit=>{let visible=true;for(let o=hit.object;o;o=o.parent)if(!o.visible)visible=false;return visible});if(hits.length){let isCart=false;for(let o=hits[0].object;o;o=o.parent)if(o===horseCart.cart)isCart=true;const target=isCart?horseCart.cart:horseCart.root;if(Math.hypot(target.position.x-state.player.x,target.position.z-state.player.z)<3)return {type:isCart?'horseCart':'horse',data:{}}}}for(const point of regions.active.signs||[]){const s=point.sign;if(!s)continue;const corners=[];for(const side of[-1,1])for(const up of[-1,1]){const dx=side*s.width/2,v=new T.Vector3(s.x+Math.cos(s.rotation)*dx,s.y+up*s.height/2,s.z-Math.sin(s.rotation)*dx).project(camera);if(v.z>=-1&&v.z<=1)corners.push([rect.left+(v.x+1)*rect.width/2,rect.top+(1-v.y)*rect.height/2])}if(corners.length!==4)continue;const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]),left=Math.min(...xs)-9,right=Math.max(...xs)+9,top=Math.min(...ys)-9,bottom=Math.max(...ys)+9;if(clientX>=left&&clientX<=right&&clientY>=top&&clientY<=bottom){const d=Math.hypot(clientX-(left+right)/2,clientY-(top+bottom)/2);if(d<score){best=point;score=d}}}return best}
return {cutLawn(){
 const {x,z,angle}=state.player;
 const changed=regions.isFarm&&!driving&&state.tool==='mower'&&livingVerges.cut(x+.65*Math.sin(angle),z+.65*Math.cos(angle),1.18);
 if(changed)renderDirty=true;
 return {changed,message:changed?'Grama aparada. A chuva acelera o crescimento.':'Aproxime-se da grama alta no jardim da fazenda.'}
},previewAtlas(){regions.arrange(true);return {camera,scene,renderer}},toggleFlashlight(){flashlightOn=!flashlightOn;renderDirty=true;return flashlightOn},interiorPoint,pickKitchen,pickBed,get horseDrinking(){return horseDrink.stage;},shippingBounce,trashBounce,refreshSkillResources(){regions.refreshFarmLayout();renderDirty=true;renderer.shadowMap.needsUpdate=true},invalidate(){renderDirty=true;renderer.shadowMap.needsUpdate=true},get animalVoices(){const subjects=[...(regions?.active.photoSubjects||[]),...transportedHerd.photoSubjects,{speciesId:'horse',object:horseCart.root}],targets=[...farmPets.soundTargets];for(const a of subjects){if(!['cow','sheep','chicken','horse'].includes(a.speciesId)||!a.object)continue;let visible=true;for(let o=a.object;o;o=o.parent)if(!o.visible){visible=false;break}if(visible){a.object.getWorldPosition(photographPosition);targets.push({speciesId:a.speciesId,x:photographPosition.x,z:photographPosition.z})}}return targets.map(a=>({...a,distance:Math.hypot(a.x-state.player.x,a.z-state.player.z)})).filter(a=>a.distance<12)},setSleepScene,activities:activityArt.controls,canEnterArea,canUsePortal,refreshFarmLayout,restInHammock,beginStumpMove,cancelStumpMove,placeStump,get stumpSelection(){return stumpSelection},setRemotePose,clearRemotePose,multiplayerTick,setNetworkRole,setVehiclePermission,cancelVehicleControl,get localNetworkPose(){const p=safePlayer();return {x:p.x,z:p.z,angle:p.angle,jump:jumpHeight,...networkLocation(),profile:{...state.profile},driving,moving:motion>.05}},setAvatar,nearTruck,togglePickup,rescuePickup,pickupGate(open){if(open)stop();pickup.gate(open);renderDirty=true},get inTruck(){return inTruck},get safePlayer(){return inTruck?truckExit()||safePlayer():safePlayer()},get safeHorseJump(){return horseHop?{x:horseHop.x,z:horseHop.z,angle:horseHop.angle}:null},get horseJump(){return horseHop?{progress:horseHop.progress,height:horseJumpHeight}:null},petFarmAnimal(id){renderDirty=true;const r=farmPets.pet(id);if(r.changed){stop();actionTool='hand';actionTime=.72}return r},get visitorStatus(){return nightVisitors.status},observeVisitor:()=>nightVisitors.observe(),dismissVisitor(){const r=nightVisitors.dismiss();if(r.changed){visitorChase=true;companion.watchVisitor(nightVisitors.guardTarget(),true);renderDirty=true}return r},signal,whistleDog(){signal('whistle');renderDirty=true;return companion.whistle()},callHorse,petDog(){const pet=companion.pet();if(pet){stop();actionTool='pet';actionTime=.72;renderDirty=true;renderer.shadowMap.needsUpdate=true}return pet},defendThreat:target=>wildlifeDefense.defend(target),get companionStatus(){return companion.status},get trackStats(){return tractorTracks.stats},get seasonVisual(){return seasonalScenery.inspect()},pickSign,toggleTractor,vehicleAction,toggleTrailer,refreshVehicle,toggleHorse,toggleHorseCart,get horseCartAttached(){return horseCart.attached},get horseRiding(){return horseRiding},get driving(){return driving},get tractorStatus(){const driving=this.driving&&!inTruck;const access=vehicleAccess(state,regions?.active.id||'farm',{driving});return {...tractorData(),...access,driving,near:access.nearDriver,serviceReason:access.reason,speed:driving?speed:0}},renderer,scene,camera,photoTargets,capturePhoto,showAlert,showAnimalHeart,observeFrame,setZoom,startHarvest,startCollection,travel:(id,spawn,restore=false)=>{if(!restore&&!canEnterArea(id))return regions.active;refreshFarmLayout();return regions.travel(id,spawn,restore)},nearby:()=>{const horse=horseCart.point(regions?.active.id);if(!driving&&horse&&Math.hypot(state.player.x-horse.x,state.player.z-horse.z)<horse.radius)return horse;const tree=!driving?activityArt.interactions.find(p=>p.type==='christmasTree'&&Math.hypot(state.player.x-p.x,state.player.z-p.z)<p.radius):null;if(tree)return tree;if(!driving&&regions.active.id==='toolroom'&&state.held){const machine=regions.nearby(p=>p.type==='productMachine'&&productInput(p.data.kind)===state.held);if(machine)return machine}const holdsHenFood=state.held==='chickenFeed'||state.held==='corn'&&regions.active.id==='coop';if(!driving&&(state.carryingHay||holdsHenFood)){const feed=[...regions.active.interactions,...transportedHerd.interactions].filter(p=>p.type==='feed'&&(holdsHenFood?animalStatus(state,p.data.animalId)?.species==='chicken':animalStatus(state,p.data.animalId)?.species!=='chicken')&&Math.hypot(state.player.x-p.x,state.player.z-p.z)<(p.radius||1.05)).sort((a,b)=>Number(animalStatus(state,a.data.animalId).fed)-Number(animalStatus(state,b.data.animalId).fed)||Math.hypot(state.player.x-a.x,state.player.z-a.z)-Math.hypot(state.player.x-b.x,state.player.z-b.z))[0];if(feed)return feed}let point=regions.nearby(p=>state.carryingHay||holdsHenFood||p.type!=='feed'),distance=point?stationDistance(point,state.player.x,state.player.z)+(point.reachCollider ? .30 : 0):Infinity;if(!driving&&nearTractor()&&(!point||point.type==='portal'))return {type:'tractor',label:'Dirigir trator'};const stump=regions.isFarm&&!driving&&!stumpSelection&&!state.held&&!state.carryingHay&&state.tool==='hand'?findFarmStump(state,state.player.x,state.player.z,1.1):null;if(stump&&stump.distance<distance){point={type:'farmStump',x:stump.x,z:stump.z,radius:1.1,label:'Pegar toco para mudar de lugar',data:{id:stump.id}};distance=stump.distance}for(const candidate of [...transportedHerd.interactions,...(!driving&&state.tool==='hand'?activityArt.interactions:[]),...[farmPets.nearby(state.player),nightVisitors.nearby(state.player)].filter(Boolean)]){const d=Math.hypot(state.player.x-candidate.x,state.player.z-candidate.z);if(d<(candidate.radius||1.6)&&d<distance){point=candidate;distance=d}}const dog=companion.status,dogDistance=Math.hypot(state.player.x-dog.x,state.player.z-dog.z);if(!driving&&dog.present!==false&&dog.mode!=='riding'&&dogDistance<1.15&&dogDistance<distance)return {type:'dogPet',label:'Fazer carinho em '+dog.name,radius:1.15};return point||(driving||nearTractor()?{type:'tractor',label:driving?'Descer do trator':'Dirigir trator'}:null)},get area(){return regions.active.id},get region(){return regions.active},get destinations(){return regions.destinations},get zoom(){return {value:zoomValue,target:zoomTarget,min:minimumZoom,max:maximumZoom}},get performance(){return {pixelRatio:renderer.getPixelRatio(),maximumPixelRatio,frameAverage,lensEconomy:lens.economy,plotBuilds,plotRegions:plotChunks.size,grassRegions:grassCells.size}},get animation(){return {moving:motion>.05,running:motion>.05&&!driving&&!horseRiding&&!hop,phase:gait,travel,speed,actionTime,jumping:!!hop,jumpHeight,hopCount,hips:legs.map(l=>l.rotation.x),knees:knees.map(l=>l.rotation.x)}},rebuild,move,stop,update,toolModel,effect,act(id=state.tool){finishHarvestVisual();stop();actionTool=id;actionTime=.72},get locations(){return regions?.active.id==='homestead'?{house:lotPoint(state.homesteads?.lots?.[state.homesteads.selected],'house',-.5,2.8),shipping:{x:5.2,z:-6.3},well:{x:11.6,z:.4}}:{house:farmPoint(state,'house',0,2.6),shipping:farmPoint(state,'shipping'),well:farmPoint(state,'well',0,1.5)}},startBath,cancelBath,get bathing(){return !!bathing},get busy(){return !!bathing||actionTime>0||!!hop||hammockTime>0}};
}
