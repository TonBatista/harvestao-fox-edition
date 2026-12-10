const poses={
 sheep:[
 'vec2 q=vec2(abs(B.x)-.113,B.y-.923);',
 'float visibility=smoothstep(.636,.715,B.z);',
 '.032,.044',
 ],
 cow:[
 'vec2 q=vec2(abs(B.x)-.212,B.y-1.280); q.y+=q.x*.09;',
 'float visibility=smoothstep(.808,.935,B.z);',
 '.051,.058',
 ],
 horse:[
 'vec2 q=vec2(B.z-.894,B.y-1.907);',
 'float visibility=smoothstep(.194,.286,abs(B.x));',
 '.085,.069',
 ]
};
const muzzlePaint={
 sheep:`
  float isSnout=smoothstep(.724,.761,B.z),sx=abs(B.x);
  float nose=softInk(vec2(B.x,B.y-.841),vec2(.029,.019))*isSnout;
  float join=softInk(vec2(B.x,B.y-.814),vec2(.0038,.023))*isSnout;
  float smile=(1.0-smoothstep(.003,.006,abs(B.y-(.807+6.4*(sx-.022)*(sx-.022)))))*(1.0-smoothstep(.045,.058,sx))*isSnout;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.339,.129,.103),max(nose*.78,max(smile*.71,join*.69)));
  float sheen=softInk(vec2(B.x+.009,B.y-.849),vec2(.008,.0043))*nose;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.630,.328,.273),sheen*.48);
 `,
 cow:`
  vec2 slit=vec2(abs(B.x)-.167,B.y-.996);
  slit.y+=slit.x*.24;
  float front=smoothstep(1.117,1.217,B.z);
  float rim=softInk(slit,vec2(.054,.036))*front, pit=softInk(slit-vec2(.0,.004),vec2(.041,.025))*front;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.465,.175,.133),rim*.45);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.252,.071,.062),pit*.75);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.782,.447,.355),softInk(slit-vec2(-.015,-.021),vec2(.026,.008))*rim*.45);
 `,
 horse:`
  // Layered warm chestnut wash follows the sculpture, not the camera.
  float tawny=.39+.25*sin(B.y*10.3+B.z*4.5)+.10*sin(B.z*21.2-B.x*19.0)+.05*sin(B.y*89.0+B.z*46.0);
  float horseLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
  float hair=1.0-smoothstep(.052,.176,horseLuma);
  vec3 coat=mix(vec3(.34,.147,.065),vec3(.69,.395,.207),clamp(tawny,0.0,1.0));
  diffuseColor.rgb=mix(diffuseColor.rgb,coat,.25*(1.0-hair));
  diffuseColor.rgb*=1.0+(sin(B.y*28.0+B.z*7.0)*.032+sin(B.z*55.0-B.x*43.0)*.026)*hair;
  vec2 slit=vec2(abs(B.x)-.136,B.y-1.585);
  slit.y+=slit.x*.34;
  float pit=softInk(slit,vec2(.038,.024))*smoothstep(1.225,1.393,B.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.221,.091,.057),pit*.75);
 `
};
export function applyLivestockPortrait(material,species){
 const data=poses[species];
 material.customProgramCacheKey=()=> 'livestock-finished-face-r9-'+species;
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAnimalBind;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAnimalBind=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vAnimalBind;
    float softInk(vec2 p,vec2 a){float s=length(p/a),f=clamp(fwidth(s)*.69,.017,.24);return 1.0-smoothstep(1.0-f,1.0+f,s);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
    vec3 B=vAnimalBind;
    ${data[0]}
    ${data[1]}
    vec2 radius=vec2(${data[2]}), eye=q/radius;
    float contour=softInk(eye,vec2(1.075,1.055))*visibility;
    float pupil=softInk(eye,vec2(.925,1.0))*visibility;
    vec3 animalInk=mix(vec3(.048,.03,.022),vec3(.113,.062,.034),(1.0-smoothstep(-.69,.37,eye.y))*.59);
    animalInk=mix(animalInk,vec3(.026,.014,.011),softInk(eye-vec2(0.,.10),vec2(.53,.67)));
    animalInk=mix(animalInk,vec3(.98,.875,.735),softInk(eye-vec2(-.27,.37),vec2(.232,.244))*.91);
    animalInk=mix(animalInk,vec3(.47,.315,.207),softInk(eye-vec2(.34,-.32),vec2(.103,.123))*.72);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.128,.076,.053),contour*.78);
    diffuseColor.rgb=mix(diffuseColor.rgb,animalInk,pupil*.99);
    ${muzzlePaint[species]}
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.30,pupil*.84);
  `).replace('#include <opaque_fragment>',`
    vec3 inkView=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
    float edgeInk=1.0-smoothstep(.025,.189,abs(dot(normal,inkView)));
    outgoingLight=mix(outgoingLight,vec3(.189,.115,.075),edgeInk*.17);
    outgoingLight+=diffuseColor.rgb*.055+animalInk*pupil*.14;
    #include <opaque_fragment>
  `);
 };
 return material;
}
