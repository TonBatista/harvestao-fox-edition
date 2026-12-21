// Molde de farmer-art.js (bolso .187 × .104, alças .058, botões .040).
// A máscara acompanha os vértices antes do skinning e dos quatro morphs.
// O tronco e a camiseta são uma só superfície, sem uma segunda roupa por baixo.
export function bibPattern(material){
 const active={value:false};
 material.userData.bib=active;
 material.customProgramCacheKey=()=> 'jardineira-original-v1';
 material.onBeforeCompile=shader=>{
  shader.uniforms.bibActive=active;
  shader.vertexShader='varying vec3 bibBind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbibBind=position;');
  shader.fragmentShader='varying vec3 bibBind;uniform bool bibActive;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   if(bibActive){
    float x=abs(bibBind.x),y=bibBind.y;
    bool front=bibBind.z>.065;
    float strap=abs(x-.151);
    float grain=.96+.045*cos(x*435.+y*290.)*cos(y*318.-x*132.);
    vec3 denim=vec3(.184,.165,.219)*grain;
    vec3 seam=vec3(.356,.309,.344);
    vec3 cloth=vec3(.854,.8,.651)*grain;
    if(y<.68||(x<.18&&y<(front?.916:.795)))cloth=denim;
    if(strap<.029&&y>.76){
     cloth=strap>.023?seam:denim*.74;
    }
    if(front){
     float edge=max(x-.0935,max(y-.866,.764+x*.34-y));
     if(edge<0.)cloth=edge>-.006?seam:denim*1.23;
     if(x<.09&&abs(y-.853)<.003)cloth=denim*.5;
     float button=length(vec2(x-.151,y-.902));
     if(button<.020)cloth=button<.005?vec3(.075):vec3(.76,.46,.115);
    }
    diffuseColor.rgb=cloth;
   }`);
 };
}
